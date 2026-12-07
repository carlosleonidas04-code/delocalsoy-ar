import { z } from 'zod';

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

// Paridad con SanJuanNodeSlugSchema (index.ts) — duplicado local a propósito
// para evitar el ciclo de import social.ts ↔ index.ts (lección MIT-R5).
export const ActorSocialNodoSchema = z.enum(['capital', 'caucete', 'iglesia']);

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

export const ReferenteEstadoSchema = z.enum(['propuesto', 'ratificado']);

export const ReferentePropuestaSchema = z.object({
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().min(2).max(60).optional(),
  alias: z.string().min(2).max(60),
  ambito: ReferenteAmbitoSchema,
  descripcion: z.string().max(500).optional(),
});

export const ReferenteRatificacionSchema = z.object({
  // Mandato de la DH (resolución): SOLO su hash sha256 truncado se persiste y
  // se sella — el texto jamás llega a la base ni al evento (ADR-031).
  mandato: z.string().min(8).max(2000),
});

export const ReferenteRowSchema = z.object({
  id: z.string(),
  nodo_key: ActorSocialNodoSchema,
  subnodo_key: z.string().nullable(),
  alias: z.string(),
  ambito: ReferenteAmbitoSchema,
  descripcion: z.string().nullable(),
  estado: ReferenteEstadoSchema,
  ratificado_en: z.string().nullable(),
  created_at: z.string(),
});

export type ReferenteAmbito = z.infer<typeof ReferenteAmbitoSchema>;
export type ReferentePropuesta = z.infer<typeof ReferentePropuestaSchema>;
export type ReferenteRatificacion = z.infer<typeof ReferenteRatificacionSchema>;
export type ReferenteRow = z.infer<typeof ReferenteRowSchema>;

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
