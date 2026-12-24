
import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import {
  ProcesoParticipacionAltaSchema,
  AfirmacionAltaSchema,
  VotoParticipacionSchema,
  ProcesoParticipacionEstadoCambioSchema,
  AporteDeliberacionAltaSchema,
  MesaRedactoraAltaSchema,
  PostulacionMesaSchema,
  DecisionRatifAltaSchema,
  VotoUrnaSchema,
  REGLAS_URNA_V1,
  ALCANCE_GOBERNANZA_V1,
  ActorSocialNodoSchema,
} from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { auditarPrivacidad, K_ANON_MINIMO } from '../lib/kanon.js';
import { SORTEO_ALGORITMO_VERSION, sortearEstratificado } from '../lib/sorteo.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 5 · Economía y Decisión,
// ADR-094 D-AR-3): la función local de sello, la de seudónimo y los
// createHash sueltos pasan a nucleo/ (§3 de la especificación).
// registrar() escribe la fila y el sello en la MISMA transacción: sin
// sello no hay escritura acreditada y sin escritura no hay sello
// huérfano (R4/R15) — este archivo no deshacía a mano: la atomicidad
// nueva cierra la ventana que dejaba la fila sin sello (divergencia
// declarada en el PR del lote 5).
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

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
 * POST  /api/participacion/mesas                       — abrir mesa
 *   redactora (M7-S3 #520, ADR-075): cupos por estrato PÚBLICOS y semilla
 *   PÚBLICA desde el alta (auditable); sello participacion.mesa_abierta.
 * POST  /api/participacion/mesas/:id/postulaciones     — postularse (una
 *   por miembro, sin métricas de actividad); sello participacion.mesa_postulacion.
 * POST  /api/participacion/mesas/:id/sorteo            — sorteo ESTRATIFICADO
 *   verificable (SORTEO-v1, SOLO quien abrió, una vez); sello participacion.mesa_sorteada.
 * GET   /api/participacion/mesas                       — público: semilla,
 *   algoritmo versionado, cobertura honesta.
 * GET   /api/participacion/mesas/:id/mi-postulacion    — estado PROPIO (sesión).
 * POST  /api/participacion/decisiones                  — abrir decisión de
 *   ratificación (M7-S4 #521, ADR-076): opciones y tiempos PÚBLICOS e
 *   INMUTABLES en curso; sello participacion.decision_abierta.
 * POST  /api/participacion/decisiones/:id/votos        — urna auditable: un
 *   voto por miembro avalado por referente (sin KYC invasivo), huella
 *   verificable; sello participacion.voto_urna.
 * GET   /api/participacion/decisiones                  — público: resultados
 *   COMPUTADOS k≥5, quórum honesto (sin_quorum visible).
 * GET   /api/participacion/decisiones/:id/mi-voto      — huella PROPIA con sesión.
 * GET   /api/participacion/alcance                     — público: alcance
 *   v1 de gobernanza interna (M7-S5 #522, ADR-077) con cobertura honesta
 *   COMPUTADA y federación PP Capital DIFERIDA (C15).
 * GET   /api/participacion/procesos                    — público: mapeo de
 *   consensos COMPUTADO (k≥5 votantes, ADR-069), estado honesto
 *   baja_participacion, sin filas por persona, orden cronológico
 *   anti-ranking (R5/ADR-036), gate M9-S4 (auditoria_privacidad).
 *
 * Anti-PII (ADR-027/Ley 25.326): compuerta server-side; los agregados
 * jamás exponen votantes individuales ni hashes. Tablas NACEN VACÍAS (R15).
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
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y un proceso
    // repetido dejaría de detectarse.
    const hash = hashContenido('social.proceso_participacion|' + parsed.nodo_key + '|' + parsed.titulo + '|' + parsed.asamblea_fecha);
    const existente = await prisma.procesos_participacion.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe un proceso con este título, nodo y asamblea (idempotencia)' });
      return;
    }
    // WP-1.3: fila y sello 'participacion.proceso_abierto' en la misma
    // transacción (nucleo.registrar): sin sello no hay proceso abierto
    // acreditado (R4/R15).
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.procesos_participacion.create({
          data: {
            nodo_key: parsed.nodo_key,
            titulo: parsed.titulo,
            descripcion: parsed.descripcion,
            asamblea_fecha: parsed.asamblea_fecha,
            abierto_por_hash: abiertoPor,
            hash,
          },
        });
        return fila;
      },
      sello: (fila) => ({
        tipo: 'participacion.proceso_abierto',
        payload: { proceso_id: fila.id, nodo_key: fila.nodo_key, asamblea_fecha: fila.asamblea_fecha },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera de idempotencia: otro request concurrente creó el mismo
      // proceso entre el findUnique y el create (P2002 en el hash de la
      // fila o del sello — decisión A3/A4) — mismo 409 del pre-chequeo.
      res.status(409).json({ success: false, error: 'ya existe un proceso con este título, nodo y asamblea (idempotencia)' });
      return;
    }
    const fila = r.fila;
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
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // afirmación repetida dejaría de detectarse.
    const hash = hashContenido('social.afirmacion|' + id + '|' + parsed.texto);
    const existente = await prisma.participacion_afirmaciones.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'afirmación duplicada en este proceso (idempotencia)' });
      return;
    }
    // WP-1.3: fila y sello 'participacion.afirmacion_agregada' en la misma
    // transacción (nucleo.registrar): sin sello no hay afirmación acreditada
    // (R4/R15).
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.participacion_afirmaciones.create({
          data: { proceso_id: id, texto: parsed.texto, agregada_por_hash: seudonimo(session.id), hash },
        });
        return fila;
      },
      sello: (fila) => ({
        tipo: 'participacion.afirmacion_agregada',
        payload: { proceso_id: id, afirmacion_id: fila.id },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera de idempotencia (P2002 en el hash de la fila o del sello —
      // decisión A3/A4) — mismo 409 del pre-chequeo.
      res.status(409).json({ success: false, error: 'afirmación duplicada en este proceso (idempotencia)' });
      return;
    }
    const fila = r.fila;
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
    // WP-1.3: voto y sello 'participacion.voto_emitido' en la misma
    // transacción (nucleo.registrar): sin sello no hay voto acreditado
    // (R4/R15). El hash de idempotencia arma el mismo texto de siempre
    // (nucleo.hashContenido): cambia la composición y un voto repetido
    // dejaría de detectarse.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.participacion_votos.create({
          data: {
            proceso_id: id,
            afirmacion_id: parsed.afirmacion_id,
            votante_hash: votanteHash,
            posicion: parsed.posicion,
            hash: hashContenido('social.voto|' + parsed.afirmacion_id + '|' + votanteHash),
          },
        });
        return fila;
      },
      sello: () => ({
        tipo: 'participacion.voto_emitido',
        payload: { proceso_id: id, afirmacion_id: parsed.afirmacion_id, posicion: parsed.posicion },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera de idempotencia (P2002 en el hash de la fila o del sello —
      // decisión A3/A4) — mismo 409 del pre-chequeo.
      res.status(409).json({ success: false, error: 'ya votaste esta afirmación: un voto por miembro (ADR-076)' });
      return;
    }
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
    // WP-1.3: transición y sello 'participacion.proceso_estado' en la misma
    // transacción (nucleo.registrar): sin sello no hay transición acreditada
    // (R4/R15). La transición no declara hash propio: un P2002 acá es un
    // error de base, no un reintento idempotente (patrón patrimonio del
    // lote 1) — mismo rethrow del catch externo, con la transacción deshecha.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.procesos_participacion.update({
          where: { id },
          data: {
            estado: parsed.estado,
            resolucion: parsed.estado === 'resuelto' ? (parsed.resolucion ?? null) : undefined,
            resuelto_at: parsed.estado === 'resuelto' ? new Date() : undefined,
          },
        });
        return fila;
      },
      sello: (fila) => ({
        tipo: 'participacion.proceso_estado',
        payload: { proceso_id: id, estado: fila.estado },
      }),
    });
    if (r.estado === 'duplicado') {
      console.error('[participacion] estado: P2002 inesperado en la transacción');
      throw new Error('P2002 inesperado en la transacción');
    }
    const fila = r.fila;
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
      procesos.map(async (p: any) => {
        const afirmaciones = await prisma.participacion_afirmaciones.findMany({ where: { proceso_id: p.id }, orderBy: { created_at: 'asc' } });
        const votos = await prisma.participacion_votos.findMany({ where: { proceso_id: p.id }, select: { afirmacion_id: true, votante_hash: true, posicion: true } });
        const votantes = new Set(votos.map((v: any) => v.votante_hash));
        const participantes = votantes.size;
        const suficientes = participantes >= K_ANON_MINIMO;
        const mapeo = afirmaciones.map((a: any) => {
          const deA = votos.filter((v: any) => v.afirmacion_id === a.id);
          const acuerdo = deA.filter((v: any) => v.posicion === 'acuerdo').length;
          const desacuerdo = deA.filter((v: any) => v.posicion === 'desacuerdo').length;
          const pasa = deA.filter((v: any) => v.posicion === 'pasa').length;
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
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y un aporte
    // repetido dejaría de detectarse.
    const hash = hashContenido('social.aporte|' + id + '|' + parsed.texto);
    const existente = await prisma.participacion_aportes.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'aporte duplicado en este proceso (idempotencia)' });
      return;
    }
    // WP-1.3: fila y sello 'participacion.aporte_agregado' en la misma
    // transacción (nucleo.registrar): sin sello no hay aporte acreditado
    // (R4/R15). Los argumentos minoritarios NUNCA se borran.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.participacion_aportes.create({
          data: {
            proceso_id: id,
            afirmacion_id: parsed.afirmacion_id ?? null,
            texto: parsed.texto,
            tipo: parsed.tipo,
            aportado_por_hash: seudonimo(session.id),
            hash,
          },
        });
        return fila;
      },
      sello: (fila) => ({
        tipo: 'participacion.aporte_agregado',
        payload: { proceso_id: id, aporte_id: fila.id, tipo: fila.tipo },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera de idempotencia (P2002 en el hash de la fila o del sello —
      // decisión A3/A4) — mismo 409 del pre-chequeo.
      res.status(409).json({ success: false, error: 'aporte duplicado en este proceso (idempotencia)' });
      return;
    }
    const fila = r.fila;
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
    const votos = await prisma.participacion_votos.findMany({ where: { proceso_id: id }, select: { afirmacion_id: true, posicion: true, votante_hash: true } });
    const consensos = afirmaciones.map((a: any) => {
      const deA = votos.filter((v: any) => v.afirmacion_id === a.id);
      const acuerdo = deA.filter((v: any) => v.posicion === 'acuerdo').length;
      // Base k≥5 POR AFIRMACIÓN (ADR-069): el % de una afirmación con 1-4
      // votantes identifica la posición de cada persona. El gate global del
      // proceso no alcanza: cada afirmación necesita su propia base.
      const baseA = new Set(deA.map((v: any) => v.votante_hash)).size;
      const pct = baseA >= K_ANON_MINIMO ? Math.round((acuerdo / deA.length) * 100) : null;
      return {
        afirmacion_id: a.id,
        texto: a.texto,
        acuerdo_pct: pct,
        insuficiente_datos: baseA < K_ANON_MINIMO, // k≥5 (ADR-069): JAMÁS 0 fabricado, R15
        es_consenso_transversal: pct !== null && pct >= 60, // umbral PUBLICADO: 60% con base k≥5
      };
    });
    const datos = {
      aportes: aportes.map((a: any) => ({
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

// ─── M7-S3 (#520, épica #459): mesas_redactoras — sorteo cívico verificable ───
// (ADR-075, patrón OCDE/DemocracyNext): algoritmo PÚBLICO (SORTEO-v1,
// lib/sorteo.ts) y semilla PÚBLICA declarada desde el alta; sorteo
// ESTRATIFICADO con cupos por estrato públicos; jamás métricas de actividad
// (el sorteo evita la captura por los más activos — las sillas se sortean,
// no se ganan, R5/ADR-036). Sin KYC invasivo: la postulación es
// autodeclaración de estrato con sesión.

// POST /mesas — abrir mesa redactora con sesión
router.post('/mesas', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(MesaRedactoraAltaSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const session = res.locals.usuario as { id: string };
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una mesa
    // repetida dejaría de detectarse.
    const hash = hashContenido('social.mesa|' + parsed.nodo_key + '|' + parsed.titulo + '|' + parsed.semilla_publica);
    const existente = await prisma.mesas_redactoras.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe una mesa con este título, nodo y semilla (idempotencia)' });
      return;
    }
    // WP-1.3: fila y sello 'participacion.mesa_abierta' en la misma
    // transacción (nucleo.registrar): sin sello no hay mesa acreditada
    // (R4/R15). Semilla y cupos PÚBLICOS desde el alta (auditable, ADR-075).
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.mesas_redactoras.create({
          data: {
            nodo_key: parsed.nodo_key,
            titulo: parsed.titulo,
            descripcion: parsed.descripcion,
            cupos: parsed.cupos,
            cupos_por_estrato: parsed.cupos_por_estrato as object,
            semilla_publica: parsed.semilla_publica,
            abierta_por_hash: seudonimo(session.id),
            hash,
          },
        });
        return fila;
      },
      sello: (fila) => ({
        tipo: 'participacion.mesa_abierta',
        payload: { mesa_id: fila.id, nodo_key: fila.nodo_key, cupos: fila.cupos },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera de idempotencia (P2002 en el hash de la fila o del sello —
      // decisión A3/A4) — mismo 409 del pre-chequeo.
      res.status(409).json({ success: false, error: 'ya existe una mesa con este título, nodo y semilla (idempotencia)' });
      return;
    }
    const fila = r.fila;
    res.status(201).json({ success: true, data: { mesa_id: fila.id, estado: fila.estado, cupos: fila.cupos } });
  } catch (error) {
    throw error;
  }
});

// POST /mesas/:id/postulaciones — postularse (una por miembro; sin métricas de actividad)
router.post('/mesas/:id/postulaciones', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(PostulacionMesaSchema, req, res);
  if (parsed === null) return;
  try {
    const { id } = req.params;
    const mesa = await prisma.mesas_redactoras.findUnique({ where: { id } });
    if (mesa === null) {
      res.status(404).json({ success: false, error: 'mesa no encontrada' });
      return;
    }
    if (mesa.estado !== 'convocatoria_abierta') {
      res.status(409).json({ success: false, error: 'la convocatoria está cerrada: la mesa ya fue sorteada' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    const postulanteHash = seudonimo(session.id);
    const previa = await prisma.mesa_postulaciones.findFirst({ where: { mesa_id: id, postulante_hash: postulanteHash } });
    if (previa !== null) {
      res.status(409).json({ success: false, error: 'ya te postulaste a esta mesa: una postulación por miembro' });
      return;
    }
    // WP-1.3: fila y sello 'participacion.mesa_postulacion' en la misma
    // transacción (nucleo.registrar): sin sello no hay postulación acreditada
    // (R4/R15). Una por miembro, sin métricas de actividad.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.mesa_postulaciones.create({
          data: { mesa_id: id, postulante_hash: postulanteHash, estrato: parsed.estrato },
        });
        return fila;
      },
      sello: () => ({
        tipo: 'participacion.mesa_postulacion',
        payload: { mesa_id: id, estrato: parsed.estrato },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera de idempotencia (P2002 en el único de mesa|postulante —
      // decisión A3/A4) — mismo 409 del pre-chequeo.
      res.status(409).json({ success: false, error: 'ya te postulaste a esta mesa: una postulación por miembro' });
      return;
    }
    res.status(201).json({ success: true, data: { postulada: true } });
  } catch (error) {
    throw error;
  }
});

// POST /mesas/:id/sorteo — SOLO quien abrió; SORTEO-v1 una sola vez
router.post('/mesas/:id/sorteo', requireJwt, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const mesa = await prisma.mesas_redactoras.findUnique({ where: { id } });
    if (mesa === null) {
      res.status(404).json({ success: false, error: 'mesa no encontrada' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    if (mesa.abierta_por_hash !== seudonimo(session.id)) {
      res.status(403).json({ success: false, error: 'solo quien abrió la mesa ejecuta el sorteo' });
      return;
    }
    if (mesa.estado !== 'convocatoria_abierta') {
      res.status(409).json({ success: false, error: 'la mesa ya fue sorteada (el sorteo es una sola vez, verificable)' });
      return;
    }
    const postulaciones = await prisma.mesa_postulaciones.findMany({ where: { mesa_id: id } });
    const resultado = sortearEstratificado(
      postulaciones.map((p: any) => ({ clave: p.postulante_hash, estrato: p.estrato })),
      mesa.cupos_por_estrato as Record<string, number>,
      mesa.semilla_publica,
    );
    const seleccionadas: string[] = [];
    for (const [, claves] of resultado) seleccionadas.push(...claves);
    // WP-1.3: sorteo y sello 'participacion.mesa_sorteada' en la misma
    // transacción (nucleo.registrar): sin sello no hay sorteo acreditado
    // (R4/R15). El sorteo no declara hash propio: un P2002 acá es un error
    // de base, no un reintento idempotente (patrón patrimonio del lote 1)
    // — mismo rethrow del catch externo, con la transacción deshecha.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.mesas_redactoras.update({
          where: { id },
          data: {
            estado: 'sorteada',
            resultado_seleccion: { algoritmo: SORTEO_ALGORITMO_VERSION, semilla: mesa.semilla_publica, sillas: seleccionadas } as object,
            sorteada_at: new Date(),
          },
        });
        return fila;
      },
      sello: () => ({
        tipo: 'participacion.mesa_sorteada',
        payload: { mesa_id: id, algoritmo: SORTEO_ALGORITMO_VERSION, sillas: seleccionadas.length },
      }),
    });
    if (r.estado === 'duplicado') {
      console.error('[participacion] sorteo: P2002 inesperado en la transacción');
      throw new Error('P2002 inesperado en la transacción');
    }
    const fila = r.fila;
    res.status(200).json({ success: true, data: { mesa_id: id, estado: fila.estado, sillas_cubiertas: seleccionadas.length, algoritmo: SORTEO_ALGORITMO_VERSION } });
  } catch (error) {
    throw error;
  }
});

// GET /mesas — público: semilla, algoritmo versionado, cobertura honesta
router.get('/mesas', async (_req: Request, res: Response) => {
  try {
    const mesas = await prisma.mesas_redactoras.findMany({ orderBy: { created_at: 'desc' } });
    const conteos = await prisma.mesa_postulaciones.groupBy({ by: ['mesa_id'], _count: true });
    const conteoPorMesa = new Map(conteos.map((c: any) => [c.mesa_id, c._count]));
    const datos = mesas.map((m: any) => ({
      mesa_id: m.id,
      nodo_key: m.nodo_key,
      titulo: m.titulo,
      estado: m.estado,
      cupos: m.cupos,
      cupos_por_estrato: m.cupos_por_estrato,
      postulados: conteoPorMesa.get(m.id) ?? 0, // conteo institucional honesto (DL-5): el 0 es dato honesto
      semilla_publica: m.semilla_publica,
      algoritmo: SORTEO_ALGORITMO_VERSION,
      sillas_cubiertas: m.estado === 'sorteada' ? ((m.resultado_seleccion as { sillas?: string[] } | null)?.sillas?.length ?? null) : null,
    }));
    const auditoria = auditarPrivacidad(datos.filter((d: any) => d.estado !== 'sorteada'));
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        mesas: datos,
        regla: 'M7-S3 #520 (ADR-075): mesas redactoras por SORTEO CÍVICO verificable — algoritmo PÚBLICO y versionado (' + SORTEO_ALGORITMO_VERSION + ': orden sha256(semilla|postulante|contador), replicable por cualquiera) y semilla PÚBLICA declarada desde el alta (nadie la ajusta post-hoc); sorteo ESTRATIFICADO con cupos por estrato declarados al abrir. El sorteo evita la captura por los más activos: jamás se usan métricas de actividad — las sillas se sortean, no se ganan.',
        cautela: 'Las sillas sorteadas jamás se exponen como identidad pública (sin filas por persona, Ley 25.326/ECO-1): cada postulante verifica su PROPIO estado con sesión. Postulación sin KYC invasivo (autodeclaración de estrato).',
      },
    });
  } catch (error) {
    throw error;
  }
});

