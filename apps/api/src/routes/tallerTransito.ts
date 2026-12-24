import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { TallerTransitoAltaSchema, TallerTransitoEstadoCambioSchema, TallerTransitoPlanSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 4 · Economía, ADR-094
// D-AR-3): la función local de sello, la de seudónimo y los createHash
// sueltos pasan a nucleo/ (§3 de la especificación). registrar() escribe
// la fila y el sello en la MISMA transacción: sin sello no hay escritura
// acreditada y sin escritura no hay sello huérfano (R4/R15) — el deshacer
// a mano de este archivo se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Plataforma Social León XIV — M5-S3 (#500, épica #459): taller_transito
 * (ADR-060) — ciclo en_taller → en_transito → insercion_inclusiva (Ley
 * 26.816, Res. 213/2026 MTEySS).
 *
 * POST /api/talleres-transito              — alta con sesión: el taller es de
 *                                            una organización/institución/
 *                                            cooperativa (JAMÁS persona,
 *                                            ADR-041); nace 'en_taller' con
 *                                            plan null → 'sin_plan_transito'
 *                                            VISIBLE (R15); sello
 *                                            taller_transito.alta, fila y
 *                                            sello en la misma transacción
 *                                            (WP-1.3).
 * PATCH /api/talleres-transito/:id/plan    — declara/reemplaza el plan de
 *                                            tránsito (SOLO quien publicó,
 *                                            403 si no); sello
 *                                            taller_transito.plan_declarado,
 *                                            misma transacción (WP-1.3).
 * POST /api/talleres-transito/:id/estado   — transición por matriz CERRADA:
 *                                            en_taller→en_transito,
 *                                            en_transito→insercion_inclusiva
 *                                            (409 honesto si no); SOLO quien
 *                                            publicó; sello
 *                                            taller_transito.estado, misma
 *                                            transacción (WP-1.3).
 * GET  /api/talleres-transito              — catálogo público sin PII (jamás
 *                                            created_by_hash; plan_estado
 *                                            COMPUTADO en lectura — R15).
 * GET  /api/talleres-transito/cobertura    — «X de N» honesta por nodo:
 *                                            talleres con plan / total.
 *
 * La crítica CRPD es regla de diseño, NO exclusión: el taller no filtra por
 * CUD ni por condición de ninguna persona (Ley 25.326). Federación C15:
 * referencia externa ENLAZADA, jamás copiada (DL-7). Anti-PII sin eco
 * (Ley 25.326/ADR-027). La tabla NACE VACÍA (R15).
 */

const router: Router = Router();

type TallerRow = {
  id: string;
  actor_social_id: string;
  nodo_key: string;
  subnodo_key: string | null;
  nombre: string;
  descripcion: string | null;
  plan_transito: string | null;
  plan_declarado_at: Date | null;
  estado: string;
  referencia_externa_id: string | null;
  created_by_hash: string;
  created_at: Date;
};

// Transición por matriz CERRADA (ADR-060): solo avance del ciclo.
const TRANSICIONES: Record<string, string> = {
  en_taller: 'en_transito',
  en_transito: 'insercion_inclusiva',
};

function filaPublica(t: TallerRow) {
  return {
    id: t.id,
    actor_social_id: t.actor_social_id,
    nodo_key: t.nodo_key,
    subnodo_key: t.subnodo_key,
    nombre: t.nombre,
    descripcion: t.descripcion,
    estado: t.estado,
    plan_estado: t.plan_transito === null ? 'sin_plan_transito' : 'declarado', // COMPUTADO en lectura (R15: null ≠ 0)
    plan: t.plan_transito,
    referencia_externa_id: t.referencia_externa_id,
    created_at: t.created_at.toISOString(),
  };
}

// POST / — alta del taller (organización, jamás persona — ADR-041).
router.post('/talleres', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof TallerTransitoAltaSchema>;
  try {
    parsed = TallerTransitoAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: actor_social_id, nodo_key y nombre según contrato (M5-S3)', details: error.issues });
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
    const publicador = seudonimo(session.id);
    const actor = (await prisma.actores_sociales.findUnique({ where: { id: parsed.actor_social_id } })) as { id: string; tipo: string } | null;
    if (!actor) {
      res.status(404).json({ success: false, error: 'actor social no encontrado' });
      return;
    }
    if (actor.tipo === 'persona') {
      res.status(400).json({ success: false, error: 'el taller de tránsito es de una organización/institución/cooperativa — JAMÁS una persona (ADR-041)' });
      return;
    }
    if (parsed.referencia_externa_id) {
      const referencia = (await prisma.referencias_externas.findUnique({ where: { id: parsed.referencia_externa_id } })) as { id: string } | null;
      if (!referencia) {
        res.status(404).json({ success: false, error: 'referencia externa no encontrada (federación C15: se ENLAZA, jamás se copia — DL-7)' });
        return;
      }
    }
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y un taller
    // repetido dejaría de detectarse como duplicado.
    const hash = hashContenido('taller_transito|' + parsed.actor_social_id + '|' + parsed.nodo_key + '|' + parsed.nombre + '|' + publicador);
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay alta acreditada y sin alta no hay sello huérfano
    // (R4/R15) — el deshacer manual se retira. El payload del sello es
    // NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = (await tx.taller_transitos.create({
          data: {
            actor_social_id: parsed.actor_social_id,
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            nombre: parsed.nombre,
            descripcion: parsed.descripcion ?? null,
            estado: 'en_taller',
            referencia_externa_id: parsed.referencia_externa_id ?? null,
            created_by_hash: publicador,
            hash,
          },
        })) as TallerRow;
        return fila;
      },
      sello: (fila) => ({
        tipo: 'taller_transito.alta',
        payload: { taller_id: fila.id, nodo_key: fila.nodo_key, estado: fila.estado },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único del taller es la compuerta de idempotencia: un P2002
      // (en el hash del dominio o del sello) es el reintento del mismo
      // taller — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'taller duplicado: la idempotencia (actor|nodo|nombre|publicador) ya está registrada' });
      return;
    }
    const fila = r.fila as TallerRow;

    res.status(201).json({ success: true, data: filaPublica(fila) });
  } catch (err) {
    console.error('[taller-transito] alta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar el taller de tránsito' });
  }
});

