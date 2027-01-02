/**
 * DELocalSoy.AR — IA de navegación REF-R3 (#636) + carcasa #945 (DH 2026-12-09)
 * Hash-routing del patrón #nodo/:key y #nodo/:key/:sub (sin router nuevo, sin dependencias).
 * WP-2.1 (Ola 2, D-AR-8): los patrones viven en la tabla de rutas (rutas.ts);
 * este módulo conserva su API pública y delega en resolverRuta (sin duplicar
 * la forma del hash, H-2).
 * Reglas vivas: parseo ESTRICTO — un hash no reconocido NUNCA cambia el
 * destino (R15: jamás asume); anti-ranking (los 5 destinos de la barra son
 * equivalentes, orden fijo, sin métrica ni comparación, R5/ADR-036);
 * Reportar es la acción primaria de la cabecera, no un sexto destino
 * equivalente (#945 / OP-R1). Los títulos son lenguaje humano (REF-R4).
 */

import { resolverRuta } from '../rutas';

export type DestinoIA = 'inicio' | 'mapa' | 'reportar' | 'preguntar' | 'mas' | 'portal' | 'portalParte' | 'datos' | 'sellos' | 'comprobar' | 'gestion' | 'cargas' | 'titulares' | 'ofertas' | 'recuperarUnaCuenta' | 'frenarUnLugar' | 'avisosDeContenido' | 'cuidarPatrimonio' | 'publicarAviso' | 'referentes' | 'confirmo' | 'avisar' | 'bloquear' | 'decisiones' | 'esMio' | 'quienVende' | 'misDatos' | 'cuentaCobro' | 'pasar' | 'resumen' | 'miFicha' | 'miVidriera' | 'historial' | 'misOfertas' | 'cargarOferta' | 'promociones' | 'recibir' | 'cuenta' | 'recuperar' | 'correo' | 'comoSeVe' | 'ayuda' | 'bienvenida' | 'expediente' | 'sumarLugar' | 'lugarPublico' | 'reporte' | 'donde' | 'murales' | 'mural' | 'sumarMural' | 'esMiMural' | 'avisarMural' | 'misMurales' | 'comprobarMurales' | 'adopcion' | 'textosPropios' | 'mercado' | 'vidriera' | 'rubros' | 'oficios' | 'comercio' | 'lab';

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
  { id: 'inicio', hash: '#inicio', titulo: 'Inicio', descripcion: 'tu lugar de un vistazo y qué podés hacer hoy' },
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

/** Pantallas que se abren desde Más y no tienen lugar propio en la barra (WP-2.10). */
const DENTRO_DE_MAS: Partial<Record<DestinoIA, string>> = {
  datos: 'Datos abiertos',
  sellos: 'Libro de sellos',
  comprobar: 'Comprobar un registro',
  gestion: 'Gestión',
  cargas: 'Cargas de datos',
  titulares: 'Comprobar titulares',
  ofertas: 'Ofertas frenadas',
  recuperarUnaCuenta: 'Recuperar una cuenta',
  frenarUnLugar: 'Frenar los pedidos de un lugar',
  avisosDeContenido: 'Avisos y segundas revisiones',
  cuidarPatrimonio: 'Cuidar el patrimonio',
  publicarAviso: 'Publicar un aviso',
  referentes: 'Referentes',
  adopcion: 'Panel de adopción',
  textosPropios: 'Textos para revisar',
  confirmo: 'Lo que confirmo',
  avisar: 'Avisar que algo está mal',
  bloquear: 'Bloquear',
  decisiones: 'Qué se decidió sobre lo tuyo',
  mercado: 'Mercado',
  vidriera: 'La vidriera',
  rubros: 'Los rubros',
  oficios: 'Oficios y servicios',
  comercio: 'Un comercio',
  esMio: 'Es mi comercio',
  quienVende: 'Datos de quien vende',
  misDatos: 'Mis datos de quien vende',
  cuentaCobro: 'Mi cuenta para cobrar',
  pasar: 'Pasarlo a otra persona',
  resumen: 'Mi comercio',
  miFicha: 'Mi ficha',
  miVidriera: 'Mi vidriera',
  historial: 'Historial de la ficha',
  misOfertas: 'Mis ofertas',
  cargarOferta: 'Cargar una oferta',
  promociones: 'Promociones',
  recibir: 'Recibir un comercio',
  comprobarMurales: 'Comprobar murales y artistas',
  misMurales: 'Mis murales',
  cuenta: 'Mi cuenta',
  recuperar: 'Recuperar la contraseña',
  correo: 'Tu correo',
  comoSeVe: 'Cómo se ve',
  ayuda: 'Ayuda',
  bienvenida: 'Bienvenida',
};

