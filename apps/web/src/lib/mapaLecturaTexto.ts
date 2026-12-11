/**
 * DELocalSoy.AR — Textos de «El mapa en texto» en lenguaje de vecino
 * (slice 3 del rediseño del territorio; spec docs/pantallas/
 * ESPECIFICACION_PANTALLAS_TERRITORIO.md, criterio OP-R1 de la épica #724:
 * un extraño no ve ninguna sigla de ingeniería).
 *
 * Capa APARTE de TerritoriosMap y de STATUS_META (que son del mapa visual y
 * conservan sus etiquetas internas): esto es solo lo que lee el vecino.
 * Funciones PURAS (sin React, sin fetch), probables sin DOM.
 *
 * Reglas vivas: R5/ADR-036 (sin ranking entre nodos: el orden es el del
 * dataset) · R15 (lo que no hay se dice «sin dato», jamás se muestra como
 * cero; ningún estado desconocido muestra su código crudo) · WCAG 1.4.1
 * (el mapa en texto es el equivalente que no depende de ver el mapa).
 */

export const TITULO_MAPA_TEXTO = 'El mapa en texto';

export const INTRO_MAPA_TEXTO =
  'Lo mismo que muestra el mapa, escrito: cada nodo con sus capas y cuántos elementos tiene cada una. No hay ranking entre nodos, y lo que todavía no tiene datos dice «sin dato».';

export const MENSAJE_SIN_NODOS = 'Todavía no se cargó el directorio de nodos.';

export const TITULO_FUENTE_CAPAS = 'De dónde salen los datos de cada capa';

export const PIE_FUENTE_CAPAS =
  'Datos: modelo federado de la plataforma (lectura pública). Las capas y su clasificación salen de una única fuente.';

export const FUENTE_CAPA_VECINO = 'Fuente: modelo federado de la plataforma (lectura pública)';

export const UNIDAD_ELEMENTOS = 'elementos';

export const NOTA_CAPA_EN_ESTUDIO =
  'Capa en estudio: es una hipótesis de trabajo, no un trazado oficial.';

const ETIQUETAS_CAPA: Record<string, string> = {
  assets: 'Activos del territorio',
  problems: 'Problemáticas',
  public_space: 'Espacio público',
  corredores: 'Corredores (en estudio)',
};

export function etiquetaCapaVecino(clave: string): string {
  return ETIQUETAS_CAPA[clave] ?? 'Otra capa';
}

const ETIQUETAS_ESTADO: Record<string, string> = {
  verified: 'verificados',
  community_validated: 'validados por la comunidad',
  pending: 'pendientes de validación',
  synthetic_demo: 'de ejemplo',
};

export interface CapaConteoTexto {
  total: number;
  porEstado: Partial<Record<string, number>>;
  estadoOtroCrudo: string[];
  ultimoQuarter: string | null;
}

/** Cobertura de una capa en una frase. Con total 0 declara la ausencia; los
 * estados que la plataforma no reconoce se cuentan «sin clasificar» y NUNCA
 * muestran su código crudo (R15 sin jerga). */
export function textoCoberturaCapa(c: CapaConteoTexto): string {
  if (c.total === 0) return 'todavía no hay datos cargados en esta capa';
  const partes: string[] = [];
  let sinClasificar = c.estadoOtroCrudo.length;
  for (const [estado, n] of Object.entries(c.porEstado)) {
    if (typeof n !== 'number') continue;
    const etiqueta = ETIQUETAS_ESTADO[estado];
    if (etiqueta === undefined) {
      if (c.estadoOtroCrudo.length === 0) sinClasificar += n;
      continue;
    }
    partes.push(n + ' ' + etiqueta);
  }
  if (sinClasificar > 0) partes.push('algunos sin clasificar');
  const corte = c.ultimoQuarter !== null && c.ultimoQuarter !== '' ? ' · último trimestre con datos: ' + c.ultimoQuarter : '';
  return partes.join(' · ') + corte;
}

export interface LineaCapaNodo {
  clave: string;
  etiqueta: string;
  texto: string;
}

/** Una línea por capa, en el orden fijo de las claves recibidas (jamás por
 * total: anti-ranking). Un nodo sin conteo dice «sin dato» en cada capa. */
export function lineasCapasNodo(
  porCapa: Record<string, { total: number } | undefined> | null,
  claves: readonly string[]
): LineaCapaNodo[] {
  return claves.map((clave) => {
    const c = porCapa === null ? undefined : porCapa[clave];
    return {
      clave,
      etiqueta: etiquetaCapaVecino(clave),
      texto: c === undefined ? 'sin dato' : String(c.total),
    };
  });
}

export function textoEnlaceNodo(nombre: string): string {
  return nombre.trim() === '' ? 'Ver los datos del nodo' : 'Ver los datos de ' + nombre;
}

/** Pie completo de una capa: fuente + cobertura (+ aviso si está en estudio). */
export function pieCapaVecino(cobertura: string, enEstudio: boolean): string {
  return FUENTE_CAPA_VECINO + ' · cobertura: ' + cobertura + (enEstudio ? ' · ' + NOTA_CAPA_EN_ESTUDIO : '');
}
