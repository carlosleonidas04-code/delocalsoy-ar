import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import {
  CicloPedidoAltaSchema,
  CicloPedidoEstadoCambioSchema,
  MercadoPedidoAltaSchema,
  MercadoPedidoEstadoCambioSchema,
  MercadoAnclaAltaSchema,
  MercadoAnclaEstadoCambioSchema,
  MercadoAnclaRespuestaSchema,
  MercadoSelloEssAltaSchema,
  MercadoSelloEssEstadoCambioSchema,
} from '@delocalsoy/contracts';
import { requireJwt, requireRole } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { perdioLaCarrera, yaCambio } from '../lib/decision.js';
import { auditarPrivacidad, K_ANON_MINIMO } from '../lib/kanon.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 4 · Economía, ADR-094
// D-AR-3): la función local de sello, la de seudónimo, los createHash
// sueltos y acreditarORevertir pasan a nucleo/ (§3 de la especificación).
// registrar() escribe la fila y el sello en la MISMA transacción: sin
// sello no hay escritura acreditada y sin escritura no hay sello huérfano
// (R4/R15) — el deshacer a mano de este archivo se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Plataforma Social León XIV — M2-S1 (#503, épica #459): dominio mercado —
 * ciclos_pedido (ADR-062/D22, patrón OFN/Katuma).
 *
 * POST /api/mercado/ciclos            — el ciclo lo declara un actor
 *                                       organizacional con sesión (ADR-041:
 *                                       JAMÁS persona); nace 'borrador'
 *                                       (R15); sello mercado.ciclo_declarado,
 *                                       fila y sello en la misma
 *                                       transacción (WP-1.3).
 * PATCH /api/mercado/ciclos/:id/estado — matriz CERRADA: borrador → abierto →
 *                                       cerrado → entregado; 'cancelado' con
 *                                       motivo EXIGIDO desde borrador/abierto
 *                                       (la deuda se declara, no se maquilla
 *                                       — ADR-062/D23); SOLO quien declaró;
 *                                       sello mercado.ciclo_estado, misma
 *                                       transacción (WP-1.3).
 * GET  /api/mercado/ciclos            — catálogo público honesto: filas sin
 *                                       hashes + resumen por nodo (los ciclos
 *                                       son RECURSOS agregados, no personas:
 *                                       el 0 es dato honesto, DL-5/R15).
 *
 * ADR-062: pedidos POR CICLO con demanda agregada y consolidación logística
 * por subnodo (un punto de retiro por ciclo) — NO marketplace de stock
 * individual. Sin pagos en v1 (ADR-064): la plataforma registra el
 * intercambio, jamás interpone financiera. El payload pasa la compuerta
 * anti-PII sin eco (ADR-027). Las transiciones son la acreditación (ADR-038)
 * y quedan selladas sin PII. Tabla NACE VACÍA (R15).
 */

const router: Router = Router();

// Matriz CERRADA (ADR-062): el ciclo avanza en orden; 'cancelado' es salida
// temprana con motivo (desde borrador o abierto) — jamás una tercera vía.
const TRANSICIONES: Record<string, string[]> = {
  borrador: ['abierto', 'cancelado'],
  abierto: ['cerrado', 'cancelado'],
  cerrado: ['entregado'],
  entregado: [],
  cancelado: [],
};

type CicloRow = {
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  nombre: string;
  descripcion: string | null;
  estado: string;
  motivo_cancelacion: string | null;
  created_at: Date;
};

function filaPublica(c: CicloRow) {
  return {
    id: c.id,
    nodo_key: c.nodo_key,
    subnodo_key: c.subnodo_key,
    nombre: c.nombre,
    descripcion: c.descripcion,
    estado: c.estado,
    motivo_cancelacion: c.motivo_cancelacion,
    created_at: c.created_at.toISOString(),
    // titular_hash y created_by_hash JAMÁS se exponen (Ley 25.326/ECO-1).
  };
}

// POST / — alta del ciclo (actor organizacional con sesión — ADR-041).
// Idempotencia por hash (nombre|nodo|subnodo|titular).
router.post('/ciclos', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof CicloPedidoAltaSchema>;
  try {
    parsed = CicloPedidoAltaSchema.parse(req.body ?? {});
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
    // mismo texto que armaba la ruta — cambia la composición y un ciclo
    // repetido dejaría de detectarse como duplicado.
    const hash = hashContenido(
      'social.ciclo_mercado|' +
        JSON.stringify({
          nodo_key: parsed.nodo_key,
          subnodo_key: parsed.subnodo_key ?? null,
          nombre: parsed.nombre,
        }) +
        '|' +
        titular,
    );
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay ciclo acreditado y sin ciclo no hay sello huérfano
    // (R4/R15) — acreditarORevertir se retira. El payload del sello es
    // NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const ciclo = await tx.ciclos_pedidos.create({
          data: {
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            nombre: parsed.nombre,
            descripcion: parsed.descripcion ?? null,
            estado: 'borrador',
            titular_hash: titular,
            hash,
          },
        });
        return ciclo;
      },
      sello: (ciclo) => ({
        tipo: 'mercado.ciclo_declarado',
        payload: { ciclo_id: ciclo.id, nodo_key: ciclo.nodo_key, subnodo_key: ciclo.subnodo_key, estado: ciclo.estado },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único del ciclo es la compuerta de idempotencia: un P2002
      // (en el hash del dominio o del sello) es el reintento del mismo
      // ciclo — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'el ciclo ya está declarado (idempotencia)' });
      return;
    }
    const ciclo = r.fila;

    res.status(201).json({ success: true, data: filaPublica(ciclo as unknown as CicloRow) });
  } catch (error) {
    throw error;
  }
});

