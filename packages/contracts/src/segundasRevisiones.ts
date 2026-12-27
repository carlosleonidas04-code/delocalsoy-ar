/** Pedir que otra persona mire una decisión, y contestarlo (5.13, parte B). */
import { z } from 'zod';

/** Lo que se decidió en contra de quien vende. Es lo que se puede pedir que miren de nuevo. */
export const QUE_SE_DECIDIO = {
  a_corregir: 'Hay que cambiarla',
  no_se_publica: 'No se publica',
  pausada: 'Quedó en pausa',
  sacada: 'Se sacó',
  /** Un comercio entero (parte C). */
  frenado: 'No puede publicar ni recibir pedidos',
} as const;
export type QueSeDecidio = keyof typeof QUE_SE_DECIDIO;

/** De dónde salió: del control de las ofertas, de un aviso de la gente o del freno de un comercio. */
export const DE_DONDE = ['oferta', 'aviso', 'freno'] as const;
export type DeDonde = (typeof DE_DONDE)[number];

/** Con las palabras de la pantalla, en su orden. */
export const POR_QUE_DE_NUEVO = {
  no_vieron: 'Hay algo que no vieron',
  datos_mal: 'Los datos están mal',
  no_corresponde: 'El motivo no corresponde a lo que publiqué',
} as const;
export type PorQueDeNuevo = keyof typeof POR_QUE_DE_NUEVO;

export const DIAS_PARA_PEDIRLA = 30;
/** De lunes a viernes. */
export const DIAS_PARA_CONTESTARLA = 5;

export const PedirRevisionSchema = z
  .object({
    de: z.enum(DE_DONDE),
    decision_id: z.string().min(1).max(64),
    /** La que tenía a la vista: si después se decidió otra cosa, 409. */
    decidida_en: z.string().datetime(),
    por_que: z.enum(Object.keys(POR_QUE_DE_NUEVO) as [PorQueDeNuevo, ...PorQueDeNuevo[]]),
    detalle: z.string().trim().min(10).max(500),
  })
  .strict();
export type PedirRevision = z.infer<typeof PedirRevisionSchema>;

export const ContestarRevisionSchema = z
  .object({
    resultado: z.enum(['cambio', 'igual']),
    /** Lo que tenía a la vista quien contesta: si cambió, 409. */
    visto: z.string().min(1).max(120),
    motivo: z.string().trim().min(10).max(500),
    sin_relacion: z.literal(true),
  })
  .strict();
export type ContestarRevision = z.infer<typeof ContestarRevisionSchema>;
