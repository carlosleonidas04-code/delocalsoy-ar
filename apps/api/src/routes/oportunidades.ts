import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import {
  OportunidadAltaSchema,
  OportunidadConexionSchema,
  OportunidadEvidenciaValidacionSchema,
  OportunidadEstadoCambioSchema,
  OportunidadEstadoPublicoFiltroSchema,
  OportunidadListadoQuerySchema,
  OportunidadScoringSchema,
  OportunidadTipoSchema,
  SanJuanNodeSlugSchema,
} from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { perdioLaCarrera, responderQueCambio, yaCambio } from '../lib/decision.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 5 · Economía y Decisión,
// ADR-094 D-AR-3): la función local de sello, la de seudónimo y los
// createHash sueltos pasan a nucleo/ (§3 de la especificación).
// registrar() escribe la fila y el sello en la MISMA transacción: sin
// sello no hay escritura acreditada y sin escritura no hay sello
// huérfano (R4/R15) — el deshacer a mano de este archivo se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';
import { sinAutor } from '../lib/fila-publica.js';

/**
 * Dominio oportunidades — NODO-CAPITAL NCAP-R6 (#158): Banco de Potencialidades
 * (Bloque 9 del documento de la DH). Capa de inteligencia territorial
 * participativa: la comunidad registra capacidades, recursos, demandas, vacíos
 * y vínculos; la moderación los recorre por el ciclo de vida. El Banco NO es
 * una lista de deseos ni un CRM — cada oportunidad exige evidencia y estado.
 *
 * Contexto territorial por nodo_key + subnodo_key opcional (provisional,
 * NCAP-R2 #154) — SIN geometría propia: la oportunidad se acredita por
 * territorio declarado, no por un punto inventado (criterio #149/#158).
 *
 * Ciclo de vida (matriz de transiciones): detected → under_review → validated
 * → prioritized → in_development → active → implemented, con paused/discarded/
 * archived laterales. Se publica desde 'validated': lo que nadie revisó, lo
 * descartado y lo archivado los ven quien lo anotó (/api/me/oportunidades) y
 * quien modera (/api/gestion/pendientes).
 *
 * Pseudonimización (Ley 25.326, ADR-027) y anti-PII (ADR-020 cond. 1):
 * mismo criterio que activos/fichas. Sellos oportunidad.propuesta y
 * oportunidad.estado_cambiado en la MISMA transacción (WP-1.3, R4/R15) —
 * nunca un estado persistido sin su evento.
 *
 * NCAP-R6-ext (#165): extensiones sobre la base canónica de #160 —
 * paginación con total en header, resumen /stats/resumen, gate de evidencia
 * (validated/active/implemented exigen evidencia corroborated|reviewed),
 * conexiones entre actores con consentimiento explícito (ADR-027), scoring
 * territorial con método (ADR-035) y territorial_context cor_* v0.1 (#156).
 */
const router: Router = Router();

const ESTADOS_PUBLICADOS: readonly string[] = OportunidadEstadoPublicoFiltroSchema.options;
const PUBLICADA = { in: [...ESTADOS_PUBLICADOS] };
const seLee = (oportunidad: { estado: string } | null): boolean =>
  oportunidad !== null && ESTADOS_PUBLICADOS.includes(oportunidad.estado);

// Matriz de transiciones del ciclo de vida (Bloque 9): la moderación solo
// puede avanzar por el camino declarado — sin saltos ni regresiones libres.
const TRANSICIONES: Record<string, readonly string[]> = {
  detected: ['under_review', 'discarded'],
  under_review: ['validated', 'discarded'],
  validated: ['prioritized', 'paused', 'discarded'],
  prioritized: ['in_development', 'paused', 'discarded'],
  in_development: ['active', 'paused', 'discarded'],
  active: ['implemented', 'paused', 'discarded'],
  implemented: ['archived'],
  paused: ['prioritized', 'in_development', 'discarded'],
  discarded: ['archived'],
  archived: [],
};

