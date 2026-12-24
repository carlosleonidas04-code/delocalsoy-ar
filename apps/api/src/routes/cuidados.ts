import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { CuidadoDemandaAltaSchema, CuidadoOfertaAltaSchema, CuidadoOfertaEstadoCambioSchema, CuidadoPerfilAltaSchema, INDICE_ACOGIDA_V0, VinculoEvaluacionSchema, VinculoPropuestaSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 3 · Red y Economía, ADR-094
// D-AR-3): la función local de seudónimo y los createHash sueltos pasan
// a nucleo/ (§3 de la especificación). registrar() escribe la fila y el
// sello en la MISMA transacción: sin sello no hay escritura acreditada
// y sin escritura no hay sello huérfano (R4/R15) — los deshaceres a
// mano de este archivo se retiran.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Plataforma Social León XIV — M4-S1 (#491, épica #459): dominio cuidados
 * (ADR-050/D10) + perfil funcional SIN diagnóstico (ADR-051/D11).
 *
 * POST /api/cuidados/perfil           — alta con sesión, anti-PII server-side
 *                                       (ADR-027) ANTES de persistir y sin eco,
 *                                       idempotencia sha256 → 409, sello
 *                                       social.perfil_cuidados_declarado SIN PII,
 *                                       fila y sello en la misma transacción (WP-1.3).
 * GET  /api/cuidados/perfil/agregado  — agregado público k-anónimo por categoría
 *                                       de apoyo (ADR-069: gate ≥5; debajo la
 *                                       fila NO se publica y se cuenta en
 *                                       insuficiente_datos — null ≠ 0, R15).
 *
 * ADR-051: el perfil funcional NUNCA lleva diagnóstico ni datos de salud
 * (Ley 25.326: dato sensible): el contrato .strict() rechaza campos ajenos
 * y el enum de categorías es cerrado y funcional. Sin FKs cross-dominio
 * (ECO-1): titular_hash es pseudónimo sha256(32), jamás FK a usuarios.
 * Sin geometría: solo nodo/subnodo textual (patrón hogares, ADR-042).
 */
const router: Router = Router();

const GATE_K = 5;

// WP-1.3: el seudónimo vive en nucleo/ (mismo formato que la función
// local de este archivo; el WP-1.1 lo acredita con pruebas de
// compatibilidad). La publicación al stream la hace registrar() después
// del commit, fail-open (ADR-032).

router.post('/perfil', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof CuidadoPerfilAltaSchema>;
  try {
    parsed = CuidadoPerfilAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }

  try {
    const session = res.locals.usuario as { id: string };
    const titular = seudonimo(session.id);
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta.
    const hash = hashContenido(
      'social.perfil_cuidados_declarado|' +
        JSON.stringify({
          nodo_key: parsed.nodo_key,
          subnodo_key: parsed.subnodo_key ?? null,
          categorias_apoyo: parsed.categorias_apoyo,
          descripcion: parsed.descripcion ?? null,
        }) +
        '|' +
        titular,
    );

    // WP-1.3: alta y sello 'social.perfil_cuidados_declarado' en la misma
    // transacción (nucleo.registrar): sin sello no hay perfil acreditado y
    // sin perfil no hay sello huérfano (R4/R15) — el deshacer manual se
    // retira. El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: (tx) =>
        tx.cuidado_perfiles.create({
          data: {
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            categorias_apoyo: parsed.categorias_apoyo as unknown as object,
            descripcion: parsed.descripcion ?? null,
            estado: 'activo',
            titular_hash: titular,
            created_by_hash: titular,
            hash,
          },
        }),
      sello: (perfil) => ({
        tipo: 'social.perfil_cuidados_declarado',
        payload: { perfil_id: perfil.id, nodo_key: perfil.nodo_key, subnodo_key: perfil.subnodo_key, created_by_hash: titular },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único del perfil es la compuerta de idempotencia: un P2002
      // (en el hash del dominio o del sello) es el reintento del mismo
      // perfil — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'el perfil ya fue declarado (idempotencia sha256)' });
      return;
    }
    const perfil = r.fila;

    res.status(201).json({ success: true, data: { id: perfil.id, nodo_key: perfil.nodo_key, subnodo_key: perfil.subnodo_key, estado: perfil.estado, created_at: perfil.created_at } });
  } catch (err) {
    console.error('[cuidados] alta perfil:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar el perfil de cuidados' });
  }
});

