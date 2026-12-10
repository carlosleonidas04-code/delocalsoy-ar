import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { DestrezaIntercambioAltaSchema, DestrezaOfertaEstadoCambioSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { xaddEventReference } from '@delocalsoy/redis';

/**
 * Plataforma Social León XIV — M5-S4 (#501, épica #459): destrezas de
 * intercambio (modelo Nazaret, ADR-046/055).
 *
 * POST /api/destrezas            — alta con sesión: TODA persona puede ser
 *                                  oferente (a diferencia de las ofertas M4,
 *                                  de organizaciones — ADR-041); la destreza
 *                                  reusa el enum CERRADO de fortalezas de
 *                                  M5-S1 (coherencia de perfiles); nace
 *                                  'activa'; sello
 *                                  destrezas.oferta_declarada + rollback.
 * GET  /api/destrezas            — catálogo público sin PII (jamás
 *                                  titular_hash ni created_by_hash): solo
 *                                  ofertas 'activa' (la pausada sale del
 *                                  catálogo), orden cronológico
 *                                  anti-ranking (R5/ADR-036).
 * PATCH /api/destrezas/:id/estado — activa|pausada, SOLO el titular de la
 *                                  oferta (403 si no); sello
 *                                  destrezas.oferta_estado + rollback.
 * GET  /api/destrezas/agregado   — agregado público por destreza con gate
 *                                  k≥5 (ADR-069): el agregado es sobre
 *                                  PERSONAS oferentes (a diferencia de la
 *                                  cobertura M5-S3, sobre recursos);
 *                                  insuficiente_datos honesto, null ≠ 0
 *                                  (R15). Insumo C13 del Índice de Acogida.
 *
 * costo_horas declarado (null = sin costo declarado, R15): liquidable en
 * HORAS vía M3 — una hora = una hora (ADR-054); la emisión real en el
 * ledger entra cuando el enum de actividades verificadas (ADR-055) gane el
 * motivo destreza_intercambio con su evidencia: NO se inventa la emisión
 * aquí (nota C14 honesta). Anti-PII sin eco (Ley 25.326/ADR-027). La tabla
 * NACE VACÍA (R15).
 */

const router: Router = Router();

type DestrezaRow = {
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  destreza: string;
  descripcion: string | null;
  costo_horas: number | null;
  modalidad: string | null;
  estado: string;
  titular_hash: string;
  created_by_hash: string;
  created_at: Date;
};

function filaPublica(d: DestrezaRow) {
  return {
    id: d.id,
    nodo_key: d.nodo_key,
    subnodo_key: d.subnodo_key,
    destreza: d.destreza,
    descripcion: d.descripcion,
    costo_horas: d.costo_horas, // null = sin costo declarado (R15: null ≠ 0)
    modalidad: d.modalidad,
    estado: d.estado,
    created_at: d.created_at.toISOString(),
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

// POST / — alta de la oferta de destreza (persona oferente con sesión,
// modelo Nazaret — ADR-046). Idempotencia por hash (titular|destreza|nodo).
router.post('/', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof DestrezaIntercambioAltaSchema>;
  try {
    parsed = DestrezaIntercambioAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: nodo_key, destreza (enum cerrado de fortalezas M5-S1) y opcionales según contrato (M5-S4)', details: error.issues });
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
      .update('destreza_intercambio|' + titular + '|' + parsed.destreza + '|' + parsed.nodo_key)
      .digest('hex');
    const fila = (await prisma.destrezas_intercambio.create({
      data: {
        nodo_key: parsed.nodo_key,
        subnodo_key: parsed.subnodo_key ?? null,
        destreza: parsed.destreza,
        descripcion: parsed.descripcion ?? null,
        costo_horas: parsed.costo_horas ?? null,
        modalidad: parsed.modalidad ?? null,
        estado: 'activa',
        titular_hash: titular,
        created_by_hash: titular,
        hash,
      },
    })) as DestrezaRow;

    try {
      await sellar('destrezas.oferta_declarada', { oferta_id: fila.id, nodo_key: fila.nodo_key, destreza: fila.destreza });
    } catch (err) {
      // Rollback honesto (R4/R15): sin sello no hay alta.
      await prisma.destrezas_intercambio.delete({ where: { id: fila.id } }).catch(() => undefined);
      console.error('[destrezas] sello alta:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'fallo al sellar la oferta de destreza' });
      return;
    }

    res.status(201).json({ success: true, data: filaPublica(fila) });
  } catch (err: any) {
    if (err && err.code === 'P2002') {
      res.status(409).json({ success: false, error: 'oferta duplicada: esa persona ya ofrece esa destreza en ese nodo (idempotencia titular|destreza|nodo)' });
      return;
    }
    console.error('[destrezas] alta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar la oferta de destreza' });
  }
});

// GET / — catálogo público sin PII: solo ofertas 'activa' (la pausada sale
// del catálogo), orden cronológico anti-ranking (R5/ADR-036).
router.get('/', async (_req: Request, res: Response) => {
  try {
    const rows = (await prisma.destrezas_intercambio.findMany({
      where: { estado: 'activa' },
      orderBy: { created_at: 'asc' },
      take: 200,
    })) as DestrezaRow[];
    res.json({ success: true, data: rows.map(filaPublica), count: rows.length });
  } catch (err) {
    console.error('[destrezas] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al listar las destrezas de intercambio' });
  }
});

// PATCH /:id/estado — activa|pausada, SOLO el titular de la oferta (403 si
// no). Pausar saca la oferta del catálogo: es decisión de la persona, no
// del sistema (R15: el estado se expone, jamás se maquilla).
router.patch('/:id/estado', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof DestrezaOfertaEstadoCambioSchema>;
  try {
    parsed = DestrezaOfertaEstadoCambioSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: estado (activa|pausada) según contrato (M5-S4)', details: error.issues });
      return;
    }
    throw error;
  }

  try {
    const session = res.locals.usuario as { id: string };
    const titular = seudonimo(session.id);
    const existente = (await prisma.destrezas_intercambio.findUnique({ where: { id: req.params.id } })) as DestrezaRow | null;
    if (!existente) {
      res.status(404).json({ success: false, error: 'oferta no encontrada' });
      return;
    }
    if (existente.titular_hash !== titular) {
      res.status(403).json({ success: false, error: 'solo la persona oferente puede cambiar el estado de su oferta' });
      return;
    }
    if (existente.estado === parsed.estado) {
      res.status(409).json({ success: false, error: 'la oferta ya está en ese estado' });
      return;
    }
    await prisma.destrezas_intercambio.update({ where: { id: existente.id }, data: { estado: parsed.estado } });

    try {
      await sellar('destrezas.oferta_estado', { oferta_id: existente.id, nodo_key: existente.nodo_key, desde: existente.estado, hasta: parsed.estado });
    } catch (err) {
      await prisma.destrezas_intercambio.update({ where: { id: existente.id }, data: { estado: existente.estado } }).catch(() => undefined);
      console.error('[destrezas] sello estado:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'fallo al sellar el cambio de estado de la oferta' });
      return;
    }

    const actualizado = (await prisma.destrezas_intercambio.findUnique({ where: { id: existente.id } })) as DestrezaRow;
    res.json({ success: true, data: filaPublica(actualizado) });
  } catch (err) {
    console.error('[destrezas] estado:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al cambiar el estado de la oferta' });
  }
});