// Filas tipadas: el cliente prisma se exporta `any` (patrón mock de pruebas
// en lib/prisma), así que la forma de las filas se declara explícita para que
// la lectura siga chequeada en tsc.
type OportunidadRow = {
  id: string;
  tipo: string;
  titulo: string;
  descripcion: string;
  estado: string;
  nodo_key: string;
  subnodo_key: string | null;
  evidencia: Record<string, unknown>;
  actores: Array<Record<string, unknown>>;
  tags: Array<string>;
  created_by_hash: string;
  hash: string;
  scoring: Record<string, unknown> | null;
  territorial_context: Record<string, unknown> | null;
  created_at: Date;
  updated_at: Date;
};

// NCAP-R6-ext (#165): fila tipada del vínculo entre actores — mismo criterio
// de lectura chequeada que OportunidadRow (el cliente prisma se exporta any).
type ConexionRow = {
  id: string;
  oportunidad_id: string;
  actor_origen: Record<string, unknown>;
  actor_destino: Record<string, unknown>;
  tipo_vinculo: string;
  consentimiento_confirmado: boolean;
  created_by_hash: string;
  hash: string;
  created_at: Date;
};

// POST /api/oportunidades — registro ciudadano autenticado (requireJwt):
// nace 'detected' con evidencia obligatoria (Bloque 9: sin evidencia no hay
// oportunidad, solo una señal).
router.post('/', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof OportunidadAltaSchema>;
  try {
    parsed = OportunidadAltaSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII (ADR-020 cond. 1, Ley 25.326): sobre TODO el texto de autoría
  // humana (título, descripción, evidencia, actores, tags) ANTES de persistir;
  // rechazo genérico, sin eco del valor.
  const pii = detectaPII(JSON.stringify({
    titulo: parsed.titulo,
    descripcion: parsed.descripcion,
    evidencia: parsed.evidencia,
    actores: parsed.actores,
    tags: parsed.tags,
  }));
  if (pii) {
    res.status(400).json({
      error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
    });
    return;
  }

  const usuario = res.locals.usuario as { id: string };
  const autor = seudonimo(usuario.id);
  // Idempotencia (R6): mismo ciudadano + tipo + título + descripción +
  // territorio = una sola oportunidad. El hash único es la compuerta.
  // Mismo texto que armaba la ruta (nucleo.hashContenido): cambia la
  // composición y una oportunidad repetida dejaría de detectarse.
  const hash = hashContenido(usuario.id + '|' + parsed.tipo + '|' + parsed.titulo + '|' + parsed.descripcion + '|' + parsed.nodo_key + '|' + (parsed.subnodo_key ?? ''));

  try {
    const existente = await prisma.oportunidades.findUnique({ where: { hash } });
    if (existente) {
      res.status(200).json({ success: true, data: existente, idempotente: true });
      return;
    }

    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay propuesta acreditada y sin propuesta no hay sello huérfano
    // (R4/R15) — el deshacer manual se retira. Sello del sistema:
    // 'oportunidad.propuesta' sin PII — el payload lleva ids, tipo y estado;
    // el texto del ciudadano vive solo en la oportunidad.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = (await tx.oportunidades.create({
          data: {
            tipo: parsed.tipo,
            titulo: parsed.titulo,
            descripcion: parsed.descripcion,
            estado: 'detected',
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            evidencia: parsed.evidencia as object,
            actores: (parsed.actores ?? []) as object,
            tags: (parsed.tags ?? []) as object,
            territorial_context: (parsed.territorial_context ?? null) as unknown as object,
            created_by_hash: autor,
            hash,
          },
        })) as OportunidadRow;
        return fila;
      },
      sello: (fila) => ({
        tipo: 'oportunidad.propuesta',
        payload: {
          oportunidad_id: fila.id,
          tipo: fila.tipo,
          nodo_key: fila.nodo_key,
          subnodo_key: fila.subnodo_key,
          estado: fila.estado,
          created_by_hash: autor,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera de idempotencia: otro request concurrente creó la misma
      // oportunidad entre el findUnique y el create (P2002 en el hash de la
      // fila o del sello — decisión A3/A4) — responder idempotente.
      const existente = await prisma.oportunidades.findUnique({ where: { hash } });
      if (existente) {
        res.status(200).json({ success: true, data: existente, idempotente: true });
        return;
      }
      console.error('[oportunidades] crear: P2002 inesperado en la transacción');
      res.status(500).json({ success: false, error: 'fallo al crear la oportunidad' });
      return;
    }
    const oportunidad = r.fila as OportunidadRow;

    res.status(201).json({ success: true, data: oportunidad });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[oportunidades] crear:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al crear la oportunidad' });
  }
});

