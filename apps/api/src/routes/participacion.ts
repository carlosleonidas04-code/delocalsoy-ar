import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { xaddEventReference } from '@delocalsoy/redis';
import {
  ProcesoParticipacionAltaSchema,
  AfirmacionAltaSchema,
  VotoParticipacionSchema,
  ProcesoParticipacionEstadoCambioSchema,
  AporteDeliberacionAltaSchema,
  ActorSocialNodoSchema,
} from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { auditarPrivacidad, K_ANON_MINIMO } from '../lib/kanon.js';

/**
 * Plataforma Social León XIV — M7-S1 (#518, épica #459): dominio
 * participacion — procesos híbridos (ADR-074): deliberación digital con
 * mapeo de consensos tipo Pol.is (se votan AFIRMACIONES, no personas) +
 * asamblea presencial por subnodo que delibera y decide. La digital JAMÁS
 * reemplaza el cuerpo presente: la asamblea presencial es obligatoria.
 * C13 Índice de Acogida · C12 Bloque 10.
 *
 * POST  /api/participacion/procesos                    — alta con sesión:
 *   nace 'deliberacion_digital'; idempotencia sha256 → 409; sello
 *   participacion.proceso_abierto.
 * POST  /api/participacion/procesos/:id/afirmaciones   — afirmaciones a
 *   votar solo en deliberacion_digital; sello participacion.afirmacion_agregada.
 * POST  /api/participacion/procesos/:id/votos          — un voto por
 *   miembro y afirmación (ADR-076, sin delegación transitiva en v1);
 *   sello participacion.voto_emitido.
 * PATCH /api/participacion/procesos/:id/estado         — SOLO quien abrió;
 *   matriz cerrada deliberacion_digital → en_asamblea → resuelto; resuelto
 *   EXIGE asamblea ya realizada (fecha en el pasado) + resolución del
 *   cuerpo presente; sello participacion.proceso_estado.
 * POST  /api/participacion/procesos/:id/aportes        — aportes de
 *   deliberación (M7-S2 #519: argumentos y preguntas); argumentos
 *   minoritarios NUNCA se borran; sello participacion.aporte_agregado.
 * GET   /api/participacion/procesos/:id/aportes        — público: aportes SIN
 *   métricas de autor + consensos transversales COMPUTADOS (k≥5).
 * GET   /api/participacion/procesos                    — público: mapeo de
 *   consensos COMPUTADO (k≥5 votantes, ADR-069), estado honesto
 *   baja_participacion, sin filas por persona, orden cronológico
 *   anti-ranking (R5/ADR-036), gate M9-S4 (auditoria_privacidad).
 *
 * Anti-PII (ADR-027/Ley 25.326): compuerta server-side; los agregados
 * jamás exponen votantes individuales ni hashes. Tablas NACEN VACÍAS (R15).
 */

const router = Router();

// Pseudónimo de quien participa (sha256 truncado) — irreversible, sin PII.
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

// POST /procesos — alta con sesión: nace deliberacion_digital
router.post('/procesos', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(ProcesoParticipacionAltaSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const session = res.locals.usuario as { id: string };
    const abiertoPor = seudonimo(session.id);
    const hash = createHash('sha256').update('social.proceso_participacion|' + parsed.nodo_key + '|' + parsed.titulo + '|' + parsed.asamblea_fecha).digest('hex');
    const existente = await prisma.procesos_participacion.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe un proceso con este título, nodo y asamblea (idempotencia)' });
      return;
    }
    const fila = await prisma.procesos_participacion.create({
      data: {
        nodo_key: parsed.nodo_key,
        titulo: parsed.titulo,
        descripcion: parsed.descripcion,
        asamblea_fecha: parsed.asamblea_fecha,
        abierto_por_hash: abiertoPor,
        hash,
      },
    });
    await sellar('participacion.proceso_abierto', { proceso_id: fila.id, nodo_key: fila.nodo_key, asamblea_fecha: fila.asamblea_fecha });
    res.status(201).json({ success: true, data: { proceso_id: fila.id, nodo_key: fila.nodo_key, estado: fila.estado, asamblea_fecha: fila.asamblea_fecha } });
  } catch (error) {
    throw error;
  }
});

