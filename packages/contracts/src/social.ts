import { z } from 'zod';

// Plataforma Social León XIV — dominio social (ECO-1: namespace social/*,
// épica #459, Fase 1). M0-S1 (#482): actores_sociales (ADR-041) + hogares
// (ADR-042) + sellos sin PII (ADR-045).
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