// GET /perfil/agregado — público k-anónimo por categoría (ADR-069: gate ≥5 →
// debajo, insuficiente_datos; jamás 0 maquillado, R15). El perfil individual
// JAMÁS se lista: la demanda de cuidados no se expone persona por persona.
// Orden alfabético anti-ranking (R5/ADR-036).
router.get('/perfil/agregado', async (_req: Request, res: Response) => {
  try {
    const rows = (await prisma.cuidado_perfiles.findMany({
      where: { estado: 'activo' },
      select: { categorias_apoyo: true },
      take: 5000,
    })) as Array<{ categorias_apoyo: unknown }>;
    const conteo = new Map<string, number>();
    let total = 0;
    for (const r of rows) {
      total += 1;
      const cats = Array.isArray(r.categorias_apoyo) ? (r.categorias_apoyo as string[]) : [];
      for (const c of cats) conteo.set(c, (conteo.get(c) ?? 0) + 1);
    }
    const por_categoria: Array<{ categoria: string; perfiles: number }> = [];
    let insuficiente = 0;
    for (const [categoria, n] of conteo) {
      if (n >= GATE_K) por_categoria.push({ categoria, perfiles: n });
      else insuficiente += 1; // categoría bajo el gate: se declara, jamás se publica
    }
    por_categoria.sort((a: any, b: any) => a.categoria.localeCompare(b.categoria)); // alfabético anti-ranking (R5/ADR-036)
    res.json({ success: true, data: { total, por_categoria, insuficiente_datos: insuficiente } });
  } catch (err) {
    console.error('[cuidados] agregado perfil:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al calcular el agregado de perfiles de cuidados' });
  }
});


// ─── M4-S2 (#489, épica #459): cuidado_ofertas federadas (ADR-052/D12) ───
// GET  /ofertas            — lectura PÚBLICA honesta: filtros categoria/nodo,
//                            orden DECLARADO anti-ranking (cronológico por
//                            publicación, jamás score — R5/ADR-036).
// POST /ofertas            — alta con sesión: valida que el actor exista y NO
//                            sea persona (la oferta es de una organización/
//                            cooperativa/institución — ADR-041/052), nodo del
//                            actor, referencia externa ENLAZADA (400 si no
//                            existe — jamás se copia, DL-7/C15), anti-PII sin
//                            eco, idempotencia sha256 → 409, sello
//                            social.cuidado_oferta_publicada + rollback.
// GET  /ofertas/:id        — ficha pública anónima; 404 honesto sin eco.
// POST /ofertas/:id/estado — SOLO quien publicó (403 si no): 'saturada' y
//                            'pausada' SE DECLARAN (R15, jamás se calculan);
//                            sello social.cuidado_oferta_estado + rollback.

type OfertaRow = {
  id: string;
  actor_social_id: string;
  nodo_key: string;
  subnodo_key: string | null;
  categoria: string;
  modalidad: string;
  cupo_declarado: number | null;
  formacion_acreditada: boolean;
  formacion_fuente: string | null;
  referencia_externa_id: string | null;
  estado: string;
  descripcion: string | null;
  created_at: Date;
};

function filaOfertaPublica(o: OfertaRow) {
  return {
    id: o.id,
    actor_social_id: o.actor_social_id,
    nodo_key: o.nodo_key,
    subnodo_key: o.subnodo_key,
    categoria: o.categoria,
    modalidad: o.modalidad,
    cupo_declarado: o.cupo_declarado,
    formacion_acreditada: o.formacion_acreditada,
    formacion_fuente: o.formacion_fuente,
    referencia_externa_id: o.referencia_externa_id,
    estado: o.estado,
    descripcion: o.descripcion,
    created_at: o.created_at,
  };
}

// GET /ofertas — público. Orden DECLARADO anti-ranking: cronológico por publicación.
router.get('/ofertas', async (req: Request, res: Response) => {
  try {
    const categoria = typeof req.query.categoria === 'string' ? req.query.categoria : undefined;
    const nodo = typeof req.query.nodo === 'string' ? req.query.nodo : undefined;
    const where: Record<string, unknown> = {};
    if (categoria) where.categoria = categoria;
    if (nodo) where.nodo_key = nodo;
    const rows = (await prisma.cuidado_ofertas.findMany({
      where,
      orderBy: { created_at: 'asc' },
      take: 200,
    })) as OfertaRow[];
    res.json({ success: true, data: rows.map(filaOfertaPublica), count: rows.length });
  } catch (err) {
    console.error('[cuidados] listar ofertas:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al listar las ofertas de cuidado' });
  }
});