// PATCH /ciclos/:id/estado — transición de la matriz CERRADA (solo quien
// declaró el ciclo; 'cancelado' exige motivo — ADR-062/D23).
router.patch('/ciclos/:id/estado', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof CicloPedidoEstadoCambioSchema>;
  try {
    parsed = CicloPedidoEstadoCambioSchema.parse(req.body ?? {});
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

    const ciclo = await prisma.ciclos_pedidos.findUnique({ where: { id: req.params.id } });
    if (ciclo === null) {
      res.status(404).json({ success: false, error: 'ciclo no encontrado' });
      return;
    }
    if (ciclo.titular_hash !== titular) {
      res.status(403).json({ success: false, error: 'solo quien declaró el ciclo puede mover su estado' });
      return;
    }
    const permitidas = TRANSICIONES[ciclo.estado] ?? [];
    if (!permitidas.includes(parsed.estado)) {
      res.status(409).json({ success: false, error: 'transición no permitida desde ' + ciclo.estado });
      return;
    }

    // WP-1.3: transición y sello 'mercado.ciclo_estado' en la misma
    // transacción (nucleo.registrar): sin sello no hay transición
    // acreditada y sin transición no hay sello huérfano (R4/R15) — el
    // revert manual de acreditarORevertir se retira. El payload del sello
    // es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = await tx.ciclos_pedidos.update({
          where: { id: ciclo.id },
          data: {
            estado: parsed.estado,
            motivo_cancelacion: parsed.estado === 'cancelado' ? (parsed.motivo ?? null) : null,
          },
        });
        return actualizado;
      },
      sello: (actualizado) => ({
        tipo: 'mercado.ciclo_estado',
        payload: { ciclo_id: actualizado.id, estado: actualizado.estado, motivo: parsed.estado === 'cancelado' ? actualizado.motivo_cancelacion : null },
      }),
    });
    if (r.estado === 'duplicado') {
      // La transición no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del manejador de errores, con la transacción deshecha.
      console.error('[mercado] estado ciclo: P2002 inesperado en la transición');
      throw new Error('[mercado] estado ciclo: P2002 inesperado en la transición');
    }
    const actualizado = r.fila;

    res.status(200).json({ success: true, data: filaPublica(actualizado as unknown as CicloRow) });
  } catch (error) {
    throw error;
  }
});

// GET /ciclos — catálogo público honesto (sin hashes) + resumen por nodo.
// Los ciclos son recursos agregados, NO personas: sin gate k≥5 (precedente
// sumideros/taller_transito) y el 0 es dato honesto (DL-5/R15). Orden de
// aparición por created_at, jamás ranking (R5/ADR-036).
router.get('/ciclos', async (_req: Request, res: Response) => {
  try {
    const filas = await prisma.ciclos_pedidos.findMany({ orderBy: { created_at: 'asc' } });

    const porNodo = new Map<string, Map<string, number>>();
    for (const f of filas) {
      const estados = porNodo.get(f.nodo_key) ?? new Map<string, number>();
      estados.set(f.estado, (estados.get(f.estado) ?? 0) + 1);
      porNodo.set(f.nodo_key, estados);
    }

    res.status(200).json({
      success: true,
      data: {
        ciclos: filas.map((f: any) => filaPublica(f as CicloRow)),
        por_nodo: Array.from(porNodo.entries()).map(([nodo_key, estados]) => ({
          nodo_key,
          total: Array.from(estados.values()).reduce((a: any, b: any) => a + b, 0),
          por_estado: Object.fromEntries(estados.entries()),
        })),
        regla: 'ADR-062/D22: pedidos por ciclo con demanda agregada y consolidación logística por subnodo; NO es marketplace de stock individual',
        cautela: 'Sin pagos en v1 (ADR-064): la plataforma registra el intercambio, jamás interpone financiera. Ciclos nacen borrador (R15) y el 0 es dato honesto (DL-5).',
      },
    });
  } catch (error) {
    throw error;
  }
});

// ─── M2-S2 (#504, épica #459): pedidos del ciclo (ADR-062/064) ──────────────
// Quien produce declara su pedido dentro de un ciclo ABIERTO. modo
// monetaria|mixta — mixta liquida horas M3 (C14); el precio lo declara quien
// produce (JAMÁS sugerido ni comparado: sin orden por precio, R5/ADR-036);
// sin pagos en v1 (ADR-064): la entrega se registra con evidencia de
// liquidación EXTERNA; sin comisión ni fees. Anti-PII sin eco (ADR-027).

type PedidoRow = {
  id: string;
  ciclo_id: string;
  nodo_key: string;
  subnodo_key: string | null;
  titulo: string;
  descripcion: string | null;
  modo: string;
  precio_declarado: string | null;
  horas_comprometidas: number | null;
  estado: string;
  motivo_cancelacion: string | null;
  evidencia_liquidacion: string | null;
  created_at: Date;
};

function filaPublicaPedido(p: PedidoRow) {
  return {
    id: p.id,
    ciclo_id: p.ciclo_id,
    nodo_key: p.nodo_key,
    subnodo_key: p.subnodo_key,
    titulo: p.titulo,
    descripcion: p.descripcion,
    modo: p.modo,
    precio_declarado: p.precio_declarado,
    horas_comprometidas: p.horas_comprometidas,
    estado: p.estado,
    motivo_cancelacion: p.motivo_cancelacion,
    evidencia_liquidacion: p.evidencia_liquidacion,
    created_at: p.created_at.toISOString(),
    // productor_hash y hash JAMÁS se exponen (Ley 25.326/ECO-1).
  };
}

