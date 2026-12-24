
import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import {
  VoluntariadoConvocatoriaAltaSchema,
  VoluntariadoPostulacionSchema,
  VoluntariadoPostulacionEstadoCambioSchema,
  VoluntariadoAbcAceptacionSchema,
  VoluntariadoSostenRevisionSchema,
  BASE_COMUN_VERSION,
  ABC_VERSION_VIGENTE,
  ABC_TEXTO_V1,
  VOLUNTARIADO_TOPE_ACTIVAS,
  REVISION_SOSTEN_DIAS,
  VoluntariadoConfirmacionSchema,
  VoluntariadoEvaluacionSchema,
  VoluntariadoFondoDonacionSchema,
  VoluntariadoFondoAsignacionSchema,
  REGLAS_FONDO_VERSION,
  REGLAS_FONDO_TEXTO,
} from '@delocalsoy/contracts';
import { requireJwt, requireRole } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 4 · Economía, ADR-094
// D-AR-3): la función local de sello, la de seudónimo y los createHash
// sueltos pasan a nucleo/ (§3 de la especificación). registrar() escribe
// la fila y el sello en la MISMA transacción: sin sello no hay escritura
// acreditada y sin escritura no hay sello huérfano (R4/R15) — los writes
// que este archivo hacía sueltos quedan atómicos.
import { hashContenido, Rechazo, registrar, seudonimo, turno } from '../nucleo/index.js';

/**
 * Plataforma Social León XIV — M6-S1 (#513, épica #459): dominio voluntariado
 * unificado al ledger M3 (ADR-070/071).
 *
 * POST /api/voluntariado/convocatorias           — la organización publica la
 *   convocatoria como actor social (ADR-041: JAMÁS persona); cupo obligatorio;
 *   nace 'publicada' (R15); sello voluntariado.convocatoria_publicada.
 * POST /api/voluntariado/convocatorias/:id/postulaciones — la persona se
 *   postula con sesión; ADR-071: sin aceptación versionada de la base común
 *   NO hay participación (refine a nivel contrato); una postulación por
 *   persona por convocatoria (idempotencia); sello
 *   voluntariado.postulacion_recibida.
 * PATCH /api/voluntariado/convocatorias/:id/postulaciones/:pid — SOLO quien
 *   publicó; matriz CERRADA: postulada → aceptada/rechazada; aceptada →
 *   acreditada; el cupo es tope duro de aceptadas (409 'cupo completo': la
 *   postulación queda en lista de espera VISIBLE); acreditada EXIGE referente
 *   (ADR-070: toda acción acredita como trabajo_comunitario validado por
 *   referente — C14 ledger M3); sellos voluntariado.postulacion_estado y
 *   voluntariado.trabajo_acreditado SIN PII.
 * GET /api/voluntariado/abc                      — el Acuerdo Básico Común
 *   (Ley 25.855) público, versionado y en lenguaje llano (M6-S2 #514, ADR-071;
 *   C19; patrón DL-12).
 * POST /api/voluntariado/convocatorias/:id/abc   — la persona registra su
 *   aceptación versionada POR convocatoria (consentimiento granular);
 *   idempotencia; sello voluntariado.abc_aceptado. La POSTULACIÓN exige esa
 *   aceptación registrada: sin ella NO hay participación (refuerzo server-side).
 * PATCH /api/voluntariado/convocatorias/:id/postulaciones/:pid/sosten — revisión
 *   de sosten cada 30 días (patrón M4): continua | pausa_activa SIN penalización
 *   | finaliza con motivo; tope de convocatorias activas por persona (default 2);
 *   reconocimiento no competitivo (ADR-072, M6-S3 #515).
 * POST /api/voluntariado/convocatorias/:id/postulaciones/:pid/confirmacion —
 *   DOBLE aceptación: la persona confirma su postulación aceptada →
 *   participación activa (M6-S4 #516, ADR-046/071).
 * PATCH /api/voluntariado/participaciones/:id/evaluacion — evaluación
 *   BILATERAL (una por rol, sin ranking público).
 * GET /api/voluntariado/participaciones          — agregado público honesto
 *   con k≥5 (ADR-069); sin filas por persona.
 * POST /api/voluntariado/fondo/horas            — entrada al fondo: donación
 *   de horas excedentes (C14 ledger M3; M6-S5 #517, ADR-073).
 * POST /api/voluntariado/fondo/asignaciones      — salida del fondo: asignación
 *   a hogares que aún no pueden reciprocar, con referente (jamás algorítmica)
 *   y reglas públicas versionadas (ADR-057); saldo tope duro → agotado honesto.
 * GET /api/voluntariado/fondo                    — estado público honesto por
 *   subnodo + reglas vigentes; sin hashes ni filas por persona.
 * GET /api/voluntariado/convocatorias            — catálogo público honesto:
 *   cupo, aceptados y en_espera COMPUTADO (lista de espera visible: la demanda
 *   insatisfecha es señal, C13/C12); sin hashes; el 0 es dato honesto (DL-5).
 *
 * Anti-PII sin eco (ADR-027). Tablas NACEN VACÍAS (R15). C12: acreditar
 * trabajo comunitario DISTINGUE, no habilita ninguna puerta.
 */

const router: Router = Router();

// Matriz CERRADA de la postulación (ADR-070).
const TRANSICIONES_POSTULACION: Record<string, string[]> = {
  postulada: ['aceptada', 'rechazada'],
  aceptada: ['acreditada'],
  rechazada: [],
  acreditada: [],
};