// GET /mesas/:id/mi-postulacion — estado PROPIO (sesión), jamás el de otros
router.get('/mesas/:id/mi-postulacion', requireJwt, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const mesa = await prisma.mesas_redactoras.findUnique({ where: { id } });
    if (mesa === null) {
      res.status(404).json({ success: false, error: 'mesa no encontrada' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    const postulanteHash = seudonimo(session.id);
    const mia = await prisma.mesa_postulaciones.findFirst({ where: { mesa_id: id, postulante_hash: postulanteHash } });
    if (mia === null) {
      res.status(200).json({ success: true, data: { postulada: null, estado: mesa.estado } });
      return;
    }
    if (mesa.estado !== 'sorteada') {
      res.status(200).json({ success: true, data: { postulada: true, estrato: mia.estrato, estado: mesa.estado, seleccionada: null } });
      return;
    }
    const sillas = (mesa.resultado_seleccion as { sillas?: string[] } | null)?.sillas ?? [];
    res.status(200).json({ success: true, data: { postulada: true, estrato: mia.estrato, estado: mesa.estado, seleccionada: sillas.includes(postulanteHash) } });
  } catch (error) {
    throw error;
  }
});

// ─── M7-S4 (#521, épica #459): decisiones_ratif — urna auditable ───
// (ADR-076): un voto = un miembro real avalado por referente (sin KYC
// invasivo); reglas y tiempos PÚBLICOS predefinidos e INMUTABLES en curso
// (no existe ruta de edición); sin delegación transitiva en v1 (no existe
// ruta de delegación); moderación colectiva tipo LiquidFeedback (la sala de
// enmiendas son los aportes M7-S2); urna AUDITABLE con huella por voto; sin
// delegación transitiva. Quórum HONESTO: sin quórum → sin_quorum visible,
// la decisión jamás se aprueba en silencio (R15). Resultados COMPUTADOS
// k≥5 (ADR-069) con gate M9-S4.

// POST /decisiones — abrir decisión de ratificación con sesión
router.post('/decisiones', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(DecisionRatifAltaSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const session = res.locals.usuario as { id: string };
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // decisión repetida dejaría de detectarse.
    const hash = hashContenido('social.decision|' + parsed.nodo_key + '|' + parsed.titulo + '|' + parsed.cierre);
    const existente = await prisma.decisiones_ratif.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe una decisión con este título, nodo y cierre (idempotencia)' });
      return;
    }
    // WP-1.3: fila y sello 'participacion.decision_abierta' en la misma
    // transacción (nucleo.registrar): sin sello no hay decisión acreditada
    // (R4/R15). Opciones y tiempos PÚBLICOS e INMUTABLES en curso
    // (ADR-076).
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.decisiones_ratif.create({
          data: {
            nodo_key: parsed.nodo_key,
            titulo: parsed.titulo,
            descripcion: parsed.descripcion,
            opciones: parsed.opciones,
            quorum_minimo: parsed.quorum_minimo,
            apertura: parsed.apertura,
            cierre: parsed.cierre,
            reglas_version: REGLAS_URNA_V1,
            abierta_por_hash: seudonimo(session.id),
            hash,
          },
        });
        return fila;
      },
      sello: (fila) => ({
        tipo: 'participacion.decision_abierta',
        payload: { decision_id: fila.id, nodo_key: fila.nodo_key, opciones: parsed.opciones.length, cierre: fila.cierre },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera de idempotencia (P2002 en el hash de la fila o del sello —
      // decisión A3/A4) — mismo 409 del pre-chequeo.
      res.status(409).json({ success: false, error: 'ya existe una decisión con este título, nodo y cierre (idempotencia)' });
      return;
    }
    const fila = r.fila;
    res.status(201).json({ success: true, data: { decision_id: fila.id, reglas: REGLAS_URNA_V1, opciones: parsed.opciones.length } });
  } catch (error) {
    throw error;
  }
});

