import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';

import { requireJwt, requireRole } from '../lib/auth.js';

/**
 * Panel de adopción (9.4, Ola 9, épica #1117): las cinco medidas del piloto,
 * en Gestión, para quien modera. Solo lectura: no deja sello ni cambia nada.
 *
 * Sin datos de personas (ADR-027): son conteos agregados y ninguno permite
 * reconstruir quién hizo qué. Sin ranking (R5/ADR-036): totales del piloto,
 * nada por persona, por lugar ni comparativas entre lugares.
 *
 * R15: antes de que existan datos no se dice cero, se dice «sin dato» (null).
 * La serie arranca el primer día con un reporte real (decisión de la DH del
 * 1-ene-2027) y muestra solo las semanas que pasaron desde ese día.
 *
 * Las series: «Personas con cuenta» es un stock (la serie va acumulada al
 * final de cada semana); las otras cuatro son hechos (la serie cuenta lo de
 * cada semana). Sin tabla nueva, sin migración, sin sello.
 */
const router: Router = Router();

/** Una semana de la serie de una medida. */
interface Semana {
  semana: number;
  valor: number;
}

/** Una medida: lo de hoy, el total y la serie por semana. */
interface Medida {
  hoy: number | null;
  total: number | null;
  serie: Semana[];
}

const SIN_DATO: Medida = { hoy: null, total: null, serie: [] };