type ConvocatoriaRow = {
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  organizacion_nombre: string;
  titulo: string;
  descripcion: string | null;
  cupo: number;
  plazo_fecha: string | null;
  estado: string;
  created_at: Date;
};

type PostulacionRow = {
  id: string;
  convocatoria_id: string;
  estado: string;
  referente: string | null;
};

function fechaIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function fechaMasDias(d: Date, dias: number): string {
  return fechaIso(new Date(d.getTime() + dias * 24 * 60 * 60 * 1000));
}

// POST /convocatorias — alta de la convocatoria (organización con sesión).
router.post('/convocatorias', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof VoluntariadoConvocatoriaAltaSchema>;
  try {
    parsed = VoluntariadoConvocatoriaAltaSchema.parse(req.body ?? {});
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
    const publicador = seudonimo(session.id);
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // convocatoria repetida dejaría de detectarse como duplicado.
    const hash = hashContenido(
      'social.convocatoria|' +
        JSON.stringify({ nodo_key: parsed.nodo_key, subnodo_key: parsed.subnodo_key ?? null, titulo: parsed.titulo, cupo: parsed.cupo }) +
        '|' +
        publicador,
    );
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay convocatoria acreditada y sin convocatoria no hay sello
    // huérfano (R4/R15). El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const convocatoria = await tx.voluntariado_convocatorias.create({
          data: {
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            organizacion_nombre: parsed.organizacion_nombre,
            titulo: parsed.titulo,
            descripcion: parsed.descripcion ?? null,
            cupo: parsed.cupo,
            plazo_fecha: parsed.plazo_fecha ?? null,
            estado: 'publicada',
            publicador_hash: publicador,
            hash,
          },
        });
        return convocatoria;
      },
      sello: (convocatoria) => ({
        tipo: 'voluntariado.convocatoria_publicada',
        payload: { convocatoria_id: convocatoria.id, nodo_key: convocatoria.nodo_key, subnodo_key: convocatoria.subnodo_key, cupo: convocatoria.cupo, estado: convocatoria.estado },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único de la convocatoria es la compuerta de idempotencia:
      // un P2002 (en el hash del dominio o del sello) es el reintento de
      // la misma convocatoria — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'la convocatoria ya está publicada (idempotencia)' });
      return;
    }
    const convocatoria = r.fila;

    res.status(201).json({ success: true, data: { id: convocatoria.id, nodo_key: convocatoria.nodo_key, subnodo_key: convocatoria.subnodo_key, organizacion_nombre: convocatoria.organizacion_nombre, titulo: convocatoria.titulo, descripcion: convocatoria.descripcion, cupo: convocatoria.cupo, plazo_fecha: convocatoria.plazo_fecha, estado: convocatoria.estado, postulaciones: 0, aceptados: 0, en_espera: 0, created_at: convocatoria.created_at.toISOString() } });
  } catch (error) {
    throw error;
  }
});

// POST /convocatorias/:id/postulaciones — la persona se postula (con sesión).
router.post('/convocatorias/:id/postulaciones', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof VoluntariadoPostulacionSchema>;
  try {
    parsed = VoluntariadoPostulacionSchema.parse(req.body ?? {});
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
    const postulante = seudonimo(session.id);

    const convocatoria = await prisma.voluntariado_convocatorias.findUnique({ where: { id: req.params.id } });
    if (convocatoria === null) {
      res.status(404).json({ success: false, error: 'convocatoria no encontrada' });
      return;
    }
    if (convocatoria.estado !== 'publicada') {
      res.status(409).json({ success: false, error: 'la convocatoria no está publicada: no recibe postulaciones' });
      return;
    }

    // M6-S2 #514 (ADR-071): sin aceptación versionada REGISTRADA no hay participación.
    const aceptacion = await prisma.voluntariado_aceptaciones_abc.findFirst({
      where: { convocatoria_id: convocatoria.id, persona_hash: postulante, version: BASE_COMUN_VERSION },
    });
    if (aceptacion === null) {
      res.status(409).json({ success: false, error: 'sin aceptación versionada registrada del Acuerdo Básico Común (Ley 25.855) NO hay participación (ADR-071): registrá tu aceptación por convocatoria en POST /api/voluntariado/convocatorias/' + convocatoria.id + '/abc' });
      return;
    }

    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // postulación repetida dejaría de detectarse como duplicado.
    const hash = hashContenido('social.postulacion|' + convocatoria.id + '|' + postulante);
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay postulación acreditada y sin postulación no hay sello
    // huérfano (R4/R15). El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const postulacion = await tx.voluntariado_postulaciones.create({
          data: {
            convocatoria_id: convocatoria.id,
            nodo_key: convocatoria.nodo_key,
            mensaje: parsed.mensaje ?? null,
            base_comun_version: BASE_COMUN_VERSION,
            estado: 'postulada',
            postulante_hash: postulante,
            hash,
          },
        });
        return postulacion;
      },
      sello: (postulacion) => ({
        tipo: 'voluntariado.postulacion_recibida',
        payload: { convocatoria_id: convocatoria.id, postulacion_id: postulacion.id, nodo_key: convocatoria.nodo_key, base_comun_version: BASE_COMUN_VERSION },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único de la postulación es la compuerta de idempotencia:
      // un P2002 (en el hash del dominio o del sello) es el reintento de
      // la misma postulación — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'ya te postulaste a esta convocatoria (idempotencia)' });
      return;
    }
    const postulacion = r.fila;

    res.status(201).json({ success: true, data: { id: postulacion.id, convocatoria_id: convocatoria.id, estado: postulacion.estado, base_comun_version: postulacion.base_comun_version, created_at: postulacion.created_at.toISOString() } });
  } catch (error) {
    throw error;
  }
});

