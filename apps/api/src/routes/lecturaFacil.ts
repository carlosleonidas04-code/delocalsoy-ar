import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { AdaptacionLecturaFacilSchema, EvaluacionAntiadversarialSchema, ActorSocialNodoSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { auditarPrivacidad } from '../lib/kanon.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 7 · Conocimiento, ADR-094
// D-AR-3): seudónimo, hashes y sello salen de nucleo/. registrar() escribe la
// fila y el sello en la MISMA transacción (R4/R15). Si dos pedidos iguales
// llegan juntos, el segundo recibe el mismo 409 que si llegara después.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Plataforma Social León XIV — M8-S5 (#527, épica #459): lectura fácil +
 * evaluación anti-adversarial semestral (ADR-078, ADR-081). Adaptación a
 * lectura fácil de contenidos (accesibilidad cognitiva, C3 protocolo
 * LIC-02 / WCAG 2.2 AA) + evaluación semestral ANTI-ADVERSARIAL por módulo
 * con OWASP LLM Top 10 como anexo (ECO-10, C11 compuertas CI). Alto riesgo
 * del EU AI Act evitado POR CONSTRUCCIÓN (ADR-080, literal false en
 * contrato); monitoreo semestral de 5953-D-2026 declarado (agnóstico a las
 * leyes de IA argentinas en trámite). C11 · C3 · ECO-10.
 *
 * POST /api/lectura-facil/adaptaciones            — publicar adaptación a
 *   lectura fácil con sesión (referencia al contenido, jamás copia C15);
 *   idempotencia 409; sello lectura_facil.adaptacion_publicada.
 * POST /api/lectura-facil/evaluaciones            — evaluación semestral
 *   anti-adversarial POR MÓDULO (una por periodo+módulo 409; alto riesgo
 *   EU AI Act RECHAZADO por contrato); sello
 *   lectura_facil.evaluacion_antiadversarial.
 * GET  /api/lectura-facil                          — público: adaptaciones
 *   y evaluaciones visibles con cobertura honesta; gate M9-S4.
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

// POST /adaptaciones — publicar adaptación a lectura fácil con sesión
router.post('/adaptaciones', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(AdaptacionLecturaFacilSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(parsed.texto_facil + ' ' + parsed.contenido_ref);
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'adaptación rechazada: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const session = res.locals.usuario as { id: string };
    const hash = hashContenido('social.lectura_facil|' + parsed.nodo_key + '|' + parsed.contenido_ref);
    const existente = await prisma.adaptaciones_lectura_facil.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe una adaptación a lectura fácil para este contenido en el nodo (idempotencia)' });
      return;
    }
    const r = await registrar({
      escribir: (tx) =>
        tx.adaptaciones_lectura_facil.create({
          data: {
            nodo_key: parsed.nodo_key,
            contenido_ref: parsed.contenido_ref,
            texto_facil: parsed.texto_facil,
            publicada_por_hash: seudonimo(session.id),
            hash,
          },
        }),
      sello: (fila) => ({
        tipo: 'lectura_facil.adaptacion_publicada',
        payload: { adaptacion_id: fila.id, nodo_key: fila.nodo_key },
      }),
    });
    if (r.estado === 'duplicado') {
      res.status(409).json({ success: false, error: 'ya existe una adaptación a lectura fácil para este contenido en el nodo (idempotencia)' });
      return;
    }
    const fila = r.fila;
    res.status(201).json({ success: true, data: { adaptacion_id: fila.id } });
  } catch (error) {
    throw error;
  }
});

// POST /evaluaciones — evaluación semestral anti-adversarial POR MÓDULO
router.post('/evaluaciones', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(EvaluacionAntiadversarialSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(parsed.nota);
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'evaluación rechazada: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const session = res.locals.usuario as { id: string };
    const hash = hashContenido('social.evaluacion_antiadversarial|' + parsed.periodo + '|' + parsed.modulo);
    const existente = await prisma.evaluaciones_antiadversariales.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe una evaluación anti-adversarial para este periodo y módulo (una por semestre, ADR-081)' });
      return;
    }
    const r = await registrar({
      escribir: (tx) =>
        tx.evaluaciones_antiadversariales.create({
          data: {
            periodo: parsed.periodo,
            modulo: parsed.modulo,
            riesgos: parsed.riesgos as object,
            monitoreo_5953d: parsed.monitoreo_5953d,
            nota: parsed.nota,
            evaluada_por_hash: seudonimo(session.id),
            hash,
          },
        }),
      sello: (fila) => ({
        tipo: 'lectura_facil.evaluacion_antiadversarial',
        payload: { evaluacion_id: fila.id, periodo: fila.periodo, modulo: fila.modulo },
      }),
    });
    if (r.estado === 'duplicado') {
      res.status(409).json({ success: false, error: 'ya existe una evaluación anti-adversarial para este periodo y módulo (una por semestre, ADR-081)' });
      return;
    }
    const fila = r.fila;
    res.status(201).json({ success: true, data: { evaluacion_id: fila.id, alto_riesgo_eu_ai_act: false } });
  } catch (error) {
    throw error;
  }
});

// GET / — público: adaptaciones y evaluaciones visibles con cobertura honesta
router.get('/', async (req: Request, res: Response) => {
  try {
    const nodo = ActorSocialNodoSchema.safeParse(req.query.nodo);
    const adaptaciones = await prisma.adaptaciones_lectura_facil.findMany({
      where: nodo.success ? { nodo_key: nodo.data } : {},
      orderBy: { created_at: 'desc' }, // orden cronológico DECLARADO (R5/ADR-036)
    });
    const evaluaciones = await prisma.evaluaciones_antiadversariales.findMany({ orderBy: { created_at: 'desc' } });
    const datos = {
      adaptaciones: adaptaciones.map((a: any) => ({
        adaptacion_id: a.id,
        nodo_key: a.nodo_key,
        contenido_ref: a.contenido_ref, // referencia C6/C7, jamás copia C15
        texto_facil: a.texto_facil,
      })),
      evaluaciones_antiadversariales: evaluaciones.map((e: any) => ({
        periodo: e.periodo,
        modulo: e.modulo,
        riesgos: e.riesgos, // anexo OWASP LLM Top 10 VISIBLE (ECO-10)
        monitoreo_5953d: e.monitoreo_5953d,
        nota: e.nota,
        alto_riesgo_eu_ai_act: false, // evitado POR CONSTRUCCIÓN (ADR-080)
      })),
    };
    const auditoria = auditarPrivacidad(datos);
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        ...datos,
        regla: 'M8-S5 #527 (ADR-078/081): adaptación a lectura fácil de contenidos (accesibilidad cognitiva, C3 protocolo LIC-02 / WCAG 2.2 AA) + evaluación semestral ANTI-ADVERSARIAL por módulo con OWASP LLM Top 10 como anexo visible (ECO-10, C11 compuertas CI).',
        cautela: 'El alto riesgo del EU AI Act se evita POR CONSTRUCCIÓN (ADR-080): el contrato rechaza declararlo. Agnóstico a las leyes de IA argentinas en trámite: monitoreo semestral de 5953-D-2026 declarado en cada evaluación. Sin datos individuales ni sensibles (Ley 25.326); vacío honesto sin adaptaciones (R15); orden cronológico anti-ranking (R5/ADR-036).',
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