/** Las del lugar (WP-3.2) se abren desde Inicio y desde el Portal. */
const DE_UN_LUGAR: Partial<Record<DestinoIA, { barra: DestinoIA; titulo: string }>> = {
  expediente: { barra: 'inicio', titulo: 'La ficha del lugar' },
  sumarLugar: { barra: 'inicio', titulo: 'Sumar un lugar que falta' },
  lugarPublico: { barra: 'inicio', titulo: 'Un lugar público' },
  murales: { barra: 'inicio', titulo: 'Murales y arte' },
  mural: { barra: 'inicio', titulo: 'Un mural' },
  sumarMural: { barra: 'inicio', titulo: 'Sumar un mural' },
  esMiMural: { barra: 'inicio', titulo: 'Es mi mural' },
  avisarMural: { barra: 'inicio', titulo: 'Avisar que algo está mal' },
  reporte: { barra: 'inicio', titulo: 'El reporte' },
  portalParte: { barra: 'portal', titulo: 'Portal' },
  donde: { barra: 'portal', titulo: 'Dónde está la plataforma' },
};

/** El destino de la barra que queda marcado: el de una pantalla de adentro es la que la contiene. */
export function destinoEnBarra(d: DestinoIA): DestinoIA {
  const deUnLugar = DE_UN_LUGAR[d];
  if (deUnLugar !== undefined) return deUnLugar.barra;
  return DENTRO_DE_MAS[d] === undefined ? d : 'mas';
}

// WP-2.1 (Ola 2, D-AR-8): los cuatro patrones (RE_DESTINO, RE_NODO, RE_COMERCIO,
// RE_LUGAR) pasan a la tabla de rutas (rutas.ts) — un solo lugar define la
// forma del hash (H-2) y este módulo solo delega en resolverRuta.

/**
 * Parseo estricto del hash a destino:
 * - '' o '#' → 'inicio' (el producto abre sin hash, EV-075/#540).
 * - '#inicio'/'#mapa'/'#preguntar'/'#mas'/'#portal' → destino de la barra.
 * - '#/portal/…' y '#lugar/:id' → 'portalParte', una pantalla del Portal (WP-3.7).
 * - '#reportar' → la acción primaria (vista real, no ítem de la barra).
 * - '#/datos' → 'datos' y '#/datos/auditoria' → 'sellos' (WP-2.10 y WP-2.11; en la barra se marca Más).
 * - '#/comprobar', con '/codigo', '/huella' o '/registro' → 'comprobar' (WP-2.18; en la barra se marca Más).
 * - '#/gestion' → 'gestion' (WP-2.12, solo para quienes moderan; en la barra se marca Más).
 * - '#/gestion/fuentes' → 'cargas' (WP-2.13, se abre desde Gestión; en la barra se marca Más).
 * - '#/gestion/titulares' → 'titulares', '#/comercio/:id/es-mio' → 'esMio',
 *   '#/comercio/:id/quien-vende' → 'quienVende', '#/mi/comercio/:id/datos' → 'misDatos',
 *   '#/mi/comercio/:id/cobro' → 'cuentaCobro', '#/mi/comercio/:id/pasar' → 'pasar'
 *   y '#/mi/recibir-comercio' → 'recibir' (5.7, partes C a E; en la barra se marca Más).
 * - '#/mercado' → 'mercado', con '/ofertas' o '/comercios' → 'vidriera', '/rubros' → 'rubros' y '/oficios' → 'oficios';
 *   '#comercio/:id' → 'comercio' (5.10, parte B; en la barra se marca Más).
 * - '#/mi/comercio/:id' → 'resumen', '#/mi/comercio/:id/ficha' → 'miFicha', '…/vidriera' → 'miVidriera' y
 *   '#/comercio/:id/historial' → 'historial' (5.8, parte D; en la barra se marca Más).
 * - '#/mi/comercio/:id/ofertas' → 'misOfertas', y con '/nueva', '/borrador/:id' o '/editar/:id' →
 *   'cargarOferta'; '#/mi/comercio/:id/promociones' (y '/nueva') → 'promociones' (5.8; en la barra se marca Más).
 * - '#/gestion/cuentas' → 'recuperarUnaCuenta' (8.1, solo administración).
 * - '#/gestion/frenar-un-lugar' → 'frenarUnLugar' (5.13, solo administración).
 * - '#/gestion/ofertas' → 'ofertas' (5.13, se abre desde Gestión; en la barra se marca Más).
 * - '#/gestion/patrimonio' (y '/:id') → 'cuidarPatrimonio'; '#/gestion/publicar-aviso' → 'publicarAviso' (WP-3.7).
 * - '#/gestion/referentes' → 'referentes'; '#/mi/confirmo' → 'confirmo' (WP-3.9).
 * - '#/gestion/textos' → 'textosPropios' (8.4, se abre desde Gestión; en la barra se marca Más).
 * - '#/gestion/avisos' → 'avisosDeContenido', y '#/avisar' o '#/avisar/oferta|comercio/:id' →
 *   'avisar', y '#/mi/decisiones' → 'decisiones' (5.13, parte B; en la barra se marca Más).
 * - '#/comercio/:id/bloquear', '#/mi/bloqueados', '#/mi/comercio/:id/bloquear/:mensaje' y
 *   '#/mi/comercio/:id/bloqueados' → 'bloquear' (5.13, parte D; en la barra se marca Más).
 * - '#/mi' → 'cuenta' (WP-2.9, Mi cuenta; en la barra se marca Más), y su
 *   bloque '#/mi/reportes' (WP-2.15); '#/mi/segundo-paso', '#/mi/corregir' y '#/mi/borrar' son pantallas suyas (WP-8.1 y 8.4).
 * - '#/recuperar' y '#/clave-nueva/:enlace' → 'recuperar', y '#/correo/confirmar|cambiar/:enlace' → 'correo' (WP-8.2 y 8.3; en la barra se marca Más).
 * - '#/como-se-ve', '#/ayuda' y '#/bienvenida' (WP-2.17; en la barra se marca Más).
 * - '#/territorio' → 'donde' y '#/territorio/:clave', con '/hay', '/pasa' o '/cuida' → 'expediente' (WP-3.2).
 * - '#/senal/:id' → 'reporte', el detalle de un reporte (WP-3.5).
 * - '#/murales/:clave' → 'murales', con '/sumar' → 'sumarMural' y con '/es-mio' → 'esMiMural'; '#/mural/:id' → 'mural',
 *   con '/es-mio' → 'esMiMural' y con '/avisar' → 'avisarMural'; '#/mi/murales' (y '/:id') → 'misMurales' y
 *   '#/gestion/murales' → 'comprobarMurales' (WP-3.10).
 * - '#lab' → 'lab' (Transparencia, guard isLabRoute #541).
 * - '#nodo/:key' o '#nodo/:key/:sub' → 'mapa' (el itinerario del nodo es superficie del
 *   destino Mapa, IT-R5; WP-0.6·2: el subnodo se valida contra el catálogo en App).
 * - cualquier otro hash (#demo, anclas internas, mayúsculas, malformadas) → null:
 *   el destino NO cambia.
 *
 * WP-2.1: delega en resolverRuta (rutas.ts), sin lógica propia.
 */
