/** Las ofertas que esperan que las mire una persona, y qué se decide (5.13, parte A). */
import { z } from 'zod';

export type CausaDeFreno =
  | 'no_se_vende'
  /** Dice «sin TACC» o parecido y nadie lo comprobó. */
  | 'sin_comprobar'
  /** La cargó alguien que no es titular. */
  | 'otra_persona'
  /** Se editó con el comercio frenado: si no, se publica otra cosa sin cargarla. */
  | 'comercio_frenado'
  /** La pausó o la sacó la moderación, sin que el control la frenara. */
  | 'moderacion'
  /** Alguien avisó que tiene algo mal (parte B). */
  | 'avisada';

/** Con `a_corregir`, el turno es del comercio. */
export const FRENO_ABIERTO = ['espera', 'a_corregir'] as const;
/** La moderación la sacó de la vista: el titular no la vuelve a publicar. */
export const FUERA_POR_MODERACION = ['pausada', 'sacada'] as const;
export type EstadoDeFreno = (typeof FRENO_ABIERTO)[number] | (typeof FUERA_POR_MODERACION)[number] | 'corregida' | 'aprobada' | 'no_se_publica';

export const OfertasParaModerarSchema = z.object({
  ver: z.enum(['frenadas', 'publicadas']).default('frenadas'),
  q: z.string().trim().min(2).max(60).optional(),
  pagina: z.coerce.number().int().min(1).max(10_000).default(1),
});

const SIN_MOTIVO = ['publicar', 'volver_a_mostrar'];

export const DecisionDeOfertaSchema = z
  .object({
    accion: z.enum(['publicar', 'pedir_cambio', 'no_publicar', 'pausar', 'sacar', 'volver_a_mostrar']),
    /** Lo que tenía a la vista quien decide: si la oferta cambió, 409. */
    visto: z.string().min(1).max(120),
    motivo: z.string().trim().min(10).max(500).optional(),
    sin_relacion: z.literal(true),
  })
  .strict()
  .refine((d) => d.motivo !== undefined || SIN_MOTIVO.includes(d.accion), { message: 'falta el motivo', path: ['motivo'] });
export type DecisionDeOferta = z.infer<typeof DecisionDeOfertaSchema>;
