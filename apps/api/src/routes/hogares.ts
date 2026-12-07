import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { HogarAltaSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { xaddEventReference } from '@delocalsoy/redis';

/**
 * Plataforma Social León XIV — M0-S1 (#482, épica #459): hogares SIN geometría
 * exacta (ADR-042/D2). El contrato .strict() rechaza lat/lng por construcción
 * (Ley 25.326 / R15); solo ubicación textual del vocabulario de zonas.
 *
 * POST /api/hogares           — alta con sesión, anti-PII, idempotencia → 409,
 *                               sello social.hogar_declarado sin PII + rollback.
 * GET  /api/hogares/agregado  — agregado público k-anónimo por subnodo
 *                               (ADR-069: gate ≥5; debajo la fila NO se publica
 *                               y se cuenta en insuficiente_datos — null ≠ 0,
 *                               R15). El domicilio individual JAMÁS se lista.
 */
const router: Router = Router();

function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

const GATE_K = 5;

router.post('/', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof HogarAltaSchema>;
  try {
    parsed = HogarAltaSchema.parse(req.body ?? {});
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
    const autor = seudonimo(session.id);
    const hash = createHash('sha256')
      .update(
        'social.hogar_declarado|' +
          JSON.stringify({
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            ubicacion_referencia: parsed.ubicacion_referencia ?? null,
            composicion: parsed.composicion ?? null,
          }) +
          '|' +
          autor,
      )
      .digest('hex');

    const hogar = await prisma.hogares.create({
      data: {
        nodo_key: parsed.nodo_key,
        subnodo_key: parsed.subnodo_key ?? null,
        ubicacion_referencia: parsed.ubicacion_referencia ?? null,
        composicion: (parsed.composicion ?? undefined) as object | undefined,
        created_by_hash: autor,
        hash,
      },
    });

    const occurredAt = new Date();
    const payloadSello = { hogar_id: hogar.id, nodo_key: hogar.nodo_key, subnodo_key: hogar.subnodo_key, created_by_hash: autor };
    try {
      const event = await prisma.events_raw.create({
        data: {
          type: 'social.hogar_declarado',
          payload: payloadSello as object,
          hash: createHash('sha256').update('social.hogar_declarado|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello)).digest('hex'),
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
      await prisma.hogares.delete({ where: { id: hogar.id } }).catch(() => undefined);
      console.error('[hogares] sello alta:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'no se pudo sellar el hogar declarado' });
      return;
    }

    res.status(201).json({ success: true, data: { id: hogar.id, nodo_key: hogar.nodo_key, subnodo_key: hogar.subnodo_key, created_at: hogar.created_at } });
  } catch (err) {
    if ((err as { code?: string })?.code === 'P2002') {
      res.status(409).json({ success: false, error: 'el hogar ya fue declarado (idempotencia sha256)' });
      return;
    }
    console.error('[hogares] alta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar el hogar' });
  }
});

// GET /agregado — público k-anónimo por subnodo (ADR-069: gate ≥5 → si no,
// insuficiente_datos; jamás 0 maquillado, R15). Sin listado individual jamás.
router.get('/agregado', async (_req: Request, res: Response) => {
  try {
    const rows = await prisma.hogares.groupBy({
      by: ['nodo_key', 'subnodo_key'],
      _count: { _all: true },
    });
    const por_subnodo: Array<{ nodo_key: string; subnodo_key: string; hogares: number }> = [];
    let insuficiente = 0;
    let total = 0;
    for (const r of rows) {
      const n = r._count._all;
      total += n;
      if (r.subnodo_key) {
        if (n >= GATE_K) {
          por_subnodo.push({ nodo_key: r.nodo_key, subnodo_key: r.subnodo_key, hogares: n });
        } else {
          insuficiente += 1; // subnodo bajo el gate: se declara, jamás se publica
        }
      }
    }
    res.json({ success: true, data: { total, por_subnodo, insuficiente_datos: insuficiente } });
  } catch (err) {
    console.error('[hogares] agregado:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al calcular el agregado de hogares' });
  }
});

export default router;