// Matriz CERRADA del pedido: declarado → confirmado → entregado;
// 'cancelado' con motivo (desde declarado o confirmado) — jamás una tercera vía.
const TRANSICIONES_PEDIDO: Record<string, string[]> = {
  declarado: ['confirmado', 'cancelado'],
  confirmado: ['entregado', 'cancelado'],
  entregado: [],
  cancelado: [],
};

// POST /pedidos — alta del pedido (quien produce, con sesión).
// Idempotencia por hash (ciclo|titulo|productor). Solo ciclos ABIERTOS.
router.post('/pedidos', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof MercadoPedidoAltaSchema>;
  try {
    parsed = MercadoPedidoAltaSchema.parse(req.body ?? {});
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
    const productor = seudonimo(session.id);

    const ciclo = await prisma.ciclos_pedidos.findUnique({ where: { id: parsed.ciclo_id } });
    if (ciclo === null) {
      res.status(404).json({ success: false, error: 'ciclo no encontrado' });
      return;
    }
    if (ciclo.estado !== 'abierto') {
      res.status(409).json({ success: false, error: 'el ciclo no está abierto: los pedidos se declaran en ciclos abiertos' });
      return;
    }

    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y un pedido
    // repetido dejaría de detectarse como duplicado.
    const hash = hashContenido(
      'social.pedido_mercado|' +
        JSON.stringify({
          ciclo_id: parsed.ciclo_id,
          titulo: parsed.titulo,
          modo: parsed.modo,
        }) +
        '|' +
        productor,
    );
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay pedido acreditado y sin pedido no hay sello huérfano
    // (R4/R15) — acreditarORevertir se retira. El payload del sello es
    // NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const pedido = await tx.mercado_pedidos.create({
          data: {
            ciclo_id: ciclo.id,
            nodo_key: ciclo.nodo_key,
            subnodo_key: ciclo.subnodo_key,
            titulo: parsed.titulo,
            descripcion: parsed.descripcion ?? null,
            modo: parsed.modo,
            precio_declarado: parsed.precio_declarado ?? null,
            horas_comprometidas: parsed.horas_comprometidas ?? null,
            estado: 'declarado',
            productor_hash: productor,
            hash,
          },
        });
        return pedido;
      },
      sello: (pedido) => ({
        tipo: 'mercado.pedido_declarado',
        payload: { pedido_id: pedido.id, ciclo_id: ciclo.id, nodo_key: pedido.nodo_key, subnodo_key: pedido.subnodo_key, modo: pedido.modo, estado: pedido.estado },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único del pedido es la compuerta de idempotencia: un P2002
      // (en el hash del dominio o del sello) es el reintento del mismo
      // pedido — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'el pedido ya está declarado (idempotencia)' });
      return;
    }
    const pedido = r.fila;

    res.status(201).json({ success: true, data: filaPublicaPedido(pedido as unknown as PedidoRow) });
  } catch (error) {
    throw error;
  }
});

// PATCH /pedidos/:id/estado — transición de la matriz CERRADA (solo quien
// declaró el pedido; 'cancelado' exige motivo D23; 'entregado' exige
// evidencia de liquidación externa — ADR-064, sin pagos).
router.patch('/pedidos/:id/estado', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof MercadoPedidoEstadoCambioSchema>;
  try {
    parsed = MercadoPedidoEstadoCambioSchema.parse(req.body ?? {});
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
    const productor = seudonimo(session.id);

    const pedido = await prisma.mercado_pedidos.findUnique({ where: { id: req.params.id } });
    if (pedido === null) {
      res.status(404).json({ success: false, error: 'pedido no encontrado' });
      return;
    }
    if (pedido.productor_hash !== productor) {
      res.status(403).json({ success: false, error: 'solo quien declaró el pedido puede mover su estado' });
      return;
    }
    const permitidas = TRANSICIONES_PEDIDO[pedido.estado] ?? [];
    if (!permitidas.includes(parsed.estado)) {
      res.status(409).json({ success: false, error: 'transición no permitida desde ' + pedido.estado });
      return;
    }

    // WP-1.3: transición y sello 'mercado.pedido_estado' en la misma
    // transacción (nucleo.registrar): sin sello no hay transición
    // acreditada y sin transición no hay sello huérfano (R4/R15) — el
    // revert manual de acreditarORevertir se retira. El payload del sello
    // es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = await tx.mercado_pedidos.update({
          where: { id: pedido.id },
          data: {
            estado: parsed.estado,
            motivo_cancelacion: parsed.estado === 'cancelado' ? (parsed.motivo ?? null) : null,
            evidencia_liquidacion: parsed.estado === 'entregado' ? (parsed.evidencia_liquidacion ?? null) : null,
          },
        });
        return actualizado;
      },
      sello: (actualizado) => ({
        tipo: 'mercado.pedido_estado',
        payload: { pedido_id: actualizado.id, ciclo_id: actualizado.ciclo_id, estado: actualizado.estado, motivo: parsed.estado === 'cancelado' ? actualizado.motivo_cancelacion : null },
      }),
    });
    if (r.estado === 'duplicado') {
      // La transición no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del manejador de errores, con la transacción deshecha.
      console.error('[mercado] estado pedido: P2002 inesperado en la transición');
      throw new Error('[mercado] estado pedido: P2002 inesperado en la transición');
    }
    const actualizado = r.fila;

    res.status(200).json({ success: true, data: filaPublicaPedido(actualizado as unknown as PedidoRow) });
  } catch (error) {
    throw error;
  }
});