router.get('/adopcion', requireJwt, requireRole('moderador', 'admin'), async (_req: Request, res: Response) => {
  try {
    // El arranque de la serie: el primer día con un reporte real.
    const [arranque] = (await prisma.$queryRaw`
      SELECT min(created_at) AS inicio
        FROM reportes
       WHERE is_synthetic = false`) as { inicio: Date | null }[];
    if (arranque === undefined || arranque.inicio === null) {
      res.json({
        success: true,
        data: {
          inicio: null,
          semanas: 0,
          medidas: { cuentas: SIN_DATO, reportes: SIN_DATO, corroboradores: SIN_DATO, avanzaron: SIN_DATO, resueltos: SIN_DATO },
        },
      });
      return;
    }
    const inicio = arranque.inicio;
    // La semana que está corriendo cuenta: es la última de la serie.
    const semanas = Math.floor((Date.now() - inicio.getTime()) / (7 * 86_400_000)) + 1;
    const [cuentas, reportes, corroboradores, avanzaron, resueltos] = (await Promise.all([
      // 1. Personas con cuenta: el total de cuentas activas (borrarse es borrarse).
      // «Hoy» es el total: es lo que hay hoy, no lo que se hizo hoy.
      prisma.$queryRaw`
        SELECT count(*)::int AS total, count(*)::int AS hoy FROM usuarios`,
      // 2. Reportes hechos: los reales; los de ejemplo no cuentan.
      prisma.$queryRaw`
        SELECT count(*)::int AS total,
               count(*) FILTER (WHERE created_at::date = current_date)::int AS hoy
          FROM reportes
         WHERE is_synthetic = false`,
      // 3. Vecinos que corroboraron: personas distintas que respondieron
      //    al menos una vez «¿Pasaste por ahí?». Solo hay respuestas de
      //    reportes reales, así que no hace falta volver a mirarlo.
      prisma.$queryRaw`
        SELECT count(DISTINCT confirmante_hash)::int AS total,
               count(DISTINCT confirmante_hash) FILTER (WHERE creado_en::date = current_date)::int AS hoy
          FROM confirmaciones
         WHERE objeto_tipo = 'reporte'`,
      // 4. Reportes que avanzaron: pasó de «Recibido» a evaluación, gestión o
      //    resuelto; alguien los está mirando. Los de ejemplo no cuentan.
      prisma.$queryRaw`
        SELECT count(DISTINCT e.payload->>'reporte_id')::int AS total,
               count(DISTINCT e.payload->>'reporte_id') FILTER (WHERE e.occurred_at::date = current_date)::int AS hoy
          FROM events_raw e
          JOIN reportes r ON r.id = e.payload->>'reporte_id' AND r.is_synthetic = false
         WHERE e.type = 'reporte.estado_cambiado'
           AND e.payload->>'estado_nuevo' IN ('evaluating', 'in_progress', 'resolved')`,
      // 5. Reportes resueltos: los que llegaron a «Resuelto».
      prisma.$queryRaw`
        SELECT count(DISTINCT e.payload->>'reporte_id')::int AS total,
               count(DISTINCT e.payload->>'reporte_id') FILTER (WHERE e.occurred_at::date = current_date)::int AS hoy
          FROM events_raw e
          JOIN reportes r ON r.id = e.payload->>'reporte_id' AND r.is_synthetic = false
         WHERE e.type = 'reporte.estado_cambiado'
           AND e.payload->>'estado_nuevo' = 'resolved'`,
    ])) as [{ total: number; hoy: number }[], { total: number; hoy: number }[], { total: number; hoy: number }[], { total: number; hoy: number }[], { total: number; hoy: number }[]];

    // Las series: una fila por semana, de la 1 a la última que pasó.
    const [serieCuentas, serieReportes, serieCorroboradores, serieAvanzaron, serieResueltos] = (await Promise.all([
      prisma.$queryRaw`
        SELECT g.semana::int AS semana, count(u.id)::int AS valor
          FROM generate_series(1, ${semanas}::int) AS g(semana)
          LEFT JOIN usuarios u
            ON u.created_at < ${inicio}::timestamp + g.semana * interval '7 days'
         GROUP BY g.semana
         ORDER BY g.semana`,
      prisma.$queryRaw`
        SELECT g.semana::int AS semana, count(r.id)::int AS valor
          FROM generate_series(1, ${semanas}::int) AS g(semana)
          LEFT JOIN reportes r
            ON r.is_synthetic = false
           AND r.created_at >= ${inicio}::timestamp + (g.semana - 1) * interval '7 days'
           AND r.created_at < ${inicio}::timestamp + g.semana * interval '7 days'
         GROUP BY g.semana
         ORDER BY g.semana`,
      prisma.$queryRaw`
        SELECT g.semana::int AS semana, count(DISTINCT c.confirmante_hash)::int AS valor
          FROM generate_series(1, ${semanas}::int) AS g(semana)
          LEFT JOIN confirmaciones c
            ON c.objeto_tipo = 'reporte'
           AND c.creado_en >= ${inicio}::timestamp + (g.semana - 1) * interval '7 days'
           AND c.creado_en < ${inicio}::timestamp + g.semana * interval '7 days'
         GROUP BY g.semana
         ORDER BY g.semana`,
      prisma.$queryRaw`
        SELECT g.semana::int AS semana, count(DISTINCT e.payload->>'reporte_id')::int AS valor
          FROM generate_series(1, ${semanas}::int) AS g(semana)
          LEFT JOIN events_raw e
            ON e.type = 'reporte.estado_cambiado'
           AND e.payload->>'estado_nuevo' IN ('evaluating', 'in_progress', 'resolved')
           AND e.occurred_at >= ${inicio}::timestamp + (g.semana - 1) * interval '7 days'
           AND e.occurred_at < ${inicio}::timestamp + g.semana * interval '7 days'
           AND EXISTS (SELECT 1 FROM reportes r WHERE r.id = e.payload->>'reporte_id' AND r.is_synthetic = false)
         GROUP BY g.semana
         ORDER BY g.semana`,
      prisma.$queryRaw`
        SELECT g.semana::int AS semana, count(DISTINCT e.payload->>'reporte_id')::int AS valor
          FROM generate_series(1, ${semanas}::int) AS g(semana)
          LEFT JOIN events_raw e
            ON e.type = 'reporte.estado_cambiado'
           AND e.payload->>'estado_nuevo' = 'resolved'
           AND e.occurred_at >= ${inicio}::timestamp + (g.semana - 1) * interval '7 days'
           AND e.occurred_at < ${inicio}::timestamp + g.semana * interval '7 days'
           AND EXISTS (SELECT 1 FROM reportes r WHERE r.id = e.payload->>'reporte_id' AND r.is_synthetic = false)
         GROUP BY g.semana
         ORDER BY g.semana`,
    ])) as [Semana[], Semana[], Semana[], Semana[], Semana[]];

    res.json({
      success: true,
      data: {
        inicio: inicio.toISOString().slice(0, 10),
        semanas,
        medidas: {
          cuentas: { ...cuentas[0], serie: serieCuentas },
          reportes: { ...reportes[0], serie: serieReportes },
          corroboradores: { ...corroboradores[0], serie: serieCorroboradores },
          avanzaron: { ...avanzaron[0], serie: serieAvanzaron },
          resueltos: { ...resueltos[0], serie: serieResueltos },
        },
      },
    });
  } catch (err) {
    console.error('[gestion] adopcion:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al armar el panel de adopción' });
  }
});

export default router;