// PATCH /:id/plan — declara o reemplaza el plan de tránsito (SOLO quien
// publicó, 403 si no). El plan null previo era 'sin_plan_transito' VISIBLE;
// declararlo es un acto sellado, no un maquillaje (R15).
router.patch('/talleres/:id/plan', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof TallerTransitoPlanSchema>;
  try {
    parsed = TallerTransitoPlanSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: plan (10..2000) según contrato (M5-S3)', details: error.issues });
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
    const publicador = seudonimo(session.id);
    const existente = (await prisma.taller_transitos.findUnique({ where: { id: req.params.id } })) as TallerRow | null;
    if (!existente) {
      res.status(404).json({ success: false, error: 'taller no encontrado' });
      return;
    }
    if (existente.created_by_hash !== publicador) {
      res.status(403).json({ success: false, error: 'solo quien publicó el taller puede declarar su plan de tránsito' });
      return;
    }
    const ahora = new Date();
    // WP-1.3: fila y sello 'taller_transito.plan_declarado' en la misma
    // transacción (nucleo.registrar): sin sello no hay plan acreditado y
    // sin plan no hay sello huérfano (R4/R15) — el revert manual y la
    // re-lectura se retiran (update devuelve la fila actualizada). El
    // payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = (await tx.taller_transitos.update({ where: { id: existente.id }, data: { plan_transito: parsed.plan, plan_declarado_at: ahora } })) as TallerRow;
        return actualizado;
      },
      sello: () => ({
        tipo: 'taller_transito.plan_declarado',
        payload: { taller_id: existente.id, nodo_key: existente.nodo_key },
      }),
    });
    if (r.estado === 'duplicado') {
      // El plan no declara hash propio: un P2002 acá es un error de base,
      // no un reintento idempotente (patrón patrimonio del lote 1) — mismo
      // 500 del catch externo, con la transacción deshecha.
      console.error('[taller-transito] plan: P2002 inesperado en la transacción');
      res.status(500).json({ success: false, error: 'fallo al declarar el plan de tránsito' });
      return;
    }
    const actualizado = r.fila as TallerRow;
    res.json({ success: true, data: filaPublica(actualizado) });
  } catch (err) {
    console.error('[taller-transito] plan:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar el plan de tránsito' });
  }
});