// GET /api/oportunidades — lectura pública y anónima. Filtros opcionales:
// ?estado= (solo los que se publican), ?nodo=, ?tipo=, ?subnodo=,
// ?orden=titulo (sin eso, lo más nuevo primero). Sin recorte espacial: la oportunidad no tiene geometría propia.
router.get('/', async (req: Request, res: Response) => {
  try {
    const estadoCrudo = typeof req.query.estado === 'string' ? req.query.estado : undefined;
    const nodoCrudo = typeof req.query.nodo === 'string' ? req.query.nodo : undefined;
    const tipoCrudo = typeof req.query.tipo === 'string' ? req.query.tipo : undefined;
    const subnodoCrudo = typeof req.query.subnodo === 'string' ? req.query.subnodo : undefined;

    let estado: z.infer<typeof OportunidadEstadoPublicoFiltroSchema> | undefined;
    if (estadoCrudo !== undefined) {
      const parsedEstado = OportunidadEstadoPublicoFiltroSchema.safeParse(estadoCrudo);
      if (!parsedEstado.success) {
        res.status(400).json({ success: false, error: 'estado inválido: solo se publica desde validated', details: parsedEstado.error.issues });
        return;
      }
      estado = parsedEstado.data;
    }

    let nodo: z.infer<typeof SanJuanNodeSlugSchema> | undefined;
    if (nodoCrudo !== undefined) {
      const parsedNodo = SanJuanNodeSlugSchema.safeParse(nodoCrudo);
      if (!parsedNodo.success) {
        res.status(400).json({ success: false, error: 'nodo inválido', details: parsedNodo.error.issues });
        return;
      }
      nodo = parsedNodo.data;
    }

    let tipo: z.infer<typeof OportunidadTipoSchema> | undefined;
    if (tipoCrudo !== undefined) {
      const parsedTipo = OportunidadTipoSchema.safeParse(tipoCrudo);
      if (!parsedTipo.success) {
        res.status(400).json({ success: false, error: 'tipo inválido', details: parsedTipo.error.issues });
        return;
      }
      tipo = parsedTipo.data;
    }

    if (subnodoCrudo !== undefined && subnodoCrudo.length > 60) {
      res.status(400).json({ success: false, error: 'subnodo inválido' });
      return;
    }

    const orden = req.query.orden;
    if (orden !== undefined && orden !== 'titulo') {
      res.status(400).json({ success: false, error: 'orden inválido' });
      return;
    }

    // Paginación (NCAP-R6-ext #165): limit/offset — el body lista, el header
    // cuenta (X-DELocalSoy-Total-Count). Coerce manual (Number) para que un
    // ?limit=abc sea 400 por contrato, no un NaN silencioso.
    const paginacion = OportunidadListadoQuerySchema.safeParse({
      limit: typeof req.query.limit === 'string' && req.query.limit !== '' ? Number(req.query.limit) : undefined,
      offset: typeof req.query.offset === 'string' && req.query.offset !== '' ? Number(req.query.offset) : undefined,
    });
    if (!paginacion.success) {
      res.status(400).json({ success: false, error: 'paginación inválida (limit 1-100, offset ≥ 0)', details: paginacion.error.issues });
      return;
    }
    const { limit, offset } = paginacion.data;

    const where = {
      estado: estado !== undefined ? estado : PUBLICADA,
      ...(nodo !== undefined ? { nodo_key: nodo } : {}),
      ...(tipo !== undefined ? { tipo } : {}),
      ...(subnodoCrudo !== undefined ? { subnodo_key: subnodoCrudo } : {}),
    };

    const [oportunidades, total] = await Promise.all([
      prisma.oportunidades.findMany({
        where,
        orderBy: orden === 'titulo' ? [{ titulo: 'asc' }, { id: 'asc' }] : [{ created_at: 'desc' }, { id: 'asc' }],
        take: limit,
        skip: offset,
      }),
      prisma.oportunidades.count({ where }),
    ]);
    const filas = oportunidades as OportunidadRow[];

    // NCAP-R6-ext #165: total de la consulta en el header.
    res.setHeader('X-DELocalSoy-Total-Count', String(total));
    res.json({ success: true, data: filas.map(sinAutor), count: filas.length, total });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[oportunidades] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener oportunidades' });
  }
});