// GET /pedidos — catálogo público honesto (sin hashes) + resumen por ciclo.
// Recursos, no personas: sin gate k≥5 (precedente ciclos) y el 0 es dato
// honesto (DL-5/R15). Orden de aparición por created_at, JAMÁS orden por
// precio (R5/ADR-036: el precio se declara, nunca se compara).
router.get('/pedidos', async (_req: Request, res: Response) => {
  try {
    const filas = await prisma.mercado_pedidos.findMany({ orderBy: { created_at: 'asc' } });

    const porCiclo = new Map<string, Map<string, number>>();
    const nodoDeCiclo = new Map<string, string | null>();
    for (const f of filas) {
      const estados = porCiclo.get(f.ciclo_id) ?? new Map<string, number>();
      estados.set(f.estado, (estados.get(f.estado) ?? 0) + 1);
      porCiclo.set(f.ciclo_id, estados);
      nodoDeCiclo.set(f.ciclo_id, f.nodo_key);
    }

    res.status(200).json({
      success: true,
      data: {
        pedidos: filas.map((f: any) => filaPublicaPedido(f as PedidoRow)),
        por_ciclo: Array.from(porCiclo.entries()).map(([ciclo_id, estados]) => ({
          ciclo_id,
          nodo_key: nodoDeCiclo.get(ciclo_id) ?? null,
          total: Array.from(estados.values()).reduce((a: any, b: any) => a + b, 0),
          por_estado: Object.fromEntries(estados.entries()),
        })),
        regla: 'ADR-062: pedido por ciclo declarado por quien produce; modo monetaria|mixta (mixta liquida horas M3, C14); el precio lo declara quien produce, nunca se sugiere ni se compara',
        cautela: 'Sin pagos en v1 (ADR-064): la entrega se registra con evidencia de liquidación externa; sin comisión ni fees. Pedidos nacen declarados (R15) y el 0 es dato honesto (DL-5).',
      },
    });
  } catch (error) {
    throw error;
  }
});

// ─── M2-S3 (#505, épica #459): demanda_ancla institucional (ADR-063) ────────
// Patrón Preston/CLES: la institución ancla (actor organizacional con sesión —
// ADR-041, JAMÁS persona) publica demanda con plazo; los emprendimientos
// federados responden con sesión; la adjudicación es humana y bilateral (SOLO
// quien publicó adjudica una respuesta de SU ancla). Estados honestos
// sin_ofertas/sin_respuesta COMPUTADOS en lectura (R15/DL-5): la deuda
// institucional se declara, no se maquilla. C15: referencia_externa opcional.

type AnclaRow = {
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  titulo: string;
  descripcion: string | null;
  plazo_fecha: string;
  referencia_externa: string | null;
  estado: string;
  respuesta_adjudicada_id: string | null;
  motivo_cancelacion: string | null;
  created_at: Date;
};

function filaPublicaAncla(a: AnclaRow, respuestas: number, deuda: 'sin_ofertas' | 'sin_respuesta' | null) {
  return {
    id: a.id,
    nodo_key: a.nodo_key,
    subnodo_key: a.subnodo_key,
    titulo: a.titulo,
    descripcion: a.descripcion,
    plazo_fecha: a.plazo_fecha,
    referencia_externa: a.referencia_externa,
    estado: a.estado,
    deuda_institucional: deuda,
    respuestas,
    respuesta_adjudicada_id: a.respuesta_adjudicada_id,
    motivo_cancelacion: a.motivo_cancelacion,
    created_at: a.created_at.toISOString(),
    // publicador_hash y hash JAMÁS se exponen (Ley 25.326/ECO-1).
  };
}

function deudaDe(estado: string, respuestas: number): 'sin_ofertas' | 'sin_respuesta' | null {
  if (estado !== 'publicada') return null;
  return respuestas === 0 ? 'sin_ofertas' : 'sin_respuesta';
}

// Matriz CERRADA de la ancla: publicada → adjudicada → cumplida;
// 'cancelada' con motivo (desde publicada o adjudicada) — jamás una tercera vía.
const TRANSICIONES_ANCLA: Record<string, string[]> = {
  publicada: ['adjudicada', 'cancelada'],
  adjudicada: ['cumplida', 'cancelada'],
  cumplida: [],
  cancelada: [],
};

// POST /anclas — la institución ancla publica su demanda (con sesión).
// Idempotencia por hash (nodo|titulo|plazo|publicador).
router.post('/anclas', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof MercadoAnclaAltaSchema>;
  try {
    parsed = MercadoAnclaAltaSchema.parse(req.body ?? {});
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
    const publicador = seudonimo(session.id);
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una ancla
    // repetida dejaría de detectarse como duplicado.
    const hash = hashContenido(
      'social.ancla_mercado|' +
        JSON.stringify({ nodo_key: parsed.nodo_key, subnodo_key: parsed.subnodo_key ?? null, titulo: parsed.titulo, plazo_fecha: parsed.plazo_fecha }) +
        '|' +
        publicador,
    );
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay ancla acreditada y sin ancla no hay sello huérfano
    // (R4/R15) — acreditarORevertir se retira. El payload del sello es
    // NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const ancla = await tx.mercado_anclas.create({
          data: {
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            titulo: parsed.titulo,
            descripcion: parsed.descripcion ?? null,
            plazo_fecha: parsed.plazo_fecha,
            referencia_externa: parsed.referencia_externa ?? null,
            estado: 'publicada',
            publicador_hash: publicador,
            hash,
          },
        });
        return ancla;
      },
      sello: (ancla) => ({
        tipo: 'mercado.ancla_publicada',
        payload: { ancla_id: ancla.id, nodo_key: ancla.nodo_key, subnodo_key: ancla.subnodo_key, estado: ancla.estado },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único del ancla es la compuerta de idempotencia: un P2002
      // (en el hash del dominio o del sello) es el reintento de la misma
      // ancla — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'la ancla ya está publicada (idempotencia)' });
      return;
    }
    const ancla = r.fila;

    res.status(201).json({ success: true, data: filaPublicaAncla(ancla as unknown as AnclaRow, 0, 'sin_ofertas') });
  } catch (error) {
    throw error;
  }
});

