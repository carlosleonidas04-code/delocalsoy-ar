import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import {
  AvisoAltaSchema,
  AvisoSchema,
  CoberturaAvisosSchema,
  EstadoAvisoSchema,
  NodoKeyAvisoSchema,
  TODO_SAN_JUAN,
  TipoAvisoSchema,
} from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { esUnDia, hoyEnSanJuan } from '../lib/territorio.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 2 · Territorio y Red, ADR-094
// D-AR-3): la función local de sello, la de seudónimo y los createHash
// sueltos pasan a nucleo/ (§3 de la especificación). registrar() escribe
// la fila y el sello en la MISMA transacción: sin sello no hay escritura
// acreditada y sin escritura no hay sello huérfano (R4/R15) — el deshacer
// a mano de este archivo se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Comunicación pública honesta — LIC-DLUI LIC-R8 (LIC-08 #451, épica #448).
 *
 * DL-13 ratificado (canon DLUI-569 como ley interna): la comunicación JAMÁS
 * sustituye la evidencia.
 * 1. Sin fuente no hay aviso: el contrato exige fuente_key + fecha_corte +
 *    certeza — el alta sin fuente es inválida por construcción (un aviso sin
 *    fuente no se publica, no existe).
 * 2. La plataforma traduce, jamás alerta: el aviso cita y enlaza la fuente
 *    oficial (SMN, Hidráulica, Vialidad, municipio) — nunca reemplaza el
 *    sistema de alerta operativa (no sirena, R5/ADR-036).
 * 3. Caducidad honesta: el aviso de riesgo lleva caduca_en; el vencido se
 *    expone `caducado` COMPUTADO en lectura — jamás borrado (ADR-038).
 * 4. Anti-infodemia: certeza verificado|reportado|rumor_descartado — el
 *    desmentido se publica CON fuente (el vacío informativo también se
 *    comunica).
 * 5. Anti-PII (Ley 25.326/ADR-027): compuerta en la ruta — título y cuerpo
 *    sin datos de personas.
 * 6. Anti-ranking: la cobertura es «X de N», jamás comparativa entre nodos.
 *
 * GET /api/comunicacion/avisos — lectura pública anónima (default estado=
 * publicado; orden declarado creado_en desc; filtros validados, 400 si son
 * inválidos). GET /api/comunicacion/cobertura — «X de N» honesto que nace
 * «0 de N» (DL-5). POST /api/comunicacion/avisos — alta curada SOLO admin
 * (R15 estricta, patrón /api/salud/agregados): nodo validado contra la tabla
 * nodos, idempotencia por hash sha256(titulo|nodo|fuente|fecha_corte) → 409,
 * sello `comunicacion.aviso_publicado` en events_raw con rollback (R4/R15).
 */

const router: Router = Router();

const DOMINIO = 'comunicacion_publica';
const REGLA =
  'Sin fuente no hay aviso (DL-13.1) — la plataforma traduce, jamás alerta: cita y enlaza la fuente oficial; sin datos de personas (Ley 25.326/ADR-027)';
const CAUTELA =
  'El aviso cita la fuente oficial (SMN, Hidráulica, Vialidad, municipio) con fecha de corte y certeza declaradas; NUNCA reemplaza el sistema de alerta operativa (no sirena); el vencido se expone caducado, jamás borrado (ADR-038); el desmentido se publica con certeza rumor_descartado; cobertura «X de N» — jamás ranking entre nodos (R5/ADR-036)';

// WP-1.3: seudónimo y sello viven en nucleo/ (mismos formatos que las
// funciones locales de este archivo; el WP-1.1 lo acredita con pruebas de
// compatibilidad). La publicación al stream la hace registrar() después del
// commit, fail-open (ADR-032).

type AvisoRow = {
  id: string;
  nodo_key: string;
  titulo: string;
  cuerpo: string;
  tipo: string;
  estado: string;
  fuente_key: string;
  fuente_nombre: string | null;
  fuente_url: string | null;
  fecha_corte: string;
  certeza: string;
  caduca_en: string | null;
  created_by_hash: string;
  hash: string;
  creado_en: Date;
};

// Caducidad COMPUTADA en lectura (DL-13.3): caduca_en < hoy ⇒ caducado, sin
// escritura — honesto y sin cron. Fechas YYYY-MM-DD se comparan como strings.
// «Hoy» es el día en San Juan: con el de UTC un aviso vencía tres horas antes.
function estadoExpuesto(a: AvisoRow): string {
  if (a.estado !== 'publicado') return a.estado;
  if (a.caduca_en && a.caduca_en < hoyEnSanJuan(new Date())) return 'caducado';
  return 'publicado';
}

