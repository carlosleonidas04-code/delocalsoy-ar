import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { ConexionPropuestaSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { xaddEventReference } from '@delocalsoy/redis';

/**
 * Plataforma Social León XIV — M1-S1 (#487, épica #459): conexiones
 * (ADR-046) — C12 Bloque 9 + C13 Índice de Acogida (reciprocidad).
 *
 * GET  /api/conexiones            — lectura PÚBLICA honesta: orden
 *                                  cronológico anti-ranking (R5/ADR-036) y
 *                                  estado_lectura COMPUTADO en lectura
 *                                  (propuesta | aceptada | expirada >30
 *                                  días — ADR-038: el vencido se expone,
 *                                  jamás se borra).
 * GET  /api/conexiones/sugerencias — reglas VERSIONADAS y transparentes
 *                                  (persona sobre algoritmo: reglas duras
 *                                  declaradas, jamás score — R5/ADR-036).
 * POST /api/conexiones            — PASO 1 con sesión: la propuesta nace
 *                                  'propuesta' (R15); idempotencia par_hash
 *                                  → 409 (un vínculo por par); en v1 SOLO
 *                                  actores no-persona (el vínculo entre
 *                                  personas pasa por mediación bilateral,
 *                                  ADR-041).
 * POST /api/conexiones/:id/aceptar — PASO 2 con sesión: la aceptación es
 *                                  SIEMPRE humana y bilateral; el sistema
 *                                  registra el acto y sella el pseudónimo
 *                                  de quien acepta — la decisión vive en
 *                                  las personas, jamás en el matching.
 *
 * Anti-PII server-side sin eco (Ley 25.326/ADR-027). Sellos
 * social.conexion_propuesta / social.conexion_aceptada SIN PII en events_raw
 * con rollback (R4/R15). La tabla NACE VACÍA (R15).
 */
const router: Router = Router();

// Pseudónimo (sha256 truncado) — irreversible, sin PII.
function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

const DIAS_EXPIRACION = 30;
const REGLAS_VERSION = 'v1';

// Reglas v1 — TRANSPARENTES por construcción: duras, declaradas, sin score
// (persona sobre algoritmo: el matching sugiere, jamás decide — ADR-046).
const REGLAS_SUGERENCIA: string[] = [
  'R1: ambos actores del par son del MISMO nodo (proximidad territorial)',
  'R2: ningún actor del par es persona — el vínculo entre personas es mediación bilateral (ADR-041)',
  'R3: el par NO tiene ya una conexión (propuesta o aceptada) — un vínculo por par',
  'R4: orden cronológico por antigüedad del actor — jamás score ni ranking (R5/ADR-036)',
];

const DIAS = 86400000;

// estado_lectura COMPUTADO en lectura (ADR-038): la expiración deriva, no se
// persiste — jamás se borra ni se maquilla.
function estadoLectura(c: { estado: string; created_at: Date }): 'propuesta' | 'aceptada' | 'expirada' {
  if (c.estado === 'aceptada') return 'aceptada';
  return Date.now() - c.created_at.getTime() > DIAS_EXPIRACION * DIAS ? 'expirada' : 'propuesta';
}

// Par ordenado e irreversible: A→B y B→A son el mismo vínculo.
function parHash(a: string, b: string): string {
  return createHash('sha256').update([a, b].sort().join('|')).digest('hex');
}

type ConexionRow = {
  id: string;
  actor_a_id: string;
  actor_b_id: string;
  origen: string;
  estado: string;
  descripcion: string | null;
  aceptada_en: Date | null;
  created_at: Date;
};

type ActorRow = {
  id: string;
  tipo: string;
  nombre_publico: string | null;
  nodo_key: string;
  created_at: Date;
};

function filaPublica(c: ConexionRow) {
  return {
    id: c.id,
    actor_a_id: c.actor_a_id,
    actor_b_id: c.actor_b_id,
    origen: c.origen,
    estado: c.estado,
    estado_lectura: estadoLectura(c),
    descripcion: c.descripcion,
    aceptada_en: c.aceptada_en,
    created_at: c.created_at,
  };
}

// GET /sugerencias — reglas versionadas y transparentes. Público.
router.get('/sugerencias', async (_req: Request, res: Response) => {
  try {
    const actores = (await prisma.actores_sociales.findMany({
      where: { tipo: { not: 'persona' } },
      orderBy: { created_at: 'asc' },
      take: 100,
    })) as ActorRow[];
    const existentes = (await prisma.conexiones.findMany({ select: { par_hash: true }, take: 1000 })) as { par_hash: string }[];
    const yaVinculados = new Set(existentes.map((c: any) => c.par_hash));
    const pares: Array<{ actor_a: { id: string; nombre_publico: string | null; tipo: string; nodo_key: string }; actor_b: { id: string; nombre_publico: string | null; tipo: string; nodo_key: string }; reglas: string[] }> = [];
    for (let i = 0; i < actores.length && pares.length < 20; i++) {
      for (let j = i + 1; j < actores.length && pares.length < 20; j++) {
        const a = actores[i];
        const b = actores[j];
        if (a.nodo_key !== b.nodo_key) continue;
        if (yaVinculados.has(parHash(a.id, b.id))) continue;
        pares.push({
          actor_a: { id: a.id, nombre_publico: a.nombre_publico, tipo: a.tipo, nodo_key: a.nodo_key },
          actor_b: { id: b.id, nombre_publico: b.nombre_publico, tipo: b.tipo, nodo_key: b.nodo_key },
          reglas: REGLAS_SUGERENCIA,
        });
      }
    }
    res.json({ success: true, data: { reglas_version: REGLAS_VERSION, reglas: REGLAS_SUGERENCIA, pares }, count: pares.length });
  } catch (err) {
    console.error('[conexiones] sugerencias:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al calcular sugerencias de conexión' });
  }
});