// PATCH /convocatorias/:id/postulaciones/:pid — SOLO quien publicó; cupo tope
// duro de aceptadas; acreditada exige referente (ADR-070, C14 ledger M3).
router.patch('/convocatorias/:id/postulaciones/:pid', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof VoluntariadoPostulacionEstadoCambioSchema>;
  try {
    parsed = VoluntariadoPostulacionEstadoCambioSchema.parse(req.body ?? {});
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
    const publicador = seudonimo(session.id);

    const convocatoria = await prisma.voluntariado_convocatorias.findUnique({ where: { id: req.params.id } });
    if (convocatoria === null) {
      res.status(404).json({ success: false, error: 'convocatoria no encontrada' });
      return;
    }
    if (convocatoria.publicador_hash !== publicador) {
      res.status(403).json({ success: false, error: 'solo quien publicó la convocatoria resuelve sus postulaciones' });
      return;
    }
    const postulacion = await prisma.voluntariado_postulaciones.findUnique({ where: { id: req.params.pid } });
    if (postulacion === null || postulacion.convocatoria_id !== convocatoria.id) {
      res.status(404).json({ success: false, error: 'postulación no encontrada en esta convocatoria' });
      return;
    }
    const permitidas = TRANSICIONES_POSTULACION[postulacion.estado] ?? [];
    if (!permitidas.includes(parsed.estado)) {
      res.status(409).json({ success: false, error: 'transición no permitida desde ' + postulacion.estado });
      return;
    }
    // WP-1.3: transición y sello 'voluntariado.postulacion_estado' en la
    // misma transacción (nucleo.registrar): sin sello no hay transición
    // acreditada y sin transición no hay sello huérfano (R4/R15) — estos
    // writes iban sueltos y el sello podía quedar atrás; ahora son
    // atómicos. El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        // Un turno para todas: el cupo es de la convocatoria y el tope, de la persona.
        await turno(tx, 'postulaciones de voluntariado');
        const actual = await tx.voluntariado_postulaciones.findUniqueOrThrow({ where: { id: postulacion.id } });
        if (actual.estado !== postulacion.estado) {
          throw new Rechazo(409, 'transición no permitida desde ' + actual.estado);
        }
        if (parsed.estado === 'aceptada' || parsed.estado === 'acreditada') {
          const ocupadas = await tx.voluntariado_postulaciones.count({ where: { convocatoria_id: convocatoria.id, estado: { in: ['aceptada', 'acreditada'] }, id: { not: postulacion.id } } });
          if (ocupadas >= convocatoria.cupo) {
            throw new Rechazo(409, 'cupo completo: la postulación queda en lista de espera (demanda insatisfecha visible)');
          }
        }

        // M6-S3 #515 (ADR-072): tope de convocatorias activas por persona (default 2).
        if (parsed.estado === 'aceptada' || parsed.estado === 'acreditada') {
          const convocatoriasPublicadas = await tx.voluntariado_convocatorias.findMany({ where: { estado: 'publicada' }, select: { id: true } });
          const idsPublicadas = new Set(convocatoriasPublicadas.map((c: { id: string }) => c.id));
          const activas = await tx.voluntariado_postulaciones.findMany({
            where: { postulante_hash: postulacion.postulante_hash, estado: { in: ['aceptada', 'acreditada'] } },
            select: { id: true, convocatoria_id: true },
          });
          const activasOtras = activas.filter((a: { id: string; convocatoria_id: string }) => a.id !== postulacion.id && idsPublicadas.has(a.convocatoria_id));
          if (activasOtras.length >= VOLUNTARIADO_TOPE_ACTIVAS) {
            throw new Rechazo(409, 'tope de compromiso activo alcanzado (' + VOLUNTARIADO_TOPE_ACTIVAS + ' convocatorias activas): el cuidado de quien participa importa (ADR-072). Puede ponerse en pausa_activa sin penalización o finalizar un compromiso.');
          }
        }
        const actualizado = await tx.voluntariado_postulaciones.update({
          where: { id: postulacion.id },
          data: {
            estado: parsed.estado,
            referente: parsed.estado === 'acreditada' ? (parsed.referente ?? null) : postulacion.referente,
            motivo_resolucion: parsed.estado === 'rechazada' ? (parsed.motivo ?? null) : null,
          },
        });
        return actualizado;
      },
      sello: (actualizado) => ({
        tipo: 'voluntariado.postulacion_estado',
        payload: { postulacion_id: actualizado.id, convocatoria_id: convocatoria.id, estado: actualizado.estado, motivo: parsed.estado === 'rechazada' ? actualizado.motivo_resolucion : null },
      }),
    });
    if (r.estado === 'duplicado') {
      // La transición no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del manejador de errores, con la transacción deshecha.
      console.error('[voluntariado] resolución postulación: P2002 inesperado en la transición');
      throw new Error('[voluntariado] resolución postulación: P2002 inesperado en la transición');
    }
    const actualizado = r.fila;

    if (parsed.estado === 'acreditada') {
      // WP-1.3: el segundo sello ('voluntariado.trabajo_acreditado') y la
      // primera revisión de sosten nacen JUNTOS en un segundo registrar()
      // (nucleo.registrar escribe un sello por transacción): mismo orden
      // de eventos que hoy y el hash de la revisión conserva el texto
      // exacto que armaba la ruta.
      const rSosten = await registrar({
        escribir: async (tx) => {
          const revision = await tx.voluntariado_revisiones_sosten.create({
            data: {
              postulacion_id: actualizado.id,
              resultado: 'continua',
              realizada_por_hash: publicador,
              proxima_revision_fecha: fechaMasDias(new Date(), REVISION_SOSTEN_DIAS),
              hash: hashContenido('social.sosten|' + actualizado.id + '|' + fechaIso(new Date()) + '|continua'),
            },
          });
          return revision;
        },
        sello: () => ({
          tipo: 'voluntariado.trabajo_acreditado',
          payload: { postulacion_id: actualizado.id, convocatoria_id: convocatoria.id, nodo_key: convocatoria.nodo_key, tipo: 'trabajo_comunitario' },
        }),
      });
      if (rSosten.estado === 'duplicado') {
        console.error('[voluntariado] acreditación: P2002 inesperado en la revisión de sosten inicial');
        throw new Error('[voluntariado] acreditación: P2002 inesperado en la revisión de sosten inicial');
      }
    }

    res.status(200).json({ success: true, data: { id: actualizado.id, convocatoria_id: convocatoria.id, estado: actualizado.estado, referente: actualizado.referente, motivo_resolucion: actualizado.motivo_resolucion } });
  } catch (error) {
    if (error instanceof Rechazo) {
      res.status(error.status).json({ success: false, error: error.message });
      return;
    }
    throw error;
  }
});

