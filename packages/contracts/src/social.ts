
import { z } from 'zod';
import type { LugarRef } from './territorio.js';
import { LETRAS_DEL_PASE } from './titulares.js';
import { SanJuanNodeSlugSchema as ActorSocialNodoSchema } from './vocabularioNodos.js';

// Plataforma Social León XIV — dominio social (ECO-1: namespace social/*,
// épica #459, Fase 1). M0-S1 (#482): actores_sociales (ADR-041) + hogares
// (ADR-042) + sellos sin PII (ADR-045). M0-S2 (#483): referentes territoriales
// (ADR-044) — validan, no deciden; la ratificación es acto de la DH (ADR-031).
//
// Reglas del slice:
// - ADR-041: sin datos de contacto públicos — mediación bilateral. Las
//   personas físicas NUNCA llevan nombre_publico (pseudónimo); el contrato
//   lo rechaza por construcción.
// - ADR-042: hogares sin geometría exacta — .strict() rechaza lat/lng.
// - ADR-045: sellos events_raw sin PII (compuerta server-side en el route).
// - R15: el alta nace 'declarado'; null ≠ 0; insuficiente_datos debajo del
//   gate k≥5 (ADR-069).

export const ActorSocialTipoSchema = z.enum(['organizacion', 'institucion', 'cooperativa', 'persona']);

// Vocabulario único de nodos (ADR-088 S2 · WP-1.5): alias de
// SanJuanNodeSlugSchema (vocabularioNodos.ts, archivo hoja). El duplicado local
// que evitaba el ciclo de import social.ts ↔ index.ts (lección MIT-R5) queda
// retirado; hoy los 19 departamentos (expansion #1014).
export { ActorSocialNodoSchema };

export const ActorSocialVerificacionSchema = z.enum(['declarado', 'validado_por_referente']);
export const ActorSocialOrigenSchema = z.enum(['alta_directa', 'promovido_bloque9']);

export const ActorSocialAltaSchema = z
  .object({
    tipo: ActorSocialTipoSchema,
    nombre_publico: z.string().min(2).max(120).optional(),
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    descripcion: z.string().max(2000).optional(),
  })
  .refine(
    (a) =>
      a.tipo === 'persona'
        ? a.nombre_publico === undefined
        : typeof a.nombre_publico === 'string' && a.nombre_publico.length >= 2,
    { message: 'ADR-041: nombre_publico SOLO para no-personas (persona = pseudónimo); organizaciones/instituciones/cooperativas lo requieren' },
  );

export const ActorSocialRowSchema = z.object({
  id: z.string(),
  tipo: ActorSocialTipoSchema,
  nombre_publico: z.string().nullable(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  descripcion: z.string().nullable(),
  verificacion: ActorSocialVerificacionSchema,
  origen: ActorSocialOrigenSchema,
  created_at: z.string(),
});

// ADR-042: .strict() rechaza lat/lng/latitud/longitud por construcción —
// hogares sin geometría exacta jamás (Ley 25.326 / R15).
export const HogarAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    ubicacion_referencia: z.string().max(120).optional(),
    composicion: z.record(z.string(), z.union([z.number(), z.string(), z.null()])).optional(),
  })
  .strict();

export const HogarAgregadoResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    total: z.number(),
    por_subnodo: z.array(
      z.object({
        nodo_key: ActorSocialNodoSchema,
        subnodo_key: z.string(),
        hogares: z.number(),
      }),
    ),
    insuficiente_datos: z.number(),
  }),
});

export type ActorSocialTipo = z.infer<typeof ActorSocialTipoSchema>;
export type ActorSocialAlta = z.infer<typeof ActorSocialAltaSchema>;
export type ActorSocialRow = z.infer<typeof ActorSocialRowSchema>;
export type HogarAlta = z.infer<typeof HogarAltaSchema>;
export type HogarAgregadoResponse = z.infer<typeof HogarAgregadoResponseSchema>;

// M0-S2 (#483): referentes territoriales (ADR-044) — validan, no deciden (D4).
// El alias es pseudónimo público anti-PII; la ratificación es acto institucional
// de la DH (ADR-031): el mandato NUNCA viaja ni se persiste, solo su hash.
// Nace 'propuesto' (R15); solo la DH ratifica.

export const ReferenteAmbitoSchema = z.enum([
  'educacion',
  'salud',
  'produccion',
  'habitat',
  'comunicacion',
  'cultura',
]);

export const ReferenteEstadoSchema = z.enum(['propuesto', 'ratificado', 'no_ratificado']);

/** Con letras y sin espacios: así no entra un nombre y apellido. */
const ALIAS = /^[\p{L}\d][\p{L}\d_.-]{1,39}$/u;

export const ReferentePropuestaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    alias: z.string().trim().regex(ALIAS, 'el alias va sin espacios, de 2 a 40 letras'),
    ambito: ReferenteAmbitoSchema,
    /** Por qué esta persona. Lo lee solo la administración. */
    porque: z.string().trim().min(10).max(500),
    esta_de_acuerdo: z.literal(true),
    no_es_familia: z.literal(true),
  })
  .strict();

const CodigoDeLaAplicacionSchema = z.string().min(6).max(20);

/** El acta: solo se guarda su huella, el texto nunca llega a la base (ADR-031). */
export const ReferenteRatificacionSchema = z.object({ acta: z.string().trim().min(3).max(200), codigo: CodigoDeLaAplicacionSchema }).strict();
export const ReferenteNoRatificadoSchema = z.object({ motivo: z.string().trim().min(10).max(500) }).strict();
/** Crear el código con que la persona une su cuenta. */
export const ReferenteCodigoSchema = z.object({ codigo: CodigoDeLaAplicacionSchema }).strict();

const DE_UNION = new RegExp(`^RF([${LETRAS_DEL_PASE}]{10})$`);
/** `RF-XXXXX-XXXXX`, también en minúsculas o con espacios. Sale sin el RF. */
export const ReferenteUnirSchema = z
  .object({
    codigo: z
      .string()
      .max(30)
      .transform((c) => DE_UNION.exec(c.replace(/[\s-]/g, '').toUpperCase())?.[1] ?? '')
      .refine((c) => c !== '', 'el código empieza con RF y sigue con 10 letras y números'),
  })
  .strict();

/** Qué contesta un referente sobre una organización. Solo «confirma» se publica. */
export const ReferenteRespuestaSchema = z.enum(['confirma', 'no_la_conoce', 'de_cerca']);
export const ReferenteContestarSchema = z.object({ respuesta: ReferenteRespuestaSchema }).strict();

export type ReferenteAmbito = z.infer<typeof ReferenteAmbitoSchema>;
export type ReferenteEstado = z.infer<typeof ReferenteEstadoSchema>;
export type ReferentePropuesta = z.infer<typeof ReferentePropuestaSchema>;
export type ReferenteRespuesta = z.infer<typeof ReferenteRespuestaSchema>;

/** Una fila de «Proponer y ratificar referentes». */
export interface ReferenteDeGestion {
  id: string;
  alias: string;
  ambito: ReferenteAmbito;
  lugar: LugarRef;
  estado: ReferenteEstado;
  propuesto_en: string;
  porque: string | null;
  /** Lo propuso la misma cuenta que mira: no lo decide. */
  es_propio: boolean;
  /** Por qué no se ratificó. Lo lee solo quien propuso. */
  motivo: string | null;
  /** Si ya hay una cuenta unida. Nunca cuál. */
  con_cuenta: boolean;
  /** Hasta cuándo vale el código sin usar. */
  codigo_vence_en: string | null;
}

export interface OrganizacionPorConfirmar {
  id: string;
  nombre: string;
  lugar: LugarRef;
  dice: string | null;
  cargada_en: string;
}
export interface LoQueConfirmo {
  referente: { alias: string; ambito: ReferenteAmbito; lugar: LugarRef };
  por_contestar: OrganizacionPorConfirmar[];
  /** Cuántas esperan en total: la lista trae las primeras. */
  esperan: number;
  contestadas: (OrganizacionPorConfirmar & { respuesta: ReferenteRespuesta; en: string })[];
}

// M0-S3 (#484): referencias externas federadas (ADR-043/047/049) —
// ENLAZAR, jamás copiar (DL-7): la fila apunta a la fuente externa
// (INAES, RUPEPYS, catálogo Economía Social SJ, IGN) sin duplicar su
// contenido. Nace 'unverified' (R15); 'stale' se deriva en lectura
// (ADR-038), jamás se borra. Los corredores cor_* viven en su dominio:
// la federación los referencia vía su key, jamás los duplica (ADR-047/049).

export const ReferenciaExternaFuenteSchema = z.enum([
  'inaes',
  'rupepys',
  'economia_social_sj',
  'ign',
  'otra',
]);

export const ReferenciaExternaEstadoSchema = z.enum(['unverified', 'verificada']);

export const ReferenciaExternaAltaSchema = z.object({
  nodo_key: ActorSocialNodoSchema.optional(),
  fuente: ReferenciaExternaFuenteSchema,
  referencia_externa: z.string().min(4).max(500),
  descripcion: z.string().max(500).optional(),
});

export const ReferenciaExternaRowSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema.nullable(),
  fuente: ReferenciaExternaFuenteSchema,
  referencia_externa: z.string(),
  descripcion: z.string().nullable(),
  estado: ReferenciaExternaEstadoSchema,
  // COMPUTADO en lectura (ADR-038) por el route — jamás persistido:
  estado_lectura: z.enum(['unverified', 'stale', 'verificada']),
  last_checked_at: z.string().nullable(),
  created_at: z.string(),
});

export type ReferenciaExternaFuente = z.infer<typeof ReferenciaExternaFuenteSchema>;
export type ReferenciaExternaAlta = z.infer<typeof ReferenciaExternaAltaSchema>;
export type ReferenciaExternaRow = z.infer<typeof ReferenciaExternaRowSchema>;

// M1-S1 (#487): conexiones (ADR-046) — sugerencia transparente por reglas
// versionadas, aceptación SIEMPRE humana y bilateral (2 pasos: propuesta →
// aceptada), expiración DERIVADA en lectura (ADR-038): el matching jamás
// automatiza la decisión (persona sobre algoritmo). En v1 solo actores
// no-persona: el vínculo entre personas pasa por mediación bilateral
// (ADR-041), jamás por matching.

export const ConexionOrigenSchema = z.enum(['directa', 'sugerencia']);

export const ConexionEstadoSchema = z.enum(['propuesta', 'aceptada']);

export const ConexionEstadoLecturaSchema = z.enum(['propuesta', 'aceptada', 'expirada']);

export const ConexionPropuestaSchema = z.object({
  actor_a_id: z.string().min(10).max(60),
  actor_b_id: z.string().min(10).max(60),
  descripcion: z.string().max(500).optional(),
});

export const ConexionRowSchema = z.object({
  id: z.string(),
  actor_a_id: z.string(),
  actor_b_id: z.string(),
  origen: ConexionOrigenSchema,
  estado: ConexionEstadoSchema,
  // COMPUTADO en lectura (ADR-038) por el route — jamás persistido:
  estado_lectura: ConexionEstadoLecturaSchema,
  descripcion: z.string().nullable(),
  aceptada_en: z.string().nullable(),
  created_at: z.string(),
});

export type ConexionOrigen = z.infer<typeof ConexionOrigenSchema>;
export type ConexionEstado = z.infer<typeof ConexionEstadoSchema>;
export type ConexionEstadoLectura = z.infer<typeof ConexionEstadoLecturaSchema>;
export type ConexionPropuesta = z.infer<typeof ConexionPropuestaSchema>;
export type ConexionRow = z.infer<typeof ConexionRowSchema>;

// M1-S2 (#486): scoring con FÓRMULA PUBLICADA Y VERSIONADA (ADR-047) —
// sin fórmula pública no hay puntaje (R15). Persona sobre algoritmo: la
// fórmula es declarada, los pesos suman 1.0 y cualquier cambio es una
// versión nueva (v1 jamás se reescribe). El resultado es transición de
// estados verificable, jamás ranking entre actores (R5/ADR-036); todo
// agregado que la use exige formula_version y gate k≥5 (ADR-069).

export const FORMULA_SOCIAL = {
  version: 'v1',
  nombre: 'Índice de Acogida (reciprocidad de conexiones) — ADR-046/047',
  dominio: 'conexiones',
  reglas: [
    'R1: el puntaje SOLO existe con fórmula publicada y versionada — sin fórmula pública no hay puntaje (R15)',
    'R2: variables de entrada: conexiones aceptadas del actor (reciprocidad verificada, ADR-046) y antigüedad de la primera aceptación',
    'R3: pesos explícitos que suman 1.0 — cualquier cambio de pesos es una versión nueva (v1 jamás se reescribe)',
    'R4: el resultado es transición de estados verificable, jamás ranking entre actores (R5/ADR-036)',
    'R5: todo agregado público que la use exige formula_version y gate k-anonimato ≥5 (ADR-069) — debajo, insuficiente_datos',
  ],
  pesos: { conexiones_aceptadas: 0.7, reciprocidad_temporal: 0.3 } as Record<string, number>,
  formula: 'indice = 0.7 * min(1, conexiones_aceptadas / 5) + 0.3 * min(1, dias_desde_primera_aceptacion / 180)',
  ratificacion: 'ADR-047 (épica #459) — slice M1-S2 (#486), ratificación DH',
} as const;

