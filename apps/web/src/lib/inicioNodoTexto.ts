/**
 * DELocalSoy.AR — Textos de «Inicio del nodo» en lenguaje de vecino
 * (slice 1 del rediseño del territorio; spec docs/pantallas/
 * ESPECIFICACION_PANTALLAS_TERRITORIO.md, criterio OP-R1 de la épica #724:
 * un extraño no ve ninguna sigla de ingeniería).
 *
 * Funciones y constantes PURAS (sin React, sin fetch) para poder probarlas
 * en vitest sin DOM. Reglas vivas: R5 (todo fallo es visible, con salida) ·
 * R15 (la ausencia se dice «todavía no hay», jamás se muestra como cero ni
 * se estima).
 */

export type EstadoSuperficieNodo = 'cargando' | 'ok' | 'vacias' | 'noencontrado' | 'sinconexion';

export const MENSAJES_SUPERFICIE_NODO: Record<EstadoSuperficieNodo, string> = {
  cargando: 'Cargando los datos de tu nodo…',
  ok: '',
  vacias: 'Todavía no hay datos publicados para este nodo. Cuando los haya, van a aparecer acá con su fuente.',
  noencontrado: 'No encontramos este nodo. Elegilo de nuevo desde el Mapa.',
  sinconexion: 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo.',
};

/** Nombre mientras el directorio de nodos todavía no respondió (R15: se declara). */
export const NOMBRE_NODO_CARGANDO = 'Cargando tu nodo…';

/** Solo la falta de conexión se arregla reintentando: un nodo que no existe o
 * una lista vacía no cambian por volver a pedir. */
export function ofreceReintento(estado: EstadoSuperficieNodo): boolean {
  return estado === 'sinconexion';
}

/** Aviso de temas sin fuente cargada; null si no falta ninguno (no se muestra
 * un aviso vacío). La ausencia se dice, jamás se estima (R15). */
export function textoTemasSinFuente(cantidad: number): string | null {
  if (!Number.isFinite(cantidad) || cantidad <= 0) return null;
  const sujeto = cantidad === 1 ? 'Hay 1 tema que todavía no tiene' : 'Hay ' + cantidad + ' temas que todavía no tienen';
  return sujeto + ' fuente cargada: lo que falta se dice, no se estima.';
}

/** Pie de la sección de datos: fuente y fecha de corte, sin reglas internas. */
export function textoPieDatosNodo(fechaCorte: string | null): string {
  return fechaCorte === null || fechaCorte.trim() === ''
    ? 'Fuente: observatorio del nodo · sin fecha de corte declarada'
    : 'Fuente: observatorio del nodo · datos al ' + fechaCorte;
}

/** Enlace al detalle completo del nodo. */
export const TEXTO_VER_TODO_EL_NODO =
  'Ver todos los datos del nodo: mapa, reportes y fichas en un solo lugar.';
