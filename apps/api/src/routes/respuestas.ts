import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { ConsultaAsistenteSchema, RespuestaAsistenteSchema, ActorSocialNodoSchema } from '@delocalsoy/contracts';
import { requireJwt, requireRole } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { auditarPrivacidad } from '../lib/kanon.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 7 · Conocimiento, ADR-094
// D-AR-3): seudónimo, hashes y sello salen de nucleo/. registrar() escribe la
// fila y el sello en la MISMA transacción (R4/R15). Si dos pedidos iguales
// llegan juntos, el segundo recibe el mismo 409 que si llegara después.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Plataforma Social León XIV — M8-S3 (#525, épica #459): respuestas_asistente
 * (ADR-079): grounding con citas visibles y abribles (C7/C6); sin ancla →
 * ABSTENCIÓN EXPLÍCITA con derivación al referente (estado honesto aplicado
 * a la IA); humano responsable VISIBLE; validador de salida A NIVEL
 * CONTRATO; consultas sin PII almacenada; identidad de herramienta visible:
 * «son herramientas, no personas».
 *
 * POST /api/asistente/consultas           — registrar consulta sin PII
 *   (compuerta server-side); sello respuestas.consulta_registrada.
 * POST /api/asistente/consultas/:id/respuestas — ACREDITAR salida:
 *   tipo respuesta EXIGE ≥1 cita a fuente_autorizada versionada (ancla
 *   verificada server-side); tipo abstencion EXIGE derivación visible al
 *   referente y prohíbe citas; una salida por consulta (409); sellos
 *   respuestas.respuesta_acreditada / respuestas.abstencion_declarada.
 * GET  /api/asistente/consultas           — público: respuestas con citas
 *   abribles, responsable visible y abstenciones honestas.
 *
 * Anti-PII (ADR-027/Ley 25.326); tablas NACEN VACÍAS (R15).
 */

const router: Router = Router();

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

// POST /consultas — registrar consulta sin PII
router.post('/consultas', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(ConsultaAsistenteSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(parsed.pregunta);
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'consulta rechazada: contiene datos personales identificables (' + pii + ') — sin PII almacenada (ADR-027/Ley 25.326)' });
    return;
  }
  try {
    const session = res.locals.usuario as { id: string };
    const hash = hashContenido('social.consulta|' + parsed.nodo_key + '|' + parsed.pregunta);
    const existente = await prisma.consultas_asistente.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'consulta ya registrada (idempotencia)' });
      return;
    }
    const r = await registrar({
      escribir: (tx) =>
        tx.consultas_asistente.create({
          data: {
            nodo_key: parsed.nodo_key,
            pregunta: parsed.pregunta,
            consultada_por_hash: seudonimo(session.id),
            hash,
          },
        }),
      sello: (fila) => ({
        tipo: 'respuestas.consulta_registrada',
        payload: { consulta_id: fila.id, nodo_key: fila.nodo_key },
      }),
    });
    if (r.estado === 'duplicado') {
      res.status(409).json({ success: false, error: 'consulta ya registrada (idempotencia)' });
      return;
    }
    const fila = r.fila;
    res.status(201).json({ success: true, data: { consulta_id: fila.id, estado: 'sin_salida' } });
  } catch (error) {
    throw error;
  }
});

