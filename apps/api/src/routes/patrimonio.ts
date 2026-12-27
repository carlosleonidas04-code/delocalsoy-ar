import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma, type Prisma } from '@delocalsoy/db';
import {
  PatrimonioCustodiaSchema,
  PatrimonioObservacionAltaSchema,
  PatrimonioVivoConsentimientoSchema,
  PatrimonioVivoRetiroSchema,
  TestimonioDecisionSchema,
  type CambioDePatrimonio,
  type TestimonioEstado,
} from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import { FICHA_CON_PUNTO, puntoPublico } from '../lib/punto-publico.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { responderQueCambio, yaCambio } from '../lib/decision.js';
import { hoyEnSanJuan } from '../lib/territorio.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 1 · Territorio, ADR-094
// D-AR-3): la función local de sello, la de seudónimo y los createHash
// sueltos pasan a nucleo/ (§3 de la especificación). registrar() escribe
// la fila y el sello en la MISMA transacción: sin sello no hay escritura
// acreditada y sin escritura no hay sello huérfano (R4/R15) — el deshacer
// a mano de este archivo se retira.
import { hashContenido, registrar, seudonimo, transicionar } from '../nucleo/index.js';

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

// Qué se dice de dónde está (ADR-036): el punto, solo la zona, o nada.
function ubicacionPublica(
  activo: { visibilidad: string; nodo_key: string; subnodo_key: string | null },
  nombreDelLugar: string | null,
) {
  const reservada = activo.visibilidad === 'restricted';
  return {
    nodo_key: reservada ? null : activo.nodo_key,
    subnodo_key: reservada ? null : activo.subnodo_key,
    lugar: reservada ? null : nombreDelLugar,
    visibilidad: activo.visibilidad,
  };
}

async function nombresDeLugares(claves: (string | null)[]): Promise<Map<string, string>> {
  const filas = (await prisma.subnodos.findMany({
    where: { key: { in: claves.filter((c) => c !== null) } },
    select: { key: true, label: true },
  })) as { key: string; label: string }[];
  return new Map(filas.map((f) => [f.key, f.label]));
}

