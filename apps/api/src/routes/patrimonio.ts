import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { PatrimonioCustodiaSchema, PatrimonioObservacionAltaSchema, PatrimonioVivoConsentimientoSchema, PatrimonioVivoRetiroSchema } from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import { FICHA_CON_PUNTO, puntoPublico } from '../lib/punto-publico.js';
import { requireJwt, requireRole } from '../lib/auth.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 1 · Territorio, ADR-094
// D-AR-3): la función local de sello, la de seudónimo y los createHash
// sueltos pasan a nucleo/ (§3 de la especificación). registrar() escribe
// la fila y el sello en la MISMA transacción: sin sello no hay escritura
// acreditada y sin escritura no hay sello huérfano (R4/R15) — el deshacer
// a mano de este archivo se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Dominio patrimonio protegido — NODO-VIG VIG-004 (NVIG-R6 #173, épica #167).
 *
 * "Patrimonio visible sin exposición": la ficha patrimonial pública (GET)
 * publica la declaratoria, el nivel de protección, el estado de conservación,
 * el punto público de acceso y las reglas — NUNCA el campo `sensible`
 * (geometría/datos internos de custodia, ADR-036): de él solo sale su estado
 * honesto `sensible_status` ('sin_relevamiento' = R15: no existe coordenada
 * precisa en nuestras fuentes).
 *
 * Decisión DH ratificada 2026-10-14 (traza #173 comment 6159546907): la ficha
 * pública se publica TAMBIÉN para activos `restricted` — la declaratoria es
 * registro público; lo restringido es la geometría interna. `restricted`
 * sigue excluido del mapa (GET /api/activos, ADR-036) y la ficha omite el
 * punto propio del activo cuando su visibilidad es restricted.
 *
 * Custodia (PATCH, moderador|admin): administra la ficha y la visibilidad del
 * activo. Sello 'patrimonio.custodiado' en events_raw con rollback si falla
 * (patrón activos): sin evento no hay custodia acreditada.
 */
const router: Router = Router();

// WP-1.3: seudónimo y sello viven en nucleo/ (mismos formatos que las
// funciones locales de este archivo; el WP-1.1 lo acredita con pruebas de
// compatibilidad). La publicación al stream la hace registrar() después del
// commit, fail-open (ADR-032).

// Campos custodiales de una ficha (sin ids ni timestamps) — para upsert y rollback.
function camposCustodia(f: {
  proteccion_nivel: string; proteccion_norma: string; conservacion_estado: string | null;
  acceso_lat: number | null; acceso_lng: number | null; reglas_acceso: object;
  sensible: object | null; sensible_status: string; sensible_nota: string | null;
}) {
  return {
    proteccion_nivel: f.proteccion_nivel,
    proteccion_norma: f.proteccion_norma,
    conservacion_estado: f.conservacion_estado,
    acceso_lat: f.acceso_lat,
    acceso_lng: f.acceso_lng,
    reglas_acceso: f.reglas_acceso,
    sensible: f.sensible,
    sensible_status: f.sensible_status,
    sensible_nota: f.sensible_nota,
  };
}

// GET /api/patrimonio/:activoId — ficha patrimonial pública (anónima).
router.get('/:activoId', async (req: Request, res: Response) => {
  try {
    const activo = await prisma.activos.findUnique({
      where: { id: req.params.activoId },
      include: { comercio_ficha: FICHA_CON_PUNTO },
    });
    if (activo === null) {
      res.status(404).json({ success: false, error: 'activo no encontrado' });
      return;
    }
    const ficha = await prisma.activos_patrimonio.findUnique({ where: { activo_id: activo.id } });
    if (ficha === null) {
      res.status(404).json({ success: false, error: 'el activo no tiene ficha patrimonial' });
      return;
    }
    // La respuesta pública NUNCA contiene `sensible` ni `sensible_nota`
    // (ADR-036: la nota de custodia es para gestores) ni el punto
    // propio del activo cuando su visibilidad es restricted.
    // LIC-R7 (DL-12): bloque consentimientos honesto — qué alcances están
    // vigentes, jamás QUIÉN los otorgó (el portador no se identifica).
    const consentimientos = (await prisma.patrimonio_consentimientos.findMany({
      where: { activo_id: activo.id },
      orderBy: { created_at: 'asc' },
      take: 100,
    })) as ConsentimientoRow[];
    const vigentes = consentimientos.filter((c: any) => c.estado === 'vigente');
    const alcancesVigentes = [...new Set(vigentes.flatMap((c: any) => Object.keys(c.alcances as Record<string, boolean>)))].sort();
    res.json({
      success: true,
      data: {
        activo_id: activo.id,
        titulo: activo.titulo,
        tipo: activo.tipo,
        estado: activo.estado,
        nodo_key: activo.nodo_key,
        subnodo_key: activo.subnodo_key,
        ...(activo.visibilidad !== 'restricted' ? puntoPublico(activo) : {}),
        visibilidad: activo.visibilidad,
        proteccion_nivel: ficha.proteccion_nivel,
        proteccion_norma: ficha.proteccion_norma,
        conservacion_estado: ficha.conservacion_estado,
        acceso_lat: ficha.acceso_lat,
        acceso_lng: ficha.acceso_lng,
        reglas_acceso: ficha.reglas_acceso,
        sensible_status: ficha.sensible_status,
        consentimientos: {
          vigentes: vigentes.length,
          revocados: consentimientos.length - vigentes.length,
          alcances: alcancesVigentes,
          nota: 'el portador no se identifica: la fila acredita el consentimiento y sus alcances, nunca a la persona (Ley 25.326, DL-12)',
        },
      },
    });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor.
    console.error('[patrimonio] ficha:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener la ficha patrimonial' });
  }
});