// POST /ofertas — alta con sesión (ciudadano+). La oferta es de un actor
// no-persona (ADR-041/052); el nodo es el del actor; la referencia externa
// se ENLAZA, jamás se copia (DL-7/C15).
router.post('/ofertas', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof CuidadoOfertaAltaSchema>;
  try {
    parsed = CuidadoOfertaAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }

  try {
    const actor = await prisma.actores_sociales.findUnique({ where: { id: parsed.actor_social_id } });
    if (!actor) {
      res.status(404).json({ success: false, error: 'actor social inexistente' });
      return;
    }
    if (actor.tipo === 'persona') {
      res.status(400).json({ success: false, error: 'la oferta es de una organización, cooperativa o institución: la mediación de personas es bilateral (ADR-041/052)' });
      return;
    }
    if (actor.nodo_key !== parsed.nodo_key) {
      res.status(400).json({ success: false, error: 'la oferta se publica en el nodo del actor' });
      return;
    }
    if (parsed.referencia_externa_id) {
      const ref = await prisma.referencias_externas.findUnique({ where: { id: parsed.referencia_externa_id } });
      if (!ref) {
        res.status(400).json({ success: false, error: 'referencia externa inexistente: la oferta ENLAZA una referencia registrada, jamás la copia (DL-7/C15)' });
        return;
      }
    }

    const session = res.locals.usuario as { id: string };
    const autor = seudonimo(session.id);
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta.
    const hash = hashContenido(
      'social.cuidado_oferta_publicada|' +
        JSON.stringify({
          actor_social_id: parsed.actor_social_id,
          nodo_key: parsed.nodo_key,
          subnodo_key: parsed.subnodo_key ?? null,
          categoria: parsed.categoria,
          modalidad: parsed.modalidad,
          cupo_declarado: parsed.cupo_declarado ?? null,
          formacion_acreditada: parsed.formacion_acreditada ?? false,
          formacion_fuente: parsed.formacion_fuente ?? null,
          referencia_externa_id: parsed.referencia_externa_id ?? null,
          descripcion: parsed.descripcion ?? null,
        }) +
        '|' +
        autor,
    );

    // WP-1.3: alta y sello 'social.cuidado_oferta_publicada' en la misma
    // transacción (nucleo.registrar): sin sello no hay oferta acreditada y
    // sin oferta no hay sello huérfano (R4/R15) — el deshacer manual se
    // retira. El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const oferta = (await tx.cuidado_ofertas.create({
          data: {
            actor_social_id: parsed.actor_social_id,
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            categoria: parsed.categoria,
            modalidad: parsed.modalidad,
            cupo_declarado: parsed.cupo_declarado ?? null,
            formacion_acreditada: parsed.formacion_acreditada ?? false,
            formacion_fuente: parsed.formacion_fuente ?? null,
            referencia_externa_id: parsed.referencia_externa_id ?? null,
            estado: 'activa',
            descripcion: parsed.descripcion ?? null,
            created_by_hash: autor,
            hash,
          },
        })) as OfertaRow;
        return oferta;
      },
      sello: (oferta) => ({
        tipo: 'social.cuidado_oferta_publicada',
        payload: { oferta_id: oferta.id, actor_social_id: oferta.actor_social_id, nodo_key: oferta.nodo_key, categoria: oferta.categoria, created_by_hash: autor },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único de la oferta es la compuerta de idempotencia: un
      // P2002 (en el hash del dominio o del sello) es el reintento de la
      // misma oferta — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'la oferta ya fue publicada (idempotencia sha256)' });
      return;
    }
    const oferta = r.fila;

    res.status(201).json({ success: true, data: filaOfertaPublica(oferta) });
  } catch (err) {
    console.error('[cuidados] alta oferta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al publicar la oferta de cuidado' });
  }
});

// GET /ofertas/:id — ficha pública anónima; 404 honesto sin eco.
router.get('/ofertas/:id', async (req: Request, res: Response) => {
  try {
    const o = (await prisma.cuidado_ofertas.findUnique({ where: { id: String(req.params.id) } })) as OfertaRow | null;
    if (!o) {
      res.status(404).json({ success: false, error: 'oferta inexistente' });
      return;
    }
    res.json({ success: true, data: filaOfertaPublica(o) });
  } catch (err) {
    console.error('[cuidados] ficha oferta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer la oferta de cuidado' });
  }
});