// POST /consultas/:id/respuestas — acreditar salida: respuesta con citas o abstención explícita
router.post('/consultas/:id/respuestas', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const parsed = parseO400(RespuestaAsistenteSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(parsed.texto + ' ' + (parsed.derivacion_referente ?? '') + ' ' + parsed.responsable_humano);
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'salida rechazada: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const { id } = req.params;
    const consulta = await prisma.consultas_asistente.findUnique({ where: { id } });
    if (consulta === null) {
      res.status(404).json({ success: false, error: 'consulta no encontrada' });
      return;
    }
    const hash = hashContenido('social.respuesta|' + id);
    const existente = await prisma.respuestas_asistente.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'la consulta ya tiene una salida acreditada (una por consulta, ADR-079)' });
      return;
    }
    // Validador de salida SERVER-SIDE: toda cita debe anclar a una fuente_autorizada versionada existente
    if (parsed.tipo === 'respuesta' && parsed.citas) {
      for (const cita of parsed.citas) {
        const version = await prisma.fuentes_versiones.findUnique({
          where: { hash: hashContenido('social.fuente_version|' + cita.fuente_id + '|' + cita.version) },
        });
        if (version === null) {
          res.status(400).json({ success: false, error: 'cita sin ancla: la fuente o versión citada no existe en el catálogo de fuentes_autorizadas (M8-S2)' });
          return;
        }
      }
    }
    const session = res.locals.usuario as { id: string };
    const r = await registrar({
      escribir: (tx) =>
        tx.respuestas_asistente.create({
          data: {
            consulta_id: id,
            tipo: parsed.tipo,
            texto: parsed.texto,
            citas: (parsed.citas ?? null) as unknown as object,
            responsable_humano: parsed.responsable_humano,
            derivacion_referente: parsed.derivacion_referente ?? null,
            respondida_por_hash: seudonimo(session.id),
            hash,
          },
        }),
      sello: () => ({
        tipo: parsed.tipo === 'respuesta' ? 'respuestas.respuesta_acreditada' : 'respuestas.abstencion_declarada',
        payload: { consulta_id: id, citas: parsed.tipo === 'respuesta' ? (parsed.citas ?? []).length : 0 },
      }),
    });
    if (r.estado === 'duplicado') {
      res.status(409).json({ success: false, error: 'la consulta ya tiene una salida acreditada (una por consulta, ADR-079)' });
      return;
    }
    const fila = r.fila;
    res.status(201).json({ success: true, data: { salida_id: fila.id, tipo: fila.tipo, responsable_visible: fila.responsable_humano } });
  } catch (error) {
    throw error;
  }
});

// GET /consultas — público: respuestas con citas abribles y abstenciones honestas
router.get('/consultas', async (req: Request, res: Response) => {
  try {
    const nodo = ActorSocialNodoSchema.safeParse(req.query.nodo);
    const consultas = await prisma.consultas_asistente.findMany({
      where: nodo.success ? { nodo_key: nodo.data } : {},
      orderBy: { created_at: 'desc' }, // orden cronológico DECLARADO (R5/ADR-036)
    });
    const datos = await Promise.all(
      consultas.map(async (c: any) => {
        const salida = await prisma.respuestas_asistente.findUnique({ where: { hash: hashContenido('social.respuesta|' + c.id) } });
        return {
          consulta_id: c.id,
          nodo_key: c.nodo_key,
          pregunta: c.pregunta,
          salida: salida
            ? {
                tipo: salida.tipo,
                texto: salida.texto,
                citas: salida.citas, // citas visibles y abribles al catálogo /api/asistente/fuentes
                responsable_humano: salida.responsable_humano, // humano responsable VISIBLE (ADR-079)
                derivacion_referente: salida.derivacion_referente,
              }
            : { estado: 'sin_salida' }, // null ≠ 0: sin salida aún es un estado honesto (R15)
        };
      }),
    );
    const auditoria = auditarPrivacidad(datos);
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        consultas: datos,
        regla: 'M8-S3 #525 (ADR-079): respuestas_asistente con grounding — toda respuesta EXIGE al menos una cita visible y abrible a una fuente_autorizada versionada; sin ancla → ABSTENCIÓN EXPLÍCITA con derivación visible al referente (estado honesto aplicado a la IA); humano responsable visible en cada salida; consultas sin PII almacenada (compuerta server-side, Ley 25.326).',
        identidad: 'El asistente es una HERRAMIENTA, no una persona: toda salida lleva responsable humano visible y el catálogo de capacidades (M8-S1) registra su mandato asambleario. «Son herramientas, no personas».',
        cautela: 'Validador de salida A NIVEL CONTRATO (ADR-079): respuesta sin cita es inválida y la cita debe anclar a una fuente existente. Las citas son abribles vía /api/fuentes (C6/C7). Vacío honesto sin consultas (R15); orden cronológico anti-ranking (R5/ADR-036).',
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