// GET /api/oportunidades/stats/resumen — métricas de resumen del Banco de
// Potencialidades (NCAP-R6-ext #165): totales por estado y por tipo sobre lo
// PUBLICADO (desde 'validated') + tasa de corroboración de evidencia.
// R5/ADR-035: la tasa es cobertura de registros corroborados sobre el total
// publicado — NUNCA un "estado del territorio".
// ORDEN: debe declararse ANTES de GET /:id o Express la captura como id.
// GET /api/oportunidades/stats/resumen — dashboard público (NCAP-R6-ext
// #165). M1-S3 (#485, épica #459): ADR-048/049 — extensión honesta (0 rutas
// nuevas) con agregados k-anónimos por_subnodo (gate ≥5, ADR-069: lo que no
// alcanza el gate se consolida en insuficiente_datos, jamás se expone el
// conteo chico — null ≠ 0) y contexto territorial con corredores cor_*
// RATIFICADOS (status 'validated' del vocabulario CorredorStatusSchema —
// 'candidate'/'mapped' son hipótesis de diseño DH, nunca traza oficial,
// R15). Orden alfabético por subnodo/corredor — JAMÁS por cantidad: un
// dashboard que ordene por conteo sería un ranking (R5/ADR-036). Rige la
// regla del scoring social (M1-S2 #486, FORMULA_SOCIAL v1 — ADR-047): todo
// agregado público exige gate k≥5 (ADR-069). Solo lectura: sin sellos ni
// escritura (no hay acto que sellar).
router.get('/stats/resumen', async (req: Request, res: Response) => {
  try {
    const dondePublicado = { estado: PUBLICADA };
    const GATE_K = 5;
    const [porEstadoRows, porTipoRows, total, corroboradas, revisadas, porSubnodoRows, corredoresRatificados] = await Promise.all([
      prisma.oportunidades.groupBy({ by: ['estado'], where: dondePublicado, _count: { _all: true } }),
      prisma.oportunidades.groupBy({ by: ['tipo'], where: dondePublicado, _count: { _all: true } }),
      prisma.oportunidades.count({ where: dondePublicado }),
      prisma.oportunidades.count({ where: { ...dondePublicado, evidencia: { path: ['validationStatus'], equals: 'corroborated' } } }),
      prisma.oportunidades.count({ where: { ...dondePublicado, evidencia: { path: ['validationStatus'], equals: 'reviewed' } } }),
      prisma.oportunidades.groupBy({ by: ['nodo_key', 'subnodo_key'], where: { ...dondePublicado, subnodo_key: { not: null } }, _count: { _all: true } }),
      prisma.corredores.findMany({ where: { status: 'validated' }, orderBy: { key: 'asc' }, take: 200 }),
    ]);
    const porEstado: Record<string, number> = {};
    for (const fila of porEstadoRows) porEstado[fila.estado] = fila._count._all;
    const porTipo: Record<string, number> = {};
    for (const fila of porTipoRows) porTipo[fila.tipo] = fila._count._all;

    // k-anonimato ≥5 (ADR-069): solo subnodos con ≥5 oportunidades publicadas;
    // el resto se consolida HONESTO en insuficiente_datos (null ≠ 0 — R15).
    const porSubnodoOrdenado = [...porSubnodoRows].sort((a: any, b: any) =>
      (a.nodo_key + '|' + (a.subnodo_key ?? '')).localeCompare(b.nodo_key + '|' + (b.subnodo_key ?? '')),
    );
    const por_subnodo: Array<{ nodo_key: string; subnodo_key: string; oportunidades: number }> = [];
    let insuficiente_datos = 0;
    for (const fila of porSubnodoOrdenado) {
      if (fila._count._all >= GATE_K) {
        por_subnodo.push({ nodo_key: fila.nodo_key, subnodo_key: fila.subnodo_key as string, oportunidades: fila._count._all });
      } else {
        insuficiente_datos += fila._count._all;
      }
    }

    // Contexto territorial (ADR-049): corredores cor_* RATIFICADOS
    // ('validated') cuyo grafo de segmentos toca algún subnodo con agregado
    // publicado (≥5). El vínculo es información del corredor (ya pública en
    // /api/corredores), jamás del conteo de oportunidades debajo del gate.
    const subnodosConGate = new Set(por_subnodo.map((p: any) => p.subnodo_key));
    let corredores_vinculados: Array<{ key: string; label: string; nodo_key: string; status: string }> = [];
    if (subnodosConGate.size > 0 && corredoresRatificados.length > 0) {
      const segmentos = (await prisma.corredor_segmentos.findMany({
        where: { corredor_id: { in: corredoresRatificados.map((c: any) => c.id) } },
      })) as Array<{ corredor_id: string; from_tipo: string; from_key: string; to_tipo: string; to_key: string }>;
      const tocaSubnodo = new Set<string>();
      for (const seg of segmentos) {
        if (seg.from_tipo === 'subnodo' && subnodosConGate.has(seg.from_key)) tocaSubnodo.add(seg.corredor_id);
        if (seg.to_tipo === 'subnodo' && subnodosConGate.has(seg.to_key)) tocaSubnodo.add(seg.corredor_id);
      }
      corredores_vinculados = corredoresRatificados
        .filter((c: any) => tocaSubnodo.has(c.id))
        .map((c: any) => ({ key: c.key, label: c.label, nodo_key: c.nodo_key, status: c.status }));
    }

    res.json({
      success: true,
      data: {
        total_publicado: total,
        por_estado: porEstado,
        por_tipo: porTipo,
        evidencia: {
          corroboradas,
          revisadas,
          tasa_corroboracion: total > 0 ? (corroboradas + revisadas) / total : 0,
        },
        // M1-S3 (#485 — ADR-048/049): agregados k-anónimos + corredores ratificados.
        por_subnodo,
        insuficiente_datos,
        corredores_vinculados,
      },
    });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[oportunidades] resumen:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener el resumen' });
  }
});