// POST /ofertas/:id/estado — SOLO quien publicó (403 si no): 'saturada' y
// 'pausada' SE DECLARAN (R15), jamás se calculan ni se infieren.
router.post('/ofertas/:id/estado', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof CuidadoOfertaEstadoCambioSchema>;
  try {
    parsed = CuidadoOfertaEstadoCambioSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }
  try {
    const o = await prisma.cuidado_ofertas.findUnique({ where: { id: String(req.params.id) } });
    if (!o) {
      res.status(404).json({ success: false, error: 'oferta inexistente' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    const autor = seudonimo(session.id);
    if (o.created_by_hash !== autor) {
      res.status(403).json({ success: false, error: 'solo quien publicó la oferta puede declarar su estado' });
      return;
    }
    const previo = o.estado;
    // WP-1.3: transición y sello 'social.cuidado_oferta_estado' en la misma
    // transacción (nucleo.registrar): sin sello no hay cambio acreditado y
    // sin cambio no hay sello huérfano (R4/R15) — el revert manual se
    // retira. El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizada = (await tx.cuidado_ofertas.update({ where: { id: o.id }, data: { estado: parsed.estado } })) as OfertaRow;
        return actualizada;
      },
      sello: () => ({
        tipo: 'social.cuidado_oferta_estado',
        payload: { oferta_id: o.id, estado_previo: previo, estado_nuevo: parsed.estado, created_by_hash: autor },
      }),
    });
    if (r.estado === 'duplicado') {
      // La transición no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del catch externo, con la transacción deshecha.
      console.error('[cuidados] estado oferta: P2002 inesperado en la transición');
      res.status(500).json({ success: false, error: 'fallo al actualizar el estado de la oferta' });
      return;
    }
    const actualizada = r.fila;
    res.json({ success: true, data: filaOfertaPublica(actualizada) });
  } catch (err) {
    console.error('[cuidados] estado oferta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al actualizar el estado de la oferta' });
  }
});


// ─── M4-S3 (#490, épica #459): cuidado_demandas (ADR-051/D11, CDPD art.12) ───
// POST /demandas          — declaración con sesión: consentimiento_confirmado
//                           LITERAL true (la persona declara SU propia
//                           necesidad, con apoyo si lo necesita); anti-PII
//                           sin eco; idempotencia sha256 → 409; sello
//                           social.cuidado_demanda_declarada + rollback.
// GET  /demandas/agregado — público SOLO agregado k-anónimo (ADR-069, k≥5):
//                           por categoría y por nodo, con gate honesto
//                           (k<5 → suficiente:false y SIN parciales).
//                           JAMÁS listado individual: no existe GET
//                           /demandas ni ficha por id (visibilidad
//                           restringida — CDPD art.12).

type DemandaRow = {
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  categoria: string;
  modalidad: string | null;
  consentimiento_confirmado: boolean;
  descripcion: string | null;
  created_by_hash: string;
  created_at: Date;
};

router.post('/demandas', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof CuidadoDemandaAltaSchema>;
  try {
    parsed = CuidadoDemandaAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: el consentimiento confirmado es obligatorio (CDPD art.12)', details: error.issues });
      return;
    }
    throw error;
  }

  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }

  try {
    const session = res.locals.usuario as { id: string };
    const autor = seudonimo(session.id);
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta.
    const hash = hashContenido(
      'social.cuidado_demanda_declarada|' +
        JSON.stringify({
          nodo_key: parsed.nodo_key,
          subnodo_key: parsed.subnodo_key ?? null,
          categoria: parsed.categoria,
          modalidad: parsed.modalidad ?? null,
          consentimiento_confirmado: true,
          descripcion: parsed.descripcion ?? null,
        }) +
        '|' +
        autor,
    );

    // WP-1.3: alta y sello 'social.cuidado_demanda_declarada' en la misma
    // transacción (nucleo.registrar): sin sello no hay declaración
    // acreditada y sin declaración no hay sello huérfano (R4/R15) — el
    // deshacer manual se retira. El payload del sello es NO-PII por
    // construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const demanda = (await tx.cuidado_demandas.create({
          data: {
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            categoria: parsed.categoria,
            modalidad: parsed.modalidad ?? null,
            consentimiento_confirmado: true,
            descripcion: parsed.descripcion ?? null,
            created_by_hash: autor,
            hash,
          },
        })) as DemandaRow;
        return demanda;
      },
      sello: (demanda) => ({
        tipo: 'social.cuidado_demanda_declarada',
        payload: { demanda_id: demanda.id, nodo_key: demanda.nodo_key, categoria: demanda.categoria, created_by_hash: autor },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único de la declaración es la compuerta de idempotencia:
      // un P2002 (en el hash del dominio o del sello) es el reintento de
      // la misma declaración — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'la declaración ya fue registrada (idempotencia sha256)' });
      return;
    }
    const demanda = r.fila;

    res.status(201).json({ success: true, data: { id: demanda.id, nodo_key: demanda.nodo_key, categoria: demanda.categoria, consentimiento_confirmado: true } });
  } catch (err) {
    console.error('[cuidados] alta demanda:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al registrar la demanda de cuidado' });
  }
});