export const FormulaSocialSchema = z.object({
  version: z.string(),
  nombre: z.string(),
  dominio: z.string(),
  reglas: z.array(z.string()),
  pesos: z.record(z.string(), z.number()),
  formula: z.string(),
  ratificacion: z.string(),
});

export type FormulaSocial = z.infer<typeof FormulaSocialSchema>;


// M4-S1 (#491): dominio cuidados (ADR-050/D10) — dominio aparte, sin FKs
// duras cross-dominio (ECO-1); NO toca el enum sellado de Bloque 9.
// Perfil funcional SIN diagnóstico (ADR-051/D11): enum CERRADO de 10
// categorías de apoyo; salud = dato sensible PROHIBIDO en todo el dominio
// (Ley 25.326). El contrato .strict() rechaza campos ajenos por
// construcción: un perfil jamás lleva diagnóstico, medicación ni CUD.

export const CATEGORIAS_APOYO = [
  'movilidad_desplazamientos',
  'tareas_del_hogar',
  'compras_y_gestiones',
  'compania_y_participacion',
  'comunicacion_apoyada',
  'apoyo_educativo',
  'apoyo_laboral',
  'cuidado_de_ninos',
  'tramites_digitales',
  'transporte_acompanado',
] as const;

export const CategoriaApoyoSchema = z.enum(CATEGORIAS_APOYO);

export const CuidadoPerfilEstadoSchema = z.enum(['activo', 'pausado']);

export const CuidadoPerfilAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    categorias_apoyo: z.array(CategoriaApoyoSchema).min(1).max(10),
    descripcion: z.string().max(500).optional(),
  })
  .strict();

export const CuidadoPerfilRowSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  categorias_apoyo: z.array(CategoriaApoyoSchema),
  descripcion: z.string().nullable(),
  estado: CuidadoPerfilEstadoSchema,
  created_at: z.string(),
});

export const CuidadoPerfilAgregadoResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    total: z.number(),
    por_categoria: z.array(z.object({ categoria: CategoriaApoyoSchema, perfiles: z.number() })),
    insuficiente_datos: z.number(),
  }),
});

export type CategoriaApoyo = z.infer<typeof CategoriaApoyoSchema>;
export type CuidadoPerfilAlta = z.infer<typeof CuidadoPerfilAltaSchema>;
export type CuidadoPerfilRow = z.infer<typeof CuidadoPerfilRowSchema>;
export type CuidadoPerfilAgregadoResponse = z.infer<typeof CuidadoPerfilAgregadoResponseSchema>;


// M4-S2 (#489): cuidado_ofertas federadas (ADR-052/D12) — cooperativas
// (ANSOL) y organizaciones publican como actores_sociales; la oferta ENLAZA
// su referencia externa INAES (jamás la copia, DL-7/C15, ADR-043) y declara
// su formación acreditada. Estados honestos: nace 'activa'; 'saturada' y
// 'pausada' SE DECLARAN (R15), jamás se calculan. Persona sobre algoritmo:
// la persona no publica oferta — la mediación es bilateral (ADR-041); la
// oferta es de una organización/institución/cooperativa.

export const CuidadoOfertaModalidadSchema = z.enum(['presencial', 'domiciliaria', 'remota']);

export const CuidadoOfertaEstadoSchema = z.enum(['activa', 'saturada', 'pausada']);

export const CuidadoOfertaAltaSchema = z
  .object({
    actor_social_id: z.string().min(10).max(60),
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    categoria: CategoriaApoyoSchema,
    modalidad: CuidadoOfertaModalidadSchema,
    cupo_declarado: z.number().int().min(1).max(500).optional(),
    formacion_acreditada: z.boolean().optional(),
    formacion_fuente: z.string().max(200).optional(),
    referencia_externa_id: z.string().min(10).max(60).optional(),
    descripcion: z.string().max(500).optional(),
  })
  .strict();

export const CuidadoOfertaEstadoCambioSchema = z
  .object({ estado: CuidadoOfertaEstadoSchema })
  .strict();

export const CuidadoOfertaRowSchema = z.object({
  id: z.string(),
  actor_social_id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  categoria: CategoriaApoyoSchema,
  modalidad: CuidadoOfertaModalidadSchema,
  cupo_declarado: z.number().nullable(),
  formacion_acreditada: z.boolean(),
  formacion_fuente: z.string().nullable(),
  referencia_externa_id: z.string().nullable(),
  estado: CuidadoOfertaEstadoSchema,
  descripcion: z.string().nullable(),
  created_at: z.string(),
});

export type CuidadoOfertaModalidad = z.infer<typeof CuidadoOfertaModalidadSchema>;
export type CuidadoOfertaEstado = z.infer<typeof CuidadoOfertaEstadoSchema>;
export type CuidadoOfertaAlta = z.infer<typeof CuidadoOfertaAltaSchema>;
export type CuidadoOfertaRow = z.infer<typeof CuidadoOfertaRowSchema>;


// M4-S3 (#490): cuidado_demandas (ADR-051/D11, CDPD art.12) — la persona
// declara SU propia necesidad de cuidado, con apoyo si lo necesita:
// consentimiento_confirmado debe ser LITERAL true (el contrato rechaza
// false/ausente por construcción). Visibilidad restringida: NO existe
// listado ni ficha individual — solo agregado k-anónimo (ADR-069, k≥5) por
// categoría y nodo. Anti-PII en todo el payload (Ley 25.326/ADR-027).

export const CuidadoDemandaAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    categoria: CategoriaApoyoSchema,
    modalidad: z.string().min(2).max(60).optional(),
    consentimiento_confirmado: z.literal(true),
    descripcion: z.string().max(500).optional(),
  })
  .strict();

export const CuidadoDemandaAgregadoResponseSchema = z.object({
  k: z.number().int().nonnegative(),
  suficiente: z.boolean(),
  por_categoria: z.array(z.object({ categoria: CategoriaApoyoSchema, count: z.number().int() })),
  por_nodo: z.array(z.object({ nodo_key: ActorSocialNodoSchema, count: z.number().int() })),
});

export type CuidadoDemandaAlta = z.infer<typeof CuidadoDemandaAltaSchema>;
export type CuidadoDemandaAgregadoResponse = z.infer<typeof CuidadoDemandaAgregadoResponseSchema>;


// M4-S4 (#488): cuidado_vinculos (ADR-053) — el vínculo entre una oferta
// federada y una demanda declarada nace 'propuesto' y SOLO se activa con
// DOBLE ACEPTACIÓN BILATERAL REAL: quien acepta debe ser OTRA parte (hash
// pseudónimo distinto — corrige el hallazgo del test de conexiones M1-S1,
// que proponía y aceptaba con el mismo usuario). Revisión declarada cada 30
// días + evaluación participativa de la persona cuidada (CDPD art.12).

export const VinculoPropuestaSchema = z
  .object({
    oferta_id: z.string().min(10).max(60),
    demanda_id: z.string().min(10).max(60),
  })
  .strict();

export const VinculoEvaluacionSchema = z
  .object({ evaluacion: z.string().min(1).max(500) })
  .strict();

export const VinculoEstadoSchema = z.enum(['propuesto', 'activo', 'cerrado']);

export type VinculoPropuesta = z.infer<typeof VinculoPropuestaSchema>;
export type VinculoEvaluacion = z.infer<typeof VinculoEvaluacionSchema>;
export type VinculoEstado = z.infer<typeof VinculoEstadoSchema>;


// M4-S5 (#492): Índice de Acogida v0 (ADR-053) — fórmula PÚBLICA y
// versionada: 5 subindicadores con 20% c/u, cada uno con tope (meta)
// declarado; ratio = min(1, count/meta); índice = 0.2 * Σ ratios. Gate
// k-anonimato ≥5 (ADR-069) sobre la base de personas del nodo (perfiles +
// demandas): con k<5 el índice es `insuficiente_datos` (null honesto, R15,
// jamás 0) y NO se publican parciales. Cartografía agregada por nodo sin
// geometría (patrón PNUD-HGC). Snapshot idempotente en kpi_snapshots.

export const INDICE_ACOGIDA_V0 = {
  version: 1,
  kpi_key: 'indice_acogida_v0',
  peso_por_subindicador: 0.2,
  subindicadores: [
    { clave: 'perfiles_funcionales', descripcion: 'perfiles funcionales declarados (M4-S1)', meta: 20 },
    { clave: 'ofertas_activas', descripcion: 'ofertas federadas activas (M4-S2)', meta: 5 },
    { clave: 'demandas_consentidas', descripcion: 'demandas con consentimiento confirmado (M4-S3)', meta: 20 },
    { clave: 'vinculos_activos', descripcion: 'vínculos con doble aceptación bilateral activos (M4-S4)', meta: 5 },
    { clave: 'evaluaciones_vigentes', descripcion: 'vínculos activos con evaluación participativa vigente (revisión a 30 días no vencida)', meta: 5 },
  ],
} as const;



// ─── M3-S1 (#493, épica #459): dominio `reciprocidad` — banco de tiempo fase 1 ───
// ADR-054: bifurcación por fases — fase 1 banco de tiempo PURO (sin
// interposición financiera, fuera del territorio BCRA); el mutual credit
// productivo queda CONGELADO tras el flag MUTUAL_CREDIT (fase 2 exige red
// madura + figura legal — decisión DH). ADR-055: emisión SOLO contra
// actividad verificada (enum cerrado) con evidencia obligatoria a nivel
// contrato — nunca emitir contra nada. Una hora = una hora: sin interés ni
// prima de oficio; conversión horas→dinero prohibida; saldos nunca públicos
// por persona (k-anonimato ≥5, ADR-069 — llega con M3-S3).

export const MUTUAL_CREDIT = false as const;

export const ReciprocidadActividadSchema = z.enum([
  'cuidado_vinculo',
  'trabajo_comunitario',
  'mercado_social',
  'ajuste_comision',
]);

export const ReciprocidadAcreditacionAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    actividad: ReciprocidadActividadSchema,
    actividad_ref: z.string().min(4).max(120),
    horas: z.number().int().positive().max(24),
    evidencia: z.string().min(8).max(2000),
    descripcion: z.string().max(500).optional(),
  })
  .strict();

export const ReciprocidadAcreditacionEstadoSchema = z.enum(['registrada', 'rechazada']);

export const ReciprocidadAcreditacionRowSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  actividad: ReciprocidadActividadSchema,
  actividad_ref: z.string(),
  horas: z.number().int().positive(),
  estado: ReciprocidadAcreditacionEstadoSchema,
  motivo_rechazo: z.string().nullable(),
  hash_previo: z.string().nullable(),
  created_at: z.string(),
});

export const ReciprocidadLedgerVerificacionSchema = z.object({
  total_filas: z.number().int().nonnegative(),
  registradas: z.number().int().nonnegative(),
  rechazadas: z.number().int().nonnegative(),
  cadena_integra: z.boolean(),
  ultimo_hash: z.string().nullable(),
});

export type ReciprocidadActividad = z.infer<typeof ReciprocidadActividadSchema>;
export type ReciprocidadAcreditacionAlta = z.infer<typeof ReciprocidadAcreditacionAltaSchema>;
export type ReciprocidadAcreditacionRow = z.infer<typeof ReciprocidadAcreditacionRowSchema>;
export type ReciprocidadLedgerVerificacion = z.infer<typeof ReciprocidadLedgerVerificacionSchema>;

// ─── M3-S2 (#498): tiempo_gastos — canje/intercambio con doble aceptación ───
// + transferencia familiar con tope mensual por hogar (ADR-056). Registro
// auditable: propuesta nace con la aceptación del emisor; la decisión final
// es SIEMPRE de la contraparte (la doble aceptación jamás es unilateral).
// Anti-PII (ADR-027): motivo es texto con compuerta server-side; los ids de
// personas se guardan solo como pseudónimo sha32. Sin FKs cross-dominio
// (ECO-1): hogar_origen_id / hogar_destino_id son referencias lógicas.

export const ReciprocidadGastoTipoSchema = z.enum(['canje', 'intercambio', 'transferencia_familiar']);

export const ReciprocidadGastoEstadoSchema = z.enum(['propuesta', 'aceptada', 'rechazada']);

// ADR-056: tope mensual de transferencias familiares por hogar. DEFAULT
// PROPUESTO (20 h) — a ratificar con el piloto; jamás se oculta: el excedente
// se rechaza con motivo visible (R15).
export const TOPE_TRANSFERENCIA_FAMILIAR_MENSUAL_HORAS = 20;

