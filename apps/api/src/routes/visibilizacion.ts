import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { xaddEventReference } from '@delocalsoy/redis';
import { InformeVisibilizacionAltaSchema, ActorSocialNodoSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';

/**
 * Plataforma Social León XIV — M9-S2 (#509, épica #459): dominio
 * visibilizacion — informes de visibilización SOLO en horas (ADR-067).
 * C13 Índice de Acogida · C14 ledger M3.
 *
 * POST /api/visibilizacion/informes — publicación con sesión: informe
 *   VERSIONADO por nodo (cada informe agrega una versión nueva, jamás
 *   sobrescribe); agregados de HORAS del ledger M3 (solo horas, nunca
 *   dinero); teoría del cambio EXIGIDA a nivel contrato; validador
 *   ANTI-MONETIZACIÓN (SROI, ratios financieros, equivalentes monetarios →
 *   400, incluso en informes internos); sello
 *   visibilizacion.informe_publicado.
 * GET /api/visibilizacion/informes — público: informes con agregados de
 *   horas, regla y cautela; sin informes → vacío honesto (R15).
 *
 * Anti-PII (ADR-027/Ley 25.326): compuerta server-side en título y teoría del
 * cambio; sin hashes ni filas por persona en lecturas.
 */

const router = Router();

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

async function agregadosDeHoras(nodoKey: string) {
  const acreditadas = await prisma.tiempo_acreditaciones.aggregate({
    where: { nodo_key: nodoKey, estado: 'registrada' },
    _sum: { horas: true },
    _count: true,
  });
  const gastadas = await prisma.tiempo_gastos.aggregate({
    where: { nodo_key: nodoKey, estado: 'aceptada' },
    _sum: { horas: true },
    _count: true,
  });
  const participaciones = await prisma.voluntariado_participaciones.count({ where: { nodo_key: nodoKey, estado: 'activa' } });
  const convocatorias = await prisma.voluntariado_convocatorias.count({ where: { nodo_key: nodoKey, estado: 'publicada' } });
  return {
    horas_acreditadas: acreditadas._sum.horas ?? 0,
    horas_gastadas: gastadas._sum.horas ?? 0,
    acreditaciones: acreditadas._count ?? 0,
    gastos: gastadas._count ?? 0,
    participaciones_activas: participaciones,
    convocatorias_abiertas: convocatorias,
  };
}

// POST /informes — publicación versionada (cada informe agrega una versión)
router.post('/informes', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof InformeVisibilizacionAltaSchema>;
  try {
    parsed = InformeVisibilizacionAltaSchema.parse(req.body ?? {});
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
    const publicadoPor = seudonimo(session.id);

    const agregados = await agregadosDeHoras(parsed.nodo_key);

    // versionado: cada informe agrega una versión nueva (ADR-067), jamás sobrescribe
    const ultima = await prisma.informes_visibilizacion.findFirst({
      where: { nodo_key: parsed.nodo_key },
      orderBy: { version: 'desc' },
      select: { version: true },
    });
    const version = (ultima?.version ?? 0) + 1;
    const hash = createHash('sha256')
      .update('social.informe|' + parsed.nodo_key + '|' + version + '|' + parsed.titulo + '|' + parsed.teoria_cambio)
      .digest('hex');

    const fila = await prisma.informes_visibilizacion.create({
      data: {
        nodo_key: parsed.nodo_key,
        version,
        titulo: parsed.titulo,
        teoria_cambio: parsed.teoria_cambio,
        horas_acreditadas: agregados.horas_acreditadas,
        horas_gastadas: agregados.horas_gastadas,
        acreditaciones: agregados.acreditaciones,
        gastos: agregados.gastos,
        participaciones_activas: agregados.participaciones_activas,
        convocatorias_abiertas: agregados.convocatorias_abiertas,
        publicado_por_hash: publicadoPor,
        hash,
      },
    });

    await sellar('visibilizacion.informe_publicado', { nodo_key: fila.nodo_key, version, horas_acreditadas: fila.horas_acreditadas, horas_gastadas: fila.horas_gastadas });

    res.status(201).json({
      success: true,
      data: {
        nodo_key: fila.nodo_key,
        version: fila.version,
        titulo: fila.titulo,
        agregados: {
          horas_acreditadas: fila.horas_acreditadas,
          horas_gastadas: fila.horas_gastadas,
          acreditaciones: fila.acreditaciones,
          gastos: fila.gastos,
          participaciones_activas: fila.participaciones_activas,
          convocatorias_abiertas: fila.convocatorias_abiertas,
        },
        created_at: fila.created_at.toISOString(),
      },
    });
  } catch (error: any) {
    if (error?.code === 'P2002') {
      res.status(409).json({ success: false, error: 'ese informe ya quedó registrado (idempotencia)' });
      return;
    }
    throw error;
  }
});

// GET /informes — público: informes con agregados SOLO de horas
router.get('/informes', async (_req: Request, res: Response) => {
  try {
    const filas = await prisma.informes_visibilizacion.findMany({ orderBy: [{ nodo_key: 'asc' }, { version: 'desc' }] });
    res.status(200).json({
      success: true,
      data: {
        informes: filas.map((f) => ({
          nodo_key: f.nodo_key,
          version: f.version,
          titulo: f.titulo,
          teoria_cambio: f.teoria_cambio,
          agregados: {
            horas_acreditadas: f.horas_acreditadas,
            horas_gastadas: f.horas_gastadas,
            acreditaciones: f.acreditaciones,
            gastos: f.gastos,
            participaciones_activas: f.participaciones_activas,
            convocatorias_abiertas: f.convocatorias_abiertas,
          },
          created_at: f.created_at.toISOString(),
        })),
        regla: 'M9-S2 #509 (ADR-067): las horas son unidad de valor PROPIA, nunca monetizadas — este informe no contiene ratios financieros ni equivalentes monetarios, y el SROI está rechazado incluso para informes internos (validador a nivel contrato). Versionado: cada publicación agrega una versión nueva, jamás sobrescribe.',
        cautela: 'Solo agregados de horas del ledger M3 (C14) con participación del voluntariado (C13); el 0 es dato honesto (DL-5). Sin datos individuales ni hashes (Ley 25.326/ECO-1). Teoría del cambio exigida en cada versión.',
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