// GET /demandas/agregado — público, SOLO k-anónimo (ADR-069, k≥5). Con k<5
// responde honesto (suficiente:false, sin parciales) — jamás una lista vacía
// que parezca dato.
router.get('/demandas/agregado', async (req: Request, res: Response) => {
  try {
    const where: Record<string, unknown> = {};
    if (typeof req.query.nodo === 'string' && req.query.nodo) where.nodo_key = req.query.nodo;
    if (typeof req.query.categoria === 'string' && req.query.categoria) where.categoria = req.query.categoria;
    if (typeof req.query.subnodo === 'string' && req.query.subnodo) where.subnodo_key = req.query.subnodo;
    const k = await prisma.cuidado_demandas.count({ where });
    if (k < 5) {
      res.json({ success: true, data: { k, suficiente: false, por_categoria: [], por_nodo: [] } });
      return;
    }
    const porCategoria = (await prisma.cuidado_demandas.groupBy({ by: ['categoria'], _count: { _all: true }, where })) as Array<{ categoria: string; _count: { _all: number } }>;
    const porNodo = (await prisma.cuidado_demandas.groupBy({ by: ['nodo_key'], _count: { _all: true }, where })) as Array<{ nodo_key: string; _count: { _all: number } }>;
    res.json({
      success: true,
      data: {
        k,
        suficiente: true,
        por_categoria: porCategoria.map((g: any) => ({ categoria: g.categoria, count: g._count._all })),
        por_nodo: porNodo.map((g: any) => ({ nodo_key: g.nodo_key, count: g._count._all })),
      },
    });
  } catch (err) {
    console.error('[cuidados] agregado demandas:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al calcular el agregado de demandas' });
  }
});


// ─── M4-S4 (#488, épica #459): cuidado_vinculos (ADR-053) ───
// POST /vinculos            — propuesta con sesión entre una oferta federada y
//                             una demanda declarada del MISMO nodo; nace
//                             'propuesto'; idempotencia sha256 → 409; sello
//                             social.vinculo_propuesto + rollback.
// POST /vinculos/:id/aceptacion — DOBLE ACEPTACIÓN BILATERAL REAL: quien
//                             acepta debe ser OTRA parte (hash distinto → 409
//                             si es el mismo que propuso: corrige el hallazgo
//                             de conexiones M1-S1). Al aceptar: estado
//                             'activo' + revisión declarada a 30 días; sello
//                             social.vinculo_aceptado + rollback.
// POST /vinculos/:id/evaluacion — evaluación participativa de la persona
//                             cuidada (CDPD art.12), con sesión y anti-PII
//                             sin eco; reprograma la revisión a 30 días;
//                             sello social.vinculo_evaluado + rollback.

function filaVinculo(v: {
  id: string; oferta_id: string; demanda_id: string; nodo_key: string; estado: string;
  proxima_revision_at: Date | null; evaluacion_participativa: string | null; evaluacion_at: Date | null; created_at: Date;
}) {
  return {
    id: v.id,
    oferta_id: v.oferta_id,
    demanda_id: v.demanda_id,
    nodo_key: v.nodo_key,
    estado: v.estado,
    proxima_revision_at: v.proxima_revision_at,
    tiene_evaluacion: v.evaluacion_participativa !== null,
    evaluacion_at: v.evaluacion_at,
    created_at: v.created_at,
  };
}