export const ReciprocidadGastoAltaSchema = z.object({
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().max(120).optional(),
  tipo: ReciprocidadGastoTipoSchema,
  horas: z.number().int().positive().max(24),
  contraparte_id: z.string().min(1).max(128),
  hogar_origen_id: z.string().min(1).max(128).optional(),
  hogar_destino_id: z.string().min(1).max(128).optional(),
  motivo: z.string().min(8).max(2000),
}).strict();

export const ReciprocidadGastoRowSchema = z.object({
  id: z.string(),
  nodo_key: z.string(),
  subnodo_key: z.string().nullable(),
  tipo: ReciprocidadGastoTipoSchema,
  horas: z.number().int().positive(),
  estado: ReciprocidadGastoEstadoSchema,
  motivo: z.string(),
  motivo_rechazo: z.string().nullable(),
  soy_emisor: z.boolean(),
  decidido_at: z.string().nullable(),
  created_at: z.string(),
});

export const ReciprocidadGastoVerificacionSchema = z.object({
  total_filas: z.number().int().nonnegative(),
  propuestas: z.number().int().nonnegative(),
  aceptadas: z.number().int().nonnegative(),
  rechazadas: z.number().int().nonnegative(),
  cadena_integra: z.boolean(),
  ultimo_hash: z.string().nullable(),
});

export type ReciprocidadGastoAlta = z.infer<typeof ReciprocidadGastoAltaSchema>;
export type ReciprocidadGastoRow = z.infer<typeof ReciprocidadGastoRowSchema>;
export type ReciprocidadGastoVerificacion = z.infer<typeof ReciprocidadGastoVerificacionSchema>;

// ─── M3-S3 (#497): tiempo_saldos — SIEMPRE derivado del ledger (ADR-054) ───
// El saldo jamás se escribe: se deriva en lectura de acreditaciones
// (registradas) y gastos (aceptados). Una hora = una hora; conversión
// horas→dinero prohibida; los saldos por persona NUNCA son públicos:
// el agregado público exige k≥5 (ADR-069) y debajo es insuficiente_datos
// (null honesto, jamás 0 — R15).

export const TOPE_SALDO_MAX_HORAS = 200;

export const ReciprocidadSaldoPropioSchema = z.object({
  horas_acreditadas: z.number().int().nonnegative(),
  horas_recibidas: z.number().int().nonnegative(),
  horas_gastadas: z.number().int().nonnegative(),
  saldo: z.number().int(),
  tope_saldo_max: z.number().int().positive(),
  excede_tope: z.boolean(),
});

export const ReciprocidadSaldosResumenNodoSchema = z.object({
  nodo_key: z.string(),
  insuficiente_datos: z.boolean(),
  total_personas_saldo: z.number().int().nonnegative(),
  horas_acreditadas_total: z.number().int().nonnegative().nullable(),
  horas_gastadas_total: z.number().int().nonnegative().nullable(),
  saldo_total: z.number().int().nullable(),
});

export const ReciprocidadSaldosResumenSchema = z.object({
  tope_saldo_max: z.number().int().positive(),
  por_nodo: z.array(ReciprocidadSaldosResumenNodoSchema),
});

export type ReciprocidadSaldoPropio = z.infer<typeof ReciprocidadSaldoPropioSchema>;
export type ReciprocidadSaldosResumenNodo = z.infer<typeof ReciprocidadSaldosResumenNodoSchema>;
export type ReciprocidadSaldosResumen = z.infer<typeof ReciprocidadSaldosResumenSchema>;

// ─── M3-S4 (#495, épica #459): tiempo_sumideros — catálogo de canje desde
// el día uno (anti-rezago de reciprocidad IJCCR, conexión C13 Índice de
// Acogida). Sin sumideros el banco de tiempo rezaga: se acumula y se
// congela. Estado honesto (R15): 'agotado' se DECLARA, jamás se oculta;
// 'retirado' deja el catálogo auditable. Regla de activación: un subnodo
// sin ≥2 sumideros activos no se activa. El catálogo NO es un agregado
// sobre personas: la compuerta k≥5 (ADR-069) no le aplica; PII prohibido
// en nombre/descripcion/motivo (compuerta server-side en la ruta, ADR-027).

export const ReciprocidadSumideroEstadoSchema = z.enum(['activo', 'agotado', 'retirado']);

export const ReciprocidadSumideroAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    nombre: z.string().min(3).max(120),
    descripcion: z.string().max(500).optional(),
    costo_horas: z.number().int().positive().max(TOPE_SALDO_MAX_HORAS).optional(),
  })
  .strict();

export const ReciprocidadSumideroEstadoCambioSchema = z
  .object({
    estado: ReciprocidadSumideroEstadoSchema,
    motivo: z.string().min(4).max(300),
  })
  .strict();

export const ReciprocidadSumideroSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  costo_horas: z.number().int().positive().nullable(),
  estado: ReciprocidadSumideroEstadoSchema,
  actualizado_en: z.string(),
});

export const ReciprocidadSumiderosCoberturaSubnodoSchema = z.object({
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  sumideros_activos: z.number().int().nonnegative(),
  cumple_minimo: z.boolean(),
});

export const ReciprocidadSumiderosCoberturaSchema = z.object({
  minimo_sumideros: z.number().int().positive(),
  regla: z.string(),
  por_subnodo: z.array(ReciprocidadSumiderosCoberturaSubnodoSchema),
});

export type ReciprocidadSumideroEstado = z.infer<typeof ReciprocidadSumideroEstadoSchema>;
export type ReciprocidadSumideroAlta = z.infer<typeof ReciprocidadSumideroAltaSchema>;
export type ReciprocidadSumideroEstadoCambio = z.infer<typeof ReciprocidadSumideroEstadoCambioSchema>;
export type ReciprocidadSumidero = z.infer<typeof ReciprocidadSumideroSchema>;
export type ReciprocidadSumiderosCoberturaSubnodo = z.infer<typeof ReciprocidadSumiderosCoberturaSubnodoSchema>;
export type ReciprocidadSumiderosCobertura = z.infer<typeof ReciprocidadSumiderosCoberturaSchema>

// ─── M3-S5 (#494, épica #459): comision_emisora (ADR-057) ───
// Comisión emisora comunitaria por nodo con mandato ratificado por la DH
// (extensión D4): gobernanza EJECUTORA, nunca legisladora paralela (M7).
// Resoluciones numeradas y selladas sin PII; los saldos individuales JAMÁS
// se tocan desde aquí (el ledger de reciprocidad es la única fuente de
// verdad del saldo). El mandato nace pendiente_ratificacion: la firma real
// es acto de la DH (ADR-031/044, patrón referentes); la plataforma registra
// el acto, no lo sustituye. Sin mandato RATIFICADO no hay resolución (409).
// Nota C14: cuando las ofertas M4 ganen modo: reciprocidad, su liquidación
// en horas entra por el ledger de reciprocidad (una hora = una hora).

export const ComisionDocumentoTipoSchema = z.enum(['mandato', 'resolucion']);

export const ComisionMandatoEstadoSchema = z.enum(['pendiente_ratificacion', 'ratificado', 'derogado']);

export const ComisionResolucionEstadoSchema = z.enum(['vigente', 'derogada']);

export const ComisionMandatoAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    titulo: z.string().min(4).max(160),
    contenido: z.string().max(2000).optional(),
  })
  .strict();

export const ComisionResolucionAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    titulo: z.string().min(4).max(160),
    contenido: z.string().min(4).max(2000),
  })
  .strict();

export const ComisionDerogacionSchema = z
  .object({
    motivo: z.string().min(4).max(300),
  })
  .strict();

export const ComisionDocumentoSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  tipo: ComisionDocumentoTipoSchema,
  numero: z.number().int().positive().nullable(),
  titulo: z.string(),
  contenido: z.string().nullable(),
  estado: z.string(),
  ratificado_at: z.string().nullable(),
  created_at: z.string(),
});

export const ComisionCoberturaNodoSchema = z.object({
  nodo_key: ActorSocialNodoSchema,
  mandato: z.enum(['sin_mandato', 'pendiente_ratificacion', 'ratificado']),
  resoluciones_vigentes: z.number().int().nonnegative(),
  puede_emitir_resoluciones: z.boolean(),
});

export const ComisionCoberturaSchema = z.object({
  nodos: z.array(ComisionCoberturaNodoSchema),
});

export type ComisionDocumentoTipo = z.infer<typeof ComisionDocumentoTipoSchema>;
export type ComisionMandatoAlta = z.infer<typeof ComisionMandatoAltaSchema>;
export type ComisionResolucionAlta = z.infer<typeof ComisionResolucionAltaSchema>;
export type ComisionDerogacion = z.infer<typeof ComisionDerogacionSchema>;
export type ComisionDocumento = z.infer<typeof ComisionDocumentoSchema>;
export type ComisionCoberturaNodo = z.infer<typeof ComisionCoberturaNodoSchema>;
export type ComisionCobertura = z.infer<typeof ComisionCoberturaSchema>

// ─── M5-S1 (#499, épica #459): capacidades — perfiles de fortalezas (ADR-058) ───
// Fortalezas PRIMERO (patrón Ayho/ONCE): el perfil abre con lo que la persona
// sabe y le gusta hacer. El contrato .strict() hace que un perfil jamás lleve
// campo de limitaciones, diagnóstico ni CUD (Ley 25.326: el CUD es dato
// sensible y entra SOLO como referencia externa opt-in — federación D3/C15:
// se ENLAZA a referencias_externas, jamás se copia el documento, y el perfil
// funciona con o sin CUD). Los ajustes preferidos reusan el enum CERRADO de
// categorías de apoyo de M4 (sin texto libre: anti-PII por construcción) y su
// visibilidad la controla la persona — NUNCA default público (ADR-058).
// Conexión C13: el agregado por fortaleza es insumo del Índice de Acogida
// (gate k≥5 ADR-069).

export const FORTALEZAS = [
  'oficios_y_manuales',
  'cocina_y_alimentos',
  'cuidado_de_personas',
  'ensenanza_y_tutoria',
  'arte_y_cultura',
  'informatica_y_digital',
  'organizacion_y_gestion',
  'huerta_y_ambiente',
  'comunicacion_y_difusion',
  'deporte_y_recreacion',
] as const;

export const FortalezaSchema = z.enum(FORTALEZAS);

// Visibilidad de los ajustes preferidos: la persona decide. Jamás nace
// público (ADR-058): 'privado' es el default del contrato y de la base.
export const CapacidadVisibilidadSchema = z.enum(['privado', 'subnodo', 'publico']);

export const CapacidadPerfilEstadoSchema = z.enum(['activo', 'pausado']);

export const CapacidadPerfilAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    fortalezas: z.array(FortalezaSchema).min(1).max(10),
    ajustes_preferidos: z.array(CategoriaApoyoSchema).max(10).optional(),
    visibilidad_ajustes: CapacidadVisibilidadSchema.optional(),
    descripcion: z.string().max(500).optional(),
  })
  .strict(); // sin campo de limitaciones, sin diagnóstico, sin CUD — por construcción

export const CapacidadPerfilPatchSchema = z
  .object({
    fortalezas: z.array(FortalezaSchema).min(1).max(10).optional(),
    ajustes_preferidos: z.array(CategoriaApoyoSchema).max(10).nullable().optional(),
    visibilidad_ajustes: CapacidadVisibilidadSchema.optional(),
    estado: CapacidadPerfilEstadoSchema.optional(),
    descripcion: z.string().max(500).nullable().optional(),
  })
  .strict();

// CUD opt-in: SOLO el id de una referencia externa ya enlazada por la misma
// persona (federación D3/C15 — el documento jamás viaja ni se copia).
export const CapacidadCudEnlaceSchema = z
  .object({
    referencia_externa_id: z.string().min(10).max(60),
  })
  .strict();

// Ficha del PROPIO perfil (GET /perfil/mi, solo el titular): el CUD aparece
// como booleano — jamás el id de la referencia ni su contenido.
export const CapacidadPerfilMiSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  fortalezas: z.array(FortalezaSchema),
  ajustes_preferidos: z.array(CategoriaApoyoSchema).nullable(),
  visibilidad_ajustes: CapacidadVisibilidadSchema,
  descripcion: z.string().nullable(),
  estado: CapacidadPerfilEstadoSchema,
  cud_enlazado: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CapacidadAgregadoResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    total: z.number(),
    por_fortaleza: z.array(z.object({ fortaleza: FortalezaSchema, perfiles: z.number() })),
    insuficiente_datos: z.number(),
  }),
});

export type Fortaleza = z.infer<typeof FortalezaSchema>;
export type CapacidadVisibilidad = z.infer<typeof CapacidadVisibilidadSchema>;
export type CapacidadPerfilAlta = z.infer<typeof CapacidadPerfilAltaSchema>;
export type CapacidadPerfilPatch = z.infer<typeof CapacidadPerfilPatchSchema>;
export type CapacidadCudEnlace = z.infer<typeof CapacidadCudEnlaceSchema>;
export type CapacidadPerfilMi = z.infer<typeof CapacidadPerfilMiSchema>;
export type CapacidadAgregadoResponse = z.infer<typeof CapacidadAgregadoResponseSchema>;

