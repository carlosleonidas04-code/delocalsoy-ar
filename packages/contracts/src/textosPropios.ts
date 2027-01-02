/** Lo que queda escrito al borrar la cuenta, si se pidió que una persona lo revise (8.4). */
import { z } from 'zod';

/** De lunes a viernes, como dice la pantalla. */
export const DIAS_PARA_REVISAR_TEXTOS = 5;

/** Dónde está escrito, con las palabras de la pantalla de quien revisa. */
export const DONDE_LO_ESCRIBIO = {
  reporte: 'Un reporte',
  alias_de_reporte: 'El nombre con que se firmó un reporte',
  respuesta_a_reporte: 'Una respuesta sobre un reporte',
  aporte_a_lugar: 'Algo que contó de un lugar',
  observacion_patrimonio: 'Cómo está un lugar del patrimonio',
  lugar: 'Un lugar o un comercio que sumó',
  horario: 'El horario de un comercio',
  oferta: 'Una oferta de un comercio',
  foto: 'Lo que dice la foto de una oferta',
  mural: 'Un mural que sumó',
  aviso_de_contenido: 'Un aviso de que algo estaba mal',
  aviso_de_mural: 'Un aviso sobre un mural',
  mensaje_a_comercio: 'Un mensaje a un comercio',
  pregunta: 'Una pregunta al asistente',
  oportunidad: 'Una oportunidad que propuso',
  organizacion: 'Una organización que sumó',
  referencia: 'Una referencia que sumó',
  conexion: 'Un vínculo entre organizaciones',
  decidir_juntos: 'Algo que escribió para decidir juntos',
  oferta_de_apoyo: 'Un apoyo que ofreció',
  voluntariado: 'Una convocatoria o una postulación de voluntariado',
  compra_conjunta: 'Una compra o una venta en conjunto',
  canje: 'Un lugar para canjear horas',
  alerta: 'Una alerta de la red de apoyo',
  otro: 'Otra cosa que escribió en la plataforma',
} as const;
export type DondeLoEscribio = keyof typeof DONDE_LO_ESCRIBIO;

export const PARTE_SACADA = '[dato sacado]';
export const TODO_SACADO = '[Texto sacado porque tenía datos de una persona]';

export const RevisarTextoSchema = z
  .object({
    /** El texto que tenía a la vista: si cambió, 409. */
    visto: z.string().min(1).max(64),
    que: z.enum(['nada', 'parte', 'todo']),
    /** Cada dato, tal como está escrito. */
    partes: z.array(z.string().trim().min(2).max(200)).max(10).default([]),
  })
  .strict()
  .refine((d) => (d.que === 'parte') === d.partes.length > 0, { path: ['partes'], message: 'hacen falta solo para sacar una parte' });
export type RevisarTexto = z.infer<typeof RevisarTextoSchema>;

/**
 * El mismo texto sin esos datos. Solo saca: nadie reescribe lo que dijo otra persona. Busca
 * palabras enteras, sin mirar mayúsculas: sacar «Ana» no toca «mañana».
 */
export function sacarDelTexto(texto: string, partes: readonly string[]): { texto: string; noEstan: string[] } {
  // Todas de una vez y la más larga primero: si no, una podría cortar a otra, o a lo que se puso en su lugar.
  const literal = (p: string) => p.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  const literales = [...partes].sort((a, b) => b.length - a.length).map(literal);
  // Sin mirar hacia atrás (?<…): los teléfonos viejos no lo entienden.
  const busca = (que: string) => new RegExp(`(^|[^\\p{L}\\p{N}])(?:${que})(?![\\p{L}\\p{N}])`, 'giu');
  const noEstan = partes.filter((p) => !busca(literal(p)).test(texto));
  if (literales.length === 0) return { texto, noEstan };
  return { texto: texto.replace(busca(literales.join('|')), (_todo, antes: string) => antes + PARTE_SACADA), noEstan };
}
