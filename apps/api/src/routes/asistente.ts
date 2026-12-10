import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { xaddEventReference } from '@delocalsoy/redis';
import {
  CapacidadAsistenteAltaSchema,
  CapacidadEstadoCambioSchema,
  EvaluacionCapacidadSchema,
  ActorSocialNodoSchema,
} from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { auditarPrivacidad } from '../lib/kanon.js';

/**
 * Plataforma Social León XIV — M8-S1 (#523, épica #459): dominio asistente —
 * capacidades_asistente con activación ASAMBLEARIA (ADR-081, *M.H.* 154).
 * C7 RAG único · C13 Índice de Acogida · anti-adversarial ECO-10 (OWASP
 * LLM Top 10). El asistente NUNCA decide sobre personas (ADR-078).
 *
 * POST  /api/asistente/capacidades                  — registrar capacidad con
 *   sesión: SOLO con mandato asambleario (resolución numerada, ADR-081);
 *   sello asistente.capacidad_registrada.
 * PATCH /api/asistente/capacidades/:id/estado       — apagar VISIBLE con
 *   motivo obligatorio; reactivar EXIGE mandato nuevo; sello
 *   asistente.capacidad_estado.
 * POST  /api/asistente/capacidades/:id/evaluaciones — evaluación semestral
 *   junto a la asamblea: ¿aumenta la acogida (M9)? Si NO acoge → pausada
 *   server-side; una por semestre (409); sello asistente.evaluacion_registrada.
 * GET   /api/asistente/capacidades                  — público: registro
 *   honesto con motivo de apagado visible y evaluaciones.
 *
 * Anti-PII (ADR-027/Ley 25.326); tablas NACEN VACÍAS (R15).
 */

const router: Router = Router();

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

function parseO400<T>(schema: z.ZodType<T>, req: Request, res: Response): T | null {
  try {
    return schema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return null;
    }
    throw error;
  }
}

// POST /capacidades — registrar capacidad con sesión: SOLO con mandato asambleario
router.post('/capacidades', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(CapacidadAsistenteAltaSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const session = res.locals.usuario as { id: string };
    const hash = createHash('sha256').update('social.capacidad|' + parsed.nodo_key + '|' + parsed.modulo_capacidad + '|' + parsed.mandato_asambleario.resolucion_numero).digest('hex');
    const existente = await prisma.capacidades_asistente.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe una capacidad de este módulo con este mandato en el nodo (idempotencia)' });
      return;
    }
    const fila = await prisma.capacidades_asistente.create({
      data: {
        nodo_key: parsed.nodo_key,
        modulo_capacidad: parsed.modulo_capacidad,
        descripcion: parsed.descripcion,
        mandato_resolucion: parsed.mandato_asambleario.resolucion_numero,
        registrada_por_hash: seudonimo(session.id),
        hash,
      },
    });
    await sellar('asistente.capacidad_registrada', { capacidad_id: fila.id, nodo_key: fila.nodo_key, modulo: fila.modulo_capacidad });
    res.status(201).json({ success: true, data: { capacidad_id: fila.id, estado: fila.estado } });
  } catch (error) {
    throw error;
  }
});

