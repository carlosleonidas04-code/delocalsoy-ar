import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { ReferenciaExternaAltaSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { xaddEventReference } from '@delocalsoy/redis';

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

// Pseudónimo de quien enlaza (sha256 truncado) — irreversible, sin PII.
function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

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
    const hash = createHash('sha256')
      .update(
        'social.referencia_enlazada|' +
          JSON.stringify({
            nodo_key: parsed.nodo_key ?? null,
            fuente: parsed.fuente,
            referencia_externa: parsed.referencia_externa,
            descripcion: parsed.descripcion ?? null,
          }) +
          '|' +
          autor,
      )
      .digest('hex');

    const referencia = (await prisma.referencias_externas.create({
      data: {
        nodo_key: parsed.nodo_key ?? null,
        fuente: parsed.fuente,
        referencia_externa: parsed.referencia_externa,
        descripcion: parsed.descripcion ?? null,
        estado: 'unverified',
        created_by_hash: autor,
        hash,
      },
    })) as ReferenciaExternaRow;

    // Sello en events_raw SIN PII (ADR-045): el enlace ya se publica en la
    // fila pública — el sello es traza del acto, no ficha.
    try {
      const occurredAt = new Date();
      const payloadSello = {
        referencia_id: referencia.id,
        fuente: referencia.fuente,
        nodo_key: referencia.nodo_key,
        estado: referencia.estado,
        created_by_hash: autor,
      };
      const event = await prisma.events_raw.create({
        data: {
          type: 'social.referencia_enlazada',
          payload: payloadSello as object,
          hash: createHash('sha256').update('social.referencia_enlazada|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello)).digest('hex'),
          occurred_at: occurredAt,
        },
      });
      // Referencia al stream (ADR-032, fail-open): events_raw sigue siendo la única fuente de verdad.
      await xaddEventReference('events:raw', {
        event_id: event.id,
        type: event.type,
        hash: event.hash,
        occurred_at: event.occurred_at.toISOString(),
      });
    } catch (err) {
      // Rollback honesto (R4/R15): sin sello no hay enlace acreditado — la
      // fila nació en este request, se retira entera.
      await prisma.referencias_externas.delete({ where: { id: referencia.id } }).catch(() => undefined);
      console.error('[referencias-externas] sello alta:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'no se pudo sellar el enlace de la referencia externa' });
      return;
    }

    res.status(201).json({ success: true, data: filaPublica(referencia) });
  } catch (err) {
    if ((err as { code?: string })?.code === 'P2002') {
      res.status(409).json({ success: false, error: 'la referencia externa ya fue enlazada (idempotencia sha256)' });
      return;
    }
    console.error('[referencias-externas] alta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al enlazar la referencia externa' });
  }
});

export default router;