// PATCH /api/patrimonio/:activoId — custodia (moderador|admin).
router.patch('/:activoId', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const id = req.params.activoId;

  let parsed: z.infer<typeof PatrimonioCustodiaSchema>;
  try {
    parsed = PatrimonioCustodiaSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII (ADR-020 cond. 1, Ley 25.326): sobre TODO texto de la custodia,
  // incluido el contenido de `sensible` — la custodia no es un refugio de PII.
  const contenido = JSON.stringify({
    proteccion_norma: parsed.proteccion_norma ?? null,
    conservacion_estado: parsed.conservacion_estado ?? null,
    sensible_nota: parsed.sensible_nota ?? null,
    reglas_acceso: parsed.reglas_acceso ?? null,
    sensible: parsed.sensible ?? null,
  });
  const pii = detectaPII(contenido);
  if (pii) {
    res.status(400).json({
      error: `payload rechazado: contiene datos personales identificables (${pii}) — ADR-020 cond. 1, Ley 25.326`,
    });
    return;
  }

  try {
    const activo = await prisma.activos.findUnique({ where: { id } });
    if (activo === null) {
      res.status(404).json({ success: false, error: 'activo no encontrado' });
      return;
    }
    const previa = await prisma.activos_patrimonio.findUnique({ where: { activo_id: id } });

    const base = previa !== null
      ? camposCustodia(previa as never)
      : {
          proteccion_nivel: 'sin_declaratoria',
          proteccion_norma: '',
          conservacion_estado: null,
          acceso_lat: null,
          acceso_lng: null,
          reglas_acceso: [] as object[],
          sensible: null,
          sensible_status: 'sin_relevamiento',
          sensible_nota: null,
        };
    const datos = {
      proteccion_nivel: parsed.proteccion_nivel ?? base.proteccion_nivel,
      proteccion_norma: parsed.proteccion_norma ?? base.proteccion_norma,
      conservacion_estado: parsed.conservacion_estado ?? base.conservacion_estado,
      acceso_lat: parsed.acceso_lat ?? base.acceso_lat,
      acceso_lng: parsed.acceso_lng ?? base.acceso_lng,
      // WP-1.3: el cliente tipado del núcleo (tx) chequea los campos Json del
      // upsert que el proxy any de prisma dejaba pasar; el cast es de tipos,
      // no de datos (patrón comercios del WP-1.2).
      reglas_acceso: (parsed.reglas_acceso ?? base.reglas_acceso) as object,
      sensible: (parsed.sensible ?? base.sensible) as object,
      sensible_status: parsed.sensible_status ?? base.sensible_status,
      sensible_nota: parsed.sensible_nota ?? base.sensible_nota,
    };

    const custodioHash = seudonimo((res.locals.usuario as { id: string }).id);
    // WP-1.3: custodia (upsert + visibilidad) y sello 'patrimonio.custodiado'
    // en la misma transacción (nucleo.registrar): sin sello no hay custodia
    // acreditada y sin custodia no hay sello huérfano (R4/R15) — el deshacer
    // a mano (previa/camposCustodia) se retira del rollback; camposCustodia
    // queda solo para armar la base del upsert. El payload del sello es
    // NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const ficha = await tx.activos_patrimonio.upsert({
          where: { activo_id: id },
          create: { activo_id: id, ...datos },
          update: datos,
        });
        if (parsed.visibilidad !== undefined && parsed.visibilidad !== activo.visibilidad) {
          await tx.activos.update({ where: { id }, data: { visibilidad: parsed.visibilidad } });
        }
        return ficha;
      },
      sello: (ficha) => ({
        tipo: 'patrimonio.custodiado',
        payload: {
          activo_id: id,
          ficha_id: ficha.id,
          proteccion_nivel: ficha.proteccion_nivel,
          sensible_status: ficha.sensible_status,
          visibilidad: parsed.visibilidad ?? activo.visibilidad,
          custodio_hash: custodioHash,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // La custodia no declara hash propio (upsert por activo_id): un P2002
      // acá es un error de base, no un reintento idempotente (patrón activos
      // del WP-1.2) — mismo 500 del catch externo, con la transacción deshecha.
      console.error('[patrimonio] custodia: P2002 inesperado en el upsert');
      res.status(500).json({ success: false, error: 'fallo al aplicar la custodia' });
      return;
    }
    const ficha = r.fila;

    res.json({
      success: true,
      data: { ficha_id: ficha.id, activo_id: id, visibilidad: parsed.visibilidad ?? activo.visibilidad },
    });
  } catch (err) {
    console.error('[patrimonio] custodia:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al aplicar la custodia' });
  }
});

