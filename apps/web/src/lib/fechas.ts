/** Fechas en palabras, con la hora de San Juan. */

/** «5 de noviembre de 2026», o null si no hay fecha. */
export function fechaLarga(fecha: string | null): string | null {
  const dia = fecha === null ? new Date(NaN) : new Date(fecha);
  return Number.isNaN(dia.getTime())
    ? null
    : dia.toLocaleDateString('es-AR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'America/Argentina/Buenos_Aires',
      });
}

/**
 * Una fecha sin hora («2026-11-30») es ese día en San Juan: leída como UTC
 * saldría el anterior. Un año suelto queda como está. Lo demás, null.
 */
export function fechaDelDato(fecha: string): string | null {
  if (/^\d{4}$/.test(fecha)) return fecha;
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fechaLarga(`${fecha}T12:00:00-03:00`) : null;
}

const FECHA_Y_HORA = new Intl.DateTimeFormat('es-AR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'America/Argentina/Buenos_Aires',
});

/** «19 dic 2026, 14:02», o null si no hay fecha. Se arma por partes: cada navegador la une distinto. */
export function fechaYHora(fecha: string): string | null {
  const momento = new Date(fecha);
  if (Number.isNaN(momento.getTime())) return null;
  const partes = new Map(FECHA_Y_HORA.formatToParts(momento).map(({ type, value }) => [type, value]));
  const mes = partes.get('month')?.replace('.', '');
  return `${partes.get('day')} ${mes} ${partes.get('year')}, ${partes.get('hour')}:${partes.get('minute')}`;
}

/** «19 dic 2026», o null si no hay fecha. */
export const fechaCorta = (fecha: string): string | null => fechaYHora(fecha)?.split(',')[0] ?? null;