// POST /anclas/:id/respuestas — el emprendimiento federado responde (con
// sesión). Una respuesta por respondedor por ancla (idempotencia).
router.post('/anclas/:id/respuestas', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof MercadoAnclaRespuestaSchema>;
  try {
    parsed = MercadoAnclaRespuestaSchema.parse(req.body ?? {});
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
    const respondedor = seudonimo(session.id);

    const ancla = await prisma.mercado_anclas.findUnique({ where: { id: req.params.id } });
    if (ancla === null) {
      res.status(404).json({ success: false, error: 'ancla no encontrada' });
      return;
    }
    if (ancla.estado !== 'publicada') {
      res.status(409).json({ success: false, error: 'la ancla no está publicada: solo recibe respuestas en ese estado' });
      return;
    }

    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // respuesta repetida dejaría de detectarse como duplicado.
    const hash = hashContenido('social.ancla_respuesta|' + ancla.id + '|' + respondedor);
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay respuesta acreditada y sin respuesta no hay sello
    // huérfano (R4/R15) — acreditarORevertir se retira. El payload del
    // sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const respuesta = await tx.mercado_anclas_respuestas.create({
          data: {
            ancla_id: ancla.id,
            nodo_key: ancla.nodo_key,
            propuesta: parsed.propuesta,
            respondedor_hash: respondedor,
            hash,
          },
        });
        return respuesta;
      },
      sello: (respuesta) => ({
        tipo: 'mercado.ancla_respuesta',
        payload: { ancla_id: ancla.id, respuesta_id: respuesta.id, nodo_key: ancla.nodo_key },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único de la respuesta es la compuerta de idempotencia: un
      // P2002 (en el hash del dominio o del sello) es el reintento de la
      // misma respuesta — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'ya respondiste a esta ancla (idempotencia)' });
      return;
    }
    const respuesta = r.fila;

    res.status(201).json({ success: true, data: { id: respuesta.id, ancla_id: ancla.id, propuesta: respuesta.propuesta, created_at: respuesta.created_at.toISOString() } });
  } catch (error) {
    throw error;
  }
});

// PATCH /anclas/:id/estado — transición de la matriz CERRADA (SOLO quien
// publicó; 'cancelada' exige motivo D23; 'adjudicada' exige respuesta_id de
// la PROPIA ancla — adjudicación humana bilateral, ADR-063).
router.patch('/anclas/:id/estado', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof MercadoAnclaEstadoCambioSchema>;
  try {
    parsed = MercadoAnclaEstadoCambioSchema.parse(req.body ?? {});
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
    const publicador = seudonimo(session.id);

    const ancla = await prisma.mercado_anclas.findUnique({ where: { id: req.params.id } });
    if (ancla === null) {
      res.status(404).json({ success: false, error: 'ancla no encontrada' });
      return;
    }
    if (ancla.publicador_hash !== publicador) {
      res.status(403).json({ success: false, error: 'solo quien publicó la ancla puede mover su estado' });
      return;
    }
    const permitidas = TRANSICIONES_ANCLA[ancla.estado] ?? [];
    if (!permitidas.includes(parsed.estado)) {
      res.status(409).json({ success: false, error: 'transición no permitida desde ' + ancla.estado });
      return;
    }
    if (parsed.estado === 'adjudicada') {
      const respuesta = await prisma.mercado_anclas_respuestas.findUnique({ where: { id: parsed.respuesta_id! } });
      if (respuesta === null || respuesta.ancla_id !== ancla.id) {
        res.status(409).json({ success: false, error: 'la respuesta adjudicada no existe o no pertenece a esta ancla' });
        return;
      }
    }

    // WP-1.3: transición y sello 'mercado.ancla_estado' en la misma
    // transacción (nucleo.registrar): sin sello no hay transición
    // acreditada y sin transición no hay sello huérfano (R4/R15) — el
    // revert manual de acreditarORevertir se retira. El payload del sello
    // es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = await tx.mercado_anclas.update({
          where: { id: ancla.id },
          data: {
            estado: parsed.estado,
            motivo_cancelacion: parsed.estado === 'cancelada' ? (parsed.motivo ?? null) : null,
            respuesta_adjudicada_id: parsed.estado === 'adjudicada' ? (parsed.respuesta_id ?? null) : ancla.respuesta_adjudicada_id,
          },
        });
        return actualizado;
      },
      sello: (actualizado) => ({
        tipo: 'mercado.ancla_estado',
        payload: { ancla_id: actualizado.id, estado: actualizado.estado, motivo: parsed.estado === 'cancelada' ? actualizado.motivo_cancelacion : null, respuesta_id: parsed.estado === 'adjudicada' ? actualizado.respuesta_adjudicada_id : null },
      }),
    });
    if (r.estado === 'duplicado') {
      // La transición no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del manejador de errores, con la transacción deshecha.
      console.error('[mercado] estado ancla: P2002 inesperado en la transición');
      throw new Error('[mercado] estado ancla: P2002 inesperado en la transición');
    }
    const actualizado = r.fila;

    const nRespuestas = await prisma.mercado_anclas_respuestas.count({ where: { ancla_id: ancla.id } });
    res.status(200).json({ success: true, data: filaPublicaAncla(actualizado as unknown as AnclaRow, nRespuestas, deudaDe(actualizado.estado, nRespuestas)) });
  } catch (error) {
    throw error;
  }
});

