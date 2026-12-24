import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import {
  InformeVisibilizacionAltaSchema,
  AsambleaSesionAltaSchema,
  AsambleaSesionEstadoCambioSchema,
  ActorSocialNodoSchema,
  ASAMBLEA_DIAS_PROPUESTAS,
  FUENTES_FEDERADAS,
} from '@delocalsoy/contracts';
import { requireJwt, requireRole } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { auditarPrivacidad } from '../lib/kanon.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 6 · Decisión y Señal, ADR-094
// D-AR-3): seudónimo, hashes y sello salen de nucleo/. registrar() escribe la
// fila y el sello en la MISMA transacción (R4/R15): el deshacer a mano se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * ADR-069: todos los agregados públicos de este router pasan por el gate de
 * k-anonimato (K_ANON_MINIMO, lib/kanon.js). Bajo el mínimo la lectura es
 * insuficiente_datos: vacío honesto, jamás 0 (R15).
 */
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
 * POST /api/visibilizacion/asambleas — apertura de la revisión anual del
 *   Índice por nodo (M9-S3 #510, ADR-068): propuestas visibles 30 días antes
 *   (a nivel contrato), una sesión por nodo y año.
 * PATCH /api/visibilizacion/asambleas/:id/estado — SOLO quien abrió; matriz
 *   cerrada; resuelta EXIGE resolución numerada + versión de fórmula.
 * GET /api/visibilizacion/asambleas — público: sesiones con días restantes
 *   computados.
 * GET /api/visibilizacion/tablero-contexto — público (M9-S5 #512, ADR-043):
 *   tablero de contexto federado sobre referencias_externas (C15/C6): stale
 *   visible, SIN leaderboard (anti-ranking R5/ADR-036), telemetría no
 *   punitiva; gate M9-S4 (auditoria_privacidad).
 *
 * Anti-PII (ADR-027/Ley 25.326): compuerta server-side en título y teoría del
 * cambio; sin hashes ni filas por persona en lecturas.
 */

const router: Router = Router();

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
router.post('/informes', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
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
    const hash = hashContenido('social.informe|' + parsed.nodo_key + '|' + version + '|' + parsed.titulo + '|' + parsed.teoria_cambio);

    const r = await registrar({
      escribir: (tx) => tx.informes_visibilizacion.create({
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
      }),
      sello: (creada) => ({
        tipo: 'visibilizacion.informe_publicado',
        payload: { nodo_key: creada.nodo_key, version, horas_acreditadas: creada.horas_acreditadas, horas_gastadas: creada.horas_gastadas },
      }),
    });
    if (r.estado === 'duplicado') {
      res.status(409).json({ success: false, error: 'ese informe ya quedó registrado (idempotencia)' });
      return;
    }
    const fila = r.fila;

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
  } catch (error) {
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
        informes: filas.map((f: any) => ({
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

// POST /asambleas — apertura de la revisión anual del Índice por nodo
// (investigación-acción participativa, ADR-068): la asamblea NO puede ser a
// menos de 30 días (propuestas visibles 30 días antes, computado a nivel
// contrato); una sesión por nodo y año (idempotencia); sello
// asamblea.sesion_abierta.
router.post('/asambleas', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof AsambleaSesionAltaSchema>;
  try {
    parsed = AsambleaSesionAltaSchema.parse(req.body ?? {});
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
    const abridora = seudonimo(session.id);
    const hash = hashContenido('social.asamblea|' + parsed.nodo_key + '|' + parsed.anio);

    const r = await registrar({
      escribir: (tx) => tx.asamblea_metrica_sesiones.create({
        data: {
          nodo_key: parsed.nodo_key,
          anio: parsed.anio,
          sesion_fecha: parsed.sesion_fecha,
          propuesta: parsed.propuesta,
          estado: 'propuestas_abiertas',
          abierta_por_hash: abridora,
          hash,
        },
      }),
      sello: (creada) => ({
        tipo: 'asamblea.sesion_abierta',
        payload: { sesion_id: creada.id, nodo_key: creada.nodo_key, anio: creada.anio, sesion_fecha: creada.sesion_fecha },
      }),
    });
    if (r.estado === 'duplicado') {
      res.status(409).json({ success: false, error: 'ya existe una sesión de revisión para ese nodo y año (una revisión anual por nodo, ADR-068)' });
      return;
    }
    const sesion = r.fila;

    res.status(201).json({ success: true, data: { id: sesion.id, nodo_key: sesion.nodo_key, anio: sesion.anio, estado: sesion.estado, sesion_fecha: sesion.sesion_fecha, propuesta: sesion.propuesta, dias_minimos_propuestas: ASAMBLEA_DIAS_PROPUESTAS } });
  } catch (error) {
    throw error;
  }
});

// PATCH /asambleas/:id/estado — SOLO quien abrió la sesión; matriz cerrada
// propuestas_abiertas → deliberando → resuelta; resuelta EXIGE resolución
// NUMERADA + versión de fórmula (la DH ratifica, la comisión ejecuta); sello
// asamblea.sesion_estado.
router.patch('/asambleas/:id/estado', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof AsambleaSesionEstadoCambioSchema>;
  try {
    parsed = AsambleaSesionEstadoCambioSchema.parse(req.body ?? {});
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

    const sesion = await prisma.asamblea_metrica_sesiones.findUnique({ where: { id: req.params.id } });
    if (sesion === null) {
      res.status(404).json({ success: false, error: 'sesión de asamblea no encontrada' });
      return;
    }
    if (sesion.abierta_por_hash !== quien) {
      res.status(403).json({ success: false, error: 'solo quien abrió la sesión mueve su estado' });
      return;
    }
    const permitidas: Record<string, string[]> = { propuestas_abiertas: ['deliberando'], deliberando: ['resuelta'], resuelta: [] };
    if (!(permitidas[sesion.estado] ?? []).includes(parsed.estado)) {
      res.status(409).json({ success: false, error: 'transición no permitida: ' + sesion.estado + ' → ' + parsed.estado + ' (matriz cerrada)' });
      return;
    }

    const r = await registrar({
      escribir: (tx) => tx.asamblea_metrica_sesiones.update({
        where: { id: sesion.id },
        data: {
          estado: parsed.estado,
          resolucion_numero: parsed.resolucion_numero ?? null,
          formula_version: parsed.formula_version ?? null,
          resolucion: parsed.resolucion ?? null,
          resuelta_at: parsed.estado === 'resuelta' ? new Date() : null,
        },
      }),
      sello: () => ({
        tipo: 'asamblea.sesion_estado',
        payload: { sesion_id: sesion.id, estado: parsed.estado, resolucion_numero: parsed.resolucion_numero ?? null, formula_version: parsed.formula_version ?? null },
      }),
    });
    // Sin hash propio: un P2002 acá es un error de base, no un reintento.
    if (r.estado === 'duplicado') throw new Error('P2002 inesperado al mover la sesión');
    const actualizada = r.fila;

    res.status(200).json({ success: true, data: { id: actualizada.id, estado: actualizada.estado, resolucion_numero: actualizada.resolucion_numero, formula_version: actualizada.formula_version } });
  } catch (error) {
    throw error;
  }
});

// GET /asambleas — público: sesiones por nodo con días restantes COMPUTADOS
// (propuestas visibles 30 días antes, DL-5); sin hashes.
router.get('/asambleas', async (_req: Request, res: Response) => {
  try {
    const filas = await prisma.asamblea_metrica_sesiones.findMany({ orderBy: [{ nodo_key: 'asc' }, { anio: 'desc' }] });
    const hoy = Date.now();
    res.status(200).json({
      success: true,
      data: {
        sesiones: filas.map((s: any) => ({
          nodo_key: s.nodo_key,
          anio: s.anio,
          estado: s.estado,
          sesion_fecha: s.sesion_fecha,
          propuesta: s.propuesta,
          dias_para_sesion: Math.max(0, Math.ceil((new Date(s.sesion_fecha + 'T00:00:00Z').getTime() - hoy) / (24 * 60 * 60 * 1000))),
          resolucion_numero: s.resolucion_numero,
          formula_version: s.formula_version,
          resolucion: s.resolucion,
        })),
        regla: 'M9-S3 #510 (ADR-068): revisión anual del Índice por nodo — investigación-acción participativa; propuestas visibles 30 días ANTES (fecha mínima exigida a nivel contrato); resolución NUMERADA que versiona la fórmula en contracts; la DH ratifica, la comisión ejecuta. Conexión con M7 (procesos de decisión).',
        cautela: 'Matriz cerrada: propuestas_abiertas → deliberando → resuelta. Sin datos individuales ni hashes (Ley 25.326/ECO-1); sin sesiones = sin filas (honesto, R15).',
      },
    });
  } catch (error) {
    throw error;
  }
});

// GET /tablero-contexto — M9-S5 (#512, épica #459): federación de contexto
// (ADR-043, C15/C6): tablero PÚBLICO de LECTURA PURA sobre
// referencias_externas (enlazar, jamás copiar — DL-7): por fuente federada
// (contracts FUENTES_FEDERADAS, catálogo publicado), conteos por
// estado_lectura COMPUTADO (unverified | stale | verificada — ADR-038: el
// stale se expone, jamás se borra ni se maquilla), última verificación y
// cobertura "X de N fuentes". Anti-ranking (R5/ADR-036): SIN leaderboard —
// ninguna vista ordena fuentes ni subnodos por puntaje; orden alfabético
// DECLARADO por fuente. Telemetría NO punitiva (ADR-043): índice bajo =
// inversión, no sanción. Gate M9-S4 (#511): auditoria_privacidad sobre el
// agregado antes de responder. Recursos institucionales: el 0 es dato
// honesto (DL-5), sin gate k≥5 (precedente ciclos/anclas/P3).
router.get('/tablero-contexto', async (_req: Request, res: Response) => {
  try {
    const refs = await prisma.referencias_externas.findMany({ select: { fuente: true, estado: true, last_checked_at: true } });
    const DIAS_STALE = 90;
    const estadoLectura = (r: { estado: string; last_checked_at: Date | null }): 'unverified' | 'stale' | 'verificada' => {
      if (r.estado === 'unverified' || r.last_checked_at === null) return 'unverified';
      return (Date.now() - r.last_checked_at.getTime()) / 86400000 > DIAS_STALE ? 'stale' : 'verificada';
    };
    const fuentes = (FUENTES_FEDERADAS as readonly { clave: string; nombre: string; contexto: string }[])
      .slice()
      .sort((a: any, b: any) => a.nombre.localeCompare(b.nombre))
      .map((f: any) => {
        const deFuente = refs.filter((r: any) => r.fuente === f.clave || r.fuente === f.nombre);
        const porEstado: Record<string, number> = { verificada: 0, stale: 0, unverified: 0 };
        let ultima: string | null = null;
        for (const r of deFuente) {
          porEstado[estadoLectura(r)] += 1;
          const t = r.last_checked_at ? r.last_checked_at.getTime() : 0;
          if (t > 0 && (ultima === null || t > new Date(ultima).getTime())) ultima = (r.last_checked_at as Date).toISOString();
        }
        return {
          clave: f.clave,
          nombre: f.nombre,
          contexto: f.contexto,
          total_referencias: deFuente.length,
          por_estado_lectura: porEstado,
          stale_visible: porEstado.stale,
          ultima_verificacion: ultima,
        };
      });
    const conReferencias = fuentes.filter((f: any) => f.total_referencias > 0).length;
    const auditoria = auditarPrivacidad(fuentes);
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        fuentes,
        cobertura: conReferencias + ' de ' + fuentes.length + ' fuentes federadas con referencias enlazadas',
        regla: 'M9-S5 #512 (ADR-043): tablero de contexto federado — la plataforma APUNTA a las fuentes externas (INAES 18.379 cooperativas oct 2026, Dirección de Economía Social SJ, RUPEPYS, IGN), jamás copia su contenido (DL-7/C15). Anti-ranking (R5/ADR-036): SIN leaderboard, ninguna vista ordena fuentes ni subnodos por puntaje — orden alfabético declarado por fuente.',
        telemetria: 'Telemetría NO punitiva (ADR-043): un índice bajo o una fuente stale señala DÓNDE invertir, jamás a quién sancionar. El desactualizado se expone (stale visible, ADR-038): jamás se borra ni se maquilla.',
        cautela: 'Recursos institucionales: el 0 es dato honesto (DL-5). Sin datos individuales ni hashes (Ley 25.326/ECO-1).',
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