// POST /decisiones/:id/votos — urna auditable: un voto por miembro avalado por referente
router.post('/decisiones/:id/votos', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(VotoUrnaSchema, req, res);
  if (parsed === null) return;
  try {
    const { id } = req.params;
    const decision = await prisma.decisiones_ratif.findUnique({ where: { id } });
    if (decision === null) {
      res.status(404).json({ success: false, error: 'decisión no encontrada' });
      return;
    }
    if (!decision.opciones.includes(parsed.opcion)) {
      res.status(400).json({ success: false, error: 'opción inexistente: las reglas son inmutables en curso (ADR-076)' });
      return;
    }
    if (new Date(decision.cierre + 'T23:59:59Z').getTime() < Date.now()) {
      res.status(409).json({ success: false, error: 'la urna cerró: los tiempos son públicos e inmutables en curso (ADR-076)' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    const votanteHash = seudonimo(session.id);
    const previo = await prisma.decisiones_ratif_votos.findFirst({ where: { decision_id: id, votante_hash: votanteHash } });
    if (previo !== null) {
      res.status(409).json({ success: false, error: 'ya votaste en esta urna: un voto por miembro (ADR-076)' });
      return;
    }
    const occurredAt = new Date();
    // Huella AUDITABLE: el emisor puede verificar su voto (mi-voto) sin exponer
    // identidades. Mismo texto que armaba la ruta (nucleo.hashContenido) y el
    // referente pasa por nucleo.seudonimo (sha256 truncado, como todo autor).
    const huella = hashContenido('urna|' + id + '|' + votanteHash + '|' + parsed.opcion + '|' + occurredAt.toISOString());
    // WP-1.3: voto y sello 'participacion.voto_urna' en la misma transacción
    // (nucleo.registrar): sin sello no hay voto acreditado (R4/R15).
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.decisiones_ratif_votos.create({
          data: {
            decision_id: id,
            votante_hash: votanteHash,
            opcion: parsed.opcion,
            aval_referente: true, // autodeclaración SIN KYC invasivo (verificada por la comisión, ADR-076)
            referente_declarado_hash: seudonimo(parsed.referente_declarado),
            huella,
          },
        });
        return fila;
      },
      sello: () => ({
        tipo: 'participacion.voto_urna',
        payload: { decision_id: id },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera de idempotencia (P2002 en el único de decisión|votante —
      // decisión A3/A4) — mismo 409 del pre-chequeo.
      res.status(409).json({ success: false, error: 'ya votaste en esta urna: un voto por miembro (ADR-076)' });
      return;
    }
    res.status(201).json({ success: true, data: { registrado: true, huella } });
  } catch (error) {
    throw error;
  }
});

// GET /decisiones — público: resultados COMPUTADOS k≥5, quórum honesto
router.get('/decisiones', async (req: Request, res: Response) => {
  try {
    const nodo = ActorSocialNodoSchema.safeParse(req.query.nodo);
    const decisiones = await prisma.decisiones_ratif.findMany({
      where: nodo.success ? { nodo_key: nodo.data } : {},
      orderBy: { created_at: 'desc' }, // orden cronológico DECLARADO (R5/ADR-036)
    });
    const hoy = Date.now();
    const datos = await Promise.all(
      decisiones.map(async (d: any) => {
        const votos = await prisma.decisiones_ratif_votos.findMany({ where: { decision_id: d.id }, select: { opcion: true } });
        const votantes = await prisma.decisiones_ratif_votos.findMany({ where: { decision_id: d.id }, select: { votante_hash: true } });
        const n = new Set(votantes.map((v: any) => v.votante_hash)).size;
        const suficientes = n >= K_ANON_MINIMO;
        const cerrada = new Date(d.cierre + 'T23:59:59Z').getTime() < hoy;
        const quorumAlcanzado = suficientes ? n >= d.quorum_minimo : null; // honesto: k<5 → null (JAMÁS 0, R15)
        let estado: string;
        if (!cerrada) estado = 'abierta';
        else if (quorumAlcanzado !== true) estado = 'sin_quorum'; // la decisión NO se aprueba en silencio (R15)
        else estado = 'aprobada';
        const resultados = suficientes
          ? Object.fromEntries(d.opciones.map((op: string) => [op, Math.round((votos.filter((v: any) => v.opcion === op).length / votos.length) * 100)]))
          : null;
        return {
          decision_id: d.id,
          nodo_key: d.nodo_key,
          titulo: d.titulo,
          estado, // COMPUTADO en lectura (precedente estado_lectura ADR-038)
          apertura: d.apertura,
          cierre: d.cierre,
          reglas_version: d.reglas_version, // reglas públicas INMUTABLES en curso
          votantes: suficientes ? n : null,
          quorum_minimo: d.quorum_minimo,
          quorum_alcanzado: quorumAlcanzado,
          resultados_pct: resultados,
          insuficiente_datos: !suficientes, // k≥5 (ADR-069), JAMÁS 0 fabricado
        };
      }),
    );
    const auditoria = auditarPrivacidad(datos.filter((x: any) => x.estado !== 'aprobada' && x.estado !== 'sin_quorum'));
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        decisiones: datos,
        regla: 'M7-S4 #521 (ADR-076): urna auditable — un voto = un miembro real avalado por referente SIN KYC invasivo (autodeclaración verificada por la comisión); reglas y tiempos PÚBLICOS predefinidos e INMUTABLES en curso; SIN delegación transitiva en v1 (no existe ruta de delegación); moderación colectiva tipo LiquidFeedback (la sala de enmiendas son los aportes M7-S2); cada voto deja huella verificable por su emisor (mi-voto) sin exponer identidades.',
        cautela: 'Quórum HONESTO (R15): sin quórum la decisión queda sin_quorum visible, JAMÁS aprobada en silencio. Resultados k≥5 (ADR-069): con menos de 5 votantes, null + insuficiente_datos. Sin hashes ni filas por persona (Ley 25.326/ECO-1); orden cronológico anti-ranking (R5/ADR-036).',
      },
    });
  } catch (error) {
    throw error;
  }
});

