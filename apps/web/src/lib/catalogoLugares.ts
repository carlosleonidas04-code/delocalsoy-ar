/**
 * DELocalSoy.AR — Los lugares de cada departamento, descargados aparte.
 *
 * WP-2.3a (Ola 2, ADR-094): el catálogo (más de 1.400 lugares) salió de la
 * primera descarga. Se pide una sola vez, cuando alguien abre el selector o
 * entra a la dirección de un lugar, y lo comparten todos los que lo usan.
 * La falla se declara y se puede reintentar: nunca se muestra una lista vacía
 * como si no hubiera lugares (R15).
 */
import { useEffect, useSyncExternalStore } from 'react';
import { resolverRuta } from '../rutas';

export type CatalogoLugares = typeof import('./nodosSubnodosCatalog');
export type ArbolLugares = typeof import('./arbolLugares');

export type EstadoCatalogo<T = CatalogoLugares> =
  | { estado: 'sin_pedir' | 'cargando' | 'falla'; catalogo: null }
  | { estado: 'listo'; catalogo: T };

export function crearCatalogoLugares<T>(
  descargar: () => Promise<T>,
  recargarPagina: () => void,
  sePuedeRecargar: () => boolean,
) {
  let actual: EstadoCatalogo<T> = { estado: 'sin_pedir', catalogo: null };
  let reintentos = 0;
  const oyentes = new Set<() => void>();
  const pasarA = (siguiente: EstadoCatalogo<T>) => {
    actual = siguiente;
    for (const avisar of [...oyentes]) avisar();
  };

  const pedir = async (): Promise<void> => {
    if (actual.estado === 'cargando' || actual.estado === 'listo') return;
    pasarA({ estado: 'cargando', catalogo: null });
    try {
      pasarA({ estado: 'listo', catalogo: await descargar() });
    } catch {
      pasarA({ estado: 'falla', catalogo: null });
    }
  };

  return {
    leer: () => actual,
    suscribir: (avisar: () => void) => {
      oyentes.add(avisar);
      return () => void oyentes.delete(avisar);
    },
    pedir,
    /** Como en las pantallas (WP-2.2): si ya se reintentó, recarga; Safari recuerda la falla hasta entonces. */
    reintentar: (): void => {
      if (reintentos > 0 && sePuedeRecargar()) {
        recargarPagina();
        return;
      }
      reintentos += 1;
      void pedir();
    },
  };
}

/**
 * Recargar borra lo que se esté escribiendo y el selector está en todas las
 * pantallas: solo se recarga con señal y en las que no tienen formularios.
 */
export function sePuedeRecargar(hash: string, haySenal: boolean): boolean {
  const destino = resolverRuta(hash)?.ruta.destino;
  return haySenal && (destino === 'inicio' || destino === 'mapa');
}

const recargar = () => window.location.reload();
const puedeRecargar = () => sePuedeRecargar(window.location.hash, navigator.onLine);

const lugares = crearCatalogoLugares<CatalogoLugares>(() => import('./nodosSubnodosCatalog'), recargar, puedeRecargar);
const arbol = crearCatalogoLugares<ArbolLugares>(() => import('./arbolLugares'), recargar, puedeRecargar);

/** Pide el catálogo sin esperar a que alguien lo muestre. */
export const pedirCatalogoLugares = lugares.pedir;
export const pedirArbolLugares = arbol.pedir;

function useDescarga<T>(
  descarga: ReturnType<typeof crearCatalogoLugares<T>>,
  haceFalta: boolean,
): EstadoCatalogo<T> & { reintentar: () => void } {
  const actual = useSyncExternalStore(descarga.suscribir, descarga.leer, descarga.leer);
  const sinPedir = actual.estado === 'sin_pedir';
  useEffect(() => {
    if (haceFalta && sinPedir) void descarga.pedir();
  }, [descarga, haceFalta, sinPedir]);
  return { ...actual, reintentar: descarga.reintentar };
}

/** El catálogo y su estado; lo descarga la primera vez que `hacenFalta` es verdadero. */
export const useCatalogoLugares = (hacenFalta: boolean) => useDescarga(lugares, hacenFalta);

/**
 * WP-2.16: los tres niveles y el buscador, para el selector y las direcciones.
 * Es una lista liviana: el catálogo entero (con sus fuentes) lo piden solo los
 * comercios.
 */
export const useArbolLugares = (haceFalta: boolean) => useDescarga(arbol, haceFalta);