const TREINTA_DIAS_MS = 30 * 24 * 60 * 60 * 1000;

router.post('/vinculos', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof VinculoPropuestaSchema>;
  try {
    parsed = VinculoPropuestaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }
  try {
    const oferta = await prisma.cuidado_ofertas.findUnique({ where: { id: parsed.oferta_id } });
    if (!oferta) {
      res.status(404).json({ success: false, error: 'oferta inexistente' });
      return;
    }
    const demanda = await prisma.cuidado_demandas.findUnique({ where: { id: parsed.demanda_id } });
    if (!demanda) {
      res.status(404).json({ success: false, error: 'demanda inexistente' });
      return;
    }
    if (oferta.nodo_key !== demanda.nodo_key) {
      res.status(400).json({ success: false, error: 'el vínculo se propone entre oferta y demanda del mismo nodo' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    const autor = seudonimo(session.id);
    // Un vínculo es entre dos personas: lo propone una de ellas. 403 sin decir
    // de quién es cada parte (Ley 25.326).
    if (autor !== oferta.created_by_hash && autor !== demanda.created_by_hash) {
      res.status(403).json({ success: false, error: 'solo quien ofrece o quien pide el cuidado puede proponer el vínculo' });
      return;
    }
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta: oferta|demanda.
    const hash = hashContenido('social.vinculo_propuesto|' + parsed.oferta_id + '|' + parsed.demanda_id);

    // WP-1.3: alta y sello 'social.vinculo_propuesto' en la misma
    // transacción (nucleo.registrar): sin sello no hay propuesta acreditada
    // y sin propuesta no hay sello huérfano (R4/R15) — el deshacer manual
    // se retira. El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: (tx) =>
        tx.cuidado_vinculos.create({
          data: {
            oferta_id: oferta.id,
            demanda_id: demanda.id,
            nodo_key: oferta.nodo_key,
            estado: 'propuesto',
            propuesto_por_hash: autor,
            created_by_hash: autor,
            hash,
          },
        }),
      sello: (vinculo) => ({
        tipo: 'social.vinculo_propuesto',
        payload: { vinculo_id: vinculo.id, oferta_id: oferta.id, demanda_id: demanda.id, nodo_key: oferta.nodo_key, propuesto_por_hash: autor },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único (oferta|demanda) es la compuerta de idempotencia: un
      // P2002 (en el hash del dominio o del sello) es el reintento del
      // mismo vínculo — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'el vínculo ya fue propuesto (idempotencia sha256)' });
      return;
    }
    const vinculo = r.fila;
    res.status(201).json({ success: true, data: filaVinculo(vinculo as never) });
  } catch (err) {
    console.error('[cuidados] propuesta vínculo:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al proponer el vínculo de cuidado' });
  }
});

router.post('/vinculos/:id/aceptacion', requireJwt, async (req: Request, res: Response) => {
  try {
    const v = await prisma.cuidado_vinculos.findUnique({ where: { id: String(req.params.id) } });
    if (!v) {
      res.status(404).json({ success: false, error: 'vínculo inexistente' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    const autor = seudonimo(session.id);
    if (v.estado !== 'propuesto') {
      res.status(409).json({ success: false, error: 'el vínculo ya fue aceptado o cerrado' });
      return;
    }
    if (v.propuesto_por_hash === autor) {
      res.status(409).json({ success: false, error: 'la doble aceptación debe ser de OTRA parte: quien propuso no puede aceptar su propia propuesta (bilateral real, ADR-053)' });
      return;
    }
    const [oferta, demanda] = await Promise.all([
      prisma.cuidado_ofertas.findUnique({ where: { id: v.oferta_id }, select: { created_by_hash: true } }),
      prisma.cuidado_demandas.findUnique({ where: { id: v.demanda_id }, select: { created_by_hash: true } }),
    ]);
    if (autor !== oferta?.created_by_hash && autor !== demanda?.created_by_hash) {
      res.status(403).json({ success: false, error: 'solo la otra parte del vínculo puede aceptarlo' });
      return;
    }
    const ahora = new Date();
    const revision = new Date(ahora.getTime() + TREINTA_DIAS_MS);
    // WP-1.3: aceptación y sello 'social.vinculo_aceptado' en la misma
    // transacción (nucleo.registrar): sin sello no hay aceptación acreditada
    // y sin aceptación no hay sello huérfano (R4/R15) — el revert manual se
    // retira. El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: (tx) =>
        tx.cuidado_vinculos.update({
          where: { id: v.id },
          data: { estado: 'activo', aceptado_por_hash: autor, proxima_revision_at: revision },
        }),
      sello: () => ({
        tipo: 'social.vinculo_aceptado',
        payload: { vinculo_id: v.id, aceptado_por_hash: autor, proxima_revision_at: revision.toISOString() },
      }),
    });
    if (r.estado === 'duplicado') {
      // La aceptación no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del catch externo, con la transacción deshecha.
      console.error('[cuidados] aceptación vínculo: P2002 inesperado en la transición');
      res.status(500).json({ success: false, error: 'fallo al aceptar el vínculo de cuidado' });
      return;
    }
    const actualizado = r.fila;
    res.json({ success: true, data: filaVinculo(actualizado as never) });
  } catch (err) {
    console.error('[cuidados] aceptación vínculo:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al aceptar el vínculo de cuidado' });
  }
});

router.post('/vinculos/:id/evaluacion', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof VinculoEvaluacionSchema>;
  try {
    parsed = VinculoEvaluacionSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }
  const pii = detectaPII(parsed.evaluacion);
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const v = await prisma.cuidado_vinculos.findUnique({ where: { id: String(req.params.id) } });
    if (!v) {
      res.status(404).json({ success: false, error: 'vínculo inexistente' });
      return;
    }
    if (v.estado !== 'activo') {
      res.status(409).json({ success: false, error: 'solo se evalúa un vínculo activo' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    const autor = seudonimo(session.id);
    if (autor !== v.propuesto_por_hash && autor !== v.aceptado_por_hash) {
      res.status(403).json({ success: false, error: 'solo quienes forman el vínculo pueden evaluarlo' });
      return;
    }
    const ahora = new Date();
    const revision = new Date(ahora.getTime() + TREINTA_DIAS_MS);
    // WP-1.3: evaluación y sello 'social.vinculo_evaluado' en la misma
    // transacción (nucleo.registrar): sin sello no hay evaluación acreditada
    // y sin evaluación no hay sello huérfano (R4/R15) — el revert manual se
    // retira. El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: (tx) =>
        tx.cuidado_vinculos.update({
          where: { id: v.id },
          data: { evaluacion_participativa: parsed.evaluacion, evaluacion_at: ahora, proxima_revision_at: revision },
        }),
      sello: () => ({
        tipo: 'social.vinculo_evaluado',
        payload: { vinculo_id: v.id, evaluado_por_hash: autor, evaluacion_at: ahora.toISOString(), proxima_revision_at: revision.toISOString() },
      }),
    });
    if (r.estado === 'duplicado') {
      // La evaluación no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del catch externo, con la transacción deshecha.
      console.error('[cuidados] evaluación vínculo: P2002 inesperado en la transición');
      res.status(500).json({ success: false, error: 'fallo al evaluar el vínculo de cuidado' });
      return;
    }
    const actualizado = r.fila;
    res.json({ success: true, data: filaVinculo(actualizado as never), evaluado_por_hash: autor, created_by_hash_evaluador: autor, _meta: { revisado: true } });
  } catch (err) {
    console.error('[cuidados] evaluación vínculo:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al evaluar el vínculo de cuidado' });
  }
});