// GET /api/patrimonio — los lugares con ficha, por orden alfabético (3.7). Están
// todos los aprobados, también los de ubicación reservada: su protección es pública.
router.get('/', async (_req: Request, res: Response) => {
  try {
    const fichas = (await prisma.activos_patrimonio.findMany({
      where: { activo: { estado: 'aprobado' } },
      select: {
        proteccion_nivel: true,
        activo: { select: { id: true, titulo: true, tipo: true, nodo_key: true, subnodo_key: true, visibilidad: true, is_synthetic: true } },
      },
      orderBy: [{ activo: { titulo: 'asc' } }, { id: 'asc' }],
      take: 500,
    })) as {
      proteccion_nivel: string;
      activo: { id: string; titulo: string; tipo: string; nodo_key: string; subnodo_key: string | null; visibilidad: string; is_synthetic: boolean };
    }[];
    const lugares = await nombresDeLugares(fichas.map((f) => f.activo.subnodo_key));
    const data = fichas.map(({ proteccion_nivel, activo }) => ({
      activo_id: activo.id,
      titulo: activo.titulo,
      tipo: activo.tipo,
      ...ubicacionPublica(activo, lugares.get(activo.subnodo_key ?? '') ?? null),
      proteccion_nivel,
      demostracion: activo.is_synthetic,
    }));
    res.json({ success: true, data, count: data.length });
  } catch (err) {
    console.error('[patrimonio] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al listar el patrimonio' });
  }
});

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
    const cambios = (await prisma.patrimonio_cambios.findMany({
      where: { activo_id: activo.id },
      orderBy: [{ creado_en: 'desc' }, { id: 'desc' }],
      take: 100,
      select: { que: true, motivo: true, creado_en: true },
    })) as { que: string[]; motivo: string; creado_en: Date }[];
    const lugares = await nombresDeLugares([activo.subnodo_key]);
    const conPunto = activo.visibilidad === 'public';
    const alcancesVigentes = [...new Set(vigentes.flatMap((c: any) => Object.keys(c.alcances as Record<string, boolean>)))].sort();
    res.json({
      success: true,
      data: {
        activo_id: activo.id,
        titulo: activo.titulo,
        tipo: activo.tipo,
        estado: activo.estado,
        ...ubicacionPublica(activo, lugares.get(activo.subnodo_key ?? '') ?? null),
        ...(conPunto ? puntoPublico(activo) : {}),
        demostracion: activo.is_synthetic,
        proteccion_nivel: ficha.proteccion_nivel,
        proteccion_norma: ficha.proteccion_norma,
        conservacion_estado: ficha.conservacion_estado,
        // La entrada también dice dónde está.
        acceso_lat: conPunto ? ficha.acceso_lat : null,
        acceso_lng: conPunto ? ficha.acceso_lng : null,
        reglas_acceso: ficha.reglas_acceso,
        sensible_status: ficha.sensible_status,
        cambios,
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
    motivo: parsed.motivo,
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

    // Se escribe solo lo que vino: dos personas que cuidan la misma ficha no se
    // pisan lo que la otra cambió. Un texto vacío quita lo que decía.
    const { motivo, visibilidad = activo.visibilidad, ...pedido } = parsed;
    const datos = {
      ...pedido,
      ...(pedido.conservacion_estado === undefined ? {} : { conservacion_estado: pedido.conservacion_estado || null }),
      ...(pedido.sensible_nota === undefined ? {} : { sensible_nota: pedido.sensible_nota || null }),
    } as Prisma.activos_patrimonioUncheckedUpdateInput;
    const antes = previa ?? { proteccion_nivel: 'sin_declaratoria', proteccion_norma: '', conservacion_estado: null, reglas_acceso: [], acceso_lat: null, acceso_lng: null };
    const cambia = (...campos: (keyof typeof datos)[]) =>
      campos.some((c) => datos[c] !== undefined && JSON.stringify(datos[c]) !== JSON.stringify(antes[c as keyof typeof antes]));
    const que: CambioDePatrimonio[] = [
      ...(cambia('proteccion_nivel') ? (['proteccion'] as const) : []),
      ...(cambia('proteccion_norma') ? (['norma'] as const) : []),
      ...(cambia('conservacion_estado') ? (['conservacion'] as const) : []),
      ...(cambia('reglas_acceso', 'acceso_lat', 'acceso_lng') ? (['acceso'] as const) : []),
      ...(visibilidad !== activo.visibilidad ? (['ubicacion'] as const) : []),
    ];
    const cambiaLoInterno = pedido.sensible !== undefined || pedido.sensible_status !== undefined || pedido.sensible_nota !== undefined;
    if (previa !== null && que.length === 0 && !cambiaLoInterno) {
      res.status(400).json({ success: false, error: 'no cambia nada de lo que ya dice la ficha' });
      return;
    }

    const custodioHash = seudonimo((res.locals.usuario as { id: string }).id);
    // La ficha, la visibilidad, el motivo público y el sello van en la misma
    // transacción (nucleo.registrar): sin sello no hay cambio.
    const r = await registrar({
      escribir: async (tx) => {
        const ficha = await tx.activos_patrimonio.upsert({
          where: { activo_id: id },
          create: {
            proteccion_nivel: 'sin_declaratoria',
            proteccion_norma: '',
            reglas_acceso: [],
            ...(datos as Partial<Prisma.activos_patrimonioUncheckedCreateInput>),
            activo_id: id,
          },
          update: datos,
        });
        if (visibilidad !== activo.visibilidad) await tx.activos.update({ where: { id }, data: { visibilidad } });
        await tx.patrimonio_cambios.create({ data: { activo_id: id, que, motivo } });
        return ficha;
      },
      sello: (ficha) => ({
        tipo: 'patrimonio.custodiado',
        payload: {
          activo_id: id,
          ficha_id: ficha.id,
          proteccion_nivel: ficha.proteccion_nivel,
          sensible_status: ficha.sensible_status,
          visibilidad,
          que,
          motivo,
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
      data: { ficha_id: ficha.id, activo_id: id, visibilidad },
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
  const contenido = (parsed.nota ?? '') + ' ' + (parsed.evidencia?.descripcion ?? '');
  const pii = detectaPII(contenido);
  if (pii) {
    res.status(400).json({
      error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
    });
    return;
  }

  const dia = new Date(parsed.fecha_observacion + 'T00:00:00Z');
  const existe = !Number.isNaN(dia.getTime()) && dia.toISOString().slice(0, 10) === parsed.fecha_observacion;
  if (!existe || parsed.fecha_observacion > hoyEnSanJuan(new Date())) {
    res.status(400).json({ success: false, error: 'la fecha tiene que ser de un día que ya pasó' });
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
            evidencia: parsed.evidencia ?? {},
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
          // Lo que vio no va: el registro es público y todavía nadie lo revisó.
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

// PATCH /api/patrimonio/observaciones/:observacionId/estado — la revisión (3.7):
// un testimonio se ve recién cuando alguien lo publica. No la hace quien lo escribió.
router.patch('/observaciones/:observacionId/estado', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const parsed = TestimonioDecisionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: parsed.error.issues });
    return;
  }
  const { estado, motivo, desde } = parsed.data;
  if (detectaPII(motivo)) {
    res.status(400).json({ success: false, error: 'el motivo parece tener datos personales identificables (Ley 25.326)' });
    return;
  }
  const id = req.params.observacionId;
  const quien = (res.locals.usuario as { id: string }).id;
  try {
    const testimonio = (await prisma.patrimonio_observaciones.findUnique({ where: { id } })) as { estado: TestimonioEstado; created_by_hash: string } | null;
    if (testimonio === null) {
      res.status(404).json({ success: false, error: 'testimonio no encontrado' });
      return;
    }
    if (testimonio.created_by_hash === seudonimo(quien)) {
      res.status(403).json({ success: false, error: 'es tu testimonio: lo tiene que mirar otra persona del equipo' });
      return;
    }
    if (yaCambio(res, desde, testimonio.estado)) return;
    const t = await transicionar({
      matriz: { espera: ['publicado', 'no_publicado'], publicado: [], no_publicado: [] } as Readonly<Record<TestimonioEstado, readonly TestimonioEstado[]>>,
      desde: testimonio.estado,
      hacia: estado,
      actualizar: async (tx) => {
        const { count } = await tx.patrimonio_observaciones.updateMany({
          where: { id, estado: 'espera' },
          data: { estado, revisado_por: quien, revisado_en: new Date() },
        });
        return count === 0 ? null : tx.patrimonio_observaciones.findUniqueOrThrow({ where: { id } });
      },
      sello: ({ activo_id }) => ({ tipo: 'patrimonio.testimonio_revisado', payload: { activo_id, observacion_id: id, estado, motivo } }),
    });
    if (t.estado !== 'hecho') {
      responderQueCambio(res);
      return;
    }
    res.json({ success: true, data: { observacion_id: id, estado } });
  } catch (err) {
    console.error('[patrimonio] revisar testimonio:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al guardar la revisión' });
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

// GET /api/patrimonio/:activoId/observaciones — bandeja pública de lo ya revisado:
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
      where: { activo_id: activo.id, estado: 'publicado' },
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