// GET /api/oportunidades/:id — ficha pública anónima. Lo que no está publicado
// no existe para la lectura pública (R15).
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const oportunidad = await prisma.oportunidades.findUnique({ where: { id: req.params.id } });
    if (!seLee(oportunidad)) {
      res.status(404).json({ success: false, error: 'oportunidad no encontrada' });
      return;
    }
    res.json({ success: true, data: sinAutor(oportunidad) });
  } catch (err) {
    console.error('[oportunidades] detalle:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener la oportunidad' });
  }
});

// GET /api/oportunidades/:id/conexiones — vínculos públicos entre actores de
// una oportunidad publicada.
router.get('/:id/conexiones', async (req: Request, res: Response) => {
  try {
    const oportunidad = await prisma.oportunidades.findUnique({ where: { id: req.params.id } });
    if (!seLee(oportunidad)) {
      res.status(404).json({ success: false, error: 'oportunidad no encontrada' });
      return;
    }
    const conexiones = (await prisma.oportunidad_conexiones.findMany({
      where: { oportunidad_id: req.params.id },
      orderBy: { created_at: 'desc' },
    })) as ConexionRow[];
    res.json({ success: true, data: conexiones.map(sinAutor), count: conexiones.length });
  } catch (err) {
    console.error('[oportunidades] listar conexiones:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener las conexiones' });
  }
});