// ─── M4-S5 (#492, épica #459): Índice de Acogida v0 (ADR-053) ───
// POST /indice/recompute — recompute IDEMPOTENTE con sesión: 5 subindicadores
//                         (20% c/u, metas declaradas en la fórmula pública);
//                         gate k≥5 (ADR-069) sobre la base de personas del
//                         nodo (perfiles + demandas): k<5 → insuficiente_datos
//                         (valor null honesto, R15, sin parciales). Upsert en
//                         kpi_snapshots (@@id([nodo_key, kpi_key])) — nunca
//                         duplica.
// GET  /indice           — público: cartografía agregada honesta por nodo SIN
//                         geometría (patrón PNUD-HGC) con la fórmula publicada
//                         (versión, pesos, metas). Sin fórmula pública no hay
//                         puntaje (ADR-047/R5).

const KPI_INDICE_ACOGIDA = 'indice_acogida_v0';
const NODOS_SOCIALES = ['capital', 'caucete', 'iglesia'] as const;

function formulaPublicaIndice() {
  return {
    version: INDICE_ACOGIDA_V0.version,
    kpi_key: INDICE_ACOGIDA_V0.kpi_key,
    peso_por_subindicador: INDICE_ACOGIDA_V0.peso_por_subindicador,
    subindicadores: INDICE_ACOGIDA_V0.subindicadores.map((s) => ({ clave: s.clave, descripcion: s.descripcion, meta: s.meta })),
  };
}