// ─── M5-S3 (#500, épica #459): taller_transito (ADR-060) ───
// Ciclo en_taller → en_transito → insercion_inclusiva (Ley 26.816 de
// Promoción del Empleo Registrado, Res. 213/2026 MTEySS). El estado honesto
// `sin_plan_transito` SE DECLARA y se ve (R15: null ≠ 0) — un taller sin
// plan de tránsito no se maquilla como si lo tuviera. La crítica CRPD es
// regla de diseño, no exclusión: el taller no filtra por CUD ni por
// condición de ninguna persona (Ley 25.326); el tránsito es un camino
// institucional hacia la inserción inclusiva, jamás un circuito separado.
// Federación C15: el taller ENLAZA su referencia externa, jamás la copia
// (DL-7). Conexión C13: la cobertura es insumo del Índice de Acogida.

export const TallerTransitoEstadoSchema = z.enum(['en_taller', 'en_transito', 'insercion_inclusiva']);

// COMPUTADO en lectura (R15): plan_transito null → 'sin_plan_transito'.
export const TallerPlanEstadoSchema = z.enum(['sin_plan_transito', 'declarado']);

export const TallerTransitoAltaSchema = z
  .object({
    actor_social_id: z.string().min(10).max(60),
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    nombre: z.string().min(4).max(120),
    descripcion: z.string().max(500).optional(),
    referencia_externa_id: z.string().min(10).max(60).optional(),
  })
  .strict();

export const TallerTransitoPlanSchema = z
  .object({
    plan: z.string().min(10).max(2000),
  })
  .strict();

export const TallerTransitoEstadoCambioSchema = z
  .object({ estado: TallerTransitoEstadoSchema })
  .strict();

export const TallerTransitoRowSchema = z.object({
  id: z.string(),
  actor_social_id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  estado: TallerTransitoEstadoSchema,
  plan_estado: TallerPlanEstadoSchema,
  plan: z.string().nullable(),
  referencia_externa_id: z.string().nullable(),
  created_at: z.string(),
});

export const TallerTransitoCoberturaSchema = z.object({
  total: z.number().int().nonnegative(),
  con_plan: z.number().int().nonnegative(),
  sin_plan_transito: z.number().int().nonnegative(),
  por_nodo: z.array(
    z.object({
      nodo_key: ActorSocialNodoSchema,
      talleres: z.number().int().nonnegative(),
      con_plan: z.number().int().nonnegative(),
    }),
  ),
});

export type TallerTransitoEstado = z.infer<typeof TallerTransitoEstadoSchema>;
export type TallerPlanEstado = z.infer<typeof TallerPlanEstadoSchema>;
export type TallerTransitoAlta = z.infer<typeof TallerTransitoAltaSchema>;
export type TallerTransitoPlan = z.infer<typeof TallerTransitoPlanSchema>;
export type TallerTransitoEstadoCambio = z.infer<typeof TallerTransitoEstadoCambioSchema>;
export type TallerTransitoRow = z.infer<typeof TallerTransitoRowSchema>;
export type TallerTransitoCobertura = z.infer<typeof TallerTransitoCoberturaSchema>;

// ─── M5-S4 (#501, épica #459): destrezas_intercambio (Nazaret, ADR-046/055) ───
// TODA persona puede ser oferente (modelo Nazaret): a diferencia de las
// ofertas M4 (organizaciones, ADR-041), aquí la oferta la declara la persona
// con su sesión (titular pseudónimo sha32). La destreza reusa el enum
// CERRADO de fortalezas de M5-S1 (coherencia de perfiles: tu perfil declara
// fortalezas y podés ofrecerlas). costo_horas declarado (null = sin costo
// declarado, R15) — liquidable en HORAS vía M3 (C14): la emisión real entra
// por el ledger de reciprocidad cuando el enum de actividades verificadas
// (ADR-055) gane el motivo destreza_intercambio con su evidencia; NO se
// inventa la emisión aquí. Conexión C13: el agregado por destreza es insumo
// del Índice de Acogida (gate k≥5 ADR-069 — el agregado es sobre personas).

export const DestrezaModalidadSchema = z.enum(['presencial', 'remota', 'mixta']);

export const DestrezaOfertaEstadoSchema = z.enum(['activa', 'pausada']);

export const DestrezaIntercambioAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    destreza: FortalezaSchema,
    descripcion: z.string().max(500).optional(),
    costo_horas: z.number().int().min(1).max(200).optional(),
    modalidad: DestrezaModalidadSchema.optional(),
  })
  .strict();

export const DestrezaOfertaEstadoCambioSchema = z
  .object({ estado: DestrezaOfertaEstadoSchema })
  .strict();

export const DestrezaIntercambioRowSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  destreza: FortalezaSchema,
  descripcion: z.string().nullable(),
  costo_horas: z.number().int().positive().nullable(),
  modalidad: DestrezaModalidadSchema.nullable(),
  estado: DestrezaOfertaEstadoSchema,
  created_at: z.string(),
});

export const DestrezaAgregadoResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    total: z.number(),
    por_destreza: z.array(z.object({ destreza: FortalezaSchema, ofertas: z.number() })),
    insuficiente_datos: z.number(),
  }),
});

export type DestrezaModalidad = z.infer<typeof DestrezaModalidadSchema>;
export type DestrezaOfertaEstado = z.infer<typeof DestrezaOfertaEstadoSchema>;
export type DestrezaIntercambioAlta = z.infer<typeof DestrezaIntercambioAltaSchema>;
export type DestrezaOfertaEstadoCambio = z.infer<typeof DestrezaOfertaEstadoCambioSchema>;
export type DestrezaIntercambioRow = z.infer<typeof DestrezaIntercambioRowSchema>;
export type DestrezaAgregadoResponse = z.infer<typeof DestrezaAgregadoResponseSchema>;

// ─── M5-S2 (#496, épica #459): apoyo_laboral (empleo con apoyo, ADR-059) ───
// Patrón Ayho/ONCE: el ciclo de la inserción laboral con apoyo lo declara y
// mueve la PROPIA persona con sesión (autodeterminación — nada sobre ella
// sin ella). Matriz CERRADA: ofrecida → en_prueba → acompañada →
// consolidada, con con_apoyos_permanentes como FINAL DIGNO alternativo
// desde acompañada (el apoyo no se retira: se sostiene — R15). El
// preparador laboral es extensión de referentes R9/D4: acompaña y valida
// revisiones, NUNCA decide el estado. Revisiones cada 30 días (espejo M4):
// la revisión vencida se COMPUTA en lectura y se expone, jamás se borra
// (ADR-038). Conexión C13: las inserciones sostenidas son insumo del
// Índice de Acogida (gate k≥5 ADR-069 — el agregado es sobre personas).

export const ApoyoLaboralEstadoSchema = z.enum([
  'ofrecida',
  'en_prueba',
  'acompañada',
  'consolidada',
  'con_apoyos_permanentes',
]);

export const ApoyoLaboralAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    puesto: z.string().min(2).max(120), // texto anti-PII (compuerta en la ruta)
    actor_social_id: z.string().min(1).max(64).optional(), // empleador organizacional — JAMÁS persona (ADR-041)
  })
  .strict();

export const ApoyoLaboralEstadoCambioSchema = z
  .object({ estado: ApoyoLaboralEstadoSchema })
  .strict();

export const ApoyoLaboralRevisionSchema = z.object({}).strict();

export const ApoyoLaboralPreparadorSchema = z.object({}).strict();

export const ApoyoLaboralRowSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  puesto: z.string(),
  actor_social_id: z.string().nullable(),
  estado: ApoyoLaboralEstadoSchema,
  revision_estado: z.enum(['sin_revision', 'vigente', 'vencida']),
  ultima_revision_at: z.string().nullable(),
  created_at: z.string(),
});

export const ApoyoLaboralCoberturaResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    por_nodo: z.array(z.object({
      nodo_key: ActorSocialNodoSchema,
      inserciones: z.number(),
      por_estado: z.record(z.string(), z.number()).nullable(), // null = insuficiente (k≥5 ADR-069)
      revision_vencidas: z.number().nullable(), // null = insuficiente (k≥5 ADR-069)
    })),
    insuficiente_datos: z.number(), // nodos con < 5 inserciones
  }),
});

export type ApoyoLaboralEstado = z.infer<typeof ApoyoLaboralEstadoSchema>;
export type ApoyoLaboralAlta = z.infer<typeof ApoyoLaboralAltaSchema>;
export type ApoyoLaboralEstadoCambio = z.infer<typeof ApoyoLaboralEstadoCambioSchema>;
export type ApoyoLaboralRow = z.infer<typeof ApoyoLaboralRowSchema>;
export type ApoyoLaboralCoberturaResponse = z.infer<typeof ApoyoLaboralCoberturaResponseSchema>;

// ─── M2-S1 (#503, épica #459): dominio mercado — ciclos_pedido (ADR-062/D22) ───
// Patrón OFN/Katuma: pedidos POR CICLO (borrador → abierto → cerrado →
// entregado; 'cancelado' con motivo exigido). NO es marketplace de stock
// individual (ADR-062): la agregación es poder de negociación de la economía
// social. El ciclo lo declara un actor organizacional con sesión (ADR-041:
// JAMÁS persona). Sin pagos en v1 (ADR-064). Tabla NACE VACÍA (R15).

export const CicloPedidoEstadoSchema = z.enum(['borrador', 'abierto', 'cerrado', 'entregado', 'cancelado']);

export const CicloPedidoAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    nombre: z.string().min(2).max(120),
    descripcion: z.string().max(1000).optional(),
  })
  .strict();

export const CicloPedidoEstadoCambioSchema = z
  .object({
    estado: CicloPedidoEstadoSchema,
    motivo: z.string().min(5).max(500).optional(),
  })
  .strict()
  .refine((c) => c.estado !== 'cancelado' || typeof c.motivo === 'string', {
    message: 'ADR-062/D23: cancelar un ciclo exige motivo declarado (la deuda se declara, no se maquilla)',
  });

export const CicloPedidoRowSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  estado: CicloPedidoEstadoSchema,
  motivo_cancelacion: z.string().nullable(),
  created_at: z.string(),
});

export const CicloPedidoCatalogoResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    ciclos: z.array(CicloPedidoRowSchema),
    por_nodo: z.array(
      z.object({
        nodo_key: ActorSocialNodoSchema,
        total: z.number(),
        por_estado: z.record(z.string(), z.number()),
      }),
    ),
    regla: z.string(),
    cautela: z.string(),
  }),
});

export type CicloPedidoEstado = z.infer<typeof CicloPedidoEstadoSchema>;
export type CicloPedidoAlta = z.infer<typeof CicloPedidoAltaSchema>;
export type CicloPedidoEstadoCambio = z.infer<typeof CicloPedidoEstadoCambioSchema>;
export type CicloPedidoRow = z.infer<typeof CicloPedidoRowSchema>;
export type CicloPedidoCatalogoResponse = z.infer<typeof CicloPedidoCatalogoResponseSchema>;


// ─── M2-S2 (#504, épica #459): dominio mercado — pedidos (ADR-062/064) ───
// Pedidos POR CICLO: quien produce declara su pedido dentro de un ciclo
// abierto. modo monetaria|mixta — mixta liquida horas M3 (C14); el precio lo
// declara quien produce (JAMÁS sugerido ni comparado: sin orden por precio,
// R5/ADR-036); sin pagos en v1 (ADR-064): la entrega se registra con evidencia
// de liquidación EXTERNA; sin comisión ni fees. Tabla NACE VACÍA (R15).

export const MercadoPedidoModoSchema = z.enum(['monetaria', 'mixta']);

export const MercadoPedidoEstadoSchema = z.enum(['declarado', 'confirmado', 'entregado', 'cancelado']);

export const MercadoPedidoAltaSchema = z
  .object({
    ciclo_id: z.string().min(1),
    titulo: z.string().min(2).max(120),
    descripcion: z.string().max(1000).optional(),
    modo: MercadoPedidoModoSchema,
    precio_declarado: z.string().min(1).max(200).optional(),
    horas_comprometidas: z.number().int().min(1).max(24).optional(),
  })
  .strict()
  .refine((p: any) => p.modo !== 'monetaria' || typeof p.precio_declarado === 'string', {
    message: 'ADR-062: en modo monetaria el precio lo declara quien produce (nunca sugerido ni comparado)',
  })
  .refine((p: any) => p.modo !== 'monetaria' || p.horas_comprometidas === undefined, {
    message: 'ADR-054/C14: en modo monetaria no hay horas — la conversión horas-dinero no existe en la plataforma',
  })
  .refine((p: any) => p.modo !== 'mixta' || typeof p.horas_comprometidas === 'number', {
    message: 'ADR-062/C14: en modo mixta las horas a liquidar en M3 se declaran (1-24)',
  });

