import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { prisma } from '@delocalsoy/db';
import { RuntimeHealthModeSchema } from '@delocalsoy/contracts';
import { pingRedis, xaddEventReference } from '@delocalsoy/redis';
import { exigirClave } from '../lib/claveDeOperacion.js';
import { mirarFallas } from '../lib/vigilancia.js';

/**
 * Salud honesta del sistema — Aterrizaje PR 1 (issue #20).
 * R5: nunca responde 200 OK silencioso en modo sintético sin declararlo.
 * R7 (riesgo #58): el modo declarado se resuelve desde el último
 * 'system.mode_change' sellado en events_raw; la memoria del proceso
 * es solo fallback cuando no hay base, no la fuente de verdad.
 */

export type SystemMode = 'real' | 'synthetic' | 'degraded';

const ModeSchema = RuntimeHealthModeSchema;

// Último estado conocido en memoria (fallback). Arranca en 'real' (o SYSTEM_MODE);
// si la base responde, el sello más reciente de events_raw manda.
const state: { mode: SystemMode; declaredAt: string } = {
  mode: ModeSchema.parse(process.env.SYSTEM_MODE ?? 'real'),
  declaredAt: new Date().toISOString(),
};

async function dbConnected(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

// R7: el modo declarado vive en events_raw (append-only). Sin base o sin sello,
// cae al estado del proceso (env SYSTEM_MODE al arrancar).
async function resolvedMode(): Promise<{
  mode: SystemMode;
  declaredAt: string;
  source: 'events_raw' | 'process';
}> {
  try {
    const last = await prisma.events_raw.findFirst({
      where: { type: 'system.mode_change' },
      orderBy: { occurred_at: 'desc' },
    });
    if (last) {
      const parsed = ModeSchema.safeParse((last.payload as { to?: unknown } | null)?.to);
      if (parsed.success) {
        return { mode: parsed.data, declaredAt: last.occurred_at.toISOString(), source: 'events_raw' };
      }
    }
  } catch {
    // sin base: fallback al estado del proceso
  }
  return { mode: state.mode, declaredAt: state.declaredAt, source: 'process' };
}

const router: Router = Router();

// GET /api/health — estado honesto del sistema
router.get('/', async (_req: Request, res: Response) => {
  const db = await dbConnected();
  const declared = db
    ? await resolvedMode()
    : { mode: state.mode, declaredAt: state.declaredAt, source: 'process' as const };
  // Modo efectivo: 'real' declarado sin base disponible => 'degraded' (R5)
  const effectiveMode: SystemMode = declared.mode === 'real' && !db ? 'degraded' : declared.mode;

  let evidenciasCount: number | null = null;
  if (db) {
    try {
      evidenciasCount = await prisma.evidencias.count();
    } catch {
      evidenciasCount = null;
    }
  }

  // ADR-032 (R4a): transporte Redis Streams — honesto como el resto del health.
  const redis = await pingRedis();

  // AUD-08 (#103, D4): lag público de proyección. Comparación non-system vs
  // non-system (H6): los sellos system.* (modo, sesiones, checkpoints del
  // reconciliador) viven de ambos lados o de ninguno — el criterio de éxito
  // de la auditoría es events_raw_no_system = event_projections. Sin base
  // legible: null honesto (R15) — nunca un número inventado.
  let projectionLag: { events_raw_no_system: number; event_projections: number; lag: number } | null = null;
  if (db) {
    try {
      const [eventsRawNoSystem, eventProjections] = await Promise.all([
        prisma.events_raw.count({ where: { NOT: { type: { startsWith: 'system.' } } } }),
        prisma.event_projections.count({ where: { NOT: { event_type: { startsWith: 'system.' } } } }),
      ]);
      projectionLag = { events_raw_no_system: eventsRawNoSystem, event_projections: eventProjections, lag: eventsRawNoSystem - eventProjections };
    } catch {
      projectionLag = null;
    }
  }

  res.json({
    status: effectiveMode === 'real' ? 'ok' : effectiveMode,
    service: 'delocalsoy-ar-api',
    version: '0.4.0',
    mode: effectiveMode, // real | synthetic | degraded (R5)
    modeDeclared: declared.mode,
    modeDeclaredAt: declared.declaredAt,
    modeSource: declared.source, // events_raw | process (R7)
    dataSource: db ? 'postgres' : 'none',
    redis, // ok | down — transporte Redis Streams (ADR-032, R4a)
    projection_lag: projectionLag, // AUD-08 (#103, D4): {events_raw_no_system, event_projections, lag} | null honesto sin base
    branchProtection: process.env.BRANCH_PROTECTION === 'true', // honesto: false hasta que exista la regla de rama (issue #25)
    evidencias: evidenciasCount,
    timestamp: new Date().toISOString(),
  });
});

// GET /api/health/vigilancia — para el programa que avisa (7.6): 200 si todo anda y
// 503 si algo falla. No sirve para que el servidor decida reiniciar la API: también
// da 503 cuando lo que falla es otra cosa.
router.get('/vigilancia', async (_req: Request, res: Response) => {
  const fallas = await mirarFallas();
  res.set('Cache-Control', 'no-store').status(fallas.length === 0 ? 200 : 503).json({ ok: fallas.length === 0, fallas });
});

// PATCH /api/health/mode — transición de modo sellada en events_raw (R8: guarda de autenticación)
router.patch('/mode', exigirClave('HEALTH_MODE_API_KEY'), async (req: Request, res: Response) => {
  const parsed = ModeSchema.safeParse((req.body ?? {}).mode);
  if (!parsed.success) {
    res.status(400).json({ error: "'mode' inválido: usar 'real' | 'synthetic' | 'degraded'" });
    return;
  }

  // R7: el 'from' también se lee del sello canónico, no de la memoria.
  const previous = await resolvedMode();
  const from = previous.mode;
  const to = parsed.data;
  const payload = { from, to, actor: 'health-mode-api', via: 'PATCH /api/health/mode' };
  const occurredAt = new Date();
  const hash = createHash('sha256')
    .update('system.mode_change' + '|' + occurredAt.toISOString() + '|' + JSON.stringify(payload))
    .digest('hex');

  // Sello auditable: la transición queda en events_raw (append-only, idempotente).
  // R4/R5: sin base no hay sello => la transición NO se aplica.
  // R7: el sello ES el estado; la memoria solo acelera el fallback.
  try {
    const sealed = await prisma.events_raw.create({
      data: { type: 'system.mode_change', payload, hash, occurred_at: occurredAt },
    });
    // ADR-032 (R4a): el sello también pasa al transporte (fail-open) — el
    // worker de R4b reacciona a cambios de modo sin releer events_raw.
    await xaddEventReference('events:raw', {
      event_id: sealed.id,
      type: sealed.type,
      hash: sealed.hash,
      occurred_at: sealed.occurred_at.toISOString(),
    });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[health] sellar modo:', err instanceof Error ? err.message : String(err));
    res.status(503).json({ error: 'no se pudo sellar la transición en events_raw' });
    return;
  }

  state.mode = to;
  state.declaredAt = occurredAt.toISOString();
  res.json({ status: 'sellado', from, to, sealedAt: state.declaredAt });
});

export default router;