// POST /api/oportunidades/:id/conexiones — vínculo oferta/demanda entre
// actores de una oportunidad con consentimiento explícito obligatorio
// (NCAP-R6-ext #165; ADR-027, Ley 25.326: el refine del contrato hace
// imposible default(true) — sin consentimiento no hay vínculo). Sello
// oportunidad.conexion_creada en la MISMA transacción (WP-1.3); idempotencia por hash.
router.post('/:id/conexiones', requireJwt, async (req: Request, res: Response) => {
  const id = req.params.id;

  let parsed: z.infer<typeof OportunidadConexionSchema>;
  try {
    parsed = OportunidadConexionSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII sobre TODO el texto de autoría humana (ADR-020 cond. 1).
  const pii = detectaPII(JSON.stringify(parsed));
  if (pii) {
    res.status(400).json({
      error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
    });
    return;
  }

  const usuario = res.locals.usuario as { id: string };
  const autor = seudonimo(usuario.id);
  // Idempotencia (R6): mismo ciudadano + oportunidad + actores + tipo = un
  // solo vínculo. El hash único es la compuerta. Mismo texto que armaba la
  // ruta (nucleo.hashContenido): cambia la composición y un vínculo
  // repetido dejaría de detectarse.
  const hash = hashContenido(id + '|' + parsed.actor_origen.role + '|' + (parsed.actor_origen.name ?? '') + '|' + parsed.actor_destino.role + '|' + (parsed.actor_destino.name ?? '') + '|' + parsed.tipo_vinculo + '|' + usuario.id);

  try {
    const oportunidad = await prisma.oportunidades.findUnique({ where: { id } });
    // Se conecta lo publicado, o lo propio aunque todavía no lo revisaron.
    const propia = oportunidad?.created_by_hash === autor && oportunidad?.estado !== 'discarded';
    if (!seLee(oportunidad) && !propia) {
      res.status(404).json({ success: false, error: 'oportunidad no encontrada' });
      return;
    }

    const existente = await prisma.oportunidad_conexiones.findUnique({ where: { hash } });
    if (existente) {
      res.status(200).json({ success: true, data: existente, idempotente: true });
      return;
    }

    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay vínculo acreditado y sin vínculo no hay sello huérfano
    // (R4/R15) — el deshacer manual se retira.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = (await tx.oportunidad_conexiones.create({
          data: {
            oportunidad_id: id,
            actor_origen: parsed.actor_origen as object,
            actor_destino: parsed.actor_destino as object,
            tipo_vinculo: parsed.tipo_vinculo,
            consentimiento_confirmado: true,
            created_by_hash: autor,
            hash,
          },
        })) as ConexionRow;
        return fila;
      },
      sello: (fila) => ({
        tipo: 'oportunidad.conexion_creada',
        payload: {
          conexion_id: fila.id,
          oportunidad_id: id,
          tipo_vinculo: parsed.tipo_vinculo,
          consentimiento_confirmado: true,
          created_by_hash: autor,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera de idempotencia (P2002 en el hash de la fila o del sello —
      // decisión A3/A4): responder idempotente.
      const existente = await prisma.oportunidad_conexiones.findUnique({ where: { hash } });
      if (existente) {
        res.status(200).json({ success: true, data: existente, idempotente: true });
        return;
      }
      console.error('[oportunidades] crear conexión: P2002 inesperado en la transacción');
      res.status(500).json({ success: false, error: 'fallo al crear la conexión' });
      return;
    }
    const conexion = r.fila as ConexionRow;

    res.status(201).json({ success: true, data: conexion });
  } catch (err) {
    console.error('[oportunidades] crear conexión:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al crear la conexión' });
  }
});

