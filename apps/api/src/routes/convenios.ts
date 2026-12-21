import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import {
  ConvenioAltaSchema,
  ConvenioSchema,
  CoberturaConveniosSchema,
  EstadoConvenioSchema,
  NodoKeyConvenioSchema,
  ConvenioReferenciaAltaSchema,
  ConvenioReferenciaSchema,
} from '@delocalsoy/contracts';
import { requireJwt, requireRole } from '../lib/auth.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 1 · Territorio, ADR-094
// D-AR-3): la función local de sello, la de seudónimo y los createHash
// sueltos pasan a nucleo/ (§3 de la especificación). registrar() escribe
// la fila y el sello en la MISMA transacción: sin sello no hay escritura
// acreditada y sin escritura no hay sello huérfano (R4/R15) — el deshacer
// a mano de este archivo se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Cooperación y convenios — LIC-DLUI LIC-R9 (LIC-09 #456, épica #448).
 *
 * DL-14 ratificado (issue #456): el convenio es acto institucional.
 * 1. Escritura SOLO admin (ADR-031): declarar un convenio es un acto del
 *    nodo, no una opinión ciudadana — la lectura es pública (datos
 *    abiertos, patrón A4).
 * 2. Contrapartes GENÉRICAS: organismos e instituciones, jamás personas
 *    (Ley 25.326/ADR-027) — compuerta anti-PII en la ruta.
 * 3. Estados honestos: propuesto | en_negociacion | vigente | vencido |
 *    sin_instrumento_encontrado — el vacío se declara, no se maquilla
 *    (R15, precedente not_found). UNSJ-fuera (decisión DH): el tipo
 *    universidad es genérico, sin contrapartes nombradas.
 * 4. Sin fuente no hay convenio declarado (patrón DL-13.1): fuente_key +
 *    fecha_corte obligatorias a nivel contrato.
 * 5. Anti-ranking: la cobertura es «X de N», jamás comparativa entre nodos
 *    (R5/ADR-036).
 *
 * GET /api/convenios — lectura pública anónima (filtros validados, 400 si
 * son inválidos; todos los estados son honestos y visibles, incluido
 * sin_instrumento_encontrado). GET /api/convenios/cobertura — «X de N»
 * honesto que nace «0 de N» (DL-5). POST /api/convenios — alta curada SOLO
 * admin (R15 estricta, patrón comunicacion/salud): nodo validado contra la
 * tabla nodos, idempotencia por hash sha256(contraparte|nodo|objeto|fuente|
 * fecha_corte) → 409, sello convenio.declarado en events_raw con rollback
 * (R4/R15).
 */

const router: Router = Router();

const DOMINIO = 'cooperacion_convenios';
const REGLA =
  'El convenio es acto institucional (DL-14): alta SOLO admin (ADR-031), contraparte genérica sin PII (Ley 25.326/ADR-027) — el vacío sin_instrumento_encontrado se declara, no se maquilla (R15)';
const CAUTELA =
  'El convenio declara contraparte institucional genérica con fuente y fecha de corte; el estado sin_instrumento_encontrado expone el vacío honesto de la búsqueda (jamás se inventa un instrumento); cobertura «X de N» — jamás ranking entre nodos (R5/ADR-036); UNSJ-fuera: sin contrapartes universitarias nombradas (decisión DH)';

// WP-1.3: seudónimo y sello viven en nucleo/ (mismos formatos que las
// funciones locales de este archivo; el WP-1.1 lo acredita con pruebas de
// compatibilidad). La publicación al stream la hace registrar() después del
// commit, fail-open (ADR-032).

type ConvenioRow = {
  id: string;
  nodo_key: string;
  contraparte: string;
  contraparte_tipo: string;
  objeto: string;
  estado: string;
  fuente_key: string;
  fuente_url: string | null;
  fecha_corte: string;
  hash: string;
  creado_en: Date;
};

function aFilaPublica(c: ConvenioRow) {
  return {
    id: c.id,
    nodo_key: c.nodo_key,
    contraparte: c.contraparte,
    contraparte_tipo: c.contraparte_tipo,
    objeto: c.objeto,
    estado: c.estado,
    fuente: {
      fuente_key: c.fuente_key,
      fuente_url: c.fuente_url ?? undefined,
      fecha_corte: c.fecha_corte,
    },
    creado_en: c.creado_en.toISOString(),
  };
}

// Filtros de la lectura pública — validados (400 si son inválidos). Todos
// los estados son honestos y visibles: sin_instrumento_encontrado se lee
// igual que vigente (R15 — el vacío no se esconde).
const ConveniosQuerySchema = z.object({
  nodo: NodoKeyConvenioSchema.optional(),
  estado: EstadoConvenioSchema.optional(),
});

// GET /api/convenios?nodo=&estado= — lectura pública anónima.
router.get('/', async (req: Request, res: Response) => {
  let q: z.infer<typeof ConveniosQuerySchema>;
  try {
    q = ConveniosQuerySchema.parse(req.query);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'filtros inválidos', details: error.issues });
      return;
    }
    throw error;
  }
  try {
    const where: Record<string, unknown> = {};
    if (q.nodo) where.nodo_key = q.nodo;
    if (q.estado) where.estado = q.estado;
    const rows = (await prisma.convenios.findMany({
      where,
      orderBy: [{ creado_en: 'desc' }],
    })) as ConvenioRow[];
    const filas = rows.map(aFilaPublica).map((f: any) => {
      ConvenioSchema.parse(f);
      return f;
    });
    res.json({ success: true, data: filas, count: filas.length });
  } catch (err) {
    // AUD-06 (#100): el detalle queda server-side, nunca en la respuesta.
    console.error('[convenios] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al listar los convenios' });
  }
});