// ─── VIG-009 R1 (#241, épica #239): observaciones de estado patrimonial ───

// POST /api/patrimonio/:activoId/observaciones — testimonio ciudadano append-only.
// La observación JAMÁS es un diagnóstico (R15): el estado de conservación global
// de la ficha no cambia por observaciones — solo un informe técnico oficial lo
// acredita. Sin sello no hay observación acreditada (patrón custodia): si el
// evento falla, la fila se revierte.
router.post('/:activoId/observaciones', requireJwt, async (req: Request, res: Response) => {
  const id = req.params.activoId;

  let parsed: z.infer<typeof PatrimonioObservacionAltaSchema>;
  try {
    parsed = PatrimonioObservacionAltaSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII (ADR-020 cond. 1, Ley 25.326): sobre la nota y la descripción de la
  // evidencia — la observación es un testimonio del EDIFICIO, nunca de personas.
  const contenido = (parsed.nota ?? '') + ' ' + parsed.evidencia.descripcion;
  const pii = detectaPII(contenido);
  if (pii) {
    res.status(400).json({
      error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
    });
    return;
  }

  try {
    const activo = await prisma.activos.findUnique({ where: { id } });
    if (activo === null) {
      res.status(404).json({ success: false, error: 'activo no encontrado' });
      return;
    }
    // R1: observaciones SOLO sobre activos con ficha patrimonial (VIG-004).
    const ficha = await prisma.activos_patrimonio.findUnique({ where: { activo_id: id } });
    if (ficha === null) {
      res.status(404).json({ success: false, error: 'el activo no tiene ficha patrimonial' });
      return;
    }

    const autor = seudonimo((res.locals.usuario as { id: string }).id);
    // WP-1.3: hash de contenido sin fecha (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // observación repetida dejaría de detectarse como duplicada.
    const hash = hashContenido([autor, id, parsed.fecha_observacion, JSON.stringify(parsed.checklist), parsed.nota ?? ''].join('|'));

    const existente = await prisma.patrimonio_observaciones.findUnique({ where: { hash } });
    if (existente !== null) {
      res.json({ success: true, data: { observacion_id: existente.id, activo_id: id, duplicada: true } });
      return;
    }

    // WP-1.3: alta y sello 'patrimonio.observado' en la misma transacción
    // (nucleo.registrar). El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: (tx) =>
        tx.patrimonio_observaciones.create({
          data: {
            activo_id: id,
            fecha_observacion: parsed.fecha_observacion,
            checklist: parsed.checklist,
            nota: parsed.nota ?? null,
            evidencia: parsed.evidencia,
            created_by_hash: autor,
            hash,
          },
        }),
      sello: (observacion) => ({
        tipo: 'patrimonio.observado',
        payload: {
          activo_id: id,
          observacion_id: observacion.id,
          fecha_observacion: parsed.fecha_observacion,
          checklist: parsed.checklist,
          observador_hash: autor,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera con el findUnique de arriba (P2002 en hash): mismo 200 con
      // duplicada: true de la compuerta de idempotencia, nada escrito dos
      // veces (la transacción se deshizo sola).
      const existente = await prisma.patrimonio_observaciones.findUnique({ where: { hash } });
      if (existente !== null) {
        res.json({ success: true, data: { observacion_id: existente.id, activo_id: id, duplicada: true } });
        return;
      }
      res.status(409).json({ success: false, error: 'colisión de hash de idempotencia' });
      return;
    }
    const observacion = r.fila;

    res.status(201).json({
      success: true,
      data: { observacion_id: observacion.id, activo_id: id, duplicada: false },
    });
  } catch (err) {
    console.error('[patrimonio] observacion:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al registrar la observación' });
  }
});

// Filas tipadas de las lecturas: el cliente prisma se exporta `any` (patrón
// mock de pruebas en lib/prisma), así que la forma de la fila se declara
// explícita para que el callback de map quede contextualmente tipado
// (mismo patrón que reportes.ts/fuentes.ts — fix TS7006 del PR #151).
type ObservacionRow = {
  id: string;
  activo_id: string;
  fecha_observacion: Date;
  checklist: object;
  nota: string | null;
  evidencia: object;
  created_at: Date;
};

// GET /api/patrimonio/:activoId/observaciones — bandeja pública append-only:
// qué se observó, cuándo y con qué evidencia, sin el seudónimo de quien observó. El estado global de conservación
// se declara SIEMPRE como no verificado aquí — sin informe técnico oficial no
// existe estado verificado (R15, VIG-009 R1).
router.get('/:activoId/observaciones', async (req: Request, res: Response) => {
  try {
    const activo = await prisma.activos.findUnique({ where: { id: req.params.activoId } });
    if (activo === null) {
      res.status(404).json({ success: false, error: 'activo no encontrado' });
      return;
    }
    const observaciones = (await prisma.patrimonio_observaciones.findMany({
      where: { activo_id: activo.id },
      orderBy: { created_at: 'asc' },
      take: 100,
    })) as ObservacionRow[];
    res.json({
      success: true,
      data: observaciones.map((o: any) => ({
        id: o.id,
        activo_id: o.activo_id,
        fecha_observacion: o.fecha_observacion,
        checklist: o.checklist,
        nota: o.nota,
        evidencia: o.evidencia,
        created_at: o.created_at,
      })),
      count: observaciones.length,
      estado_conservacion_global: null,
      estado_conservacion_nota: 'estado global no verificado: requiere informe técnico oficial (R15, VIG-009 R1)',
    });
  } catch (err) {
    console.error('[patrimonio] observaciones:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener las observaciones' });
  }
});

// ─── LIC-DLUI LIC-R7 (#450, épica #448) — DL-12: consentimiento del portador ───
// Extensión OPERATIVA del instrumento de consentimiento VIG-009 (custodio_hash)
// a patrimonio cultural vivo y memoria oral. El PORTADOR JAMÁS se identifica
// (Ley 25.326 / ADR-027): la fila acredita QUE existe el consentimiento y sus
// alcances, nunca QUIÉN lo otorgó. Consentimiento granular NUNCA pre-marcado
// (ADR-027): cada alcance es literal true explícito en el contrato; ausente =
// no otorgado (null ≠ 0, R15). Lo firma un ROL comunitario, jamás un nombre
// civil (gramática VIG-009 R3). Nace con 0 registros: preparar el instrumento
// NO es simular otorgamientos (R15, DL-12).

// Filas tipadas de las lecturas (patrón ObservacionRow — fix TS7006 del PR #151).
type ConsentimientoRow = {
  id: string;
  activo_id: string;
  firmante_rol: string;
  alcances: object;
  vigencia_desde: string;
  vigencia_hasta: string | null;
  estado: string;
  revocado_en: Date | null;
  motivo: string | null;
  created_by_hash: string;
  created_at: Date;
};

// POST /api/patrimonio/:activoId/consentimientos — registro del consentimiento
// real (moderador|admin): el alta es el acto institucional que da fe de un
// consentimiento obtenido fuera de línea; el registrante queda como
// custodio_hash sha32 (instrumento VIG-009). Solo sobre activos con ficha
// patrimonial (patrón observaciones VIG-009 R1). Sin sello no hay
// consentimiento acreditado (patrón custodia): rollback de la fila.
router.post('/:activoId/consentimientos', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const id = req.params.activoId;

  let parsed: z.infer<typeof PatrimonioVivoConsentimientoSchema>;
  try {
    parsed = PatrimonioVivoConsentimientoSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  try {
    const activo = await prisma.activos.findUnique({ where: { id } });
    if (activo === null) {
      res.status(404).json({ success: false, error: 'activo no encontrado' });
      return;
    }
    // Patrón VIG-009 R1: consentimientos SOLO sobre activos con ficha patrimonial (VIG-004).
    const ficha = await prisma.activos_patrimonio.findUnique({ where: { activo_id: id } });
    if (ficha === null) {
      res.status(404).json({ success: false, error: 'el activo no tiene ficha patrimonial' });
      return;
    }

    const custodioHash = seudonimo((res.locals.usuario as { id: string }).id);
    // WP-1.3: hash de contenido sin fecha (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta (DL-12: el mismo consentimiento no se
    // otorga dos veces).
    const hash = hashContenido([custodioHash, id, parsed.firmante_rol, JSON.stringify(parsed.alcance), parsed.vigencia_desde].join('|'));

    const existente = await prisma.patrimonio_consentimientos.findUnique({ where: { hash } });
    if (existente !== null) {
      res.json({ success: true, data: { consentimiento_id: existente.id, activo_id: id, duplicada: true } });
      return;
    }

    // WP-1.3: alta y sello 'patrimonio.consentido' (accion 'otorgado') en
    // la misma transacción (nucleo.registrar). El payload del sello es
    // NO-PII por construcción.
    const r = await registrar({
      escribir: (tx) =>
        tx.patrimonio_consentimientos.create({
          data: {
            activo_id: id,
            firmante_rol: parsed.firmante_rol,
            alcances: parsed.alcance,
            vigencia_desde: parsed.vigencia_desde,
            vigencia_hasta: parsed.vigencia_hasta ?? null,
            estado: 'vigente',
            created_by_hash: custodioHash,
            hash,
          },
        }),
      sello: (consentimiento) => ({
        tipo: 'patrimonio.consentido',
        payload: {
          activo_id: id,
          consentimiento_id: consentimiento.id,
          accion: 'otorgado',
          firmante_rol: parsed.firmante_rol,
          alcances: parsed.alcance,
          vigencia_desde: parsed.vigencia_desde,
          custodio_hash: custodioHash,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera con el findUnique de arriba (P2002 en hash): mismo 200 con
      // duplicada: true de la compuerta de idempotencia, nada escrito dos
      // veces (la transacción se deshizo sola).
      const existente = await prisma.patrimonio_consentimientos.findUnique({ where: { hash } });
      if (existente !== null) {
        res.json({ success: true, data: { consentimiento_id: existente.id, activo_id: id, duplicada: true } });
        return;
      }
      res.status(409).json({ success: false, error: 'colisión de hash de idempotencia' });
      return;
    }
    const consentimiento = r.fila;

    res.status(201).json({
      success: true,
      data: { consentimiento_id: consentimiento.id, activo_id: id, duplicada: false },
    });
  } catch (err) {
    console.error('[patrimonio] consentimiento:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al registrar el consentimiento' });
  }
});

// PATCH /api/patrimonio/:activoId/consentimientos/:id — retiro (DL-12):
// transición vigente → revocado, sellada y con rollback. Revocable en
// cualquier momento (gramática VIG-009 R3); jamás DELETE (ADR-038).
router.patch('/:activoId/consentimientos/:consentimientoId', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const id = req.params.activoId;
  const cid = req.params.consentimientoId;

  let parsed: z.infer<typeof PatrimonioVivoRetiroSchema>;
  try {
    parsed = PatrimonioVivoRetiroSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII (ADR-020 cond. 1, Ley 25.326): sobre el motivo del retiro —
  // el retiro tampoco es un refugio de PII.
  const pii = detectaPII(parsed.motivo ?? '');
  if (pii) {
    res.status(400).json({
      error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
    });
    return;
  }

  try {
    const consentimiento = await prisma.patrimonio_consentimientos.findFirst({
      where: { id: cid, activo_id: id },
    });
    if (consentimiento === null) {
      res.status(404).json({ success: false, error: 'consentimiento no encontrado' });
      return;
    }
    if (consentimiento.estado !== 'vigente') {
      res.status(409).json({ success: false, error: 'el consentimiento ya está revocado' });
      return;
    }

    const custodioHash = seudonimo((res.locals.usuario as { id: string }).id);
    // WP-1.3: retiro y sello 'patrimonio.consentido' (accion 'revocado') en
    // la misma transacción (nucleo.registrar): sin sello no hay retiro
    // acreditado y sin retiro no hay sello huérfano (R4/R15) — el revert a
    // mano se retira. El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: (tx) =>
        tx.patrimonio_consentimientos.update({
          where: { id: cid },
          data: { estado: 'revocado', revocado_en: new Date(), motivo: parsed.motivo ?? null },
        }),
      sello: (revocado) => ({
        tipo: 'patrimonio.consentido',
        payload: {
          activo_id: id,
          consentimiento_id: cid,
          accion: 'revocado',
          firmante_rol: revocado.firmante_rol,
          custodio_hash: custodioHash,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // El retiro no declara hash propio: un P2002 acá es un error de base,
      // no un reintento idempotente (patrón activos del WP-1.2) — mismo 500
      // del catch externo, con la transacción deshecha.
      console.error('[patrimonio] retiro: P2002 inesperado en la transición');
      res.status(500).json({ success: false, error: 'fallo al revocar el consentimiento' });
      return;
    }

    res.json({ success: true, data: { consentimiento_id: cid, activo_id: id, estado: 'revocado' } });
  } catch (err) {
    console.error('[patrimonio] retiro:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al revocar el consentimiento' });
  }
});

// GET /api/patrimonio/:activoId/consentimientos — bandeja pública anónima:
// qué alcances se otorgaron, con qué rol firman y su estado. El portador NO
// se identifica (Ley 25.326, DL-12). Nace honesta en 0: preparar el
// instrumento no es simular otorgamientos (R15).
router.get('/:activoId/consentimientos', async (req: Request, res: Response) => {
  try {
    const activo = await prisma.activos.findUnique({ where: { id: req.params.activoId } });
    if (activo === null) {
      res.status(404).json({ success: false, error: 'activo no encontrado' });
      return;
    }
    const consentimientos = (await prisma.patrimonio_consentimientos.findMany({
      where: { activo_id: activo.id },
      orderBy: { created_at: 'asc' },
      take: 100,
    })) as ConsentimientoRow[];
    res.json({
      success: true,
      data: consentimientos.map((c: any) => ({
        id: c.id,
        activo_id: c.activo_id,
        firmante_rol: c.firmante_rol,
        alcances: c.alcances,
        vigencia_desde: c.vigencia_desde,
        vigencia_hasta: c.vigencia_hasta,
        estado: c.estado,
        revocado_en: c.revocado_en,
        motivo: c.motivo,
        custodio_hash: c.created_by_hash,
        created_at: c.created_at,
      })),
      count: consentimientos.length,
      portador_nota: 'el portador no se identifica: la fila acredita el consentimiento y sus alcances, nunca a la persona (Ley 25.326, DL-12)',
    });
  } catch (err) {
    console.error('[patrimonio] consentimientos:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener los consentimientos' });
  }
});

export default router;