// GET /convocatorias — catálogo público honesto con la lista de espera VISIBLE.
router.get('/convocatorias', async (_req: Request, res: Response) => {
  try {
    const filas = await prisma.voluntariado_convocatorias.findMany({ orderBy: { created_at: 'asc' } });
    const postulaciones = await prisma.voluntariado_postulaciones.findMany({ select: { convocatoria_id: true, estado: true } });

    const porConvocatoria = new Map<string, { total: number; aceptados: number }>();
    for (const p of postulaciones) {
      const acc = porConvocatoria.get(p.convocatoria_id) ?? { total: 0, aceptados: 0 };
      acc.total += 1;
      if (p.estado === 'aceptada' || p.estado === 'acreditada') acc.aceptados += 1;
      porConvocatoria.set(p.convocatoria_id, acc);
    }

    const porNodo = new Map<string, Map<string, number>>();
    const datos = filas.map((f: any) => {
      const c = porConvocatoria.get(f.id) ?? { total: 0, aceptados: 0 };
      const enEspera = c.total - c.aceptados;
      const estados = porNodo.get(f.nodo_key) ?? new Map<string, number>();
      estados.set(f.estado, (estados.get(f.estado) ?? 0) + 1);
      estados.set('en_espera', (estados.get('en_espera') ?? 0) + enEspera);
      estados.set('cupos', (estados.get('cupos') ?? 0) + f.cupo);
      porNodo.set(f.nodo_key, estados);
      return {
        id: f.id,
        nodo_key: f.nodo_key,
        subnodo_key: f.subnodo_key,
        organizacion_nombre: f.organizacion_nombre,
        titulo: f.titulo,
        descripcion: f.descripcion,
        cupo: f.cupo,
        plazo_fecha: f.plazo_fecha,
        estado: f.estado,
        postulaciones: c.total,
        aceptados: c.aceptados,
        en_espera: enEspera,
        created_at: f.created_at.toISOString(),
        // publicador_hash y hash JAMÁS se exponen (Ley 25.326/ECO-1).
      };
    });

    res.status(200).json({
      success: true,
      data: {
        convocatorias: datos,
        por_nodo: Array.from(porNodo.entries()).map(([nodo_key, estados]) => ({
          nodo_key,
          total: Array.from(estados.entries()).filter(([k]: [string, unknown]) => k !== 'en_espera' && k !== 'cupos').reduce((a: any, b) => a + b[1], 0),
          abiertas: estados.get('publicada') ?? 0,
          cupos: estados.get('cupos') ?? 0,
          en_espera: estados.get('en_espera') ?? 0,
        })),
        regla: 'ADR-070: voluntariado unificado al ledger M3 — toda acción acredita como trabajo_comunitario validado por referente (una sola economía de reciprocidad, sin voluntariado paralelo); organizaciones publican convocatorias como actores sociales (ADR-041)',
        cautela: 'Cupo tope duro de aceptadas: lo que no entra queda en LISTA DE ESPERA VISIBLE — la demanda insatisfecha es señal, no fracaso (C13/C12). ADR-071: sin aceptación versionada de la base común (Ley 25.855) no hay participación. El 0 es dato honesto (DL-5/R15).',
      },
    });
  } catch (error) {
    throw error;
  }
});

// GET /abc — el Acuerdo Básico Común es público, versionado y en lenguaje llano.
router.get('/abc', async (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    data: {
      version: ABC_VERSION_VIGENTE,
      texto: ABC_TEXTO_V1,
      regla: 'ADR-071: consentimiento granular POR convocatoria — la aceptación se registra por convocatoria y con versión; sin aceptación versionada registrada NO hay participación (también exigido a nivel contrato en la postulación). C19 fichas DDHH; patrón DL-12 (consentimientos del patrimonio).',
      cautela: 'Anti-PII (ADR-027/Ley 25.326): la traza es pseudónima (sin datos personales en sellos ni textos); puedes pedir el borrado de tu aceptación conforme a la Ley 25.326.',
    },
  });
});

