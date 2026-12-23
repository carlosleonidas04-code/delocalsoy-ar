/**
 * Ruta activa y sus derivados. La única escucha de «hashchange» vive acá
 * (WP-2.1, D-AR-8). WP-2.2: salió de App.tsx sin cambios de comportamiento.
 * - Un hash no reconocido NO cambia el destino (R15: jamás asume).
 * - La clave y el subnodo se validan contra el catálogo canónico (WP-0.6·2,
 *   H-2): si no existen se declara, nunca se muestra otro lugar en su nombre.
 * - WP-2.3a: los lugares se piden solo si la ruta nombra uno; mientras no
 *   llegan no se dice que falte.
 * - En el producto «#lab» lleva a lab.html (WP-2.4); en el laboratorio, no.
 */
import { useEffect, useState } from 'react';
import type { DestinoIA } from '../lib/navegacionIA';
import { NODO_CANONICO_SLUG } from '../lib/nodoSlugs';
import { useCatalogoLugares } from '../lib/catalogoLugares';
import type { NodoCanonicoId } from '../lib/departamentosNav';
import { resolverRuta, type RutaResuelta } from '../rutas';

const hashActual = () => (typeof window === 'undefined' ? '' : window.location.hash);

export function useRutaProducto(selectedNodeKey: string, modoLab: boolean) {
  const [ruta, setRuta] = useState<RutaResuelta | null>(() => resolverRuta(hashActual()));
  const [destino, setDestino] = useState<DestinoIA>(() => resolverRuta(hashActual())?.ruta.destino ?? 'inicio');

  useEffect(() => {
    const redirigirLab = () => {
      if (!modoLab && window.location.hash === '#lab') window.location.replace('lab.html');
    };
    const alCambiarHash = () => {
      const resuelta = resolverRuta(window.location.hash);
      setRuta(resuelta);
      if (resuelta !== null && resuelta.ruta.destino !== null) setDestino(resuelta.ruta.destino);
      redirigirLab();
    };
    redirigirLab();
    window.addEventListener('hashchange', alCambiarHash);
    return () => window.removeEventListener('hashchange', alCambiarHash);
  }, [modoLab]);

  const id = ruta?.ruta.id;
  const nodo = id === 'nodo' || id === 'subnodo' ? ruta!.parametros.nodo : null;
  const sub = id === 'subnodo' ? ruta!.parametros.sub : null;
  const canonico = nodo === null ? null : NODO_CANONICO_SLUG[nodo] ?? null;
  const pideLugar = canonico !== null && sub !== null;
  const lugares = useCatalogoLugares(pideLugar);
  const subnodo = pideLugar ? lugares.catalogo?.getSubnodosByNode(canonico).find((s) => s.slug === sub) ?? null : null;
  // Sin lugar en la ruta manda el nodo elegido; último recurso declarado: Capital.
  const canonicoActivo: NodoCanonicoId = canonico ?? NODO_CANONICO_SLUG[selectedNodeKey] ?? 'nodo-capital-san-juan';

  return {
    destino,
    setDestino,
    /** Clave de «#nodo/:clave», exista o no en el catálogo. */
    rutaNodoKey: nodo,
    canonicoActivo,
    /** Lo que marca la franja: null si la ruta pide un lugar que no existe. */
    canonicoEnFranja: nodo === null ? canonicoActivo : canonico,
    subnodoId: subnodo?.id ?? null,
    subInexistente: pideLugar && lugares.catalogo !== null && subnodo === null,
    /** La ruta nombra un lugar y la lista no se pudo descargar: volver a pedirla. */
    reintentarLugares: pideLugar && lugares.estado === 'falla' ? lugares.reintentar : null,
    comercioId: id === 'comercio' ? ruta!.parametros.id : null,
    lugarId: id === 'lugar' ? ruta!.parametros.id : null,
  };
}

export type RutaProducto = ReturnType<typeof useRutaProducto>;
