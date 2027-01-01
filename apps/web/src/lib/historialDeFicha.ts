/**
 * El historial de una ficha (5.8, parte D): qué cambió y cuándo, y el motivo de
 * lo que decidió la moderación. Ningún renglón dice quién lo hizo: el servidor no
 * lo manda y acá solo se lee lo que dice el contrato.
 */
import { ComercioHistorialEntradaSchema, type CampoDeLaFicha, type ComercioHistorialEntrada } from '@delocalsoy/contracts';
import { etiquetaHabilitacionVecino } from './comerciosVitrinaTexto';
import { leerCuerpo } from './lectura';
import { precio } from './ofertasFrenadas';
import { fecha } from './promociones';
import { leerFicha } from './titulares';

export type { ComercioHistorialEntrada };

export const hashHistorial = (comercioId: string): string => `#/comercio/${encodeURIComponent(comercioId)}/historial`;
/** Los que manda el servidor como mucho: los más nuevos. */
export const TOPE_DEL_HISTORIAL = 200;

/** Una entrada que no se entiende no se muestra. */
export const leerEntradas = (crudas: unknown): ComercioHistorialEntrada[] =>
  (Array.isArray(crudas) ? crudas : []).flatMap((cruda) => {
    const r = ComercioHistorialEntradaSchema.safeParse(cruda);
    return r.success ? [r.data] : [];
  });

export interface HistorialDeFicha {
  titulo: string;
  /** Del cambio más nuevo al más viejo. */
  entradas: ComercioHistorialEntrada[];
  recortado: boolean;
}
export async function leerHistorial(id: string): Promise<HistorialDeFicha> {
  const [{ titulo }, { data }] = await Promise.all([
    leerFicha(id),
    leerCuerpo<{ data: unknown[] }>(`/api/comercios/${encodeURIComponent(id)}/historial`, ['data']),
  ]);
  return { titulo, entradas: leerEntradas(data).reverse(), recortado: data.length >= TOPE_DEL_HISTORIAL };
}

const ESTADO: Record<string, string> = { propuesto: 'propuesta', aprobado: 'publicada', rechazado: 'rechazada', archivado: 'archivada' };
const CAMPO: Record<CampoDeLaFicha, string> = {
  descripcion: 'qué hace',
  horario: 'el horario',
  venta_directa: 'si vende en el local',
  delivery: 'si hace envíos',
  pagos: 'las formas de pago',
  accesibilidad: 'si puede entrar una silla de ruedas',
  feria_espacio_publico: 'en qué feria está',
  local_a_la_calle: 'si tiene local a la calle',
};
const nombrada = (oferta: string | null): string => (oferta === null ? 'Una oferta que hoy no se ve.' : `${oferta}.`);

/** Qué pasó, y el detalle o el motivo si hay. */
export function enElHistorial(e: ComercioHistorialEntrada): { que: string; detalle: string | null } {
  const con = (que: string, detalle: string | null = null) => ({ que, detalle: detalle?.trim() || null });
  switch (e.type) {
    case 'comercio.ingestado':
      return con('Alguien sumó el comercio');
    case 'comercio.estado_cambiado':
      return e.estado_nuevo === 'aprobado'
        ? con('Se publicó la ficha', e.justificacion)
        : con(`La ficha pasó a estar ${ESTADO[e.estado_nuevo] ?? 'en otro estado'}`, e.justificacion);
    case 'comercio.titularidad_reclamada':
      return con('El reclamo quedó en revisión', 'Alguien dijo que el comercio es suyo.');
    case 'comercio.titularidad_verificada':
      return con('Se confirmó quién es titular', e.motivo);
    case 'comercio.titularidad_rechazada':
      return con('No se confirmó quién es titular', e.motivo);
    case 'comercio.titularidad_desistida':
      return con('Se dejó el reclamo');
    case 'comercio.titular_cambiado':
      return con('Cambió el titular', 'Lo comprobó la moderación.');
    case 'comercio.titular_dejado':
      return con('Quien era titular lo dejó', 'Las ofertas que tenía dejaron de verse.');
    case 'comercio.vidriera':
      return con('El comercio cambió su vidriera');
    case 'comercio.habilitacion_actualizada':
      return con(e.estado_nuevo === 'verificada' ? 'Se comprobó la habilitación' : `Cambió la habilitación: ${etiquetaHabilitacionVecino(e.estado_nuevo).toLowerCase()}`, e.justificacion);
    case 'comercio.atributos_editados':
      return con('El comercio cambió su ficha', e.campos === undefined || e.campos.length === 0 ? null : `Cambió ${e.campos.map((c) => CAMPO[c]).join(', ').replace(/, ([^,]*)$/, ' y $1')}.`);
    case 'comercio.promocion': {
      if (e.accion === 'apagada') return con('Se apagó una promoción', nombrada(e.oferta));
      const promo = e.forma === 'precio' ? `de ${precio(e.precio_antes_centavos)} a ${precio(e.precio_centavos)}` : `llevás ${e.lleva} y pagás ${e.paga}`;
      return con('Se puso una promoción', `${e.oferta ?? 'Una oferta que hoy no se ve'}: ${promo}, del ${fecha(e.desde)} al ${fecha(e.hasta)}.`);
    }
    case 'producto.publicado':
      return con('Se publicó una oferta', nombrada(e.oferta));
    case 'producto.estado_cambiado':
      return con(e.estado === 'aprobado' ? 'Volvió a verse una oferta' : 'Se retiró una oferta', e.motivo === null ? nombrada(e.oferta) : `${nombrada(e.oferta)} Motivo: ${e.motivo}`);
  }
}