export const MercadoPedidoEstadoCambioSchema = z
  .object({
    estado: MercadoPedidoEstadoSchema,
    motivo: z.string().min(5).max(500).optional(),
    evidencia_liquidacion: z.string().min(5).max(500).optional(),
  })
  .strict()
  .refine((c) => c.estado !== 'cancelado' || typeof c.motivo === 'string', {
    message: 'ADR-062/D23: cancelar un pedido exige motivo declarado (la deuda se declara, no se maquilla)',
  })
  .refine((c) => c.estado !== 'entregado' || typeof c.evidencia_liquidacion === 'string', {
    message: 'ADR-064: sin pagos en v1 — la entrega se registra con evidencia de liquidación externa declarada',
  });

export const MercadoPedidoRowSchema = z.object({
  id: z.string(),
  ciclo_id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  titulo: z.string(),
  descripcion: z.string().nullable(),
  modo: MercadoPedidoModoSchema,
  precio_declarado: z.string().nullable(),
  horas_comprometidas: z.number().nullable(),
  estado: MercadoPedidoEstadoSchema,
  motivo_cancelacion: z.string().nullable(),
  evidencia_liquidacion: z.string().nullable(),
  created_at: z.string(),
});

export const MercadoPedidoCatalogoResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    pedidos: z.array(MercadoPedidoRowSchema),
    por_ciclo: z.array(
      z.object({
        ciclo_id: z.string(),
        nodo_key: ActorSocialNodoSchema,
        total: z.number(),
        por_estado: z.record(z.string(), z.number()),
      }),
    ),
    regla: z.string(),
    cautela: z.string(),
  }),
});

export type MercadoPedidoModo = z.infer<typeof MercadoPedidoModoSchema>;
export type MercadoPedidoEstado = z.infer<typeof MercadoPedidoEstadoSchema>;
export type MercadoPedidoAlta = z.infer<typeof MercadoPedidoAltaSchema>;
export type MercadoPedidoEstadoCambio = z.infer<typeof MercadoPedidoEstadoCambioSchema>;
export type MercadoPedidoRow = z.infer<typeof MercadoPedidoRowSchema>;
export type MercadoPedidoCatalogoResponse = z.infer<typeof MercadoPedidoCatalogoResponseSchema>;


// ─── M2-S3 (#505, épica #459): dominio mercado — demanda_ancla institucional (ADR-063) ───
// Patrón Preston/CLES: las instituciones ancla (municipio, escuelas, hospital,
// Cottolengo) publican demanda con plazos; los emprendimientos federados
// responden; la adjudicación es HUMANA y BILATERAL. Estados honestos
// sin_ofertas/sin_respuesta COMPUTADOS en lectura: la deuda institucional se
// declara, no se maquilla. C15: referencia a institución federada externa.
// Sin pagos en v1 (ADR-064). Tablas NACEN VACÍAS (R15).

export const MercadoAnclaEstadoSchema = z.enum(['publicada', 'adjudicada', 'cumplida', 'cancelada']);

export const MercadoAnclaAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    titulo: z.string().min(2).max(120),
    descripcion: z.string().max(1000).optional(),
    plazo_fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'plazo en formato AAAA-MM-DD'),
    referencia_externa: z.string().min(2).max(200).optional(),
  })
  .strict();

export const MercadoAnclaEstadoCambioSchema = z
  .object({
    estado: MercadoAnclaEstadoSchema,
    motivo: z.string().min(5).max(500).optional(),
    respuesta_id: z.string().min(1).optional(),
  })
  .strict()
  .refine((c) => c.estado !== 'cancelada' || typeof c.motivo === 'string', {
    message: 'ADR-063: cerrar una ancla exige motivo declarado (la deuda institucional se declara, no se maquilla)',
  })
  .refine((c) => c.estado !== 'adjudicada' || typeof c.respuesta_id === 'string', {
    message: 'ADR-063: la adjudicación humana bilateral exige la respuesta adjudicada',
  });

export const MercadoAnclaRespuestaSchema = z
  .object({
    propuesta: z.string().min(5).max(1000),
  })
  .strict();

export const MercadoAnclaRowSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  titulo: z.string(),
  descripcion: z.string().nullable(),
  plazo_fecha: z.string(),
  referencia_externa: z.string().nullable(),
  estado: MercadoAnclaEstadoSchema,
  deuda_institucional: z.enum(['sin_ofertas', 'sin_respuesta']).nullable(),
  respuestas: z.number(),
  respuesta_adjudicada_id: z.string().nullable(),
  motivo_cancelacion: z.string().nullable(),
  created_at: z.string(),
});

export const MercadoAnclaCatalogoResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    anclas: z.array(MercadoAnclaRowSchema),
    por_nodo: z.array(
      z.object({
        nodo_key: ActorSocialNodoSchema,
        total: z.number(),
        con_deuda: z.number(),
        por_estado: z.record(z.string(), z.number()),
      }),
    ),
    regla: z.string(),
    cautela: z.string(),
  }),
});

export type MercadoAnclaEstado = z.infer<typeof MercadoAnclaEstadoSchema>;
export type MercadoAnclaAlta = z.infer<typeof MercadoAnclaAltaSchema>;
export type MercadoAnclaEstadoCambio = z.infer<typeof MercadoAnclaEstadoCambioSchema>;
export type MercadoAnclaRespuesta = z.infer<typeof MercadoAnclaRespuestaSchema>;
export type MercadoAnclaRow = z.infer<typeof MercadoAnclaRowSchema>;
export type MercadoAnclaCatalogoResponse = z.infer<typeof MercadoAnclaCatalogoResponseSchema>;


// ─── M2-S4 (#506, épica #459): dominio mercado — datos de consumo como bien común (ADR-069) ───
// Agregados públicos de consumo del mercado social con k-anonimato ≥5: los
// agregados sobre QUIEN PRODUCE (personas y emprendimientos, pseudónimos)
// solo se exponen cuando contribuyen ≥5 distintos; si no, insuficiente_datos
// (JAMÁS 0 fabricado). Jamás por persona ni por emprendimiento individual:
// sin filas por productor. Ciclos y anclas son recursos institucionales
// (precedente ciclos: el 0 es dato honesto, DL-5).

export const MercadoConsumoPedidosSchema = z.object({
  productores_distintos: z.number(),
  k_cumplido: z.boolean(),
  insuficiente_datos: z.boolean(), // true = menos de 5 productores: agregados nulos (ADR-069)
  total: z.number().nullable(), // null = insuficiente (k≥5 ADR-069)
  por_modo: z.record(z.string(), z.number()).nullable(), // null = insuficiente (k≥5 ADR-069)
  horas_comprometidas: z.number().nullable(), // null = insuficiente (k≥5 ADR-069)
});

export const MercadoConsumoNodoSchema = z.object({
  nodo_key: ActorSocialNodoSchema,
  ciclos: z.object({
    total: z.number(),
    por_estado: z.record(z.string(), z.number()),
  }),
  anclas: z.object({
    total: z.number(),
    con_deuda: z.number(),
    por_estado: z.record(z.string(), z.number()),
  }),
  pedidos: MercadoConsumoPedidosSchema,
});

export const MercadoConsumoResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    por_nodo: z.array(MercadoConsumoNodoSchema),
    insuficiente_datos: z.number(), // nodos con < 5 productores distintos
    regla: z.string(),
    cautela: z.string(),
  }),
});

export type MercadoConsumoPedidos = z.infer<typeof MercadoConsumoPedidosSchema>;
export type MercadoConsumoNodo = z.infer<typeof MercadoConsumoNodoSchema>;
export type MercadoConsumoResponse = z.infer<typeof MercadoConsumoResponseSchema>;


// ─── M2-S5 (#507, épica #459): dominio mercado — sello_ess por principios (ADR-065) ───
// Patrón WFTO adaptado: el sello verifica a la ORGANIZACIÓN (reciprocidad,
// trabajo digno, precios declarados por quien produce, sin descarte); la
// verificación es HUMANA y JAMÁS auto (otro actor con sesión); revalidación
// anual; retiro con resolución CITADA. Sin ranking, sin niveles, sin
// posicionamiento pagado: validador anti-ranking A NIVEL CONTRATO (rechaza
// vocabulario de rúbrica en los textos declarados). C12 (Bloque 9): el sello
// DISTINGUE, no habilita. Tabla NACE VACÍA (R15).

export const ANTI_RANKING_RE = /(ranking|score|posicionamiento|nivel|destacad|premium|patrocinad)/i;

export const MercadoSelloEssAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    organizacion_nombre: z.string().min(2).max(120),
    descripcion: z.string().max(1000).optional(),
    principios: z
      .object({
        reciprocidad: z.boolean(),
        trabajo_digno: z.boolean(),
        precios_declarados: z.boolean(),
        sin_descarte: z.boolean(),
      })
      .strict(),
  })
  .strict()
  .refine((s) => s.principios.reciprocidad && s.principios.trabajo_digno && s.principios.precios_declarados && s.principios.sin_descarte, {
    message: 'ADR-065: el sello ESS exige los CUATRO principios (reciprocidad, trabajo digno, precios declarados por quien produce, sin descarte)',
  })
  .refine((s) => !ANTI_RANKING_RE.test(s.organizacion_nombre + ' ' + (s.descripcion ?? '')), {
    message: 'ADR-065: sin ranking ni niveles ni posicionamiento pagado — el contrato rechaza vocabulario de rúbrica',
  });

export const MercadoSelloEssEstadoCambioSchema = z
  .object({
    /** El estado que tenía a la vista quien decide: si ya es otro, 409 y no se pisa (WP-2.12). */
    desde: z.string().trim().max(40).optional(),
    estado: z.enum(['verificado', 'retirado']),
    resolucion: z.string().min(5).max(500).optional(),
    /** Motivo público al dar el sello (WP-2.12); al retirarlo va en `resolucion`. */
    motivo: z.string().trim().min(10).max(500).optional(),
  })
  .strict()
  .refine((c) => c.estado !== 'retirado' || typeof c.resolucion === 'string', {
    message: 'ADR-065: el retiro del sello exige resolución CITADA (la deuda se declara, no se maquilla)',
  })
  .refine((c) => !ANTI_RANKING_RE.test(c.resolucion ?? '') && !ANTI_RANKING_RE.test(c.motivo ?? ''), {
    message: 'ADR-065: sin ranking ni niveles ni posicionamiento pagado',
  });

export const MercadoSelloEssRowSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  organizacion_nombre: z.string(),
  descripcion: z.string().nullable(),
  principios: z.object({
    reciprocidad: z.boolean(),
    trabajo_digno: z.boolean(),
    precios_declarados: z.boolean(),
    sin_descarte: z.boolean(),
  }),
  estado: z.enum(['solicitado', 'verificado', 'retirado']),
  revalidado_hasta: z.string().nullable(),
  revalidacion_vencida: z.boolean().nullable(), // computada en lectura; null = no aplica (R15)
  resolucion: z.string().nullable(),
  created_at: z.string(),
});

export const MercadoSelloEssCatalogoResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    sellos: z.array(MercadoSelloEssRowSchema),
    por_nodo: z.array(
      z.object({
        nodo_key: ActorSocialNodoSchema,
        total: z.number(),
        verificados: z.number(),
        retirados: z.number(),
        vencidas: z.number(),
      }),
    ),
    regla: z.string(),
    cautela: z.string(),
  }),
});

export type MercadoSelloEssAlta = z.infer<typeof MercadoSelloEssAltaSchema>;
export type MercadoSelloEssEstadoCambio = z.infer<typeof MercadoSelloEssEstadoCambioSchema>;
export type MercadoSelloEssRow = z.infer<typeof MercadoSelloEssRowSchema>;
export type MercadoSelloEssCatalogoResponse = z.infer<typeof MercadoSelloEssCatalogoResponseSchema>;


// ─── M6-S1 (#513, épica #459): dominio voluntariado unificado al ledger M3 (ADR-070/071) ───
// Una sola economía de reciprocidad, SIN voluntariado paralelo: toda acción
// acredita como trabajo_comunitario validado por referente. Las organizaciones
// publican convocatorias como actores sociales (ADR-041) con cupo y LISTA DE
// ESPERA VISIBLE (la demanda insatisfecha es señal, no fracaso). ADR-071:
// sin aceptación versionada de la base común (Ley 25.855) NO hay participación
// — la postulación la exige a nivel contrato. C14: el trabajo acreditado es
// insumo del ledger M3. Tablas NACEN VACÍAS (R15).

export const BASE_COMUN_VERSION = 'L25.855-ABC-v1';

export const VoluntariadoConvocatoriaEstadoSchema = z.enum(['publicada', 'cerrada']);

export const VoluntariadoConvocatoriaAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    organizacion_nombre: z.string().min(2).max(120),
    titulo: z.string().min(2).max(120),
    descripcion: z.string().max(1000).optional(),
    cupo: z.number().int().min(1).max(500),
    plazo_fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'plazo en formato AAAA-MM-DD').optional(),
  })
  .strict();

export const VoluntariadoPostulacionSchema = z
  .object({
    mensaje: z.string().max(500).optional(),
    acepto_base_comun: z.literal(true, {
      message: 'ADR-071/Ley 25.855: sin aceptación versionada de la base común NO hay participación',
    }),
  })
  .strict();