// GET /anclas — catálogo público honesto (sin hashes) + resumen por nodo con
// la deuda institucional VISIBLE (sin_ofertas/sin_respuesta computados). Las
// anclas son recursos institucionales, no personas: sin gate k≥5 (precedente
// ciclos) y el 0 es dato honesto (DL-5/R15). Orden de aparición, jamás ranking.
router.get('/anclas', async (_req: Request, res: Response) => {
  try {
    const filas = await prisma.mercado_anclas.findMany({ orderBy: { created_at: 'asc' } });
    const conteos = await prisma.mercado_anclas_respuestas.groupBy({ by: ['ancla_id'], _count: { _all: true } });
    const respuestasPorAncla = new Map<string, number>(conteos.map((c: any) => [c.ancla_id, c._count._all]));

    const porNodo = new Map<string, Map<string, number>>();
    const datos = filas.map((f: any) => {
      const n = respuestasPorAncla.get(f.id) ?? 0;
      const deuda = deudaDe(f.estado, n);
      const estados = porNodo.get(f.nodo_key) ?? new Map<string, number>();
      estados.set(f.estado, (estados.get(f.estado) ?? 0) + 1);
      if (deuda !== null) estados.set('con_deuda', (estados.get('con_deuda') ?? 0) + 1);
      porNodo.set(f.nodo_key, estados);
      return filaPublicaAncla(f as AnclaRow, n, deuda);
    });

    res.status(200).json({
      success: true,
      data: {
        anclas: datos,
        por_nodo: Array.from(porNodo.entries()).map(([nodo_key, estados]) => ({
          nodo_key,
          total: Array.from(estados.entries()).filter(([k]: [string, number]) => k !== 'con_deuda').reduce((a: any, b: any) => a + b[1], 0),
          con_deuda: estados.get('con_deuda') ?? 0,
          por_estado: Object.fromEntries(Array.from(estados.entries()).filter(([k]) => k !== 'con_deuda')),
        })),
        regla: 'ADR-063 (patrón Preston/CLES): la institución ancla publica demanda con plazo; los emprendimientos federados responden; la adjudicación es humana y bilateral (SOLO quien publicó adjudica)',
        cautela: 'Estados sin_ofertas/sin_respuesta COMPUTADOS en lectura: la deuda institucional se declara, no se maquilla (R15/DL-5). Sin pagos en v1 (ADR-064). Las tablas nacen vacías y el 0 es dato honesto.',
      },
    });
  } catch (error) {
    throw error;
  }
});

// ─── M2-S4 (#506, épica #459): datos de consumo como bien común (ADR-069) ───
// Agregado público de LECTURA PURA (sin sellos, sin escritura). Los agregados
// sobre QUIEN PRODUCE (personas y emprendimientos pseudónimos) exigen k≥5
// distintos (ADR-069): si hay menos, insuficiente_datos honesto y los campos
// de productores quedan null (JAMÁS 0 fabricado). JAMÁS filas por persona ni
// por emprendimiento individual. Ciclos y anclas: recursos institucionales
// (el 0 es dato honesto, DL-5 — precedente ciclos GET). Sin pagos (ADR-064).
router.get('/consumo', async (_req: Request, res: Response) => {
  try {
    const ciclos = await prisma.ciclos_pedidos.findMany({ select: { nodo_key: true, estado: true } });
    const anclas = await prisma.mercado_anclas.findMany({ select: { id: true, nodo_key: true, estado: true } });
    const respuestas = await prisma.mercado_anclas_respuestas.findMany({ select: { ancla_id: true } });
    const pedidos = await prisma.mercado_pedidos.findMany({ select: { nodo_key: true, modo: true, horas_comprometidas: true, productor_hash: true } });

    const respuestasPorAncla = new Map<string, number>();
    for (const r of respuestas) respuestasPorAncla.set(r.ancla_id, (respuestasPorAncla.get(r.ancla_id) ?? 0) + 1);

    const nodos = new Set<string>();
    for (const c of ciclos) nodos.add(c.nodo_key);
    for (const a of anclas) nodos.add(a.nodo_key);
    for (const p of pedidos) nodos.add(p.nodo_key);

    const K_MIN = K_ANON_MINIMO; // M9-S4 #511: única fuente del umbral (lib/kanon.ts, ADR-069)
    let nodosInsuficientes = 0;
    const porNodo = Array.from(nodos).sort().map((nodo_key) => {
      const ciclosNodo = ciclos.filter((c: any) => c.nodo_key === nodo_key);
      const ciclosPorEstado: Record<string, number> = {};
      for (const c of ciclosNodo) ciclosPorEstado[c.estado] = (ciclosPorEstado[c.estado] ?? 0) + 1;

      const anclasNodo = anclas.filter((a: any) => a.nodo_key === nodo_key);
      const anclasPorEstado: Record<string, number> = {};
      let conDeuda = 0;
      for (const a of anclasNodo) {
        anclasPorEstado[a.estado] = (anclasPorEstado[a.estado] ?? 0) + 1;
        if (deudaDe(a.estado, respuestasPorAncla.get(a.id) ?? 0) !== null) conDeuda += 1;
      }

      const pedidosNodo = pedidos.filter((p: any) => p.nodo_key === nodo_key);
      const productores = new Set(pedidosNodo.map((p: any) => p.productor_hash));
      const kCumplido = productores.size >= K_MIN;
      if (!kCumplido) nodosInsuficientes += 1;
      const porModo: Record<string, number> | null = kCumplido
        ? Object.fromEntries(Array.from(new Set(pedidosNodo.map((p: any) => p.modo))).map((m) => [m, pedidosNodo.filter((p: any) => p.modo === m).length]))
        : null;
      const horas = kCumplido ? pedidosNodo.reduce((acc: any, p: any) => acc + (p.horas_comprometidas ?? 0), 0) : null;

      return {
        nodo_key,
        ciclos: { total: ciclosNodo.length, por_estado: ciclosPorEstado },
        anclas: { total: anclasNodo.length, con_deuda: conDeuda, por_estado: anclasPorEstado },
        pedidos: {
          productores_distintos: productores.size,
          k_cumplido: kCumplido,
          insuficiente_datos: !kCumplido,
          total: kCumplido ? pedidosNodo.length : null,
          por_modo: porModo,
          horas_comprometidas: horas,
        },
      };
    });

    const auditoriaConsumo = auditarPrivacidad(porNodo);
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoriaConsumo,
        por_nodo: porNodo,
        insuficiente_datos: nodosInsuficientes,
        regla: 'ADR-069: los datos de consumo del mercado son bien común — agregados públicos con k-anonimato ≥5, JAMÁS por persona ni por emprendimiento individual (sin filas por productor)',
        cautela: 'Con menos de 5 productores distintos, los agregados de pedidos quedan null (insuficiente_datos honesto, nunca 0 fabricado). Ciclos y anclas son recursos institucionales: el 0 es dato honesto (DL-5/R15). C13: insumo del Índice de Acogida; C1: insumo de KPIs.',
      },
    });
  } catch (error) {
    throw error;
  }
});