export function destinoDesdeHash(hash: string): DestinoIA | null {
  return resolverRuta(hash)?.ruta.destino ?? null;
}

/**
 * Ruta territorial de «#nodo/:clave» o «#nodo/:clave/:sub» (WP-0.6·2, H-2):
 * UN SOLO PARSEO — la misma tabla de rutas decide el destino y alimenta la
 * ruta de App. La existencia de la clave y del subnodo se valida contra el directorio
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
  const resuelta = resolverRuta(hash);
  if (resuelta === null) return null;
  if (resuelta.ruta.id === 'nodo') return { nodo: resuelta.parametros.nodo, sub: null };
  if (resuelta.ruta.id === 'subnodo') {
    return { nodo: resuelta.parametros.nodo, sub: resuelta.parametros.sub };
  }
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
  return DENTRO_DE_MAS[d] ?? DE_UN_LUGAR[d]?.titulo ?? DESTINOS_IA.find((item) => item.id === d)?.titulo ?? d;
}

/** Id de comercio de un hash «#comercio/:id», o null si el hash no es de ese tipo. */
export function comercioIdDesdeHash(hash: string): string | null {
  const resuelta = resolverRuta(hash);
  return resuelta !== null && resuelta.ruta.id === 'comercio' ? resuelta.parametros.id : null;
}

/** Id de lugar de un hash «#lugar/:id», o null si el hash no es de ese tipo. */
export function lugarIdDesdeHash(hash: string): string | null {
  const resuelta = resolverRuta(hash);
  return resuelta !== null && resuelta.ruta.id === 'lugar' ? resuelta.parametros.id : null;
}

/** Enlace a la ficha de un comercio. El id se acota igual que al leerlo. */
export function hashDeComercio(id: string): string | null {
  return /^[A-Za-z0-9_-]{1,64}$/.test(id) ? '#comercio/' + id : null;
}

/** Enlace a la ficha de un lugar. */
export function hashDeLugar(id: string): string | null {
  return /^[A-Za-z0-9_-]{1,64}$/.test(id) ? '#lugar/' + id : null;
}