export const VoluntariadoPostulacionEstadoCambioSchema = z
  .object({
    estado: z.enum(['aceptada', 'rechazada', 'acreditada']),
    motivo: z.string().min(5).max(500).optional(),
    referente: z.string().min(2).max(120).optional(),
  })
  .strict()
  .refine((c) => c.estado !== 'acreditada' || typeof c.referente === 'string', {
    message: 'ADR-070: toda acción acredita como trabajo_comunitario VALIDADO POR REFERENTE (declarar quién valida)',
  })
  .refine((c) => c.estado !== 'rechazada' || typeof c.motivo === 'string', {
    message: 'rechazar sin motivo deja a la persona sin explicación: declarar motivo',
  });

export const VoluntariadoConvocatoriaRowSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  organizacion_nombre: z.string(),
  titulo: z.string(),
  descripcion: z.string().nullable(),
  cupo: z.number(),
  plazo_fecha: z.string().nullable(),
  estado: VoluntariadoConvocatoriaEstadoSchema,
  postulaciones: z.number(),
  aceptados: z.number(),
  en_espera: z.number(), // lista de espera VISIBLE: la demanda insatisfecha es señal (C13)
  created_at: z.string(),
});

export const VoluntariadoCatalogoResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    convocatorias: z.array(VoluntariadoConvocatoriaRowSchema),
    por_nodo: z.array(
      z.object({
        nodo_key: ActorSocialNodoSchema,
        total: z.number(),
        abiertas: z.number(),
        cupos: z.number(),
        en_espera: z.number(),
      }),
    ),
    regla: z.string(),
    cautela: z.string(),
  }),
});

export type VoluntariadoConvocatoriaEstado = z.infer<typeof VoluntariadoConvocatoriaEstadoSchema>;
export type VoluntariadoConvocatoriaAlta = z.infer<typeof VoluntariadoConvocatoriaAltaSchema>;
export type VoluntariadoPostulacion = z.infer<typeof VoluntariadoPostulacionSchema>;
export type VoluntariadoPostulacionEstadoCambio = z.infer<typeof VoluntariadoPostulacionEstadoCambioSchema>;
export type VoluntariadoConvocatoriaRow = z.infer<typeof VoluntariadoConvocatoriaRowSchema>;
export type VoluntariadoCatalogoResponse = z.infer<typeof VoluntariadoCatalogoResponseSchema>;


// ─── M6-S2 (#514, épica #459): ABC Ley 25.855 digital — consentimiento granular (ADR-071) ───
// Sin aceptación versionada REGISTRADA no hay participación: la postulación de
// M6-S1 exige además una aceptación registrada POR convocatoria (C19 fichas
// DDHH; patrón DL-12 de consentimientos del patrimonio). El texto del Acuerdo
// Básico Común es público, versionado y en lenguaje llano.

export const ABC_VERSION_VIGENTE = BASE_COMUN_VERSION;

export const ABC_TEXTO_V1 =
  'Acuerdo Básico Común (Ley 25.855) — versión L25.855-ABC-v1. ' +
  '1) La participación en convocatorias de voluntariado es libre, informada y revocable; nadie participa bajo presión ni por necesidad. ' +
  '2) Toda acción acredita como trabajo comunitario validado por referente (una sola economía de reciprocidad); no es empleo ni lo reemplaza. ' +
  '3) No hay jerarquías ni premios: el reconocimiento no es competitivo y nunca se publican récords de horas por persona. ' +
  '4) Los datos personales no se piden ni se publican: lo que se comparte es agregado y honesto (sin ranking). ' +
  '5) El cuidado de quien participa importa: hay topes de compromiso activo y pausa sin penalización. ' +
  '6) Registrar tu aceptación por convocatoria deja traza en el libro del nodo; puedes pedir su borrado conforme a la Ley 25.326.';

export const VoluntariadoAbcVersionSchema = z.literal(BASE_COMUN_VERSION, {
  message: 'versión del ABC distinta de la vigente (' + BASE_COMUN_VERSION + '): registrar la aceptación de la versión vigente',
});

export const VoluntariadoAbcAceptacionSchema = z
  .object({
    version: VoluntariadoAbcVersionSchema,
  })
  .strict();

export const VoluntariadoAbcResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    version: z.string(),
    texto: z.string(),
    regla: z.string(),
    cautela: z.string(),
  }),
});

export type VoluntariadoAbcAceptacion = z.infer<typeof VoluntariadoAbcAceptacionSchema>;
export type VoluntariadoAbcResponse = z.infer<typeof VoluntariadoAbcResponseSchema>;


// ─── M6-S3 (#515, épica #459): anti-burnout por diseño (ADR-072) ───
// Tope de convocatorias activas por persona (default 2), revisiones_sosten
// cada 30 días (patrón M4), pausa_activa SIN penalización y reconocimiento no
// competitivo (sin «voluntario del mes», sin récords públicos de horas por
// persona). Sin cultura del descarte: el cuidado de quien cuida. C13 Índice
// de Acogida.

export const VOLUNTARIADO_TOPE_ACTIVAS = 2;
export const REVISION_SOSTEN_DIAS = 30;

export const VoluntariadoSostenRevisionSchema = z
  .object({
    resultado: z.enum(['continua', 'pausa_activa', 'finaliza']),
    motivo: z.string().min(5).max(500).optional(),
  })
  .strict()
  .refine((c) => c.resultado !== 'finaliza' || typeof c.motivo === 'string', {
    message: 'finalizar sin motivo deja a la persona sin explicación: declarar motivo (el cierre se declara, no se maquilla)',
  });

export type VoluntariadoSostenRevision = z.infer<typeof VoluntariadoSostenRevisionSchema>;


// ─── M6-S4 (#516, épica #459): participaciones — doble aceptación y evaluación bilateral ───
// La participación nace de la DOBLE aceptación: la organización acepta la
// postulación (M6-S1) y la persona CONFIRMA (aquí). Luego, evaluación
// BILATERAL (persona y organización, una por rol, sin ranking público). El
// voluntariado NO sustituye empleo (Ley 25.855) ni tapa al Estado (listas de
// espera visibles). Nazaret: personas cuidadas o con discapacidad pueden ser
// voluntarias CON APOYOS — los apoyos se declaran, no se presuponen (C19,
// sin datos de salud, ADR-027). C13 Índice de Acogida.

export const VoluntariadoConfirmacionSchema = z.object({}).strict();

export const VoluntariadoEvaluacionSchema = z
  .object({
    rol: z.enum(['persona', 'organizacion']),
    valoracion: z.enum(['buena', 'mejorable']),
    comentario: z.string().max(500).optional(),
  })
  .strict();

export const VoluntariadoParticipacionesPublicasSchema = z.object({
  success: z.literal(true),
  data: z.object({
    por_nodo: z.array(
      z.object({
        nodo_key: ActorSocialNodoSchema,
        participantes_distintos: z.number(),
        activas: z.number().nullable(), // < 5 participantes → null honesto (ADR-069), JAMÁS 0
        cerradas: z.number().nullable(),
        evaluadas_persona: z.number().nullable(),
        evaluadas_organizacion: z.number().nullable(),
        insuficiente_datos: z.boolean(),
      }),
    ),
    regla: z.string(),
    cautela: z.string(),
  }),
});

export type VoluntariadoConfirmacion = z.infer<typeof VoluntariadoConfirmacionSchema>;
export type VoluntariadoEvaluacion = z.infer<typeof VoluntariadoEvaluacionSchema>;
export type VoluntariadoParticipacionesPublicas = z.infer<typeof VoluntariadoParticipacionesPublicasSchema>;


// ─── M6-S5 (#517, épica #459): fondo_horas comunitario por subnodo (ADR-073) ───
// Entradas = donaciones de horas excedentes (tipo donacion_fondo, C14 ledger
// M3); salidas = asignación a hogares que aún no pueden reciprocar, con reglas
// públicas versionadas de la comisión (ADR-057) y decisión CON REFERENTE
// (jamás algorítmica). Reciprocidad DIFERIDA, no caridad unidireccional.
// Estado honesto agotado (R15/DL-5). C13 Índice de Acogida.

export const REGLAS_FONDO_VERSION = 'REGLAS-FONDO-v1';

export const REGLAS_FONDO_TEXTO =
  'Reglas públicas del Fondo Comunitario de Horas — versión REGLAS-FONDO-v1. ' +
  '1) Entradas: horas excedentes donadas libremente (tipo donacion_fondo en el ledger M3). ' +
  '2) Salidas: horas asignadas a hogares que aún no pueden reciprocar — Reciprocidad DIFERIDA, no caridad. ' +
  '3) Toda asignación la decide y declara una persona referente con nombre; JAMÁS un algoritmo (ADR-073). ' +
  '4) Si el saldo no alcanza, el estado del subnodo queda en agotado: la necesidad insatisfecha es señal visible (C13), no un fracaso. ' +
  '5) Sin datos personales: la asignación registra horas y motivo general, jamás identidad (Ley 25.326/ADR-027); la coordinación con el hogar es offline del referente.';

export const VoluntariadoFondoDonacionSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    horas: z.number().int().min(1).max(24),
    nota: z.string().max(300).optional(),
  })
  .strict();

export const VoluntariadoFondoAsignacionSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    subnodo_key: z.string().min(2).max(60).optional(),
    horas: z.number().int().min(1).max(24),
    reglas_version: z.literal(REGLAS_FONDO_VERSION, {
      message: 'versión de reglas distinta de la vigente (' + REGLAS_FONDO_VERSION + '): asignar bajo las reglas públicas vigentes',
    }),
    referente: z.string().min(2).max(120), // ADR-073: decisión CON REFERENTE, jamás algorítmica
    motivo: z.string().max(300).optional(), // motivo general SIN identidad (anti-PII, compuerta en la ruta)
  })
  .strict();

export const VoluntariadoFondoSubnodoSchema = z.object({
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  entradas_horas: z.number(),
  salidas_horas: z.number(),
  saldo: z.number(),
  estado: z.enum(['con_saldo', 'agotado', 'sin_movimientos']),
});

export const VoluntariadoFondoResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    por_subnodo: z.array(VoluntariadoFondoSubnodoSchema),
    reglas_version: z.string(),
    reglas_texto: z.string(),
    regla: z.string(),
    cautela: z.string(),
  }),
});

export type VoluntariadoFondoDonacion = z.infer<typeof VoluntariadoFondoDonacionSchema>;
export type VoluntariadoFondoAsignacion = z.infer<typeof VoluntariadoFondoAsignacionSchema>;
export type VoluntariadoFondoSubnodo = z.infer<typeof VoluntariadoFondoSubnodoSchema>;
export type VoluntariadoFondoResponse = z.infer<typeof VoluntariadoFondoResponseSchema>;


// ─── M9-S1 (#508, épica #459): Índice de Acogida v1 — núcleo de 5 + panel ampliado (ADR-053/066) ───
// Fórmula PUBLICADA en contracts: núcleo de 5 subindicadores con 20% c/u
// (respuesta ≤7 días, sostenimiento >3 meses, reciprocidad, cobertura,
// federación activa). Panel ampliado P1..P3 SIN pesos mezclados: los pesos del
// panel recién en la primera asamblea con datos reales (ADR-066). Historia
// NUNCA sobrescrita (cada cómputo agrega una versión). La red se mide, nunca
// las personas. C13 Índice de Acogida · C1 kpi.ts · cruce RFC-035/LIC-R1.

export const NUCLEO_INDICE_CLAVES = ['respuesta_7d', 'sostenimiento_3m', 'reciprocidad', 'cobertura', 'federacion_activa'] as const;
export type NucleoIndiceClave = (typeof NUCLEO_INDICE_CLAVES)[number];

export const NUCLEO_INDICE_PESOS: Record<NucleoIndiceClave, number> = {
  respuesta_7d: 0.2,
  sostenimiento_3m: 0.2,
  reciprocidad: 0.2,
  cobertura: 0.2,
  federacion_activa: 0.2,
};

export const INDICE_PESOS_PANEL = null as number | null; // ADR-066: los pesos del panel recién en la primera asamblea con datos reales

export const IndiceAcogidaSubindicadorSchema = z
  .object({
    clave: z.string(),
    valor: z.number().nullable(), // null honesto (R15): sin fuente computable o base < 5 — JAMÁS 0 fabricado (ADR-069)
    base: z.number().int(),
    insuficiente_datos: z.boolean(),
    nota: z.string(),
  })
  .strict();

export const IndiceAcogidaCalculoSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
  })
  .strict();

export const IndiceAcogidaVersionPublicaSchema = z.object({
  success: z.literal(true),
  data: z.object({
    nodo_key: ActorSocialNodoSchema,
    version: z.number().int(),
    nucleo: z.array(IndiceAcogidaSubindicadorSchema),
    panel: z.array(IndiceAcogidaSubindicadorSchema),
    indice_valor: z.number().nullable(), // núcleo ponderado 20% c/u; null mientras haya subindicadores sin fuente (honesto)
    computed_at: z.string(),
    fuente_nota: z.string(),
  }),
});

