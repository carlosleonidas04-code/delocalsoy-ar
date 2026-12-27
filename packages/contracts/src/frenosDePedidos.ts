/** Frenar los pedidos de un comercio, y sacar el freno (5.13, parte C). */
import { z } from 'zod';

/** Lo que elige quien modera, en el orden de la pantalla. */
export const POR_QUE_SE_FRENA = {
  /** El pedido aceptado y sin pagar deja de mostrar cómo pagar (5.11). */
  engano: 'Sospecha de engaño',
  otro: 'Otro motivo',
} as const;
export type PorQueSeFrena = keyof typeof POR_QUE_SE_FRENA;

const motivo = z.string().trim().min(10).max(500);
const sin_relacion = z.literal(true);

export const FrenarComercioSchema = z
  .object({ causa: z.enum(Object.keys(POR_QUE_SE_FRENA) as [PorQueSeFrena, ...PorQueSeFrena[]]), motivo, sin_relacion })
  .strict();
export type FrenarComercio = z.infer<typeof FrenarComercioSchema>;

/** `freno_id`: el que tenía a la vista. Si ya se sacó o hay otro, 409. */
export const SacarFrenoSchema = z.object({ freno_id: z.string().min(1).max(64), motivo, sin_relacion }).strict();
export type SacarFreno = z.infer<typeof SacarFrenoSchema>;

// ── Los pedidos de un lugar ──

/** Por qué se frena un lugar. Se publica: el lugar tiene derecho a saberlo. */
export const POR_QUE_SE_FRENA_UN_LUGAR = {
  falla: 'Falla de la plataforma',
  emergencia: 'Emergencia en el lugar',
  engano: 'Sospecha de engaño',
  otro: 'Otro motivo',
} as const;
export type PorQueSeFrenaUnLugar = keyof typeof POR_QUE_SE_FRENA_UN_LUGAR;

/** Cuándo se mira de nuevo. No se saca solo. */
export const CUANDO_SE_MIRA = { una_hora: 'En 1 hora', cuatro_horas: 'En 4 horas', manana: 'Mañana a las 8' } as const;
export type CuandoSeMira = keyof typeof CUANDO_SE_MIRA;

export type AlcanceDeLugar = 'lugar' | 'departamento' | 'todo';

const revisar = z.enum(Object.keys(CUANDO_SE_MIRA) as [CuandoSeMira, ...CuandoSeMira[]]);
/** Sin código es como con uno que no es: 403, no datos inválidos. */
const codigo = z.string().max(20).default('');
const clave = z.string().regex(/^[a-z0-9_-]{1,100}$/);

export const FrenarLugarSchema = z
  .object({
    alcance: z.enum(['lugar', 'departamento', 'todo']),
    clave,
    causa: z.enum(Object.keys(POR_QUE_SE_FRENA_UN_LUGAR) as [PorQueSeFrenaUnLugar, ...PorQueSeFrenaUnLugar[]]),
    /** Solo con «Otro motivo». Lo leen vecinos y comercios. */
    motivo: motivo.max(200).optional(),
    revisar,
    codigo,
  })
  .strict()
  .refine((f) => (f.causa === 'otro') === (f.motivo !== undefined), { message: 'el motivo va solo con «otro»', path: ['motivo'] })
  .refine((f) => (f.alcance === 'todo') === (f.clave === 'todo'), { message: 'la clave no es de ese alcance', path: ['clave'] });

export const MirarloDespuesSchema = z.object({ revisar }).strict();
/** `probado`: hizo un pedido de prueba y llegó. */
export const SacarFrenoDeLugarSchema = z.object({ probado: z.literal(true), codigo }).strict();
export const DeQueLugarSchema = z.object({ lugar: clave });