// GET / — público. Orden DECLARADO anti-ranking: cronológico por alta.
router.get('/', async (req: Request, res: Response) => {
  try {
    const estado = typeof req.query.estado === 'string' ? req.query.estado : undefined;
    const where: Record<string, unknown> = {};
    if (estado === 'propuesta' || estado === 'aceptada') where.estado = estado;
    const rows = (await prisma.conexiones.findMany({
      where,
      orderBy: { created_at: 'asc' },
      take: 200,
    })) as ConexionRow[];
    res.json({ success: true, data: rows.map(filaPublica), count: rows.length });
  } catch (err) {
    console.error('[conexiones] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al listar las conexiones' });
  }
});

// POST / — PASO 1: propuesta con sesión. El matching jamás decide: la
// conexión nace de una persona que propone, la contraparte decidirá (paso 2).
router.post('/', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ConexionPropuestaSchema>;
  try {
    parsed = ConexionPropuestaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  if (parsed.actor_a_id === parsed.actor_b_id) {
    res.status(400).json({ success: false, error: 'un actor no puede conectarse consigo mismo' });
    return;
  }

  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }

  try {
    const [actorA, actorB] = (await Promise.all([
      prisma.actores_sociales.findUnique({ where: { id: parsed.actor_a_id } }),
      prisma.actores_sociales.findUnique({ where: { id: parsed.actor_b_id } }),
    ])) as (ActorRow | null)[];
    if (actorA === null || actorB === null) {
      res.status(404).json({ success: false, error: 'actor no encontrado' });
      return;
    }
    // Regla v1 transparente: solo actores no-persona (ADR-041: el vínculo
    // entre personas es mediación bilateral, jamás matching).
    if (actorA.tipo === 'persona' || actorB.tipo === 'persona') {
      res.status(400).json({ success: false, error: 'las conexiones v1 SOLO vinculan actores no-persona: el vínculo entre personas pasa por mediación bilateral (ADR-041)' });
      return;
    }

    const session = res.locals.usuario as { id: string };
    const autor = seudonimo(session.id);
    const par = parHash(actorA.id, actorB.id);
    const hash = createHash('sha256')
      .update('social.conexion_propuesta|' + par + '|' + autor)
      .digest('hex');

    const conexion = (await prisma.conexiones.create({
      data: {
        actor_a_id: actorA.id,
        actor_b_id: actorB.id,
        par_hash: par,
        origen: 'directa',
        estado: 'propuesta',
        descripcion: parsed.descripcion ?? null,
        propuesta_por_hash: autor,
        hash,
      },
    })) as ConexionRow;

    // Sello en events_raw SIN PII (ADR-045).
    try {
      const occurredAt = new Date();
      const payloadSello = {
        conexion_id: conexion.id,
        par_hash: par,
        nodo_key: actorA.nodo_key,
        origen: 'directa',
        estado: conexion.estado,
        propuesta_por_hash: autor,
      };
      const event = await prisma.events_raw.create({
        data: {
          type: 'social.conexion_propuesta',
          payload: payloadSello as object,
          hash: createHash('sha256').update('social.conexion_propuesta|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello)).digest('hex'),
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
      // Rollback honesto (R4/R15): sin sello no hay propuesta acreditada — la
      // fila nació en este request, se retira entera.
      await prisma.conexiones.delete({ where: { id: conexion.id } }).catch(() => undefined);
      console.error('[conexiones] sello propuesta:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'no se pudo sellar la propuesta de conexión' });
      return;
    }

    res.status(201).json({ success: true, data: filaPublica(conexion) });
  } catch (err) {
    if ((err as { code?: string })?.code === 'P2002') {
      res.status(409).json({ success: false, error: 'el par ya tiene una conexión (un vínculo por par — idempotencia)' });
      return;
    }
    console.error('[conexiones] propuesta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al proponer la conexión' });
  }
});

// POST /:id/aceptar — PASO 2: la aceptación es SIEMPRE humana y bilateral
// (ADR-046). El sistema registra el acto y sella el pseudónimo de quien
// acepta; la decisión vive en las personas, jamás en el matching.
router.post('/:id/aceptar', requireJwt, async (req: Request, res: Response) => {
  try {
    const conexion = await prisma.conexiones.findUnique({ where: { id: req.params.id } });
    if (conexion === null) {
      res.status(404).json({ success: false, error: 'conexión no encontrada' });
      return;
    }
    if ((conexion as ConexionRow).estado === 'aceptada') {
      res.status(409).json({ success: false, error: 'la conexión ya fue aceptada (acto ya sellado)' });
      return;
    }

    const aceptadorHash = seudonimo((res.locals.usuario as { id: string }).id);
    const actualizado = (await prisma.conexiones.update({
      where: { id: conexion.id },
      data: {
        estado: 'aceptada',
        aceptada_por_hash: aceptadorHash,
        aceptada_en: new Date(),
      },
    })) as ConexionRow;

    // Sello en events_raw SIN PII (ADR-045).
    try {
      const occurredAt = new Date();
      const payloadSello = {
        conexion_id: actualizado.id,
        par_hash: parHash(actualizado.actor_a_id, actualizado.actor_b_id),
        estado: actualizado.estado,
        aceptada_por_hash: aceptadorHash,
      };
      const event = await prisma.events_raw.create({
        data: {
          type: 'social.conexion_aceptada',
          payload: payloadSello as object,
          hash: createHash('sha256').update('social.conexion_aceptada|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello)).digest('hex'),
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
      // Rollback honesto (R4/R15): sin sello no hay aceptación acreditada.
      await prisma.conexiones
        .update({ where: { id: conexion.id }, data: { estado: conexion.estado, aceptada_por_hash: conexion.aceptada_por_hash, aceptada_en: conexion.aceptada_en } })
        .catch(() => undefined);
      console.error('[conexiones] sello aceptación:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'no se pudo sellar la aceptación de la conexión' });
      return;
    }

    res.json({ success: true, data: filaPublica(actualizado) });
  } catch (err) {
    console.error('[conexiones] aceptar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al aceptar la conexión' });
  }
});

export default router;