// PATCH /capacidades/:id/estado — apagar VISIBLE con motivo; reactivar EXIGE mandato
router.patch('/capacidades/:id/estado', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(CapacidadEstadoCambioSchema, req, res);
  if (parsed === null) return;
  try {
    const { id } = req.params;
    const capacidad = await prisma.capacidades_asistente.findUnique({ where: { id } });
    if (capacidad === null) {
      res.status(404).json({ success: false, error: 'capacidad no encontrada' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    if (capacidad.registrada_por_hash !== seudonimo(session.id)) {
      res.status(403).json({ success: false, error: 'solo quien registró la capacidad gestiona su estado' });
      return;
    }
    const permitidas: Record<string, string[]> = { activa: ['pausada'], pausada: ['activa'] };
    if (!permitidas[capacidad.estado].includes(parsed.estado)) {
      res.status(409).json({ success: false, error: 'transición no permitida: activa ↔ pausada' });
      return;
    }
    const pii = detectaPII(parsed.motivo ?? '');
    if (pii !== null) {
      res.status(400).json({ success: false, error: 'motivo rechazado: contiene datos personales identificables (' + pii + ')' });
      return;
    }
    const fila = await prisma.capacidades_asistente.update({
      where: { id },
      data: {
        estado: parsed.estado,
        motivo_estado: parsed.estado === 'pausada' ? (parsed.motivo ?? null) : null,
        mandato_resolucion: parsed.estado === 'activa' ? (parsed.mandato_asambleario?.resolucion_numero ?? capacidad.mandato_resolucion) : capacidad.mandato_resolucion,
      },
    });
    await sellar('asistente.capacidad_estado', { capacidad_id: id, estado: fila.estado });
    res.status(200).json({ success: true, data: { capacidad_id: id, estado: fila.estado, motivo_visible: fila.motivo_estado } });
  } catch (error) {
    throw error;
  }
});

// POST /capacidades/:id/evaluaciones — semestral: ¿aumenta la acogida (M9)? Si NO acoge → pausada
router.post('/capacidades/:id/evaluaciones', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(EvaluacionCapacidadSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const { id } = req.params;
    const capacidad = await prisma.capacidades_asistente.findUnique({ where: { id } });
    if (capacidad === null) {
      res.status(404).json({ success: false, error: 'capacidad no encontrada' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    const hash = createHash('sha256').update('social.evaluacion|' + id + '|' + parsed.periodo).digest('hex');
    const existente = await prisma.evaluaciones_capacidad.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe una evaluación para este periodo (una por semestre, ADR-081)' });
      return;
    }
    const fila = await prisma.evaluaciones_capacidad.create({
      data: {
        capacidad_id: id,
        periodo: parsed.periodo,
        aumenta_acogida: parsed.aumenta_acogida,
        nota: parsed.nota,
        evaluada_por_hash: seudonimo(session.id),
        hash,
      },
    });
    // Pregunta rectora (ADR-081): si NO acoge, se pausa — server-side, con motivo visible
    if (parsed.aumenta_acogida === false) {
      await prisma.capacidades_asistente.update({
        where: { id },
        data: { estado: 'pausada', motivo_estado: 'Evaluación semestral ' + parsed.periodo + ': no aumenta la acogida — pausada por ADR-081 (*M.H.* 154). Nota: ' + parsed.nota.slice(0, 200) },
      });
    }
    await sellar('asistente.evaluacion_registrada', { capacidad_id: id, periodo: fila.periodo, aumenta_acogida: fila.aumenta_acogida });
    res.status(201).json({ success: true, data: { evaluacion_id: fila.id, pausada_por_evaluacion: parsed.aumenta_acogida === false } });
  } catch (error) {
    throw error;
  }
});

// GET /capacidades — público: registro honesto con apagado VISIBLE y evaluaciones
router.get('/capacidades', async (req: Request, res: Response) => {
  try {
    const nodo = ActorSocialNodoSchema.safeParse(req.query.nodo);
    const capacidades = await prisma.capacidades_asistente.findMany({
      where: nodo.success ? { nodo_key: nodo.data } : {},
      orderBy: { created_at: 'desc' }, // orden cronológico DECLARADO (R5/ADR-036)
    });
    const datos = await Promise.all(
      capacidades.map(async (c: any) => {
        const evaluaciones = await prisma.evaluaciones_capacidad.findMany({ where: { capacidad_id: c.id }, orderBy: { created_at: 'desc' } });
        return {
          capacidad_id: c.id,
          nodo_key: c.nodo_key,
          modulo_capacidad: c.modulo_capacidad,
          descripcion: c.descripcion,
          estado: c.estado,
          motivo_estado: c.motivo_estado, // apagado VISIBLE con motivo (ADR-081)
          mandato_resolucion: c.mandato_resolucion, // mandato asambleario público
          evaluaciones: evaluaciones.map((e: any) => ({ periodo: e.periodo, aumenta_acogida: e.aumenta_acogida, nota: e.nota })),
          ultima_evaluacion: evaluaciones[0]?.periodo ?? null, // null = sin evaluaciones aún (honesto, R15)
        };
      }),
    );
    const auditoria = auditarPrivacidad(datos);
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        capacidades: datos,
        regla: 'M8-S1 #523 (ADR-081): activación por capacidad con MANDATO ASAMBLEARIO (resolución numerada del proceso M7) — registro público de capacidades activas, apagado por módulo VISIBLE con motivo y evaluación semestral junto a la asamblea. El asistente NUNCA decide sobre personas (ADR-078): capacidades v1 = rag_consultas, senales_vacios, lectura_facil.',
        cautela: 'Pregunta rectora de la evaluación: ¿aumenta la acogida (M9)? Si no acoge, se pausa (*M.H.* 154: el acceso al trabajo juzga a la tecnología). Sin hashes ni datos de personas (Ley 25.326/ECO-1); vacío honesto sin capacidades (R15); orden cronológico anti-ranking (R5/ADR-036).',
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
