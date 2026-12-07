import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { ActorSocialAltaSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { xaddEventReference } from '@delocalsoy/redis';

/**
 * Plataforma Social León XIV — M0-S1 (#482, épica #459): actores_sociales de
 * primera clase (ADR-041/D1).
 *
 * GET  /api/actores-sociales      — lectura PÚBLICA honesta: filtros nodo/tipo,
 *                                   orden DECLARADO anti-ranking (cronológico
 *                                   por alta, jamás score — R5/ADR-036).
 * POST /api/actores-sociales      — alta con sesión, anti-PII server-side
 *                                   (ADR-027) ANTES de persistir y sin eco,
 *                                   idempotencia sha256 → 409, sello
 *                                   social.actor_declarado SIN PII + rollback.
 * GET  /api/actores-sociales/:id  — ficha pública anónima; 404 honesto sin eco.
 *
 * Sin datos de contacto públicos: mediación bilateral (ADR-041). Las personas
 * físicas NUNCA llevan nombre_publico (el contrato lo rechaza). Sin FKs
 * cross-dominio: created_by_hash es pseudónimo sha256(32) del usuario, jamás
 * FK a usuarios (ECO-1). Alta nace 'declarado' (R15); 'validado_por_referente'
 * llega con M0-S2 (#483).
 */
const router: Router = Router();

function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

type ActorRow = {
  id: string;
  tipo: string;
  nombre_publico: string | null;
  nodo_key: string;
  subnodo_key: string | null;
  descripcion: string | null;
  verificacion: string;
  origen: string;
  created_at: Date;
};

function filaPublica(a: ActorRow) {
  return {
    id: a.id,
    tipo: a.tipo,
    nombre_publico: a.nombre_publico,
    nodo_key: a.nodo_key,
    subnodo_key: a.subnodo_key,
    descripcion: a.descripcion,
    verificacion: a.verificacion,
    origen: a.origen,
    created_at: a.created_at,
  };
}

// GET / — público. Orden DECLARADO anti-ranking: cronológico por alta.
router.get('/', async (req: Request, res: Response) => {
  try {
    const nodo = typeof req.query.nodo === 'string' ? req.query.nodo : undefined;
    const tipo = typeof req.query.tipo === 'string' ? req.query.tipo : undefined;
    const where: Record<string, unknown> = {};
    if (nodo) where.nodo_key = nodo;
    if (tipo) where.tipo = tipo;
    const rows = (await prisma.actores_sociales.findMany({
      where,
      orderBy: { created_at: 'asc' },
      take: 200,
    })) as ActorRow[];
    res.json({ success: true, data: rows.map(filaPublica), count: rows.length });
  } catch (err) {
    console.error('[actores-sociales] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al listar los actores sociales' });
  }
});

// POST / — alta con sesión (ciudadano+). Anti-PII antes de persistir, sin eco.
router.post('/', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ActorSocialAltaSchema>;
  try {
    parsed = ActorSocialAltaSchema.parse(req.body ?? {});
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
        'social.actor_declarado|' +
          JSON.stringify({
            tipo: parsed.tipo,
            nombre_publico: parsed.nombre_publico ?? null,
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            descripcion: parsed.descripcion ?? null,
          }) +
          '|' +
          autor,
      )
      .digest('hex');

    const actor = (await prisma.actores_sociales.create({
      data: {
        tipo: parsed.tipo,
        nombre_publico: parsed.nombre_publico ?? null,
        nodo_key: parsed.nodo_key,
        subnodo_key: parsed.subnodo_key ?? null,
        descripcion: parsed.descripcion ?? null,
        verificacion: 'declarado',
        origen: 'alta_directa',
        created_by_hash: autor,
        hash,
      },
    })) as ActorRow;

    // Sello en events_raw SIN PII (ADR-045): {actor_id, tipo, nodo_key, verificacion, created_by_hash}.
    const occurredAt = new Date();
    const payloadSello = { actor_id: actor.id, tipo: actor.tipo, nodo_key: actor.nodo_key, verificacion: actor.verificacion, created_by_hash: autor };
    try {
      const event = await prisma.events_raw.create({
        data: {
          type: 'social.actor_declarado',
          payload: payloadSello as object,
          hash: createHash('sha256').update('social.actor_declarado|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello)).digest('hex'),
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
      // Rollback honesto (R4/R15): sin sello no hay actor acreditado.
      await prisma.actores_sociales.delete({ where: { id: actor.id } }).catch(() => undefined);
      console.error('[actores-sociales] sello alta:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'no se pudo sellar el actor declarado' });
      return;
    }

    res.status(201).json({ success: true, data: filaPublica(actor) });
  } catch (err) {
    if ((err as { code?: string })?.code === 'P2002') {
      res.status(409).json({ success: false, error: 'el actor social ya fue declarado (idempotencia sha256)' });
      return;
    }
    console.error('[actores-sociales] alta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar el actor social' });
  }
});

// GET /:id — ficha pública anónima. 404 honesto sin eco.
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const actor = await prisma.actores_sociales.findUnique({ where: { id: req.params.id } });
    if (actor === null) {
      res.status(404).json({ success: false, error: 'actor social no encontrado' });
      return;
    }
    res.json({ success: true, data: filaPublica(actor as ActorRow) });
  } catch (err) {
    console.error('[actores-sociales] detalle:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener el actor social' });
  }
});

export default router;