function aFilaPublica(a: AvisoRow) {
  return {
    id: a.id,
    nodo_key: a.nodo_key,
    titulo: a.titulo,
    cuerpo: a.cuerpo,
    tipo: a.tipo,
    estado: estadoExpuesto(a),
    fuente: {
      fuente_key: a.fuente_key,
      fuente_nombre: a.fuente_nombre ?? undefined,
      fuente_url: a.fuente_url ?? undefined,
      fecha_corte: a.fecha_corte,
      certeza: a.certeza,
    },
    caduca_en: a.caduca_en ?? null,
    creado_en: a.creado_en.toISOString(),
  };
}

// Filtros de la lectura pública — validados (400 si son inválidos). El
// estado `borrador` no es visible en la superficie pública (queda para la
// UI de la DH, fuera de v1): la lectura base solo expone publicado/caducado.
const AvisosQuerySchema = z.object({
  nodo: NodoKeyAvisoSchema.optional(),
  tipo: TipoAvisoSchema.optional(),
  estado: EstadoAvisoSchema.optional(),
});

// GET /api/comunicacion/avisos?nodo=&tipo=&estado= — lectura pública anónima.
router.get('/avisos', async (req: Request, res: Response) => {
  let q: z.infer<typeof AvisosQuerySchema>;
  try {
    q = AvisosQuerySchema.parse(req.query);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'filtros inválidos', details: error.issues });
      return;
    }
    throw error;
  }
  try {
    const where: Record<string, unknown> = { estado: 'publicado' };
    if (q.nodo) where.nodo_key = { in: [q.nodo, TODO_SAN_JUAN] };
    if (q.tipo) where.tipo = q.tipo;
    const rows = (await prisma.avisos.findMany({
      where,
      orderBy: [{ creado_en: 'desc' }],
    })) as AvisoRow[];
    const filas = rows
      .map(aFilaPublica)
      .filter((f: any) => (q.estado ? f.estado === q.estado : true))
      .map((f: any) => {
        AvisoSchema.parse(f);
        return f;
      });
    res.json({ success: true, data: filas, count: filas.length });
  } catch (err) {
    // AUD-06 (#100): el detalle queda server-side, nunca en la respuesta.
    console.error('[comunicacion] avisos:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al listar los avisos' });
  }
});

// GET /api/comunicacion/cobertura — «X de N» honesto (DL-13.6): N = nodos del
// vocabulario; nace «0 de N» (DL-5). Conte CON cobertura, jamás ranking.
router.get('/cobertura', async (_req: Request, res: Response) => {
  try {
    const nodos = (await prisma.nodos.findMany({ select: { key: true } })) as Array<{ key: string }>;
    const claves = nodos.map((n: any) => n.key).sort((a: any, b: any) => a.localeCompare(b));
    const publicados = (await prisma.avisos.groupBy({
      by: ['nodo_key'],
      where: { estado: 'publicado' },
      _count: { _all: true },
    })) as Array<{ nodo_key: string; _count: { _all: number } }>;
    const porNodo = new Map<string, number>(publicados.map((p: any) => [p.nodo_key, p._count._all]));
    const detalle = claves.map((nodo_key) => ({ nodo_key, avisos_publicados: porNodo.get(nodo_key) ?? 0 }));
    const con = detalle.filter((d: any) => d.avisos_publicados > 0).length;
    const data = {
      dominio: DOMINIO,
      regla: REGLA,
      cautela: CAUTELA,
      nodos_con_avisos: con,
      nodos_totales: claves.length,
      detalle,
      cobertura: con + ' de ' + claves.length,
    };
    CoberturaAvisosSchema.parse(data);
    res.json({ success: true, data });
  } catch (err) {
    console.error('[comunicacion] cobertura:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al armar la cobertura de avisos' });
  }
});