// GET /api/convenios/cobertura — «X de N» honesto (DL-14): N = nodos del
// vocabulario; nace «0 de N» (DL-5). Conteo CON cobertura, jamás ranking.
router.get('/cobertura', async (_req: Request, res: Response) => {
  try {
    const nodos = (await prisma.nodos.findMany({ select: { key: true } })) as Array<{ key: string }>;
    const claves = nodos.map((n: any) => n.key).sort((a: any, b: any) => a.localeCompare(b));
    const declarados = (await prisma.convenios.groupBy({
      by: ['nodo_key'],
      _count: { _all: true },
    })) as Array<{ nodo_key: string; _count: { _all: number } }>;
    const porNodo = new Map<string, number>(declarados.map((p: any) => [p.nodo_key, p._count._all]));
    const detalle = claves.map((nodo_key) => ({ nodo_key, convenios_declarados: porNodo.get(nodo_key) ?? 0 }));
    const con = detalle.filter((d: any) => d.convenios_declarados > 0).length;
    const data = {
      dominio: DOMINIO,
      regla: REGLA,
      cautela: CAUTELA,
      nodos_con_convenios: con,
      nodos_totales: claves.length,
      detalle,
      cobertura: con + ' de ' + claves.length,
    };
    CoberturaConveniosSchema.parse(data);
    res.json({ success: true, data });
  } catch (err) {
    console.error('[convenios] cobertura:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al armar la cobertura de convenios' });
  }
});