// POST /procesos/:id/afirmaciones — se votan afirmaciones, no personas
router.post('/procesos/:id/afirmaciones', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(AfirmacionAltaSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(parsed.texto);
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const { id } = req.params;
    const proceso = await prisma.procesos_participacion.findUnique({ where: { id } });
    if (proceso === null) {
      res.status(404).json({ success: false, error: 'proceso no encontrado' });
      return;
    }
    if (proceso.estado !== 'deliberacion_digital') {
      res.status(409).json({ success: false, error: 'las afirmaciones se agregan solo en deliberación digital' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    const hash = createHash('sha256').update('social.afirmacion|' + id + '|' + parsed.texto).digest('hex');
    const existente = await prisma.participacion_afirmaciones.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'afirmación duplicada en este proceso (idempotencia)' });
      return;
    }
    const fila = await prisma.participacion_afirmaciones.create({
      data: { proceso_id: id, texto: parsed.texto, agregada_por_hash: seudonimo(session.id), hash },
    });
    await sellar('participacion.afirmacion_agregada', { proceso_id: id, afirmacion_id: fila.id });
    res.status(201).json({ success: true, data: { afirmacion_id: fila.id, proceso_id: id } });
  } catch (error) {
    throw error;
  }
});

// POST /procesos/:id/votos — un voto por miembro y afirmación (ADR-076)
router.post('/procesos/:id/votos', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(VotoParticipacionSchema, req, res);
  if (parsed === null) return;
  try {
    const { id } = req.params;
    const proceso = await prisma.procesos_participacion.findUnique({ where: { id } });
    if (proceso === null) {
      res.status(404).json({ success: false, error: 'proceso no encontrado' });
      return;
    }
    if (proceso.estado !== 'deliberacion_digital') {
      res.status(409).json({ success: false, error: 'la votación digital está cerrada: el proceso pasa por la asamblea presencial' });
      return;
    }
    const afirmacion = await prisma.participacion_afirmaciones.findFirst({ where: { id: parsed.afirmacion_id, proceso_id: id } });
    if (afirmacion === null) {
      res.status(404).json({ success: false, error: 'afirmación no encontrada en este proceso' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    const votanteHash = seudonimo(session.id);
    const previo = await prisma.participacion_votos.findFirst({ where: { afirmacion_id: parsed.afirmacion_id, votante_hash: votanteHash } });
    if (previo !== null) {
      res.status(409).json({ success: false, error: 'ya votaste esta afirmación: un voto por miembro (ADR-076)' });
      return;
    }
    await prisma.participacion_votos.create({
      data: {
        proceso_id: id,
        afirmacion_id: parsed.afirmacion_id,
        votante_hash: votanteHash,
        posicion: parsed.posicion,
        hash: createHash('sha256').update('social.voto|' + parsed.afirmacion_id + '|' + votanteHash).digest('hex'),
      },
    });
    await sellar('participacion.voto_emitido', { proceso_id: id, afirmacion_id: parsed.afirmacion_id, posicion: parsed.posicion });
    res.status(201).json({ success: true, data: { registrado: true } });
  } catch (error) {
    throw error;
  }
});

// PATCH /procesos/:id/estado — SOLO quien abrió; matriz cerrada; resuelto EXIGE asamblea realizada + resolución
router.patch('/procesos/:id/estado', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(ProcesoParticipacionEstadoCambioSchema, req, res);
  if (parsed === null) return;
  try {
    const { id } = req.params;
    const proceso = await prisma.procesos_participacion.findUnique({ where: { id } });
    if (proceso === null) {
      res.status(404).json({ success: false, error: 'proceso no encontrado' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    if (proceso.abierto_por_hash !== seudonimo(session.id)) {
      res.status(403).json({ success: false, error: 'solo quien abrió el proceso gestiona su estado' });
      return;
    }
    const permitidas: Record<string, string[]> = {
      deliberacion_digital: ['en_asamblea'],
      en_asamblea: ['resuelto'],
      resuelto: [],
    };
    if (!permitidas[proceso.estado].includes(parsed.estado)) {
      res.status(409).json({ success: false, error: 'transición no permitida (matriz cerrada): deliberacion_digital → en_asamblea → resuelto' });
      return;
    }
    if (parsed.estado === 'resuelto') {
      if (new Date(proceso.asamblea_fecha + 'T23:59:59Z').getTime() >= Date.now()) {
        res.status(409).json({ success: false, error: 'la asamblea presencial aún no se realizó: la digital jamás reemplaza el cuerpo presente (ADR-074)' });
        return;
      }
    }
    const fila = await prisma.procesos_participacion.update({
      where: { id },
      data: {
        estado: parsed.estado,
        resolucion: parsed.estado === 'resuelto' ? (parsed.resolucion ?? null) : undefined,
        resuelto_at: parsed.estado === 'resuelto' ? new Date() : undefined,
      },
    });
    await sellar('participacion.proceso_estado', { proceso_id: id, estado: fila.estado });
    res.status(200).json({ success: true, data: { proceso_id: id, estado: fila.estado } });
  } catch (error) {
    throw error;
  }
});

// GET /procesos — público: mapeo de consensos COMPUTADO, baja_participacion honesto, anti-ranking
router.get('/procesos', async (req: Request, res: Response) => {
  try {
    const nodo = ActorSocialNodoSchema.safeParse(req.query.nodo);
    const procesos = await prisma.procesos_participacion.findMany({
      where: nodo.success ? { nodo_key: nodo.data } : {},
      orderBy: { created_at: 'desc' }, // orden cronológico DECLARADO (R5/ADR-036): jamás orden por acuerdo
    });
    const datos = await Promise.all(
      procesos.map(async (p) => {
        const afirmaciones = await prisma.participacion_afirmaciones.findMany({ where: { proceso_id: p.id }, orderBy: { created_at: 'asc' } });
        const votos = await prisma.participacion_votos.findMany({ where: { proceso_id: p.id }, select: { afirmacion_id: true, votante_hash: true, posicion: true } });
        const votantes = new Set(votos.map((v) => v.votante_hash));
        const participantes = votantes.size;
        const suficientes = participantes >= K_ANON_MINIMO;
        const mapeo = afirmaciones.map((a) => {
          const deA = votos.filter((v) => v.afirmacion_id === a.id);
          const acuerdo = deA.filter((v) => v.posicion === 'acuerdo').length;
          const desacuerdo = deA.filter((v) => v.posicion === 'desacuerdo').length;
          const pasa = deA.filter((v) => v.posicion === 'pasa').length;
          return {
            afirmacion_id: a.id,
            acuerdo_pct: suficientes ? Math.round((acuerdo / deA.length) * 100) : null,
            desacuerdo_pct: suficientes ? Math.round((desacuerdo / deA.length) * 100) : null,
            pasa_pct: suficientes ? Math.round((pasa / deA.length) * 100) : null,
            insuficiente_datos: !suficientes, // k≥5 (ADR-069): JAMÁS 0 fabricado, R15
          };
        });
        return {
          proceso_id: p.id,
          nodo_key: p.nodo_key,
          titulo: p.titulo,
          estado: p.estado,
          asamblea_fecha: p.asamblea_fecha,
          resolucion: p.resolucion,
          participantes: suficientes ? participantes : null,
          baja_participacion: !suficientes, // estado honesto COMPUTADO visible (ADR-074/R15)
          afirmaciones: mapeo,
        };
      }),
    );
    const auditoria = auditarPrivacidad(datos);
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        procesos: datos,
        regla: 'M7-S1 #518 (ADR-074): instrumento híbrido — deliberación digital con mapeo de consensos tipo Pol.is (se votan afirmaciones, NO personas) + asamblea presencial por subnodo que delibera y decide; la digital jamás reemplaza el cuerpo presente.',
        cautela: 'k≥5 (ADR-069): con menos de 5 votantes el mapeo queda null + insuficiente_datos y el proceso se marca baja_participacion (estado honesto, JAMÁS 0 fabricado). Sin filas por persona ni hashes (Ley 25.326/ECO-1); orden cronológico, sin ranking de consensos (R5/ADR-036).',
      },
    });
  } catch (error) {
    throw error;
  }
});

// ─── M7-S2 (#519, épica #459): aportes_deliberacion — consensos, no personas ───
// Los argumentos minoritarios NUNCA se borran (no existe DELETE); sin
// métricas de autor (jamás likes ni contadores por persona); los consensos
// transversales se COMPUTAN en lectura (acuerdo ≥ 60% con base k≥5, ADR-069)
// y se marcan, jamás se fabrican. M7 nunca delibera sobre personas.

// POST /procesos/:id/aportes — aporte con sesión (argumento o pregunta)
router.post('/procesos/:id/aportes', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(AporteDeliberacionAltaSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(parsed.texto);
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const { id } = req.params;
    const proceso = await prisma.procesos_participacion.findUnique({ where: { id } });
    if (proceso === null) {
      res.status(404).json({ success: false, error: 'proceso no encontrado' });
      return;
    }
    if (parsed.afirmacion_id !== undefined) {
      const afirmacion = await prisma.participacion_afirmaciones.findFirst({ where: { id: parsed.afirmacion_id, proceso_id: id } });
      if (afirmacion === null) {
        res.status(404).json({ success: false, error: 'afirmación no encontrada en este proceso' });
        return;
      }
    }
    const session = res.locals.usuario as { id: string };
    const hash = createHash('sha256').update('social.aporte|' + id + '|' + parsed.texto).digest('hex');
    const existente = await prisma.participacion_aportes.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'aporte duplicado en este proceso (idempotencia)' });
      return;
    }
    const fila = await prisma.participacion_aportes.create({
      data: {
        proceso_id: id,
        afirmacion_id: parsed.afirmacion_id ?? null,
        texto: parsed.texto,
        tipo: parsed.tipo,
        aportado_por_hash: seudonimo(session.id),
        hash,
      },
    });
    await sellar('participacion.aporte_agregado', { proceso_id: id, aporte_id: fila.id, tipo: fila.tipo });
    res.status(201).json({ success: true, data: { aporte_id: fila.id, proceso_id: id } });
  } catch (error) {
    throw error;
  }
});