// POST /convocatorias/:id/abc — la persona registra su aceptación versionada
// POR convocatoria (consentimiento granular); una aceptación vigente por
// persona y convocatoria (idempotencia); sello voluntariado.abc_aceptado.
router.post('/convocatorias/:id/abc', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof VoluntariadoAbcAceptacionSchema>;
  try {
    parsed = VoluntariadoAbcAceptacionSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }
  try {
    const session = res.locals.usuario as { id: string };
    const persona = seudonimo(session.id);

    const convocatoria = await prisma.voluntariado_convocatorias.findUnique({ where: { id: req.params.id } });
    if (convocatoria === null) {
      res.status(404).json({ success: false, error: 'convocatoria no encontrada' });
      return;
    }

    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // aceptación repetida dejaría de detectarse como duplicado.
    const hash = hashContenido('social.abc_aceptado|' + convocatoria.id + '|' + persona + '|' + parsed.version);
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay aceptación acreditada y sin aceptación no hay sello
    // huérfano (R4/R15). El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const aceptacion = await tx.voluntariado_aceptaciones_abc.create({
          data: {
            convocatoria_id: convocatoria.id,
            nodo_key: convocatoria.nodo_key,
            version: parsed.version,
            persona_hash: persona,
            hash,
          },
        });
        return aceptacion;
      },
      sello: (aceptacion) => ({
        tipo: 'voluntariado.abc_aceptado',
        payload: { convocatoria_id: convocatoria.id, version: aceptacion.version, nodo_key: convocatoria.nodo_key },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único de la aceptación es la compuerta de idempotencia: un
      // P2002 (en el hash del dominio o del sello) es el reintento de la
      // misma aceptación — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'ya registraste tu aceptación de esta versión para esta convocatoria (idempotencia)' });
      return;
    }
    const aceptacion = r.fila;

    res.status(201).json({ success: true, data: { id: aceptacion.id, convocatoria_id: aceptacion.convocatoria_id, version: aceptacion.version, created_at: aceptacion.created_at.toISOString() } });
  } catch (error) {
    throw error;
  }
});

// PATCH /convocatorias/:id/postulaciones/:pid/sosten — revisión de sosten
// (patrón M4, cada 30 días): continua | pausa_activa (SIN penalización) |
// finaliza (exige motivo). SOLO quien publicó. Reconocimiento no competitivo:
// aquí no hay ranking ni premios (ADR-072); sello voluntariado.sosten_revision.
router.patch('/convocatorias/:id/postulaciones/:pid/sosten', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof VoluntariadoSostenRevisionSchema>;
  try {
    parsed = VoluntariadoSostenRevisionSchema.parse(req.body ?? {});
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
    const publicador = seudonimo(session.id);

    const convocatoria = await prisma.voluntariado_convocatorias.findUnique({ where: { id: req.params.id } });
    if (convocatoria === null) {
      res.status(404).json({ success: false, error: 'convocatoria no encontrada' });
      return;
    }
    if (convocatoria.publicador_hash !== publicador) {
      res.status(403).json({ success: false, error: 'solo quien publicó la convocatoria registra las revisiones de sosten' });
      return;
    }
    const postulacion = await prisma.voluntariado_postulaciones.findUnique({ where: { id: req.params.pid } });
    if (postulacion === null || postulacion.convocatoria_id !== convocatoria.id) {
      res.status(404).json({ success: false, error: 'postulación no encontrada en esta convocatoria' });
      return;
    }
    if (postulacion.estado !== 'acreditada' && postulacion.estado !== 'aceptada') {
      res.status(409).json({ success: false, error: 'la revisión de sosten aplica a participaciones activas (aceptada o acreditada), no a ' + postulacion.estado });
      return;
    }

    const hoy = fechaIso(new Date());
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // revisión repetida dejaría de detectarse como duplicado.
    const hash = hashContenido('social.sosten|' + postulacion.id + '|' + hoy + '|' + parsed.resultado);
    // WP-1.3: revisión, cierre por 'finaliza' y sello en la misma
    // transacción (nucleo.registrar): sin sello no hay revisión acreditada
    // y sin revisión no hay sello huérfano (R4/R15) — estos writes iban
    // sueltos; ahora son atómicos. El payload del sello es NO-PII por
    // construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const revision = await tx.voluntariado_revisiones_sosten.create({
          data: {
            postulacion_id: postulacion.id,
            resultado: parsed.resultado,
            motivo: parsed.motivo ?? null,
            realizada_por_hash: publicador,
            proxima_revision_fecha: parsed.resultado === 'continua' ? fechaMasDias(new Date(), REVISION_SOSTEN_DIAS) : null,
            hash,
          },
        });
        if (parsed.resultado === 'finaliza') {
          await tx.voluntariado_postulaciones.update({ where: { id: postulacion.id }, data: { estado: 'finalizada', motivo_resolucion: parsed.motivo ?? null } });
        }
        return revision;
      },
      sello: (revision) => ({
        tipo: 'voluntariado.sosten_revision',
        payload: { postulacion_id: postulacion.id, convocatoria_id: convocatoria.id, resultado: parsed.resultado, proxima_revision_fecha: revision.proxima_revision_fecha },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único de la revisión (postulación|hoy|resultado) es la
      // compuerta de idempotencia: un P2002 (en el hash del dominio o del
      // sello) es el reintento de la misma revisión — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'ya existe una revisión de sosten con ese resultado para hoy (idempotencia)' });
      return;
    }
    const revision = r.fila;

    res.status(200).json({ success: true, data: { id: revision.id, postulacion_id: postulacion.id, resultado: revision.resultado, motivo: revision.motivo, proxima_revision_fecha: revision.proxima_revision_fecha, penalizacion: false } });
  } catch (error) {
    throw error;
  }
});

