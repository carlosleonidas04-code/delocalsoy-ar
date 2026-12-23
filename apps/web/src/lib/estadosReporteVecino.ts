/**
 * DELocalSoy.AR — Vocabulario de estados del reporte ciudadano en lenguaje
 * de vecino (P0 del recorrido vecino, épica OPERATIVA #724; pantallas 5 y 6;
 * especificación ratificada por la DH 2026-12-08).
 *
 * Texto + glifo + color, donde el color NUNCA es la única señal (WCAG
 * 1.4.1): el glifo es decorativo (aria-hidden en el componente) y el texto
 * lleva el significado.
 *
 * Los estados son los del contrato (lib/artefactoA1.ts): received,
 * evaluating, in_progress, resolved y descartado. El color es el nombre de
 * la variable CSS del sistema de tokens (apps/web/src/styles/tokens.css,
 * canónico desde RFC-058) — este archivo jamás define colores. Nota de
 * auditoría Vibe: los tokens reales llevan sufijo -fg (--state-publicado-fg);
 * la tabla de la especificación P0 los nombraba sin el sufijo.
 *
 * R15 / null ≠ 0: un estado desconocido NUNCA se traduce ni se asume —
 * la función devuelve null y el componente declara «estado sin clasificar».
 */

export interface VozEstadoReporte {
  /** Estado crudo del contrato (no se muestra al vecino). */
  estado: string;
  /** Texto humano que lleva el significado. */
  texto: string;
  /** Glifo decorativo de progreso (● / ✕). */
  glifo: string;
  /** Nombre de la variable CSS de color en tokens.css (sin el prefijo --). */
  tokenColor: string;
}

export const VOCABULARIO_ESTADOS_REPORTE: ReadonlyArray<VozEstadoReporte> = [
  { estado: 'received', texto: 'Recibido', glifo: '●○○○', tokenColor: 'state-publicado-fg' },
  { estado: 'evaluating', texto: 'En evaluación', glifo: '●●○○', tokenColor: 'state-pendiente-fg' },
  { estado: 'in_progress', texto: 'En gestión', glifo: '●●●○', tokenColor: 'state-en-revision-fg' },
  { estado: 'resolved', texto: 'Resuelto', glifo: '●●●●', tokenColor: 'state-verificado-fg' },
  { estado: 'descartado', texto: 'No corresponde', glifo: '✕', tokenColor: 'state-rechazado-fg' },
] as const;

/** La voz del estado, o null si el estado no está en el vocabulario (R15:
 * jamás se traduce un estado que la plataforma no declaró). */
export function vozEstadoReporte(estado: string): VozEstadoReporte | null {
  const encontrado = VOCABULARIO_ESTADOS_REPORTE.find((v) => v.estado === estado);
  return encontrado ?? null;
}

const FORMATO_FECHA = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'long',
  timeZone: 'America/Argentina/San_Juan',
});

/** «22 de diciembre de 2026», en hora de San Juan. El contrato guarda la hora
 * UTC: desde las nueve de la noche, esa fecha ya es la del día siguiente. */
export function fechaReporte(iso: string): string {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? 'día sin dato' : FORMATO_FECHA.format(t);
}

/** Última justificación de la línea de tiempo (pantalla 6): la del último
 * movimiento; null si no hay transiciones o la justificación vino vacía
 * (sin dato ≠ texto vacío: se declara, no se inventa). */
export function ultimaJustificacion(
  transiciones: ReadonlyArray<{ justificacion: string }>
): string | null {
  if (transiciones.length === 0) return null;
  const ultima = transiciones[transiciones.length - 1].justificacion;
  const texto = typeof ultima === 'string' ? ultima.trim() : '';
  return texto === '' ? null : texto;
}