// GET /procesos/:id/aportes — público: SIN métricas de autor, minoritarios visibles,
// consensos transversales COMPUTADOS (k≥5)
router.get('/procesos/:id/aportes', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const proceso = await prisma.procesos_participacion.findUnique({ where: { id } });
    if (proceso === null) {
      res.status(404).json({ success: false, error: 'proceso no encontrado' });
      return;
    }
    const aportes = await prisma.participacion_aportes.findMany({ where: { proceso_id: id }, orderBy: { created_at: 'asc' } });
    const afirmaciones = await prisma.participacion_afirmaciones.findMany({ where: { proceso_id: id }, orderBy: { created_at: 'asc' } });
    const votos = await prisma.participacion_votos.findMany({ where: { proceso_id: id }, select: { afirmacion_id: true, posicion: true } });
    const votantes = new Set((await prisma.participacion_votos.findMany({ where: { proceso_id: id }, select: { votante_hash: true } })).map((v) => v.votante_hash));
    const suficientes = votantes.size >= K_ANON_MINIMO;
    const consensos = afirmaciones.map((a) => {
      const deA = votos.filter((v) => v.afirmacion_id === a.id);
      const acuerdo = deA.filter((v) => v.posicion === 'acuerdo').length;
      const pct = deA.length > 0 && suficientes ? Math.round((acuerdo / deA.length) * 100) : null;
      return {
        afirmacion_id: a.id,
        texto: a.texto,
        acuerdo_pct: pct,
        insuficiente_datos: !suficientes, // k≥5 (ADR-069): JAMÁS 0 fabricado, R15
        es_consenso_transversal: pct !== null && pct >= 60, // umbral PUBLICADO: 60% con base k≥5
      };
    });
    const datos = {
      aportes: aportes.map((a) => ({
        aporte_id: a.id,
        afirmacion_id: a.afirmacion_id,
        texto: a.texto,
        tipo: a.tipo,
        // SIN autor, SIN hash, SIN métricas (likes/reacciones): el aporte habla solo (ADR-074)
      })),
      consensos_transversales: consensos,
    };
    const auditoria = auditarPrivacidad(datos);
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        ...datos,
        regla: 'M7-S2 #519 (ADR-074): consensos, no personas — los argumentos minoritarios NUNCA se borran (todos los aportes quedan visibles); SIN métricas de autor (jamás likes ni contadores por persona); el consenso transversal se COMPUTA (acuerdo ≥ 60% con base k≥5, ADR-069) y se marca, jamás se fabrica. M7 nunca delibera sobre personas.',
        cautela: 'Sin hashes ni datos individuales (Ley 25.326/ECO-1); orden cronológico de aparición, sin ranking de aportes (R5/ADR-036).',
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
