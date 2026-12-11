/**
 * DELocalSoy.AR — IA de navegación REF-R3 (#636) + carcasa #945 (DH 2026-12-09)
 * Hash-routing del patrón #nodo/:key (sin router nuevo, sin dependencias).
 * Reglas vivas: parseo ESTRICTO — un hash no reconocido NUNCA cambia el
 * destino (R15: jamás asume); anti-ranking (los 5 destinos de la barra son
 * equivalentes, orden fijo, sin métrica ni comparación, R5/ADR-036);
 * Reportar es la acción primaria de la cabecera, no un sexto destino
 * equivalente (#945 / OP-R1). Los títulos son lenguaje humano (REF-R4).
 */

export type DestinoIA = 'inicio' | 'mapa' | 'reportar' | 'preguntar' | 'mas' | 'portal' | 'lab';

export interface DestinoIAInfo {
  id: DestinoIA;
  /** Hash canónico del destino ('' para Inicio: el producto abre sin hash). */
  hash: string;
  titulo: string;
  descripcion: string;
}

/* Los 5 destinos equivalentes de la barra, en orden fijo.
   Mismo orden que los mockups en main @ 2588b12 (Inicio, Mapa, Preguntar,
   Más, Portal). Reportar no está: es la acción primaria de TopBarHeader.
   Portal sigue en la barra: moverlo dentro de Más dejaría 4 pares y los
   mockups ya lo dibujan como quinto. #portal no se retira. */
export const DESTINOS_IA: readonly DestinoIAInfo[] = [
  { id: 'inicio', hash: '#inicio', titulo: 'Inicio', descripcion: 'qué es la plataforma y qué puedo hacer hoy' },
  { id: 'mapa', hash: '#mapa', titulo: 'Mapa', descripcion: 'cartografía del territorio, nodos e itinerarios' },
  { id: 'preguntar', hash: '#preguntar', titulo: 'Preguntar', descripcion: 'preguntar al nodo y leer la fuente' },
  { id: 'mas', hash: '#mas', titulo: 'Más', descripcion: 'módulos del nodo, observatorio y cuenta' },
  { id: 'portal', hash: '#portal', titulo: 'Portal', descripcion: 'la plataforma de cara pública: qué es, cómo funciona y qué NO cubre' },
] as const;

/** Acción primaria. No entra en DESTINOS_IA (no es par de la barra). */
export const ACCION_PRIMARIA: DestinoIAInfo = {
  id: 'reportar',
  hash: '#reportar',
  titulo: 'Reportar',
  descripcion: 'contar un hecho observable del territorio',
};

const RE_DESTINO = /^#(inicio|mapa|reportar|preguntar|mas|portal|lab)$/;
const RE_NODO = /^#nodo\/([a-z0-9_-]+)$/;

/**
 * Parseo estricto del hash a destino:
 * - '' o '#' → 'inicio' (el producto abre sin hash, EV-075/#540).
 * - '#inicio'/'#mapa'/'#preguntar'/'#mas'/'#portal' → destino de la barra.
 * - '#reportar' → la acción primaria (vista real, no ítem de la barra).
 * - '#lab' → 'lab' (Transparencia, guard isLabRoute #541).
 * - '#nodo/:key' → 'mapa' (el itinerario del nodo es superficie del destino Mapa, IT-R5).
 * - cualquier otro hash (#demo, anclas internas, mayúsculas, malformadas) → null:
 *   el destino NO cambia.
 */
export function destinoDesdeHash(hash: string): DestinoIA | null {
  if (hash === '' || hash === '#') return 'inicio';
  if (RE_DESTINO.test(hash)) return hash.slice(1) as DestinoIA;
  if (RE_NODO.test(hash)) return 'mapa';
  return null;
}

/** Hash canónico del destino (aria-current, enlaces). */
export function hashDeDestino(d: DestinoIA): string {
  return '#' + d;
}

/** Título anunciado (región de estado). Reportar y Transparencia incluidos. */
export function tituloDeDestino(d: DestinoIA): string {
  if (d === 'lab') return 'Transparencia';
  if (d === ACCION_PRIMARIA.id) return ACCION_PRIMARIA.titulo;
  return DESTINOS_IA.find((item) => item.id === d)?.titulo ?? d;
}