// POST /convocatorias/:id/postulaciones/:pid/confirmacion — DOBLE aceptación:
// la organización aceptó (M6-S1) y la persona confirma → participación activa.
// SOLO quien se postuló confirma; solo postulaciones aceptadas; idempotencia;
// sello voluntariado.participacion_activa.
router.post('/convocatorias/:id/postulaciones/:pid/confirmacion', requireJwt, async (req: Request, res: Response) => {
  try {
    VoluntariadoConfirmacionSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }
  try {
    const session = res.locals.usuario as { id: string };
    const persona = seudonimo(session.id);

    const convocatoria = await prisma.voluntariado_convocatorias.findUnique({ where: { id: req.params.id } });
    if (convocatoria === null) {
      res.status(404).json({ success: false, error: 'convocatoria no encontrada' });
      return;
    }
    const postulacion = await prisma.voluntariado_postulaciones.findUnique({ where: { id: req.params.pid } });
    if (postulacion === null || postulacion.convocatoria_id !== convocatoria.id) {
      res.status(404).json({ success: false, error: 'postulación no encontrada en esta convocatoria' });
      return;
    }
    if (postulacion.postulante_hash !== persona) {
      res.status(403).json({ success: false, error: 'solo quien se postuló puede confirmar su participación (doble aceptación)' });
      return;
    }
    if (postulacion.estado !== 'aceptada') {
      res.status(409).json({ success: false, error: 'solo una postulación ACEPTADA por la organización puede confirmarse (doble aceptación)' });
      return;
    }

    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // confirmación repetida dejaría de detectarse como duplicado.
    const hash = hashContenido('social.participacion|' + postulacion.id);
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay participación acreditada y sin participación no hay
    // sello huérfano (R4/R15). El payload del sello es NO-PII por
    // construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const participacion = await tx.voluntariado_participaciones.create({
          data: {
            convocatoria_id: convocatoria.id,
            postulacion_id: postulacion.id,
            nodo_key: convocatoria.nodo_key,
            persona_hash: persona,
            organizacion_hash: convocatoria.publicador_hash,
            estado: 'activa',
            hash,
          },
        });
        return participacion;
      },
      sello: (participacion) => ({
        tipo: 'voluntariado.participacion_activa',
        payload: { participacion_id: participacion.id, convocatoria_id: convocatoria.id, nodo_key: convocatoria.nodo_key },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único de la participación es la compuerta de idempotencia:
      // un P2002 (en el hash del dominio o del sello) es el reintento de
      // la misma confirmación — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'esa participación ya está confirmada (idempotencia)' });
      return;
    }
    const participacion = r.fila;

    res.status(201).json({ success: true, data: { id: participacion.id, convocatoria_id: participacion.convocatoria_id, estado: participacion.estado, created_at: participacion.created_at.toISOString() } });
  } catch (error) {
    throw error;
  }
});

// PATCH /participaciones/:id/evaluacion — evaluación BILATERAL: una por rol
// (persona y organización), sin ranking público; sello
// voluntariado.participacion_evaluada sin PII.
router.patch('/participaciones/:id/evaluacion', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof VoluntariadoEvaluacionSchema>;
  try {
    parsed = VoluntariadoEvaluacionSchema.parse(req.body ?? {});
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
    const quien = seudonimo(session.id);

    const participacion = await prisma.voluntariado_participaciones.findUnique({ where: { id: req.params.id } });
    if (participacion === null) {
      res.status(404).json({ success: false, error: 'participación no encontrada' });
      return;
    }
    if (parsed.rol === 'persona' && participacion.persona_hash !== quien) {
      res.status(403).json({ success: false, error: 'solo la persona participante evalúa en su rol' });
      return;
    }
    if (parsed.rol === 'organizacion' && participacion.organizacion_hash !== quien) {
      res.status(403).json({ success: false, error: 'solo la organización que publicó evalúa en su rol' });
      return;
    }
    if (parsed.rol === 'persona' && participacion.evaluacion_persona !== null) {
      res.status(409).json({ success: false, error: 'tu evaluación como persona ya quedó registrada (idempotencia)' });
      return;
    }
    if (parsed.rol === 'organizacion' && participacion.evaluacion_organizacion !== null) {
      res.status(409).json({ success: false, error: 'tu evaluación como organización ya quedó registrada (idempotencia)' });
      return;
    }

    // WP-1.3: evaluación y sello 'voluntariado.participacion_evaluada' en
    // la misma transacción (nucleo.registrar): sin sello no hay evaluación
    // acreditada y sin evaluación no hay sello huérfano (R4/R15) — el
    // write iba suelto; ahora es atómico. El payload del sello es NO-PII
    // por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizada = await tx.voluntariado_participaciones.update({
          where: { id: participacion.id },
          data:
            parsed.rol === 'persona'
              ? { evaluacion_persona: parsed.valoracion, comentario_persona: parsed.comentario ?? null }
              : { evaluacion_organizacion: parsed.valoracion, comentario_organizacion: parsed.comentario ?? null },
        });
        return actualizada;
      },
      sello: () => ({
        tipo: 'voluntariado.participacion_evaluada',
        payload: { participacion_id: participacion.id, rol: parsed.rol, valoracion: parsed.valoracion },
      }),
    });
    if (r.estado === 'duplicado') {
      // La evaluación no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del manejador de errores, con la transacción deshecha.
      console.error('[voluntariado] evaluación: P2002 inesperado en la transición');
      throw new Error('[voluntariado] evaluación: P2002 inesperado en la transición');
    }
    const actualizada = r.fila;

    res.status(200).json({
      success: true,
      data: {
        id: actualizada.id,
        estado: actualizada.estado,
        evaluacion_persona: actualizada.evaluacion_persona,
        evaluacion_organizacion: actualizada.evaluacion_organizacion,
      },
    });
  } catch (error) {
    throw error;
  }
});