// GET /decisiones/:id/mi-voto — huella PROPIA con sesión (urna auditable sin doxxing)
router.get('/decisiones/:id/mi-voto', requireJwt, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const decision = await prisma.decisiones_ratif.findUnique({ where: { id } });
    if (decision === null) {
      res.status(404).json({ success: false, error: 'decisión no encontrada' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    const votanteHash = seudonimo(session.id);
    const mio = await prisma.decisiones_ratif_votos.findFirst({ where: { decision_id: id, votante_hash: votanteHash } });
    if (mio === null) {
      res.status(200).json({ success: true, data: { votado: null } });
      return;
    }
    res.status(200).json({ success: true, data: { votado: mio.opcion, huella: mio.huella } });
  } catch (error) {
    throw error;
  }
});

// GET /alcance — M7-S5 (#522, épica #459): alcance v1 de la gobernanza
// interna (ADR-077, R15: gobernar lo propio antes de federar lo ajeno).
// PÚBLICO, LECTURA PURA: por instrumento (contracts
// ALCANCE_GOBERNANZA_V1), cobertura honesta COMPUTADA contra datos reales
// (el 0 es dato honesto, DL-5). La comisión emisora es EJECUTORA, jamás
// legisladora paralela. Federación con el Presupuesto Participativo de
// Capital San Juan = SEGUNDO PASO vía referencia externa (C15): DIFERIDA
// declarada (lo diseñado se marca diseñado, R15). Gate M9-S4
// (auditoria_privacidad). Orden del catálogo declarado (anti-ranking).
router.get('/alcance', async (_req: Request, res: Response) => {
  try {
    const asambleasResueltas = await prisma.asamblea_metrica_sesiones.count({ where: { estado: 'resuelta' } });
    const procesosResueltos = await prisma.procesos_participacion.count({ where: { estado: 'resuelto' } });
    const decisionesAprobadas = await prisma.decisiones_ratif_votos.count(); // acciones de gobernanza acreditadas en urna
    const instrumentos = (ALCANCE_GOBERNANZA_V1 as readonly { clave: string; nombre: string; modulo: string; adr: string; fuente_datos: string }[]).map((i) => {
      let acciones = 0;
      if (i.clave === 'versiones_indice') acciones = asambleasResueltas;
      if (i.clave === 'prioridades_inversion') acciones = procesosResueltos;
      // reglas_fondo y topes_nodo: reglas públicas y versionadas VIGENTES desde el diseño (REGLAS-FONDO-v1 / topes en contracts)
      const reglasVigentes = i.clave === 'reglas_fondo' || i.clave === 'topes_nodo';
      return {
        ...i,
        acciones_gobernanza: acciones, // conteo institucional honesto: el 0 es dato honesto (DL-5)
        reglas_vigentes: reglasVigentes,
        gobernado: reglasVigentes || acciones > 0,
      };
    });
    const gobernados = instrumentos.filter((i) => i.gobernado).length;
    const datos = { instrumentos, cobertura: gobernados + ' de ' + instrumentos.length + ' instrumentos con gobernanza acreditada' };
    const auditoria = auditarPrivacidad(datos);
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        ...datos,
        comision_emisora: 'La comisión emisora es EJECUTORA de lo ratificado, JAMÁS legisladora paralela (ADR-077): las versiones de reglas nacen de asamblea/urna (M7) y la comisión las ejecuta.',
        federacion_pp_capital: {
          estado: 'diferida', // SEGUNDO PASO (ADR-077, R15: lo diseñado se marca diseñado)
          via: 'referencias_externas (C15 federación · C20 presupuesto participativo)',
          nota: 'El Presupuesto Participativo de Capital San Juan es operativo con votación por distrito: la federación se hará enlazando la referencia externa, jamás copiando su contenido (DL-7). Gobernar lo propio antes de federar lo ajeno.',
          referencia_externa_creada: false, // honesto: aún no creada (R15)
        },
        regla: 'M7-S5 #522 (ADR-077): alcance v1 = gobernanza interna — versiones del Índice (M9), reglas del fondo (M6), topes del nodo (M3) y prioridades de inversión (M7); cobertura honesta COMPUTADA contra datos reales (el 0 es dato honesto, DL-5).',
        cautela: 'Conteos institucionales (asambleas, procesos, urnas): sin datos de personas (Ley 25.326/ECO-1); catálogo público y versionado en contracts (ALCANCE_GOBERNANZA_V1), orden declarado anti-ranking (R5/ADR-036).',
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
