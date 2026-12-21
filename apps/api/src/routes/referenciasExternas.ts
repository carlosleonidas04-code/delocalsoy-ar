import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { ReferenciaExternaAltaSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 2 · Territorio y Red, ADR-094
// D-AR-3): la función local de seudónimo, el sello inline y los createHash
// sueltos pasan a nucleo/ (§3 de la especificación). registrar() escribe
// la fila y el sello en la MISMA transacción: sin sello no hay escritura
// acreditada y sin escritura no hay sello huérfano (R4/R15) — el deshacer
// a mano de este archivo se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Plataforma Social León XIV — M0-S3 (#484, épica #459): referencias
 * externas federadas (ADR-043/047/049) como extensión del patrón DL-7
 * (enlazar, jamás copiar — precedente convenio_referencias RFC-034).
 *
 * GET  /api/referencias-externas — lectura PÚBLICA honesta: filtros
 *                                fuente/nodo/estado, orden DECLARADO
 *                                anti-ranking (cronológico por alta, jamás
 *                                score — R5/ADR-036) y estado_lectura
 *                                COMPUTADO en lectura (unverified | stale |
 *                                verificada — ADR-038: el desactualizado se
 *                                expone, jamás se borra ni se maquilla).
 * POST /api/referencias-externas — alta CON SESIÓN (cualquier rol
 *                                autenticado: la escritura jamás es
 *                                anónima). Nace 'unverified' (R15);
 *                                idempotencia sha256 → 409; guard cor_* →
 *                                400 (los corredores viven en su dominio,
 *                                jamás se duplican — ADR-047/049).
 *
 * Cada fila APUNTA a la fuente externa (INAES, RUPEPYS, catálogo Dirección
 * de Economía Social SJ, IGN): el contenido vive en la fuente, jamás se
 * copia a la plataforma (DL-7). Anti-PII server-side sin eco (Ley
 * 25.326/ADR-027); created_by_hash = pseudónimo sha256(32), sin FK (ECO-1).
 * Sello social.referencia_enlazada SIN PII en events_raw con rollback
 * (R4/R15). La tabla NACE VACÍA (R15).
 */
const router: Router = Router();

// WP-1.3: seudónimo y sello viven en nucleo/ (mismos formatos que las
// funciones locales de este archivo; el WP-1.1 lo acredita con pruebas de
// compatibilidad). La publicación al stream la hace registrar() después del
// commit, fail-open (ADR-032).

const DIAS_STALE = 90;

type ReferenciaExternaRow = {
  id: string;
  nodo_key: string | null;
  fuente: string;
  referencia_externa: string;
  descripcion: string | null;
  estado: string;
  last_checked_at: Date | null;
  created_at: Date;
};

// estado_lectura COMPUTADO en lectura (ADR-038): el estado almacenado nace
// 'unverified' y jamás se maquilla — la frescura se deriva, no se borra.
function estadoLectura(r: { estado: string; last_checked_at: Date | null }): 'unverified' | 'stale' | 'verificada' {
  if (r.estado === 'unverified' || r.last_checked_at === null) return 'unverified';
  const dias = (Date.now() - r.last_checked_at.getTime()) / 86400000;
  return dias > DIAS_STALE ? 'stale' : 'verificada';
}

function filaPublica(r: ReferenciaExternaRow) {
  return {
    id: r.id,
    nodo_key: r.nodo_key,
    fuente: r.fuente,
    referencia_externa: r.referencia_externa,
    descripcion: r.descripcion,
    estado: r.estado,
    estado_lectura: estadoLectura(r),
    last_checked_at: r.last_checked_at,
    created_at: r.created_at,
  };
}

// GET / — público. Orden DECLARADO anti-ranking: cronológico por alta.
router.get('/', async (req: Request, res: Response) => {
  try {
    const fuente = typeof req.query.fuente === 'string' ? req.query.fuente : undefined;
    const nodo = typeof req.query.nodo === 'string' ? req.query.nodo : undefined;
    const estado = typeof req.query.estado === 'string' ? req.query.estado : undefined;
    const where: Record<string, unknown> = {};
    if (fuente) where.fuente = fuente;
    if (nodo) where.nodo_key = nodo;
    if (estado) where.estado = estado;
    const rows = (await prisma.referencias_externas.findMany({
      where,
      orderBy: { created_at: 'asc' },
      take: 200,
    })) as ReferenciaExternaRow[];
    res.json({ success: true, data: rows.map(filaPublica), count: rows.length });
  } catch (err) {
    console.error('[referencias-externas] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al listar las referencias externas' });
  }
});

// POST / — alta con sesión (cualquier rol autenticado): enlazar, jamás copiar.
router.post('/', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ReferenciaExternaAltaSchema>;
  try {
    parsed = ReferenciaExternaAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Guard cor_* (ADR-047/049): los corredores viven en su dominio — la
  // federación los REFERENCIA vía su key, jamás los duplica como fila aquí.
  if (parsed.referencia_externa.startsWith('cor_')) {
    res.status(400).json({ success: false, error: 'los corredores cor_* viven en su dominio: el corredor se referencia desde su dominio, jamás se duplica como referencia externa' });
    return;
  }

  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }

  try {
    const session = res.locals.usuario as { id: string };
    const autor = seudonimo(session.id);
    // WP-1.3: hash de contenido sin fecha (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y un enlace
    // repetido dejaría de detectarse como duplicado.
    const hash = hashContenido(
      'social.referencia_enlazada|' +
        JSON.stringify({
          nodo_key: parsed.nodo_key ?? null,
          fuente: parsed.fuente,
          referencia_externa: parsed.referencia_externa,
          descripcion: parsed.descripcion ?? null,
        }) +
        '|' +
        autor,
    );

    // WP-1.3: alta y sello 'social.referencia_enlazada' en la misma
    // transacción (nucleo.registrar). El payload del sello es NO-PII por
    // construcción (ADR-045): el enlace ya se publica en la fila pública —
    // el sello es traza del acto, no ficha.
    const r = await registrar({
      escribir: (tx) =>
        tx.referencias_externas.create({
          data: {
            nodo_key: parsed.nodo_key ?? null,
            fuente: parsed.fuente,
            referencia_externa: parsed.referencia_externa,
            descripcion: parsed.descripcion ?? null,
            estado: 'unverified',
            created_by_hash: autor,
            hash,
          },
        }),
      sello: (referencia) => ({
        tipo: 'social.referencia_enlazada',
        payload: {
          referencia_id: referencia.id,
          fuente: referencia.fuente,
          nodo_key: referencia.nodo_key,
          estado: referencia.estado,
          created_by_hash: autor,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera de idempotencia (P2002 en hash): mismo 409 honesto, nada
      // escrito dos veces (la transacción se deshizo sola: sin sello no hay
      // enlace acreditado).
      res.status(409).json({ success: false, error: 'la referencia externa ya fue enlazada (idempotencia sha256)' });
      return;
    }
    const referencia = r.fila as ReferenciaExternaRow;

    res.status(201).json({ success: true, data: filaPublica(referencia) });
  } catch (err) {
    console.error('[referencias-externas] alta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al enlazar la referencia externa' });
  }
});

export default router;