export type IndiceAcogidaSubindicador = z.infer<typeof IndiceAcogidaSubindicadorSchema>;
export type IndiceAcogidaVersionPublica = z.infer<typeof IndiceAcogidaVersionPublicaSchema>;


// ─── M9-S2 (#509, épica #459): informes_visibilizacion solo en horas (ADR-067) ───
// Las horas son unidad de valor PROPIA, nunca monetizadas: informe público
// SIN ratios financieros ni equivalentes monetarios; SROI rechazado incluso
// en informes internos (validador ANTI-MONETIZACIÓN a nivel contrato). Se
// adoptan VERSIONADO y TEORÍA DEL CAMPO del cambio (teoría del cambio exigida
// a nivel contrato). C13 Índice de Acogida · C14 ledger M3.

export const ANTI_MONETIZACION_RE =
  /\b(sroi|monetizaci[oó]n|monetizar|monetizad[oa]|retorno de inversi[oó]n|equivalente monetario|valorizaci[oó]n econ[oó]mica|en pesos|en d[oó]lares|en billetes)\b|\$|USD\b|ARS\b/i;

export const InformeVisibilizacionAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    titulo: z.string().min(5).max(120),
    teoria_cambio: z.string().min(50).max(2000),
  })
  .strict()
  .refine((c) => !ANTI_MONETIZACION_RE.test(c.titulo + ' ' + c.teoria_cambio), {
    message: 'ADR-067: las horas son unidad de valor propia, nunca monetizadas — sin SROI, sin ratios financieros ni equivalentes monetarios (tampoco en informes internos)',
  });

export const InformeVisibilizacionPublicoSchema = z.object({
  success: z.literal(true),
  data: z.object({
    informes: z.array(
      z.object({
        nodo_key: ActorSocialNodoSchema,
        version: z.number().int(),
        titulo: z.string(),
        teoria_cambio: z.string(),
        agregados: z.object({
          horas_acreditadas: z.number(),
          horas_gastadas: z.number(),
          acreditaciones: z.number(),
          gastos: z.number(),
          participaciones_activas: z.number(),
          convocatorias_abiertas: z.number(),
        }),
        created_at: z.string(),
      }),
    ),
    regla: z.string(),
    cautela: z.string(),
  }),
});

export type InformeVisibilizacionAlta = z.infer<typeof InformeVisibilizacionAltaSchema>;
export type InformeVisibilizacionPublico = z.infer<typeof InformeVisibilizacionPublicoSchema>;

// ─── M9-S5 (#512, épica #459): federación de contexto (ADR-043) ───
// Tableros de contexto federados: la plataforma APUNTA a las fuentes
// externas (C15 referencias_externas · C6 catálogo de fuentes), jamás copia
// su contenido (DL-7). Catálogo PUBLICADO y VERSIONADO de las fuentes
// federadas v1 (la fórmula del tablero vive aquí, jamás score opaco).
// Telemetría NO punitiva: índice bajo = inversión, no sanción.

export const FuenteFederadaSchema = z
  .object({
    clave: z.enum(['inaes', 'ess_sj', 'rupepys', 'ign']),
    nombre: z.string().min(3).max(80),
    contexto: z.string().min(10).max(300),
  })
  .strict();
export type FuenteFederada = z.infer<typeof FuenteFederadaSchema>;

export const FUENTES_FEDERADAS: readonly FuenteFederada[] = [
  {
    clave: 'inaes',
    nombre: 'INAES',
    contexto: 'Registro federal de cooperativas — Resolución 18.379 (octubre 2026): bastidor de contexto nacional para la economía social.',
  },
  {
    clave: 'ess_sj',
    nombre: 'Dirección de Economía Social de San Juan',
    contexto: 'Catálogo provincial de emprendimientos y unidades de economía social de San Juan: contexto del nodo y sus subnodos.',
  },
  {
    clave: 'rupepys',
    nombre: 'RUPEPYS',
    contexto: 'Registro Único de Personas de la Economía Popular y Social: contexto nacional de unidades productivas.',
  },
  {
    clave: 'ign',
    nombre: 'IGN',
    contexto: 'Instituto Geográfico Nacional: referencias territoriales para la lectura del Índice.',
  },
] as const;


// ─── M9-S3 (#510, épica #459): asamblea_metrica — gobernanza asamblearia (ADR-068) ───
// Revisión anual del Índice por nodo (investigación-acción participativa):
// propuestas visibles 30 días ANTES de la asamblea; resolución NUMERADA que
// versiona la fórmula en contracts; la DH ratifica, la comisión ejecuta.
// Conexiones: C13 Índice de Acogida · módulo M7 (procesos de decisión).

export const ASAMBLEA_DIAS_PROPUESTAS = 30;

export const AsambleaSesionAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    anio: z.number().int().min(2026).max(2100),
    sesion_fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'fecha de asamblea AAAA-MM-DD'),
    propuesta: z.string().min(20).max(2000),
  })
  .strict()
  .refine((c) => new Date(c.sesion_fecha + 'T23:59:59Z').getTime() - Date.now() >= ASAMBLEA_DIAS_PROPUESTAS * 24 * 60 * 60 * 1000, {
    message: 'ADR-068: las propuestas deben quedar visibles al menos 30 días antes de la asamblea — elegí una fecha posterior',
  });

export const AsambleaSesionEstadoCambioSchema = z
  .object({
    estado: z.enum(['deliberando', 'resuelta']),
    resolucion_numero: z.string().min(3).max(40).optional(),
    formula_version: z.string().min(2).max(40).optional(),
    resolucion: z.string().max(2000).optional(),
  })
  .strict()
  .refine((c) => c.estado !== 'resuelta' || (typeof c.resolucion_numero === 'string' && typeof c.formula_version === 'string' && typeof c.resolucion === 'string'), {
    message: 'la resolución NUMERADA exige número, versión de fórmula y texto de resolución (ADR-068: la DH ratifica, la comisión ejecuta)',
  });

export type AsambleaSesionAlta = z.infer<typeof AsambleaSesionAltaSchema>;
export type AsambleaSesionEstadoCambio = z.infer<typeof AsambleaSesionEstadoCambioSchema>;


// ─── M7-S1 (#518, épica #459): participacion — procesos híbridos (ADR-074) ───
// Instrumento híbrido (patrón vTaiwan): deliberación digital con mapeo de
// consensos tipo Pol.is (se votan AFIRMACIONES, no personas) + asamblea
// presencial por subnodo que delibera y decide. La digital JAMÁS reemplaza
// el cuerpo presente: la asamblea presencial es OBLIGATORIA (campo exigido
// a nivel contrato). Estado honesto baja_participacion. Conexiones: C13
// Índice de Acogida · C12 Bloque 10.

export const ProcesoParticipacionAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    titulo: z.string().min(10).max(120),
    descripcion: z.string().min(20).max(2000),
    asamblea_fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'fecha de asamblea presencial AAAA-MM-DD'),
  })
  .strict();
export type ProcesoParticipacionAlta = z.infer<typeof ProcesoParticipacionAltaSchema>;

export const AfirmacionAltaSchema = z
  .object({
    texto: z.string().min(20).max(500),
  })
  .strict();
export type AfirmacionAlta = z.infer<typeof AfirmacionAltaSchema>;

// Se votan afirmaciones, no personas (Pol.is). Anti-astroturfing v1
// (ADR-076): un voto = un miembro con sesión (sin KYC invasivo), UN voto por
// miembro y afirmación, sin delegación transitiva en v1.
export const VotoParticipacionSchema = z
  .object({
    afirmacion_id: z.string().min(5).max(60),
    posicion: z.enum(['acuerdo', 'desacuerdo', 'pasa']),
  })
  .strict();
export type VotoParticipacion = z.infer<typeof VotoParticipacionSchema>;

export const ProcesoParticipacionEstadoCambioSchema = z
  .object({
    estado: z.enum(['en_asamblea', 'resuelto']),
    resolucion: z.string().max(2000).optional(),
  })
  .strict()
  .refine((c) => c.estado !== 'resuelto' || (typeof c.resolucion === 'string' && c.resolucion.length >= 20), {
    message: 'ADR-074: el proceso se resuelve en la ASAMBLEA PRESENCIAL — la resolución del cuerpo presente es obligatoria',
  });
export type ProcesoParticipacionEstadoCambio = z.infer<typeof ProcesoParticipacionEstadoCambioSchema>;

// ─── M7-S2 (#519, épica #459): aportes_deliberacion — consensos, no personas (ADR-074) ───
// Aportes textuales al proceso (argumentos a favor/en contra y preguntas):
// los argumentos MINORITARIOS NUNCA se borran (no existe ruta de borrado);
// SIN métricas de autor (jamás likes/reacciones/contadores por persona);
// M7 nunca delibera sobre personas. Los consensos transversales se COMPUTAN
// en lectura (acuerdo ≥ 60% con base k≥5, ADR-069) y se marcan; jamás se
// fabrican.

export const AporteDeliberacionAltaSchema = z
  .object({
    texto: z.string().min(20).max(800),
    tipo: z.enum(['argumento', 'pregunta']),
    afirmacion_id: z.string().min(5).max(60).optional(),
  })
  .strict();
export type AporteDeliberacionAlta = z.infer<typeof AporteDeliberacionAltaSchema>;

// ─── M7-S3 (#520, épica #459): mesas_redactoras — sorteo cívico verificable (ADR-075) ───
// Voto universal + sorteo cívico (patrón OCDE/DemocracyNext): algoritmo
// público (SORTEO-v1 en apps/api/src/lib/sorteo.ts) y semilla PÚBLICA
// declarada desde el alta (auditable, nadie la ajusta post-hoc); sorteo
// ESTRATIFICADO con cupos por estrato declarados al abrir la mesa. El sorteo
// evita la captura por los más activos: jamás se usan métricas de actividad
// (R5/ADR-036) — las sillas se sortean, no se ganan.

export const ESTRATOS_MESA = ['vecino', 'trabajador_comunitario', 'referente'] as const;

export const MesaRedactoraAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    titulo: z.string().min(10).max(120),
    descripcion: z.string().min(20).max(2000),
    cupos: z.number().int().min(2).max(12),
    cupos_por_estrato: z.partialRecord(z.enum(ESTRATOS_MESA), z.number().int().min(1)), // zod v4: record con claves enum es EXHAUSTIVO — un estrato sin sillas debe poder omitirse (el refine sigue exigiendo suma = cupos)
    semilla_publica: z.string().min(16).max(64),
  })
  .strict()
  .refine((m) => Object.values(m.cupos_por_estrato).reduce((acc, n) => acc + n, 0) === m.cupos, {
    message: 'ADR-075: los cupos por estrato deben sumar exactamente los cupos totales de la mesa',
  });
export type MesaRedactoraAlta = z.infer<typeof MesaRedactoraAltaSchema>;

export const PostulacionMesaSchema = z
  .object({
    estrato: z.enum(ESTRATOS_MESA),
  })
  .strict();
export type PostulacionMesa = z.infer<typeof PostulacionMesaSchema>;

// ─── M7-S4 (#521, épica #459): decisiones_ratif — urna auditable (ADR-076) ───
// Un voto = un miembro real avalado por referente (SIN KYC invasivo:
// autodeclaración de aval, jamás documentos de identidad); moderación
// colectiva tipo LiquidFeedback (los aportes M7-S2 son la sala de
// enmiendas); REGLAS Y TIEMPOS PÚBLICOS predefinidos e INMUTABLES en curso
// (no existe ruta de edición de opciones ni de tiempos); SIN delegación
// transitiva en v1 (no existe ruta de delegación). Urna AUDITABLE: cada
// voto recibe una huella verificable por su emisor (mi-voto) sin exponer
// identidades. Quórum HONESTO: sin quórum la decisión NO se aprueba en
// silencio (estado sin_quorum COMPUTADO visible, R15).

export const REGLAS_URNA_V1 = 'REGLAS-URNA-v1';

export const DecisionRatifAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    titulo: z.string().min(10).max(120),
    descripcion: z.string().min(20).max(2000),
    opciones: z.array(z.string().min(3).max(80)).min(2).max(6),
    quorum_minimo: z.number().int().min(1).max(500),
    apertura: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'apertura AAAA-MM-DD'),
    cierre: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'cierre AAAA-MM-DD'),
  })
  .strict()
  .refine((d) => new Set(d.opciones).size === d.opciones.length, {
    message: 'ADR-076: las opciones deben ser únicas (reglas inmutables en curso)',
  })
  .refine((d) => new Date(d.cierre + 'T23:59:59Z').getTime() > new Date(d.apertura + 'T00:00:00Z').getTime(), {
    message: 'ADR-076: el cierre debe ser posterior a la apertura (tiempos públicos predefinidos)',
  });
export type DecisionRatifAlta = z.infer<typeof DecisionRatifAltaSchema>;