// PATCH /api/oportunidades/:id/evidencia — veredicto de moderación sobre la
// evidencia (NCAP-R6-ext #165): corroborated|reviewed habilitan el gate de
// estados acreditados. 'pending' es el default honesto del alta — el autor
// nunca auto-corrobora (R15). Sello oportunidad.evidencia_validada en la
// MISMA transacción (WP-1.3): sin sello no hay veredicto acreditado.
router.patch('/:id/evidencia', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const id = req.params.id;

  let parsed: z.infer<typeof OportunidadEvidenciaValidacionSchema>;
  try {
    parsed = OportunidadEvidenciaValidacionSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII sobre el motivo (ADR-020 cond. 1): mismo criterio que el alta.
  if (parsed.motivo != null) {
    const pii = detectaPII(parsed.motivo);
    if (pii) {
      res.status(400).json({
        error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
      });
      return;
    }
  }

  try {
    const existente = await prisma.oportunidades.findUnique({ where: { id } });
    if (existente && yaCambio(res, parsed.desde, existente.estado)) return;
    if (!existente || existente.estado === 'discarded') {
      res.status(404).json({ success: false, error: 'oportunidad no encontrada' });
      return;
    }
    const evidenciaPrevia = (existente.evidencia ?? {}) as Record<string, unknown>;
    // Desde la bandeja solo se ofrece sin revisar: si ya tiene veredicto, lo dio otra persona.
    if (parsed.desde !== undefined && ['corroborated', 'reviewed'].includes(String(evidenciaPrevia.validationStatus))) {
      responderQueCambio(res);
      return;
    }
    const evidenciaNueva = { ...evidenciaPrevia, validationStatus: parsed.validationStatus };

    const moderadorHash = seudonimo((res.locals.usuario as { id: string }).id);
    // WP-1.3: veredicto y sello 'oportunidad.evidencia_validada' en la misma
    // transacción (nucleo.registrar): sin sello no hay veredicto acreditado
    // y sin veredicto no hay sello huérfano (R4/R15) — el revert manual se
    // retira (update devuelve la fila actualizada).
    const r = await registrar({
      escribir: async (tx) => {
        const actualizada = (await tx.oportunidades.update({
          where: { id, estado: existente.estado, evidencia: { equals: existente.evidencia as object } },
          data: { evidencia: evidenciaNueva },
        })) as OportunidadRow;
        return actualizada;
      },
      sello: () => ({
        tipo: 'oportunidad.evidencia_validada',
        payload: {
          oportunidad_id: id,
          validation_status: parsed.validationStatus,
          motivo: parsed.motivo ?? null,
          moderador_hash: moderadorHash,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // El veredicto no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1)
      // — mismo 500 del catch externo, con la transacción deshecha.
      console.error('[oportunidades] validar evidencia: P2002 inesperado en la transacción');
      res.status(500).json({ success: false, error: 'fallo al validar la evidencia' });
      return;
    }
    const actualizada = r.fila as OportunidadRow;

    res.json({ success: true, data: actualizada });
  } catch (err) {
    if (perdioLaCarrera(res, err)) return;
    console.error('[oportunidades] validar evidencia:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al validar la evidencia' });
  }
});

// PATCH /api/oportunidades/:id/scoring — interpretación territorial declarada
// por moderación (NCAP-R6-ext #165, ADR-035): niveles cualitativos CON método
// y fuente — nunca un puntaje "del territorio". Sello
// oportunidad.scoring_declarado en la MISMA transacción (WP-1.3).
router.patch('/:id/scoring', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const id = req.params.id;

  let parsed: z.infer<typeof OportunidadScoringSchema>;
  try {
    parsed = OportunidadScoringSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII sobre TODO el payload (ADR-020 cond. 1).
  const pii = detectaPII(JSON.stringify(parsed));
  if (pii) {
    res.status(400).json({
      error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
    });
    return;
  }

  try {
    const existente = await prisma.oportunidades.findUnique({ where: { id } });
    if (!existente || existente.estado === 'discarded') {
      res.status(404).json({ success: false, error: 'oportunidad no encontrada' });
      return;
    }
    const moderadorHash = seudonimo((res.locals.usuario as { id: string }).id);
    // WP-1.3: scoring y sello 'oportunidad.scoring_declarado' en la misma
    // transacción (nucleo.registrar): sin sello no hay scoring acreditado
    // y sin scoring no hay sello huérfano (R4/R15) — el revert manual se
    // retira (update devuelve la fila actualizada).
    const r = await registrar({
      escribir: async (tx) => {
        const actualizada = (await tx.oportunidades.update({
          where: { id },
          data: { scoring: parsed as object },
        })) as OportunidadRow;
        return actualizada;
      },
      sello: () => ({
        tipo: 'oportunidad.scoring_declarado',
        payload: {
          oportunidad_id: id,
          territorial_impact: parsed.territorial_impact,
          feasibility: parsed.feasibility,
          urgency: parsed.urgency,
          moderador_hash: moderadorHash,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // El scoring no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1)
      // — mismo 500 del catch externo, con la transacción deshecha.
      console.error('[oportunidades] declarar scoring: P2002 inesperado en la transacción');
      res.status(500).json({ success: false, error: 'fallo al declarar el scoring' });
      return;
    }
    const actualizada = r.fila as OportunidadRow;

    res.json({ success: true, data: actualizada });
  } catch (err) {
    console.error('[oportunidades] declarar scoring:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar el scoring' });
  }
});

// PATCH /api/oportunidades/:id/estado — moderación (R6): solo moderador|admin,
// respetando la matriz de transiciones del ciclo de vida (sin saltos).
router.patch('/:id/estado', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const id = req.params.id;

  let parsed: z.infer<typeof OportunidadEstadoCambioSchema>;
  try {
    parsed = OportunidadEstadoCambioSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII sobre el motivo (ADR-020 cond. 1): mismo criterio que la ingesta.
  if (parsed.motivo != null) {
    const pii = detectaPII(parsed.motivo);
    if (pii) {
      res.status(400).json({
        error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
      });
      return;
    }
  }

  try {
    const existente = await prisma.oportunidades.findUnique({ where: { id } });
    if (!existente) {
      res.status(404).json({ success: false, error: 'oportunidad no encontrada' });
      return;
    }
    if (existente.estado === parsed.estado) {
      res.status(409).json({ success: false, error: "la oportunidad ya está en estado '" + parsed.estado + "'" });
      return;
    }
    if (yaCambio(res, parsed.desde, existente.estado)) return;
    const permitidas = TRANSICIONES[existente.estado] ?? [];
    if (!permitidas.includes(parsed.estado)) {
      res.status(400).json({
        success: false,
        error: "transición inválida: '" + existente.estado + "' → '" + parsed.estado + "' (ciclo de vida Bloque 9)",
      });
      return;
    }

    // Gate de evidencia (NCAP-R6-ext #165, refuerzo de R15 sobre la matriz):
    // avanzar a un estado acreditado exige evidencia corroborada o revisada
    // por moderación — sin veredicto, el avance es un salto epistémico.
    if (['validated', 'active', 'implemented'].includes(parsed.estado)) {
      const evidencia = (existente.evidencia ?? {}) as Record<string, unknown>;
      const validationStatus = typeof evidencia.validationStatus === 'string' ? evidencia.validationStatus : 'pending';
      if (validationStatus !== 'corroborated' && validationStatus !== 'reviewed') {
        res.status(400).json({
          success: false,
          error:
            "gate de evidencia (Bloque 9): avanzar a '" + parsed.estado +
            "' exige evidencia corroborated|reviewed — la evidencia está '" + validationStatus +
            "'. Validar con PATCH /api/oportunidades/" + id + "/evidencia.",
        });
        return;
      }
    }

    const moderadorHash = seudonimo((res.locals.usuario as { id: string }).id);
    // WP-1.3: transición y sello 'oportunidad.estado_cambiado' en la misma
    // transacción (nucleo.registrar): sin sello no hay transición acreditada
    // y sin transición no hay sello huérfano (R4/R15) — el revert manual se
    // retira (update devuelve la fila actualizada).
    const r = await registrar({
      escribir: async (tx) => {
        const actualizada = (await tx.oportunidades.update({
          where: { id, estado: existente.estado },
          data: { estado: parsed.estado },
        })) as OportunidadRow;
        return actualizada;
      },
      sello: () => ({
        tipo: 'oportunidad.estado_cambiado',
        payload: {
          oportunidad_id: id,
          estado_anterior: existente.estado,
          estado: parsed.estado,
          motivo: parsed.motivo ?? null,
          moderador_hash: moderadorHash,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // La transición no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1)
      // — mismo 500 del catch externo, con la transacción deshecha.
      console.error('[oportunidades] cambiar estado: P2002 inesperado en la transacción');
      res.status(500).json({ success: false, error: 'fallo al cambiar el estado' });
      return;
    }
    const actualizada = r.fila as OportunidadRow;

    res.json({ success: true, data: actualizada });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    if (perdioLaCarrera(res, err)) return;
    console.error('[oportunidades] cambiar estado:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al cambiar el estado' });
  }
});

export default router;
