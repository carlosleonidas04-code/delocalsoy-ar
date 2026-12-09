import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { CicloPedidoAltaSchema, CicloPedidoEstadoCambioSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { xaddEventReference } from '@delocalsoy/redis';

/**
 * Plataforma Social León XIV — M2-S1 (#503, épica #459): dominio mercado —
 * ciclos_pedido (ADR-062/D22, patrón OFN/Katuma).
 *
 * POST /api/mercado/ciclos            — el ciclo lo declara un actor
 *                                       organizacional con sesión (ADR-041:
 *                                       JAMÁS persona); nace 'borrador'
 *                                       (R15); sello mercado.ciclo_declarado
 *                                       + rollback.
 * PATCH /api/mercado/ciclos/:id/estado — matriz CERRADA: borrador → abierto →
 *                                       cerrado → entregado; 'cancelado' con
 *                                       motivo EXIGIDO desde borrador/abierto
 *                                       (la deuda se declara, no se maquilla
 *                                       — ADR-062/D23); SOLO quien declaró;
 *                                       sello mercado.ciclo_estado + rollback.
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

function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

async function sellar(tipoSello: string, payloadSello: Record<string, unknown>): Promise<void> {
  const occurredAt = new Date();
  const event = await prisma.events_raw.create({
    data: {
      type: tipoSello,
      payload: payloadSello as object,
      hash: createHash('sha256').update(tipoSello + '|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello)).digest('hex'),
      occurred_at: occurredAt,
    },
  });
  await xaddEventReference('events:raw', { event_id: event.id, type: event.type, hash: event.hash, occurred_at: event.occurred_at.toISOString() });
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
    const hash = createHash('sha256')
      .update(
        'social.ciclo_mercado|' +
          JSON.stringify({
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            nombre: parsed.nombre,
          }) +
          '|' +
          titular,
      )
      .digest('hex');

    const ciclo = await prisma.ciclos_pedidos.create({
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

    await sellar('mercado.ciclo_declarado', { ciclo_id: ciclo.id, nodo_key: ciclo.nodo_key, subnodo_key: ciclo.subnodo_key, estado: ciclo.estado });

    res.status(201).json({ success: true, data: filaPublica(ciclo as unknown as CicloRow) });
  } catch (error: any) {
    if (error?.code === 'P2002') {
      res.status(409).json({ success: false, error: 'el ciclo ya está declarado (idempotencia)' });
      return;
    }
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

    const actualizado = await prisma.ciclos_pedidos.update({
      where: { id: ciclo.id },
      data: {
        estado: parsed.estado,
        motivo_cancelacion: parsed.estado === 'cancelado' ? (parsed.motivo ?? null) : null,
      },
    });

    await sellar('mercado.ciclo_estado', { ciclo_id: actualizado.id, estado: actualizado.estado, motivo: parsed.estado === 'cancelado' ? actualizado.motivo_cancelacion : null });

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
          total: Array.from(estados.values()).reduce((a, b) => a + b, 0),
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

export default router;