// Anti-astroturfing (ADR-076): un voto = un miembro real avalado por
// referente SIN KYC invasivo (autodeclaración del aval + nombre del
// referente declarado, verificado por la comisión; jamás documentos). Sin
// delegación transitiva: no existe campo de delegado ni ruta de delegación.
export const VotoUrnaSchema = z
  .object({
    opcion: z.string().min(3).max(80),
    aval_referente: z.literal(true),
    referente_declarado: z.string().min(3).max(60),
  })
  .strict();
export type VotoUrna = z.infer<typeof VotoUrnaSchema>;

// ─── M7-S5 (#522, épica #459): alcance v1 de la gobernanza (ADR-077) ───
// Alcance v1 = GOBERNANZA INTERNA (R15: gobernar lo propio antes de federar
// lo ajeno): versiones del Índice (M9, ADR-068), reglas del fondo (M6,
// ADR-073), topes del nodo (M3) y prioridades de inversión (M7, ADR-074).
// La comisión emisora es EJECUTORA, jamás legisladora paralela. Federación
// con el Presupuesto Participativo de Capital San Juan (operativo, votación
// por distrito) = SEGUNDO PASO, vía referencia externa (C15): diferida, no
// implementada (R15: lo diseñado se marca diseñado).

export const InstrumentoGobernanzaSchema = z
  .object({
    clave: z.enum(['versiones_indice', 'reglas_fondo', 'topes_nodo', 'prioridades_inversion']),
    nombre: z.string().min(3).max(80),
    modulo: z.string().min(2).max(20),
    adr: z.string().min(3).max(20),
    fuente_datos: z.string().min(3).max(120),
  })
  .strict();
export type InstrumentoGobernanza = z.infer<typeof InstrumentoGobernanzaSchema>;

// ─── M8-S1 (#523, épica #459): capacidades_asistente — activación asamblearia (ADR-081) ───
// Activación por capacidad con MANDATO ASAMBLEARIO (proceso M7): registro
// público de capacidades activas del asistente, apagado por módulo visible
// con motivo, evaluación semestral junto a la asamblea — pregunta rectora:
// ¿aumenta la acogida (M9)? Si no acoge, se pausa (*M.H.* 154: el acceso al
// trabajo juzga a la tecnología). El asistente NUNCA decide sobre personas
// (ADR-078): las capacidades v1 son solo las tres de ADR-078.

export const MODULOS_CAPACIDAD_ASISTENTE = ['rag_consultas', 'senales_vacios', 'lectura_facil'] as const;

export const CapacidadAsistenteAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    modulo_capacidad: z.enum(MODULOS_CAPACIDAD_ASISTENTE),
    descripcion: z.string().min(20).max(1000),
    mandato_asambleario: z
      .object({
        resolucion_numero: z.string().min(3).max(40),
      })
      .strict(),
  })
  .strict();
export type CapacidadAsistenteAlta = z.infer<typeof CapacidadAsistenteAltaSchema>;

export const CapacidadEstadoCambioSchema = z
  .object({
    estado: z.enum(['activa', 'pausada']),
    motivo: z.string().max(1000).optional(),
    mandato_asambleario: z
      .object({
        resolucion_numero: z.string().min(3).max(40),
      })
      .strict()
      .optional(),
  })
  .strict()
  .refine((c) => c.estado !== 'pausada' || (typeof c.motivo === 'string' && c.motivo.length >= 10), {
    message: 'ADR-081: el apagado es VISIBLE — el motivo es obligatorio',
  })
  .refine((c) => c.estado !== 'activa' || typeof c.mandato_asambleario === 'object', {
    message: 'ADR-081: reactivar una capacidad EXIGE mandato asambleario nuevo',
  });
export type CapacidadEstadoCambio = z.infer<typeof CapacidadEstadoCambioSchema>;

export const EvaluacionCapacidadSchema = z
  .object({
    periodo: z.string().regex(/^\d{4}-S[12]$/, 'periodo AAAA-S1 | AAAA-S2'),
    aumenta_acogida: z.boolean().nullable(), // null = sin datos suficientes (honesto, R15)
    nota: z.string().min(10).max(2000),
  })
  .strict();
export type EvaluacionCapacidad = z.infer<typeof EvaluacionCapacidadSchema>;

// ─── M8-S2 (#524, épica #459): fuentes_autorizadas versionadas con stale visible ───
// ADR-080 (solo contenido autorizado + agregados k-anónimos; ni datos
// individuales ni sensibles, Ley 25.326) y ADR-043 (federación de contexto).
// RAG único ecosistémico (ECO-8): fuentes POR DOMINIO; el corpus DLUI-IT es
// contenido/currículo, NUNCA actor (ECO-5). Toda versión superada queda
// marcada stale=true VISIBLE: jamás se borra ni se oculta.

export const DOMINIOS_FUENTES_AUTORIZADAS = ['documentos_institucionales', 'curriculo_dlui', 'normativa_vigente', 'acuerdos_asamblearios'] as const;

export const FuenteAutorizadaAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    dominio: z.enum(DOMINIOS_FUENTES_AUTORIZADAS),
    titulo: z.string().min(10).max(200),
    descripcion: z.string().min(20).max(1000),
    referencia_externa: z.string().max(200).optional(), // C15: federación referida, jamás copiada
    version: z.number().int().min(1),
  })
  .strict();
export type FuenteAutorizadaAlta = z.infer<typeof FuenteAutorizadaAltaSchema>;

export const FuenteVersionNuevaSchema = z
  .object({
    version: z.number().int().min(2),
    nota_cambio: z.string().min(10).max(1000),
  })
  .strict();
export type FuenteVersionNueva = z.infer<typeof FuenteVersionNuevaSchema>;

// ─── M8-S3 (#525, épica #459): respuestas_asistente — grounding + abstención + responsable (ADR-079) ───
// VALIDADOR DE SALIDA A NIVEL CONTRATO: toda respuesta del asistente EXIGE
// al menos una cita visible y abrible a una fuente_autorizada versionada
// (M8-S2); sin ancla → ABSTENCIÓN EXPLÍCITA con derivación visible al
// referente (estado honesto aplicado a la IA). Humano responsable VISIBLE;
// consultas sin PII almacenada (compuerta server-side); identidad de
// herramienta declarada («son herramientas, no personas»).

export const ConsultaAsistenteSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    pregunta: z.string().min(10).max(500),
  })
  .strict();
export type ConsultaAsistente = z.infer<typeof ConsultaAsistenteSchema>;

export const CitaFuenteSchema = z
  .object({
    fuente_id: z.string().min(5).max(40),
    version: z.number().int().min(1),
    fragmento_ref: z.string().min(3).max(200),
  })
  .strict();

export const RespuestaAsistenteSchema = z
  .object({
    tipo: z.enum(['respuesta', 'abstencion']),
    texto: z.string().min(20).max(3000),
    citas: z.array(CitaFuenteSchema).max(10).optional(),
    responsable_humano: z.string().min(3).max(80), // humano responsable VISIBLE (ADR-079)
    derivacion_referente: z.string().max(120).optional(),
  })
  .strict()
  .refine((r) => r.tipo !== 'respuesta' || (Array.isArray(r.citas) && r.citas.length >= 1), {
    message: 'ADR-079: respuesta sin cita → INVÁLIDA (grounding con citas visibles y abribles)',
  })
  .refine((r) => r.tipo !== 'abstencion' || (!r.citas && typeof r.derivacion_referente === 'string' && r.derivacion_referente.length >= 5), {
    message: 'ADR-079: la abstención es EXPLÍCITA — sin citas y con derivación visible al referente',
  });
export type RespuestaAsistente = z.infer<typeof RespuestaAsistenteSchema>;

// ─── M8-S4 (#526, épica #459): alertas_red — señales a referentes (ADR-078) ───
// Detección de vacíos de la red → alertas_red SOLO a referentes, con
// atención/descarte CON ACTA (resolución numerada + resumen visible). La IA
// NUNCA decide sobre personas (ni matching, ni adjudicaciones, ni saldos) y
// no delibera ni modera (M7): toda transición es HUMANA, con sesión, y la
// acta queda visible. C13 Índice de Acogida · C12 Bloque 9.

export const TIPOS_VACIO_RED = ['demanda_sin_oferta', 'tramo_sin_acompanamiento', 'zona_sin_cobertura', 'otro'] as const;

export const AlertaRedAltaSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    vacio: z.enum(TIPOS_VACIO_RED),
    descripcion: z.string().min(20).max(1000),
    referencia_metrica: z.string().max(200).optional(), // C13: referencia al índice de acogida (agregado k≥5), jamás datos de personas
  })
  .strict();
export type AlertaRedAlta = z.infer<typeof AlertaRedAltaSchema>;

export const ActaAlertaSchema = z
  .object({
    resolucion_numero: z.string().min(3).max(40),
    resumen: z.string().min(20).max(2000),
  })
  .strict();
export type ActaAlerta = z.infer<typeof ActaAlertaSchema>;

export const AlertaRedEstadoCambioSchema = z
  .object({
    estado: z.enum(['atendida', 'descartada']),
    acta: ActaAlertaSchema, // atención/descarte CON ACTA (ADR-078): sin acta no hay transición
  })
  .strict();
export type AlertaRedEstadoCambio = z.infer<typeof AlertaRedEstadoCambioSchema>;

// ─── M8-S5 (#527, épica #459): lectura fácil + evaluación anti-adversarial semestral ───
// ADR-078 + ADR-081: adaptación a lectura fácil de contenidos (accesibilidad
// cognitiva, C3 protocolo LIC-02 / WCAG 2.2 AA) + evaluación semestral
// ANTI-ADVERSARIAL por módulo con OWASP LLM Top 10 como anexo (ECO-10, C11
// compuertas CI). El alto riesgo del EU AI Act se evita POR CONSTRUCCIÓN
// (ADR-080): el contrato RECHAZA declarar alto riesgo (literal false).
// Agnóstico a las leyes de IA argentinas en trámite: monitoreo semestral de
// 5953-D-2026 declarado en cada evaluación.

export const AdaptacionLecturaFacilSchema = z
  .object({
    nodo_key: ActorSocialNodoSchema,
    contenido_ref: z.string().min(5).max(200), // referencia al contenido autorizado adaptado (C6/C7), jamás el contenido ajeno copiado (C15)
    texto_facil: z.string().min(50).max(5000),
  })
  .strict();
export type AdaptacionLecturaFacil = z.infer<typeof AdaptacionLecturaFacilSchema>;

export const RiesgoOwaspSchema = z
  .object({
    riesgo: z.enum(['prompt_injection', 'fuga_datos', 'contenido_venenoso', 'alucinacion', 'exceso_agencia']),
    resultado: z.enum(['mitigado', 'aceptado', 'pendiente']),
  })
  .strict();
export type RiesgoOwasp = z.infer<typeof RiesgoOwaspSchema>;

export const EvaluacionAntiadversarialSchema = z
  .object({
    periodo: z.string().regex(/^\d{4}-S[12]$/, 'periodo AAAA-S1 | AAAA-S2'),
    modulo: z.enum(MODULOS_CAPACIDAD_ASISTENTE), // evaluación POR MÓDULO (ADR-081)
    riesgos: z.array(RiesgoOwaspSchema).min(1).max(5), // anexo OWASP LLM Top 10 (ECO-10)
    alto_riesgo_eu_ai_act: z.literal(false, {
      message: 'ADR-080: el alto riesgo del EU AI Act se evita POR CONSTRUCCIÓN — declarar alto riesgo rechaza la evaluación',
    }),
    monitoreo_5953d: z.enum(['vigilado', 'sin_cambios']), // agnóstico a las leyes de IA argentinas en trámite: monitoreo semestral de 5953-D-2026
    nota: z.string().min(10).max(2000),
  })
  .strict();
export type EvaluacionAntiadversarial = z.infer<typeof EvaluacionAntiadversarialSchema>;

export const ALCANCE_GOBERNANZA_V1: readonly InstrumentoGobernanza[] = [
  {
    clave: 'versiones_indice',
    nombre: 'Versiones del Índice de Acogida',
    modulo: 'M9',
    adr: 'ADR-068',
    fuente_datos: 'asamblea_metrica_sesiones (resolución numerada que versiona la fórmula)',
  },
  {
    clave: 'reglas_fondo',
    nombre: 'Reglas del fondo de horas',
    modulo: 'M6',
    adr: 'ADR-073',
    fuente_datos: 'REGLAS-FONDO-v1 (públicas y versionadas, patrón ADR-057 literal)',
  },
  {
    clave: 'topes_nodo',
    nombre: 'Topes del nodo (ledger M3)',
    modulo: 'M3',
    adr: 'ADR-057',
    fuente_datos: 'tope de horas pública y versionado en contracts (patrón saldo derivado)',
  },
  {
    clave: 'prioridades_inversion',
    nombre: 'Prioridades de inversión del subnodo',
    modulo: 'M7',
    adr: 'ADR-074',
    fuente_datos: 'procesos_participacion (instrumento híbrido: asamblea presencial decide)',
  },
] as const;