// ─── M2-S5 (#507, épica #459): sello_ess por principios (ADR-065) ───────────
// Patrón WFTO adaptado: la organización declara sus CUATRO principios (con
// sesión, ADR-041); la verificación es HUMANA y JAMÁS auto (otro actor con
// sesión, 409 si intenta autoverificarse); revalidación anual (transición
// verificado → verificado que avanza revalidado_hasta); retiro con resolución
// CITADA (refine D23-style). Validador anti-ranking A NIVEL CONTRATO
// (ANTI_RANKING_RE: sin ranking, sin niveles, sin posicionamiento pagado).
// C12 (Bloque 9): el sello DISTINGUE, no habilita ninguna puerta comercial.

type SelloEssRow = {
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  organizacion_nombre: string;
  descripcion: string | null;
  reciprocidad: boolean;
  trabajo_digno: boolean;
  precios_declarados: boolean;
  sin_descarte: boolean;
  estado: string;
  revalidado_hasta: string | null;
  resolucion: string | null;
  created_at: Date;
};

function filaPublicaSelloEss(s: SelloEssRow, hoy: string) {
  return {
    id: s.id,
    nodo_key: s.nodo_key,
    subnodo_key: s.subnodo_key,
    organizacion_nombre: s.organizacion_nombre,
    descripcion: s.descripcion,
    principios: {
      reciprocidad: s.reciprocidad,
      trabajo_digno: s.trabajo_digno,
      precios_declarados: s.precios_declarados,
      sin_descarte: s.sin_descarte,
    },
    estado: s.estado,
    revalidado_hasta: s.revalidado_hasta,
    revalidacion_vencida: s.estado === 'verificado' && s.revalidado_hasta !== null ? s.revalidado_hasta < hoy : null,
    resolucion: s.resolucion,
    created_at: s.created_at.toISOString(),
    // solicitante_hash y hash JAMÁS se exponen (Ley 25.326/ECO-1).
  };
}

// Matriz CERRADA del sello: solicitado → verificado/retirado; verificado →
// retirado o revalidación (verificado → verificado avanza revalidado_hasta).
const TRANSICIONES_SELLO_ESS: Record<string, string[]> = {
  solicitado: ['verificado', 'retirado'],
  verificado: ['retirado', 'verificado'],
  retirado: [],
};

// POST /sellos-ess — la organización declara sus principios (con sesión).
// Idempotencia por hash (nombre|nodo|solicitante).
router.post('/sellos-ess', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof MercadoSelloEssAltaSchema>;
  try {
    parsed = MercadoSelloEssAltaSchema.parse(req.body ?? {});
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
    const solicitante = seudonimo(session.id);
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y un sello
    // repetido dejaría de detectarse como duplicado.
    const hash = hashContenido(
      'social.sello_ess|' +
        JSON.stringify({ nodo_key: parsed.nodo_key, subnodo_key: parsed.subnodo_key ?? null, organizacion_nombre: parsed.organizacion_nombre }) +
        '|' +
        solicitante,
    );
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay sello ESS acreditado y sin sello ESS no hay sello
    // huérfano (R4/R15) — acreditarORevertir se retira. El payload del
    // sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const sello = await tx.sellos_ess.create({
          data: {
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            organizacion_nombre: parsed.organizacion_nombre,
            descripcion: parsed.descripcion ?? null,
            reciprocidad: parsed.principios.reciprocidad,
            trabajo_digno: parsed.principios.trabajo_digno,
            precios_declarados: parsed.principios.precios_declarados,
            sin_descarte: parsed.principios.sin_descarte,
            estado: 'solicitado',
            solicitante_hash: solicitante,
            hash,
          },
        });
        return sello;
      },
      sello: (sello) => ({
        tipo: 'mercado.sello_ess_solicitado',
        payload: { sello_id: sello.id, nodo_key: sello.nodo_key, subnodo_key: sello.subnodo_key, estado: sello.estado },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único del sello ESS es la compuerta de idempotencia: un
      // P2002 (en el hash del dominio o del sello) es el reintento del
      // mismo sello — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'el sello ya está declarado (idempotencia)' });
      return;
    }
    const sello = r.fila;

    res.status(201).json({ success: true, data: filaPublicaSelloEss(sello as unknown as SelloEssRow, new Date().toISOString().slice(0, 10)) });
  } catch (error) {
    throw error;
  }
});