// POST /:id/estado — transición por matriz CERRADA (409 honesto si no):
// en_taller→en_transito→insercion_inclusiva (Ley 26.816, Res. 213/2026).
// SOLO quien publicó (403 si no).
router.post('/talleres/:id/estado', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof TallerTransitoEstadoCambioSchema>;
  try {
    parsed = TallerTransitoEstadoCambioSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: estado según contrato (M5-S3)', details: error.issues });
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
    const publicador = seudonimo(session.id);
    const existente = (await prisma.taller_transitos.findUnique({ where: { id: req.params.id } })) as TallerRow | null;
    if (!existente) {
      res.status(404).json({ success: false, error: 'taller no encontrado' });
      return;
    }
    if (existente.created_by_hash !== publicador) {
      res.status(403).json({ success: false, error: 'solo quien publicó el taller puede moverlo de estado' });
      return;
    }
    if (TRANSICIONES[existente.estado] !== parsed.estado) {
      res.status(409).json({ success: false, error: 'transición no permitida por la matriz cerrada (ADR-060): en_taller → en_transito → insercion_inclusiva' });
      return;
    }
    // WP-1.3: transición y sello 'taller_transito.estado' en la misma
    // transacción (nucleo.registrar): sin sello no hay transición
    // acreditada y sin transición no hay sello huérfano (R4/R15) — el
    // revert manual y la re-lectura se retiran. El payload del sello es
    // NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = (await tx.taller_transitos.update({ where: { id: existente.id }, data: { estado: parsed.estado } })) as TallerRow;
        return actualizado;
      },
      sello: () => ({
        tipo: 'taller_transito.estado',
        payload: { taller_id: existente.id, nodo_key: existente.nodo_key, desde: existente.estado, hasta: parsed.estado },
      }),
    });
    if (r.estado === 'duplicado') {
      // La transición no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del catch externo, con la transacción deshecha.
      console.error('[taller-transito] estado: P2002 inesperado en la transición');
      res.status(500).json({ success: false, error: 'fallo al cambiar el estado del taller' });
      return;
    }
    const actualizado = r.fila as TallerRow;
    res.json({ success: true, data: filaPublica(actualizado) });
  } catch (err) {
    console.error('[taller-transito] estado:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al cambiar el estado del taller' });
  }
});

// GET /talleres — catálogo público sin PII (jamás created_by_hash). Orden
// cronológico anti-ranking (R5/ADR-036). plan_estado COMPUTADO en lectura:
// el taller sin plan se ve 'sin_plan_transito', jamás maquillado (R15).
router.get('/talleres', async (_req: Request, res: Response) => {
  try {
    const rows = (await prisma.taller_transitos.findMany({
      orderBy: { created_at: 'asc' },
      take: 200,
    })) as TallerRow[];
    res.json({ success: true, data: rows.map(filaPublica), count: rows.length });
  } catch (err) {
    console.error('[taller-transito] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al listar los talleres de tránsito' });
  }
});

// GET /talleres/cobertura — «X de N» honesta por nodo (DL-5): talleres con
// plan / total; sin_plan_transito SE DECLARA, jamás se esconde (R15).
// k≥5 ADR-069 no aplica: el agregado es sobre RECURSOS institucionales
// (talleres), no sobre personas — precedente sumideros M3-S4 (#495).
// Insumo C13 del Índice de Acogida (la fórmula v0 ADR-053 no se toca).
router.get('/talleres/cobertura', async (_req: Request, res: Response) => {
  try {
    const rows = (await prisma.taller_transitos.findMany({
      select: { nodo_key: true, plan_transito: true },
      take: 5000,
    })) as Array<{ nodo_key: string; plan_transito: string | null }>;
    const porNodo = new Map<string, { talleres: number; con_plan: number }>();
    let conPlan = 0;
    for (const r of rows) {
      const fila = porNodo.get(r.nodo_key) ?? { talleres: 0, con_plan: 0 };
      fila.talleres += 1;
      if (r.plan_transito !== null) {
        fila.con_plan += 1;
        conPlan += 1;
      }
      porNodo.set(r.nodo_key, fila);
    }
    const nodos = ['capital', 'caucete', 'iglesia'];
    res.json({
      success: true,
      data: {
        total: rows.length,
        con_plan: conPlan,
        sin_plan_transito: rows.length - conPlan, // visible, jamás maquillado (R15)
        por_nodo: nodos.map((nodo_key) => ({ nodo_key, talleres: porNodo.get(nodo_key)?.talleres ?? 0, con_plan: porNodo.get(nodo_key)?.con_plan ?? 0 })),
      },
    });
  } catch (err) {
    console.error('[taller-transito] cobertura:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al calcular la cobertura de talleres' });
  }
});

export default router;
