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

/** RFC-059 (#597, épica OBJE-CAMPUS #531): textos del Portal público —
 * fuente única editable por la DH (patrón OP-R1). El portal es la cara
 * institucional honesta: qué es, cómo funciona, qué cubre y qué NO, avisos
 * con fuente, y transparencia por referencia (jamás re-acredita). */

export const PORTAL_COMO_FUNCIONA =
  'La plataforma trabaja con estados honestos: lo que aún no tiene fuente verificada se muestra como "sin dato", nunca como cero. Cada capa, dato y aviso declara su fuente y su fecha; cuando algo no está relevado, la brecha se ve — no se estima.';

export interface VacioDeclaradoPortal {
  modulo: string;
  cubre: string;
  noCubre: string;
}

export const PORTAL_VACIOS: readonly VacioDeclaradoPortal[] = [
  {
    modulo: 'Reportes del territorio',
    cubre: 'testimonios vecinales que el nodo corrobora (corroborada no es verificado: la fuente se lee)',
    noCubre: 'emergencias: para eso están los canales oficiales de siempre',
  },
  {
    modulo: 'Cartografía',
    cubre: 'capas con fuente declarada y estado de cada punto',
    noCubre: 'catastro oficial ni límites jurídicos',
  },
  {
    modulo: 'Mercado de Proximidad',
    cubre: 'fichas declaradas de comercios del nodo con su estado de habilitación',
    noCubre: 'precios ni stock en tiempo real',
  },
  {
    modulo: 'Salud urbana',
    cubre: 'agregados oficiales del departamento (conteos publicados)',
    noCubre: 'ninguna persona ni caso individual (la salud individual es confidencial)',
  },
  {
    modulo: 'Comunicación',
    cubre: 'avisos con fuente y fecha, y el desmentido también se publica con fuente',
    noCubre: 'el reemplazo del sistema de alerta oficial',
  },
  {
    modulo: 'Convenios y vinculación',
    cubre: 'los instrumentos públicos y los enlaces a las fuentes institucionales',
    noCubre: 'datos personales de contrapartes',
  },
];

export const PORTAL_TRANSPARENCIA =
  'El registro completo de aterrizajes, reglas y decisiones queda público en la capa de Transparencia de esta plataforma y en el documento de evidencia del proyecto (docs/EVIDENCIA.md). El portal lo referencia: no lo re-acredita.';

export const PORTAL_REPUTACION =
  'La plataforma no usa estrellas, calificaciones ni rankings: ni para personas, ni para instituciones, ni para sí misma. Su reputación es su trazabilidad pública: evidencia, sellos y compuertas que cualquiera puede verificar.';
