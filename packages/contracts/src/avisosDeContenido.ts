/** Avisar que algo publicado está mal, y qué se decide (5.13, parte B). */
import { z } from 'zod';

/** Lo que se puede avisar. Reportes y propuestas los suma el paquete de cada uno. */
export const OBJETOS_DE_AVISO = ['oferta', 'comercio'] as const;
export type ObjetoDeAviso = (typeof OBJETOS_DE_AVISO)[number];

/** Con las palabras de la pantalla, en su orden. */
export const QUE_TIENE = {
  datos_de_persona: 'Muestra datos de una persona',
  falso: 'Es falso o confunde',
  insulta: 'Insulta o discrimina',
  riesgo: 'Pone en riesgo a alguien',
  estafa: 'Es una estafa',
  no_se_vende: 'Vende algo que no se puede',
  repetido: 'Está repetido',
  otra: 'Otra cosa',
} as const;
export type QueTiene = keyof typeof QUE_TIENE;

/** Lo que puede hacer daño se mira primero. */
export const GRAVES: readonly QueTiene[] = ['datos_de_persona', 'riesgo', 'estafa'];

/** Para que avisar no sirva para apagar a la competencia (§8). */
export const LIMITES_DE_AVISO = {
  por_cuenta_y_dia: 5,
  por_ip_y_dia: 3,
  /** Publicaciones que los avisos de una cuenta sacan de la vista por día. */
  oculta_por_cuenta_y_dia: 3,
  /** Ofertas de un mismo comercio ocultas por avisos a la vez. */
  ocultas_por_comercio: 2,
} as const;

export const AvisoDeContenidoSchema = z
  .object({
    objeto_tipo: z.enum(OBJETOS_DE_AVISO),
    objeto_id: z.string().min(1).max(64),
    que_tiene: z.enum(Object.keys(QUE_TIENE) as [QueTiene, ...QueTiene[]]),
    detalle: z.string().trim().max(500).optional(),
  })
  .strict()
  .refine((a) => a.que_tiene !== 'otra' || (a.detalle ?? '').length >= 10, { message: 'falta contar qué pasa', path: ['detalle'] });
export type AvisoDeContenido = z.infer<typeof AvisoDeContenidoSchema>;

export const PaginaDeAvisosSchema = z.object({ pagina: z.coerce.number().int().min(1).max(10_000).default(1) });

export const DecisionDeAvisoSchema = z
  .object({
    accion: z.enum(['sacar', 'corregir', 'dejar']),
    /** Lo que tenía a la vista quien decide: si cambió, 409. */
    visto: z.string().min(1).max(120),
    motivo: z.string().trim().min(10).max(500),
    sin_relacion: z.literal(true),
  })
  .strict();
export type DecisionDeAviso = z.infer<typeof DecisionDeAvisoSchema>;