// GET /participaciones — agregado público honesto con k≥5 (ADR-069): menos de
// 5 participantes distintos → null + insuficiente_datos, JAMÁS 0. Sin filas
// por persona (Ley 25.326/ECO-1).
router.get('/participaciones', async (_req: Request, res: Response) => {
  try {
    const filas = await prisma.voluntariado_participaciones.findMany({
      select: { nodo_key: true, persona_hash: true, estado: true, evaluacion_persona: true, evaluacion_organizacion: true },
    });

    const porNodo = new Map<string, { personas: Set<string>; activas: number; cerradas: number; evPersona: number; evOrganizacion: number }>();
    for (const p of filas) {
      const acc = porNodo.get(p.nodo_key) ?? { personas: new Set<string>(), activas: 0, cerradas: 0, evPersona: 0, evOrganizacion: 0 };
      acc.personas.add(p.persona_hash);
      if (p.estado === 'activa') acc.activas += 1;
      else acc.cerradas += 1;
      if (p.evaluacion_persona !== null) acc.evPersona += 1;
      if (p.evaluacion_organizacion !== null) acc.evOrganizacion += 1;
      porNodo.set(p.nodo_key, acc);
    }

    const datos = Array.from(porNodo.entries()).map(([nodo_key, acc]) => {
      const participantes = acc.personas.size;
      const suficiente = participantes >= 5;
      return {
        nodo_key,
        participantes_distintos: participantes,
        activas: suficiente ? acc.activas : null,
        cerradas: suficiente ? acc.cerradas : null,
        evaluadas_persona: suficiente ? acc.evPersona : null,
        evaluadas_organizacion: suficiente ? acc.evOrganizacion : null,
        insuficiente_datos: !suficiente,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        por_nodo: datos,
        regla: 'M6-S4 #516: participaciones con doble aceptación (la organización acepta la postulación y la persona confirma) y evaluación BILATERAL (una por rol). ADR-046/071: el trabajo comunitario NO sustituye empleo (Ley 25.855) y no reemplaza responsabilidades del Estado.',
        cautela: 'k-anonimato ≥5 (ADR-069): con menos de 5 participantes distintos los agregados son null con insuficiente_datos — JAMÁS 0 fabricado. Sin filas por persona (Ley 25.326/ECO-1). Las listas de espera permanecen VISIBLES: el voluntariado no tapa la demanda insatisfecha (C13); el trabajo comunitario NO sustituye empleo (Ley 25.855/ADR-046). Nazaret: personas cuidadas o con discapacidad pueden ser voluntarias CON APOYOS declarados, sin datos de salud (C19/ADR-027).',
      },
    });
  } catch (error) {
    throw error;
  }
});

// POST /fondo/horas — ENTRADA al fondo: la persona dona horas excedentes
// (tipo donacion_fondo, C14 ledger M3); sello voluntariado.fondo_donacion.
router.post('/fondo/horas', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof VoluntariadoFondoDonacionSchema>;
  try {
    parsed = VoluntariadoFondoDonacionSchema.parse(req.body ?? {});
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
    const donante = seudonimo(session.id);

    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // donación repetida dejaría de detectarse como duplicado.
    const hash = hashContenido('social.fondo_entrada|' + donante + '|' + parsed.nodo_key + '|' + (parsed.subnodo_key ?? '') + '|' + parsed.horas + '|' + (parsed.nota ?? ''));
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay donación acreditada y sin donación no hay sello
    // huérfano (R4/R15). El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const movimiento = await tx.voluntariado_fondo_movimientos.create({
          data: {
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            tipo: 'entrada_donacion',
            horas: parsed.horas,
            nota: parsed.nota ?? null,
            quien_hash: donante,
            hash,
          },
        });
        return movimiento;
      },
      sello: (movimiento) => ({
        tipo: 'voluntariado.fondo_donacion',
        payload: { movimiento_id: movimiento.id, nodo_key: movimiento.nodo_key, subnodo_key: movimiento.subnodo_key, horas: movimiento.horas },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único del movimiento es la compuerta de idempotencia: un
      // P2002 (en el hash del dominio o del sello) es el reintento de la
      // misma donación — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'esa donación ya quedó registrada (idempotencia)' });
      return;
    }
    const movimiento = r.fila;

    res.status(201).json({ success: true, data: { id: movimiento.id, tipo: movimiento.tipo, horas: movimiento.horas, nodo_key: movimiento.nodo_key, subnodo_key: movimiento.subnodo_key, created_at: movimiento.created_at.toISOString() } });
  } catch (error) {
    throw error;
  }
});

