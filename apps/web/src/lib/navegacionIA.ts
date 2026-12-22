/**
 * DELocalSoy.AR — IA de navegación REF-R3 (#636) + carcasa #945 (DH 2026-12-09)
 * Hash-routing del patrón #nodo/:key y #nodo/:key/:sub (sin router nuevo, sin dependencias).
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
// WP-0.6·2 (H-2): la misma forma acepta el subnodo opcional — UN SOLO parseo
// (rutaNodoDesdeHash) para el destino y para la ruta territorial de App.
const RE_NODO = /^#nodo\/([a-z0-9_-]+)(?:\/([a-z0-9_-]+))?$/;
// Enlaces a una ficha concreta (F5 de docs/pantallas/ESPECIFICACION_PANTALLAS_FALTANTES.md).
// El id es el del activo tal como lo entrega la API (mayúsculas posibles), acotado y sin barras.
const RE_COMERCIO = /^#comercio\/([A-Za-z0-9_-]{1,64})$/;
const RE_LUGAR = /^#lugar\/([A-Za-z0-9_-]{1,64})$/;

/**
 * Parseo estricto del hash a destino:
 * - '' o '#' → 'inicio' (el producto abre sin hash, EV-075/#540).
 * - '#inicio'/'#mapa'/'#preguntar'/'#mas'/'#portal' → destino de la barra.
 * - '#reportar' → la acción primaria (vista real, no ítem de la barra).
 * - '#lab' → 'lab' (Transparencia, guard isLabRoute #541).
 * - '#nodo/:key' o '#nodo/:key/:sub' → 'mapa' (el itinerario del nodo es superficie del
 *   destino Mapa, IT-R5; WP-0.6·2: el subnodo se valida contra el catálogo en App).
 * - cualquier otro hash (#demo, anclas internas, mayúsculas, malformadas) → null:
 *   el destino NO cambia.
 */
export function destinoDesdeHash(hash: string): DestinoIA | null {
  if (hash === '' || hash === '#') return 'inicio';
  if (RE_DESTINO.test(hash)) return hash.slice(1) as DestinoIA;
  if (RE_NODO.test(hash)) return 'mapa';
  if (RE_COMERCIO.test(hash)) return 'mas'; // la vitrina de comercios vive en Más
  if (RE_LUGAR.test(hash)) return 'portal'; // la ficha de lugar vive en el Portal
  return null;
}

/**
 * Ruta territorial de «#nodo/:clave» o «#nodo/:clave/:sub» (WP-0.6·2, H-2):
 * UN SOLO PARSEO — la misma RE_NODO decide el destino y alimenta la ruta de
 * App. La existencia de la clave y del subnodo se valida contra el directorio
 * vivo y el catálogo en App; este módulo jamás asume vocabulario (R15).
 */
export interface RutaNodoHash {
  nodo: string;
  sub: string | null;
}

/** Ruta {nodo, sub} del hash, o null si el hash no es una ruta de nodo. */
export function rutaNodoDesdeHash(hash: string | null | undefined): RutaNodoHash | null {
  if (typeof hash !== 'string' || hash.length === 0) {
    return null;
  }
  const m = RE_NODO.exec(hash);
  return m === null ? null : { nodo: m[1], sub: m[2] ?? null };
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

/** Id de comercio de un hash «#comercio/:id», o null si el hash no es de ese tipo. */
export function comercioIdDesdeHash(hash: string): string | null {
  const m = RE_COMERCIO.exec(hash);
  return m === null ? null : m[1];
}

/** Id de lugar de un hash «#lugar/:id», o null si el hash no es de ese tipo. */
export function lugarIdDesdeHash(hash: string): string | null {
  const m = RE_LUGAR.exec(hash);
  return m === null ? null : m[1];
}

/** Enlace a la ficha de un comercio. El id se acota igual que al leerlo. */
export function hashDeComercio(id: string): string | null {
  return /^[A-Za-z0-9_-]{1,64}$/.test(id) ? '#comercio/' + id : null;
}

/** Enlace a la ficha de un lugar. */
export function hashDeLugar(id: string): string | null {
  return /^[A-Za-z0-9_-]{1,64}$/.test(id) ? '#lugar/' + id : null;
}