// POST /api/convenios — alta curada SOLO admin (R15 estricta, patrón
// comunicacion/salud): nodo validado contra el vocabulario, anti-PII,
// idempotencia por hash → 409, sello con rollback (R4/R15).
router.post('/', requireJwt, requireRole('admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ConvenioAltaSchema>;
  try {
    parsed = ConvenioAltaSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII (Ley 25.326/ADR-027): la contraparte es un organismo, jamás
  // una persona — compuerta en la ruta ANTES de persistir.
  if (/@/.test(parsed.contraparte) || /@/.test(parsed.objeto)) {
    res.status(400).json({ success: false, error: 'sin datos de personas en el convenio (Ley 25.326/ADR-027)' });
    return;
  }

  // El nodo de origen es una clave del vocabulario (patrón salud/amenazas).
  const nodo = await prisma.nodos.findUnique({ where: { key: parsed.nodo_key }, select: { key: true } });
  if (!nodo) {
    res.status(400).json({ success: false, error: 'nodo_key no existe en el vocabulario de nodos' });
    return;
  }

  const usuario = res.locals.usuario as { id: string };
  const autor = seudonimo(usuario.id);
  // Idempotencia: mismo convenio (contraparte+nodo+objeto+fuente+fecha de
  // corte) = una sola fila. El hash único es la compuerta → 409.
  // WP-1.3: hash de contenido sin fecha (nucleo.hashContenido), con el mismo
  // texto que armaba la ruta — cambia la composición y un convenio repetido
  // dejaría de detectarse como duplicado.
  const hash = hashContenido(parsed.contraparte + '|' + parsed.nodo_key + '|' + parsed.objeto + '|' + parsed.fuente_key + '|' + parsed.fecha_corte);

  try {
    const existente = await prisma.convenios.findUnique({ where: { hash } });
    if (existente) {
      res.status(409).json({ success: false, error: 'convenio ya declarado con esa contraparte, objeto y fuente (idempotencia por hash — DL-14)' });
      return;
    }

    // WP-1.3: alta y sello 'convenio.declarado' en la misma transacción
    // (nucleo.registrar). El payload del sello es NO-PII por construcción:
    // claves de procedencia; el detalle vive en convenios.
    const r = await registrar({
      escribir: (tx) =>
        tx.convenios.create({
          data: {
            nodo_key: parsed.nodo_key,
            contraparte: parsed.contraparte,
            contraparte_tipo: parsed.contraparte_tipo,
            objeto: parsed.objeto,
            estado: parsed.estado,
            fuente_key: parsed.fuente_key,
            fuente_url: parsed.fuente_url ?? null,
            fecha_corte: parsed.fecha_corte,
            created_by_hash: autor,
            hash,
          },
        }),
      sello: (convenio) => ({
        tipo: 'convenio.declarado',
        payload: {
          convenio_id: convenio.id,
          nodo_key: convenio.nodo_key,
          contraparte_tipo: convenio.contraparte_tipo,
          estado: convenio.estado,
          fuente_key: convenio.fuente_key,
          fecha_corte: convenio.fecha_corte,
          created_by_hash: autor,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera con el findUnique de arriba (P2002 en hash): mismo 409 de
      // idempotencia, nada escrito dos veces (la transacción se deshizo
      // sola: sin sello no hay escritura acreditada).
      res.status(409).json({ success: false, error: 'convenio ya declarado con esa contraparte, objeto y fuente (idempotencia por hash — DL-14)' });
      return;
    }
    const convenio = r.fila;

    const fila = aFilaPublica(convenio as unknown as ConvenioRow);
    ConvenioSchema.parse(fila);
    res.status(201).json({ success: true, data: fila });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[convenios] crear:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al crear el convenio' });
  }
});

// ─── OBJE-CAMPUS RFC-034 (#601, épica #531): enlaces D3 sobre convenios ───
// REGLA D3 INNEGOCIABLE: ENLAZAR JAMÁS COPIAR — la fila es un enlace a
// fuente institucional pública (INAES/RUPEPYS/Dirección ESS SJ u otra),
// sin ingesta de contenido de terceros (criterio estructural #149).

const RE_PII = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|\+?\d[\d\s-]{7,}\d/;

type ReferenciaRow = {
  id: string;
  convenio_id: string;
  url: string;
  entidad: string;
  fecha_verificacion: string;
  estado_enlace: string;
  nota: string | null;
  creado_en: Date;
};

function aReferenciaPublica(r: ReferenciaRow) {
  return {
    id: r.id,
    convenio_id: r.convenio_id,
    url: r.url,
    entidad: r.entidad,
    fecha_verificacion: r.fecha_verificacion,
    estado_enlace: r.estado_enlace,
    nota: r.nota ?? undefined,
    creado_en: r.creado_en.toISOString(),
  };
}

// GET /api/convenios/:id/referencias — lectura pública anónima (D3): los
// enlaces institucionales del convenio. 404 honesto si el convenio no
// existe (precedente not_found, R15).
router.get('/:id/referencias', async (req: Request, res: Response) => {
  try {
    const convenio = await prisma.convenios.findUnique({ where: { id: req.params.id }, select: { id: true } });
    if (!convenio) {
      res.status(404).json({ success: false, error: 'convenio no encontrado (honesto, R15 — precedente not_found)' });
      return;
    }
    const rows = (await prisma.convenio_referencias.findMany({
      where: { convenio_id: req.params.id },
      orderBy: [{ fecha_verificacion: 'asc' }, { creado_en: 'asc' }],
    })) as ReferenciaRow[];
    const filas = rows.map(aReferenciaPublica).map((f: any) => {
      ConvenioReferenciaSchema.parse(f);
      return f;
    });
    res.json({
      success: true,
      data: filas,
      count: filas.length,
      meta: { regla: 'D3: enlazar jamás copiar — la plataforma enlaza fuentes institucionales públicas, no ingiere contenido de terceros (criterio estructural #149)' },
    });
  } catch (err) {
    // AUD-06 (#100): el detalle queda server-side, nunca en la respuesta.
    console.error('[convenios] referencias leer:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer las referencias del convenio' });
  }
});

// POST /api/convenios/:id/referencias — alta curada SOLO admin: URL
// institucional pública https, anti-PII estricto (jamás contactos
// personales — Ley 25.326/ADR-027), fecha de verificación no futura (R15),
// idempotencia sha256 → 409, sello convenio.referencia_enlazada con
// rollback (R4/R15).
router.post('/:id/referencias', requireJwt, requireRole('admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ConvenioReferenciaAltaSchema>;
  try {
    parsed = ConvenioReferenciaAltaSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // R15: la fecha de verificación es del alta — jamás futura.
  if (parsed.fecha_verificacion > new Date().toISOString().slice(0, 10)) {
    res.status(400).json({ success: false, error: 'fecha_verificacion no puede ser futura (R15)' });
    return;
  }

  // Compuerta anti-PII: la nota es texto libre acotado — sin correos ni
  // teléfonos (Ley 25.326/ADR-027). La URL es institucional por contrato
  // (https + url absoluta).
  if (parsed.nota && RE_PII.test(parsed.nota)) {
    res.status(400).json({ success: false, error: 'nota con posible dato personal: solo referencias institucionales públicas (Ley 25.326/ADR-027)' });
    return;
  }

  try {
    const convenio = await prisma.convenios.findUnique({ where: { id: req.params.id }, select: { id: true } });
    if (!convenio) {
      res.status(404).json({ success: false, error: 'convenio no encontrado (honesto, R15 — precedente not_found)' });
      return;
    }

    const usuario = res.locals.usuario as { id: string };
    const autor = seudonimo(usuario.id);

    // Idempotencia: misma url+convenio+entidad+fecha = una sola fila (D3:
    // el mismo enlace institucional no se duplica). La URL es UNIQUE global.
    // WP-1.3: hash de contenido sin fecha (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta (D3: el mismo enlace institucional no
    // se duplica).
    const hash = hashContenido(parsed.url + '|' + req.params.id + '|' + parsed.entidad + '|' + parsed.fecha_verificacion);

    const existente = await prisma.convenio_referencias.findUnique({ where: { hash } });
    if (existente) {
      res.status(409).json({ success: false, error: 'referencia ya enlazada (idempotencia por hash — D3: enlazar jamás copiar)' });
      return;
    }

    // WP-1.3: alta y sello 'convenio.referencia_enlazada' en la misma
    // transacción (nucleo.registrar). El payload del sello es NO-PII por
    // construcción: claves de procedencia; el detalle vive en
    // convenio_referencias.
    const r = await registrar({
      escribir: (tx) =>
        tx.convenio_referencias.create({
          data: {
            convenio_id: req.params.id,
            url: parsed.url,
            entidad: parsed.entidad,
            fecha_verificacion: parsed.fecha_verificacion,
            estado_enlace: parsed.estado_enlace,
            nota: parsed.nota ?? null,
            created_by_hash: autor,
            hash,
          },
        }),
      sello: (referencia) => ({
        tipo: 'convenio.referencia_enlazada',
        payload: {
          referencia_id: referencia.id,
          convenio_id: req.params.id,
          entidad: referencia.entidad,
          estado_enlace: referencia.estado_enlace,
          created_by_hash: autor,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera con el findUnique de arriba (P2002 en hash o url UNIQUE):
      // mismo 409 de idempotencia, nada escrito dos veces (la transacción se
      // deshizo sola: sin sello no hay escritura acreditada).
      res.status(409).json({ success: false, error: 'referencia ya enlazada (idempotencia — D3: enlazar jamás copiar)' });
      return;
    }
    const referencia = r.fila;

    const fila = aReferenciaPublica(referencia as ReferenciaRow);
    ConvenioReferenciaSchema.parse(fila);
    res.status(201).json({ success: true, data: fila });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[convenios] crear referencia:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al enlazar la referencia' });
  }
});

export default router;
