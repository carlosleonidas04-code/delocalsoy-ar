import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { ReferentePropuestaSchema, ReferenteRatificacionSchema } from '@delocalsoy/contracts';
import { requireJwt, requireRole } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { xaddEventReference } from '@delocalsoy/redis';

/**
 * Plataforma Social León XIV — M0-S2 (#483, épica #459): padrón de
 * referentes territoriales (ADR-044/D4) como extensión del patrón R9.
 *
 * GET  /api/referentes               — lectura PÚBLICA honesta: filtros
 *                                      nodo/ambito/estado, orden DECLARADO
 *                                      anti-ranking (cronológico por alta,
 *                                      jamás score — R5/ADR-036).
 * POST /api/referentes               — curaduría SOLO admin (ADR-031): el
 *                                      padrón nace 'propuesto' (R15);
 *                                      idempotencia sha256 → 409.
 * POST /api/referentes/:id/ratificar — acto institucional de la DH (patrón
 *                                      decision_dh, como practicas LIC-R3):
 *                                      el mandato NUNCA se persiste ni se
 *                                      responde — solo su hash sha256
 *                                      truncado; sello referente.ratificado
 *                                      SIN PII (ADR-045) con rollback
 *                                      (R4/R15); 409 honesto si ya está.
 *
 * El referente valida, no decide (D4): es un ALIAS público pseudónimo —
 * jamás nombre real ni contacto (Ley 25.326/ADR-027, compuerta server-side
 * con anti-PII y sin eco). Sin FKs cross-dominio: propuesto_por_hash es
 * pseudónimo sha256(32) del admin, jamás FK a usuarios (ECO-1). La tabla
 * NACE VACÍA (R15).
 */
const router: Router = Router();

// Pseudónimo del admin (sha256 truncado) — irreversible, sin PII.
function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

type ReferenteRow = {
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  alias: string;
  ambito: string;
  descripcion: string | null;
  estado: string;
  mandato_hash: string | null;
  ratificado_en: Date | null;
  created_at: Date;
};

function filaPublica(r: ReferenteRow) {
  return {
    id: r.id,
    nodo_key: r.nodo_key,
    subnodo_key: r.subnodo_key,
    alias: r.alias,
    ambito: r.ambito,
    descripcion: r.descripcion,
    estado: r.estado,
    ratificado_en: r.ratificado_en,
    created_at: r.created_at,
  };
}

// GET / — público. Orden DECLARADO anti-ranking: cronológico por alta.
router.get('/', async (req: Request, res: Response) => {
  try {
    const nodo = typeof req.query.nodo === 'string' ? req.query.nodo : undefined;
    const ambito = typeof req.query.ambito === 'string' ? req.query.ambito : undefined;
    const estado = typeof req.query.estado === 'string' ? req.query.estado : undefined;
    const where: Record<string, unknown> = {};
    if (nodo) where.nodo_key = nodo;
    if (ambito) where.ambito = ambito;
    if (estado) where.estado = estado;
    const rows = (await prisma.referentes.findMany({
      where,
      orderBy: { created_at: 'asc' },
      take: 200,
    })) as ReferenteRow[];
    res.json({ success: true, data: rows.map(filaPublica), count: rows.length });
  } catch (err) {
    console.error('[referentes] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al listar los referentes' });
  }
});

// POST / — curaduría SOLO admin (ADR-031). La propuesta es registro
// administrativo SIN sello: el acto con traza sellada es la RATIFICACIÓN.
router.post('/', requireJwt, requireRole('admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ReferentePropuestaSchema>;
  try {
    parsed = ReferentePropuestaSchema.parse(req.body ?? {});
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
        'social.referente_propuesto|' +
          JSON.stringify({
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            alias: parsed.alias,
            ambito: parsed.ambito,
            descripcion: parsed.descripcion ?? null,
          }) +
          '|' +
          autor,
      )
      .digest('hex');

    const referente = (await prisma.referentes.create({
      data: {
        nodo_key: parsed.nodo_key,
        subnodo_key: parsed.subnodo_key ?? null,
        alias: parsed.alias,
        ambito: parsed.ambito,
        descripcion: parsed.descripcion ?? null,
        estado: 'propuesto',
        propuesto_por_hash: autor,
        hash,
      },
    })) as ReferenteRow;

    res.status(201).json({ success: true, data: filaPublica(referente) });
  } catch (err) {
    if ((err as { code?: string })?.code === 'P2002') {
      res.status(409).json({ success: false, error: 'la propuesta del referente ya fue registrada (idempotencia sha256)' });
      return;
    }
    console.error('[referentes] alta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al proponer el referente' });
  }
});

// POST /:id/ratificar — acto institucional de la DH (solo admin, patrón
// ADR-031). Sello SIN PII con rollback honesto (R4/R15).
router.post('/:id/ratificar', requireJwt, requireRole('admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ReferenteRatificacionSchema>;
  try {
    parsed = ReferenteRatificacionSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  try {
    const referente = await prisma.referentes.findUnique({ where: { id: req.params.id } });
    if (referente === null) {
      res.status(404).json({ success: false, error: 'referente no encontrado' });
      return;
    }
    if ((referente as ReferenteRow).estado === 'ratificado') {
      res.status(409).json({ success: false, error: 'el referente ya fue ratificado (acto ya sellado)' });
      return;
    }

    // El mandato NUNCA se persiste ni se responde — solo su hash (ADR-031).
    const mandatoHash = createHash('sha256').update(parsed.mandato).digest('hex').slice(0, 32);
    const ratificadorHash = seudonimo((res.locals.usuario as { id: string }).id);

    const actualizado = (await prisma.referentes.update({
      where: { id: referente.id },
      data: {
        estado: 'ratificado',
        mandato_hash: mandatoHash,
        ratificado_en: new Date(),
      },
    })) as ReferenteRow;

    // Sello en events_raw SIN PII (ADR-045): el mandato jamás al evento
    // (solo su hash); el alias jamás (el padrón ya lo publica — el sello
    // es traza del acto, no ficha).
    try {
      const occurredAt = new Date();
      const payloadSello = {
        referente_id: actualizado.id,
        nodo_key: actualizado.nodo_key,
        ambito: actualizado.ambito,
        estado: actualizado.estado,
        mandato_hash: mandatoHash,
        ratificado_por_hash: ratificadorHash,
      };
      const event = await prisma.events_raw.create({
        data: {
          type: 'referente.ratificado',
          payload: payloadSello as object,
          hash: createHash('sha256').update('referente.ratificado|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello)).digest('hex'),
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
      // Rollback honesto (R4/R15): sin sello no hay ratificación acreditada.
      await prisma.referentes
        .update({ where: { id: referente.id }, data: { estado: referente.estado, mandato_hash: referente.mandato_hash, ratificado_en: referente.ratificado_en } })
        .catch(() => undefined);
      console.error('[referentes] sello ratificación:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'no se pudo sellar la ratificación' });
      return;
    }

    res.json({ success: true, data: filaPublica(actualizado) });
  } catch (err) {
    console.error('[referentes] ratificar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al ratificar el referente' });
  }
});

export default router;
