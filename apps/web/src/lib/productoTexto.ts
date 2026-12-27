/**
 * DELocalSoy.AR — Textos de producto (OP-R1, épica #724).
 *
 * Fuente única de la redacción visible al vecino: aquí edita la DH el
 * lenguaje de producto. Criterio rector ratificado: un extraño no ve
 * ninguna sigla de ingeniería. La prueba productoSinJerga.test.ts y el
 * gate de CI guardan esta superficie contra regresiones.
 */

/** Pie de página de toda la interfaz. */
export const PIE_PRODUCTO =
  'DELocalSoy.AR · Plataforma territorial de San Juan · Datos con fuente declarada · No es una alerta oficial';

/** CTA primaria de la cabecera. */
export const CTA_REPORTAR = 'Reportar';

/**
 * Estados visibles del modelo federado (OP-R1: sin fallo silencioso, R5).
 * 'ok' no necesita mensaje: los datos hablan por sí mismos.
 */
export type EstadoModeloFederado =
  | 'cargando'
  | 'ok'
  | 'sin_datos'
  | 'error';

const MENSAJES_ESTADO_MODELO: Record<EstadoModeloFederado, string> = {
  // CARCASA-2 CA-R4 (#803, decisión DH 2026-12-06 4/4): «capas del mapa» en
  // lenguaje de vecino (el término interno queda en la traza de auditoría,
  // jamás en superficie) + «Reintentar» se ofrece en los 2 estados de fallo.
  cargando: 'Consultando las capas del mapa…',
  ok: 'Capas del mapa al día.',
  sin_datos: 'Las capas del mapa no están disponibles en este servidor.',
  error: 'No se pudo conectar con el servidor. Revisá tu conexión y probá de nuevo.',
};

export function textoEstadoModeloFederado(
  estado: EstadoModeloFederado,
  mensaje: string | null,
): string {
  return mensaje ?? MENSAJES_ESTADO_MODELO[estado];
}