// POST /api/comunicacion/avisos — alta curada SOLO admin (R15 estricta,
// patrón /api/salud/agregados): sin fuente no hay aviso (DL-13.1 a nivel
// contrato), nodo validado contra el vocabulario, idempotencia por hash →
// 409, sello con rollback (R4/R15).
router.post('/avisos', requireJwt, requireRole('admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof AvisoAltaSchema>;
  try {
    parsed = AvisoAltaSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Un aviso no se borra: una fecha mal puesta quedaría a la vista.
  const hoy = hoyEnSanJuan(new Date());
  if (!esUnDia(parsed.fecha_corte) || parsed.fecha_corte > hoy) {
    res.status(400).json({ success: false, error: 'la fecha de la fuente tiene que ser de un día que ya llegó' });
    return;
  }
  if (parsed.caduca_en !== undefined && (!esUnDia(parsed.caduca_en) || parsed.caduca_en < hoy)) {
    res.status(400).json({ success: false, error: 'el vencimiento tiene que ser de hoy o de un día que no llegó' });
    return;
  }

  // Anti-PII (DL-13.5, Ley 25.326/ADR-027): título y cuerpo sin datos de
  // personas — compuerta en la ruta ANTES de persistir.
  const texto = [parsed.titulo, parsed.cuerpo, parsed.fuente_nombre ?? ''].join('\n');
  if (texto.includes('@') || detectaPII(texto) !== null) {
    res.status(400).json({ success: false, error: 'sin datos de personas en el aviso (Ley 25.326/ADR-027)' });
    return;
  }

  // El nodo de origen es una clave del vocabulario (patrón salud/amenazas).
  const nodo = await prisma.nodos.findUnique({ where: { key: parsed.nodo_key }, select: { key: true } });
  if (!nodo && parsed.nodo_key !== TODO_SAN_JUAN) {
    res.status(400).json({ success: false, error: 'nodo_key no existe en el vocabulario de nodos' });
    return;
  }

  const usuario = res.locals.usuario as { id: string };
  const autor = seudonimo(usuario.id);
  // Idempotencia: mismo aviso (título+nodo+fuente+fecha de corte) = una sola
  // fila. El hash único es la compuerta → 409 (no duplica, DL-13).
  // WP-1.3: hash de contenido sin fecha (nucleo.hashContenido), con el mismo
  // texto que armaba la ruta — cambia la composición y un aviso repetido
  // dejaría de detectarse como duplicado.
  const hash = hashContenido(parsed.titulo + '|' + parsed.nodo_key + '|' + parsed.fuente_key + '|' + parsed.fecha_corte);

  try {
    const existente = await prisma.avisos.findUnique({ where: { hash } });
    if (existente) {
      res.status(409).json({ success: false, error: 'aviso ya publicado con esa fuente y fecha de corte (idempotencia por hash — DL-13)' });
      return;
    }

    // WP-1.3: alta y sello 'comunicacion.aviso_publicado' en la misma
    // transacción (nucleo.registrar). El payload del sello es NO-PII por
    // construcción: claves de procedencia; el detalle vive en avisos.
    const r = await registrar({
      escribir: (tx) =>
        tx.avisos.create({
          data: {
            nodo_key: parsed.nodo_key,
            titulo: parsed.titulo,
            cuerpo: parsed.cuerpo,
            tipo: parsed.tipo,
            estado: 'publicado',
            fuente_key: parsed.fuente_key,
            fuente_nombre: parsed.fuente_nombre ?? null,
            fuente_url: parsed.fuente_url ?? null,
            fecha_corte: parsed.fecha_corte,
            certeza: parsed.certeza,
            caduca_en: parsed.caduca_en ?? null,
            created_by_hash: autor,
            hash,
          },
        }),
      sello: (aviso) => ({
        tipo: 'comunicacion.aviso_publicado',
        payload: {
          aviso_id: aviso.id,
          nodo_key: aviso.nodo_key,
          tipo: aviso.tipo,
          fuente_key: aviso.fuente_key,
          fecha_corte: aviso.fecha_corte,
          certeza: aviso.certeza,
          created_by_hash: autor,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera con el findUnique de arriba (P2002 en hash): mismo 409 de
      // idempotencia, nada escrito dos veces (la transacción se deshizo
      // sola: sin sello no hay escritura acreditada).
      res.status(409).json({ success: false, error: 'aviso ya publicado con esa fuente y fecha de corte (idempotencia por hash — DL-13)' });
      return;
    }
    const aviso = r.fila;

    const fila = aFilaPublica(aviso as unknown as AvisoRow);
    AvisoSchema.parse(fila);
    res.status(201).json({ success: true, data: fila });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[comunicacion] crear aviso:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al crear el aviso' });
  }
});

export default router;
