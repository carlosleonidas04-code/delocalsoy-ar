/**
 * DELocalSoy.AR — Textos de producto (OP-R1, épica #724).
 *
 * Fuente única de la redacción visible al vecino: aquí edita la DH el
 * lenguaje de producto. Criterio rector ratificado: un extraño no ve
 * ninguna sigla de ingeniería. La prueba productoSinJerga.test.ts y el
 * gate de CI guardan esta superficie contra regresiones.
 */

/** Bloque «qué es» del destino Inicio (encima de InicioNodoPanel). */
export const QUE_ES_PLATAFORMA =
  'DELocalSoy.AR es la plataforma territorial de San Juan: vecinos y vecinas reportan lo que ven en su territorio, preguntan al nodo y consultan los datos con su fuente declarada. Hoy cubre Capital, Caucete e Iglesia.';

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
  cargando: 'Consultando el modelo federado…',
  ok: 'Modelo federado al día.',
  sin_datos: 'El modelo federado no está disponible en este servidor.',
  error: 'No se pudo consultar el modelo federado (error de red).',
};

export function textoEstadoModeloFederado(
  estado: EstadoModeloFederado,
  mensaje: string | null,
): string {
  return mensaje ?? MENSAJES_ESTADO_MODELO[estado];
}