// POST /fondo/asignaciones — SALIDA del fondo: horas asignadas a hogares que
// aún no pueden reciprocar; decisión CON REFERENTE (jamás algorítmica, ADR-073)
// bajo las reglas públicas versionadas (ADR-057). La registra la moderación:
// las horas son de la comunidad y el libro no se corrige. Saldo es tope duro →
// 'agotado' honesto; sello voluntariado.fondo_asignacion.
router.post('/fondo/asignaciones', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof VoluntariadoFondoAsignacionSchema>;
  try {
    parsed = VoluntariadoFondoAsignacionSchema.parse(req.body ?? {});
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
    const registrante = seudonimo(session.id);

    let saldo = 0;
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // asignación repetida dejaría de detectarse como duplicado.
    const hash = hashContenido('social.fondo_salida|' + parsed.referente + '|' + parsed.nodo_key + '|' + (parsed.subnodo_key ?? '') + '|' + parsed.horas + '|' + (parsed.motivo ?? ''));
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay asignación acreditada y sin asignación no hay sello
    // huérfano (R4/R15). El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        await turno(tx, 'fondo de horas|' + parsed.nodo_key + '|' + (parsed.subnodo_key ?? ''));
        // saldo actual del subnodo (tope duro, estado honesto agotado)
        const agrupado = await tx.voluntariado_fondo_movimientos.groupBy({
          by: ['tipo'],
          where: { nodo_key: parsed.nodo_key, subnodo_key: parsed.subnodo_key ?? null },
          _sum: { horas: true },
        });
        const entradas = agrupado.find((a: { tipo: string }) => a.tipo === 'entrada_donacion')?._sum.horas ?? 0;
        const salidas = agrupado.find((a: { tipo: string }) => a.tipo === 'salida_asignacion')?._sum.horas ?? 0;
        saldo = entradas - salidas;
        if (parsed.horas > saldo) {
          throw new Rechazo(409, 'fondo agotado para asignar ' + parsed.horas + ' h: saldo actual ' + saldo + ' h (estado honesto agotado, ADR-073)');
        }
        const movimiento = await tx.voluntariado_fondo_movimientos.create({
          data: {
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            tipo: 'salida_asignacion',
            horas: parsed.horas,
            nota: parsed.motivo ?? null,
            referente: parsed.referente,
            reglas_version: parsed.reglas_version,
            quien_hash: registrante,
            hash,
          },
        });
        return movimiento;
      },
      sello: (movimiento) => ({
        tipo: 'voluntariado.fondo_asignacion',
        payload: { movimiento_id: movimiento.id, nodo_key: movimiento.nodo_key, subnodo_key: movimiento.subnodo_key, horas: movimiento.horas, reglas_version: movimiento.reglas_version, referente_declarado: true },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único del movimiento es la compuerta de idempotencia: un
      // P2002 (en el hash del dominio o del sello) es el reintento de la
      // misma asignación — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'esa asignación ya quedó registrada (idempotencia)' });
      return;
    }
    const movimiento = r.fila;

    res.status(201).json({ success: true, data: { id: movimiento.id, tipo: movimiento.tipo, horas: movimiento.horas, nodo_key: movimiento.nodo_key, subnodo_key: movimiento.subnodo_key, referente: movimiento.referente, saldo_restante: saldo - parsed.horas, created_at: movimiento.created_at.toISOString() } });
  } catch (error) {
    if (error instanceof Rechazo) {
      res.status(error.status).json({ success: false, error: error.message });
      return;
    }
    throw error;
  }
});

// GET /fondo — estado público honesto por subnodo: entradas, salidas, saldo y
// estado (con_saldo | agotado | sin_movimientos); reglas públicas versionadas
// (ADR-057); sin hashes ni filas por persona (Ley 25.326/ECO-1).
router.get('/fondo', async (_req: Request, res: Response) => {
  try {
    const filas = await prisma.voluntariado_fondo_movimientos.findMany({ select: { nodo_key: true, subnodo_key: true, tipo: true, horas: true } });

    const porSubnodo = new Map<string, { nodo_key: string; subnodo_key: string | null; entradas: number; salidas: number }>();
    for (const f of filas) {
      const clave = f.nodo_key + '|' + (f.subnodo_key ?? '');
      const acc = porSubnodo.get(clave) ?? { nodo_key: f.nodo_key, subnodo_key: f.subnodo_key, entradas: 0, salidas: 0 };
      if (f.tipo === 'entrada_donacion') acc.entradas += f.horas;
      else acc.salidas += f.horas;
      porSubnodo.set(clave, acc);
    }

    const datos = Array.from(porSubnodo.values()).map((a: any) => {
      const saldo = a.entradas - a.salidas;
      const conMovimientos = a.entradas + a.salidas > 0;
      return {
        nodo_key: a.nodo_key,
        subnodo_key: a.subnodo_key,
        entradas_horas: a.entradas,
        salidas_horas: a.salidas,
        saldo,
        estado: !conMovimientos ? 'sin_movimientos' : saldo > 0 ? 'con_saldo' : 'agotado',
      };
    });

    res.status(200).json({
      success: true,
      data: {
        por_subnodo: datos,
        reglas_version: REGLAS_FONDO_VERSION,
        reglas_texto: REGLAS_FONDO_TEXTO,
        regla: 'M6-S5 #517 (ADR-073): fondo comunitario de horas por subnodo — entradas = donaciones de horas excedentes (tipo donacion_fondo, C14 ledger M3); salidas = asignación a hogares que aún no pueden reciprocar, con decisión CON REFERENTE (jamás algorítmica) bajo reglas públicas versionadas (ADR-057).',
        cautela: 'Reciprocidad DIFERIDA, no caridad unidireccional. Saldo = tope duro: lo que no alcanza queda en estado agotado VISIBLE (R15/DL-5: la necesidad insatisfecha es señal, C13). Sin datos personales en movimientos (Ley 25.326/ADR-027): la coordinación con el hogar es offline del referente.',
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
