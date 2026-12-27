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