router.post('/indice/recompute', requireJwt, async (req: Request, res: Response) => {
  try {
    const ahora = new Date();
    const nodos: Array<{ nodo_key: string; indice: number | null; k: number; suficiente: boolean; subindicadores: unknown[] }> = [];
    for (const nodo of NODOS_SOCIALES) {
      const perfiles = await prisma.cuidado_perfiles.count({ where: { nodo_key: nodo } });
      const ofertasActivas = await prisma.cuidado_ofertas.count({ where: { nodo_key: nodo, estado: 'activa' } });
      const demandas = await prisma.cuidado_demandas.count({ where: { nodo_key: nodo } });
      const vinculosActivos = await prisma.cuidado_vinculos.count({ where: { nodo_key: nodo, estado: 'activo' } });
      const evaluacionesVigentes = await prisma.cuidado_vinculos.count({
        where: { nodo_key: nodo, estado: 'activo', evaluacion_at: { not: null }, proxima_revision_at: { gt: ahora } },
      });
      const k = perfiles + demandas;
      let indice: number | null = null;
      let subindicadores: Array<{ clave: string; count: number; meta: number; ratio: number }> = [];
      if (k >= 5) {
        subindicadores = [
          { clave: 'perfiles_funcionales', count: perfiles, meta: 20, ratio: Math.min(1, perfiles / 20) },
          { clave: 'ofertas_activas', count: ofertasActivas, meta: 5, ratio: Math.min(1, ofertasActivas / 5) },
          { clave: 'demandas_consentidas', count: demandas, meta: 20, ratio: Math.min(1, demandas / 20) },
          { clave: 'vinculos_activos', count: vinculosActivos, meta: 5, ratio: Math.min(1, vinculosActivos / 5) },
          { clave: 'evaluaciones_vigentes', count: evaluacionesVigentes, meta: 5, ratio: Math.min(1, evaluacionesVigentes / 5) },
        ];
        const suma = subindicadores.reduce((acc: any, s: any) => acc + s.ratio, 0);
        indice = Math.round(INDICE_ACOGIDA_V0.peso_por_subindicador * suma * 10000) / 10000;
      }
      const detalles = { k, suficiente: k >= 5, subindicadores };
      await prisma.kpi_snapshots.upsert({
        where: { nodo_key_kpi_key: { nodo_key: nodo, kpi_key: KPI_INDICE_ACOGIDA } },
        update: { valor: indice, detalles: detalles as object, computed_at: ahora },
        create: { nodo_key: nodo, kpi_key: KPI_INDICE_ACOGIDA, valor: indice, detalles: detalles as object, computed_at: ahora },
      });
      nodos.push({ nodo_key: nodo, indice, k, suficiente: k >= 5, subindicadores });
    }
    res.json({ success: true, data: { formula: formulaPublicaIndice(), nodos } });
  } catch (err) {
    console.error('[cuidados] recompute índice acogida:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al recomputar el Índice de Acogida' });
  }
});

// GET /indice — público. Cartografía agregada honesta por nodo, sin geometría.
router.get('/indice', async (req: Request, res: Response) => {
  try {
    const snaps = (await prisma.kpi_snapshots.findMany({ where: { kpi_key: KPI_INDICE_ACOGIDA } })) as Array<{ nodo_key: string; valor: number | null; detalles: unknown }>;
    const nodos = snaps.map((s: any) => {
      const d = (s.detalles ?? {}) as { k?: number; suficiente?: boolean; subindicadores?: unknown[] };
      return {
        nodo_key: s.nodo_key,
        indice: s.valor,
        k: typeof d.k === 'number' ? d.k : 0,
        suficiente: d.suficiente === true,
        subindicadores: Array.isArray(d.subindicadores) ? d.subindicadores : [],
      };
    });
    res.json({ success: true, data: { formula: formulaPublicaIndice(), nodos } });
  } catch (err) {
    console.error('[cuidados] índice acogida:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer el Índice de Acogida' });
  }
});

export default router;