// PATCH /sellos-ess/:id/estado — verificación humana JAMÁS auto (otro actor
// con sesión); 'retirado' exige resolución citada; 'verificado' desde
// 'verificado' ES la revalidación anual (avanza revalidado_hasta +365 días).
router.patch('/sellos-ess/:id/estado', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof MercadoSelloEssEstadoCambioSchema>;
  try {
    parsed = MercadoSelloEssEstadoCambioSchema.parse(req.body ?? {});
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
    const verificador = seudonimo(session.id);

    const sello = await prisma.sellos_ess.findUnique({ where: { id: req.params.id } });
    if (sello === null) {
      res.status(404).json({ success: false, error: 'sello no encontrado' });
      return;
    }
    if (sello.solicitante_hash === verificador) {
      res.status(409).json({ success: false, error: 'nadie verifica su propia declaración (ADR-065)' });
      return;
    }
    if (yaCambio(res, parsed.desde, sello.estado)) return;
    const permitidas = TRANSICIONES_SELLO_ESS[sello.estado] ?? [];
    if (!permitidas.includes(parsed.estado)) {
      res.status(409).json({ success: false, error: 'transición no permitida desde ' + sello.estado });
      return;
    }

    const esRevalidacion = sello.estado === 'verificado' && parsed.estado === 'verificado';
    const revalidadoHasta = parsed.estado === 'verificado' ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10) : sello.revalidado_hasta;

    // WP-1.3: transición y sello 'mercado.sello_ess_estado' en la misma
    // transacción (nucleo.registrar): sin sello no hay transición
    // acreditada y sin transición no hay sello huérfano (R4/R15) — el
    // revert manual de acreditarORevertir se retira. El payload del sello
    // es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = await tx.sellos_ess.update({
          where: { id: sello.id, estado: sello.estado },
          data: {
            estado: parsed.estado,
            revalidado_hasta: revalidadoHasta,
            resolucion: parsed.estado === 'retirado' ? (parsed.resolucion ?? null) : null,
          },
        });
        return actualizado;
      },
      sello: (actualizado) => ({
        tipo: 'mercado.sello_ess_estado',
        payload: { sello_id: actualizado.id, estado: actualizado.estado, revalidacion: esRevalidacion, revalidado_hasta: parsed.estado === 'verificado' ? revalidadoHasta : null, resolucion: parsed.estado === 'retirado' ? actualizado.resolucion : null, motivo: parsed.motivo ?? null },
      }),
    });
    if (r.estado === 'duplicado') {
      // La transición no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del manejador de errores, con la transacción deshecha.
      console.error('[mercado] estado sello ESS: P2002 inesperado en la transición');
      throw new Error('[mercado] estado sello ESS: P2002 inesperado en la transición');
    }
    const actualizado = r.fila;

    res.status(200).json({ success: true, data: filaPublicaSelloEss(actualizado as unknown as SelloEssRow, new Date().toISOString().slice(0, 10)) });
  } catch (error) {
    if (perdioLaCarrera(res, error)) return;
    throw error;
  }
});

// GET /sellos-ess — catálogo público honesto (sin hashes) + resumen por nodo.
// El sello es DISTINCIÓN PÚBLICA por diseño (distinguido ≠ habilitado, C12):
// sin gate k≥5 (precedente ciclos/sellos públicos) y el 0 es dato honesto
// (DL-5/R15). Orden de aparición, jamás ranking (R5/ADR-036).
router.get('/sellos-ess', async (_req: Request, res: Response) => {
  try {
    const filas = await prisma.sellos_ess.findMany({ orderBy: { created_at: 'asc' } });
    const hoy = new Date().toISOString().slice(0, 10);

    const porNodo = new Map<string, Map<string, number>>();
    const datos = filas.map((f: any) => {
      const fila = filaPublicaSelloEss(f as SelloEssRow, hoy);
      const estados = porNodo.get(f.nodo_key) ?? new Map<string, number>();
      estados.set(f.estado, (estados.get(f.estado) ?? 0) + 1);
      if (fila.revalidacion_vencida === true) estados.set('vencidas', (estados.get('vencidas') ?? 0) + 1);
      porNodo.set(f.nodo_key, estados);
      return fila;
    });

    res.status(200).json({
      success: true,
      data: {
        sellos: datos,
        por_nodo: Array.from(porNodo.entries()).map(([nodo_key, estados]) => ({
          nodo_key,
          total: Array.from(estados.entries()).filter(([k]: [string, number]) => k !== 'vencidas').reduce((a: any, b: any) => a + b[1], 0),
          verificados: estados.get('verificado') ?? 0,
          retirados: estados.get('retirado') ?? 0,
          vencidas: estados.get('vencidas') ?? 0,
        })),
        regla: 'ADR-065 (patrón WFTO adaptado): el sello ESS verifica a la organización por CUATRO principios (reciprocidad, trabajo digno, precios declarados por quien produce, sin descarte); verificación humana JAMÁS auto; revalidación anual; retiro con resolución citada',
        cautela: 'C12/Bloque 9: el sello DISTINGUE, no habilita — ninguna puerta comercial se abre o cierra por el sello. Sin ranking, sin niveles, sin posicionamiento pagado (validador anti-ranking a nivel contrato). El 0 es dato honesto (DL-5/R15).',
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