// GET /agregado — agregado público por destreza, gate k≥5 (ADR-069): el
// agregado es sobre PERSONAS oferentes (precedente capacidades M5-S1,
// a diferencia de la cobertura M5-S3 sobre recursos). Debajo de 5:
// insuficiente_datos — se declara, jamás se maquilla (R15). Insumo C13.
router.get('/agregado', async (_req: Request, res: Response) => {
  try {
    const rows = (await prisma.destrezas_intercambio.findMany({
      where: { estado: 'activa' },
      select: { destreza: true },
      take: 5000,
    })) as Array<{ destreza: string }>;
    const porDestreza = new Map<string, number>();
    for (const r of rows) {
      porDestreza.set(r.destreza, (porDestreza.get(r.destreza) ?? 0) + 1);
    }
    const suficientes: Array<{ destreza: string; ofertas: number }> = [];
    let insuficiente = 0;
    for (const [destreza, ofertas] of porDestreza) {
      if (ofertas >= 5) suficientes.push({ destreza, ofertas });
      else insuficiente += 1;
    }
    suficientes.sort((a: any, b: any) => a.destreza.localeCompare(b.destreza)); // alfabético anti-ranking
    res.json({
      success: true,
      data: {
        total: rows.length,
        por_destreza: suficientes,
        insuficiente_datos: insuficiente, // destrezas con < 5 oferentes: visibles como vacío honesto (R15)
      },
    });
  } catch (err) {
    console.error('[destrezas] agregado:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al calcular el agregado de destrezas' });
  }
});

export default router;
