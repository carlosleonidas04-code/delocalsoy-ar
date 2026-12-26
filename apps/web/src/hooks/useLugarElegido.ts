/**
 * El lugar que eligió la persona, en toda la plataforma (WP-2.16). Sin elegir,
 * las pantallas que necesitan un departamento arrancan en Capital, pero eso no
 * cuenta como una elección: ni la franja del Mapa ni Reportar la dan por hecha.
 * Se recuerda en el teléfono; con cuenta, Mi lugar arranca en su zona (WP-3.2).
 */
import { useCallback, useEffect, useState } from 'react';
import { mismoLugar, type LugarElegido } from '../lib/lugarElegido';
import { SALIO_DE_LA_CUENTA, guardarLugar, leerLugarGuardado } from '../lib/lugarGuardado';
import type { DestinoIA } from '../lib/navegacionIA';
import { useRutaProducto } from './useRutaProducto';

const DE_ARRANQUE: LugarElegido = { departamento: 'capital', lugar: null };
/** Pantallas que, sin lugar elegido, muestran los datos de Capital. */
const MUESTRAN_CAPITAL: readonly DestinoIA[] = ['preguntar', 'mas'];

/** Lo que dice la franja: siempre de qué lugar habla la pantalla. */
export function lugarALaVista(
  destino: DestinoIA,
  rutaNodoKey: string | null,
  deLaRuta: LugarElegido | null,
  elegido: LugarElegido | null,
): LugarElegido | null {
  // Si la dirección nombra un lugar que no existe, no se muestra otro en su nombre (R15).
  if (rutaNodoKey !== null) return deLaRuta;
  return elegido ?? (MUESTRAN_CAPITAL.includes(destino) ? DE_ARRANQUE : null);
}

export interface Estado {
  elegido: LugarElegido | null;
  /** «visita»: lo eligió ahora, y le gana a la zona de su cuenta. */
  origen: 'guardado' | 'cuenta' | 'visita';
}

/**
 * Entrar por la dirección de un lugar también es elegirlo. Seguir mirando la
 * zona de la cuenta, no: si contara, quedaría guardada en el teléfono.
 */
export const alVisitar = (antes: Estado, nuevo: LugarElegido): Estado =>
  !mismoLugar(antes.elegido, nuevo)
    ? { elegido: nuevo, origen: 'visita' }
    : antes.origen === 'cuenta'
      ? antes
      : { elegido: antes.elegido, origen: 'visita' };

/** Al salir de la cuenta, su zona se va con ella, haya llegado como haya llegado. */
export const esLaZonaQueSale = ({ elegido, origen }: Estado, zona: string | null): boolean =>
  origen === 'cuenta' || (zona !== null && elegido?.lugar?.clave === zona);

export function useLugarElegido() {
  const [{ elegido, origen }, setEstado] = useState<Estado>(() => ({ elegido: leerLugarGuardado(), origen: 'guardado' }));
  const nodoKey = (elegido ?? DE_ARRANQUE).departamento;
  const ruta = useRutaProducto(nodoKey, false);
  const { deLaRuta } = ruta;

  const elegirLugar = useCallback(
    (nuevo: LugarElegido) =>
      setEstado((antes) => ({ elegido: mismoLugar(antes.elegido, nuevo) ? antes.elegido : nuevo, origen: 'visita' })),
    [],
  );
  /** Para quien solo sabe de departamentos: conserva el barrio si es el mismo. */
  const elegirNodo = useCallback(
    (departamento: string) =>
      setEstado(({ elegido: antes }) => ({
        elegido: antes?.departamento === departamento ? antes : { departamento, lugar: null },
        origen: 'visita',
      })),
    [],
  );
  useEffect(() => {
    if (deLaRuta !== null) setEstado((antes) => alVisitar(antes, deLaRuta));
  }, [deLaRuta]);
  useEffect(() => {
    if (origen === 'visita') guardarLugar(elegido);
  }, [elegido, origen]);

  const usarZona = useCallback(
    (zona: LugarElegido) => setEstado((antes) => (antes.origen === 'visita' ? antes : { elegido: zona, origen: 'cuenta' })),
    [],
  );
  /** El lugar guardado ya no existe: se vuelve a empezar. */
  const olvidar = useCallback(() => {
    guardarLugar(null);
    setEstado({ elegido: null, origen: 'guardado' });
  }, []);

  useEffect(() => {
    const alSalir = (e: Event) => {
      const zona = (e as CustomEvent<string | null>).detail;
      if (zona !== null && leerLugarGuardado()?.lugar?.clave === zona) guardarLugar(null);
      setEstado((antes) => (esLaZonaQueSale(antes, zona) ? { elegido: leerLugarGuardado(), origen: 'guardado' } : antes));
    };
    window.addEventListener(SALIO_DE_LA_CUENTA, alSalir);
    return () => window.removeEventListener(SALIO_DE_LA_CUENTA, alSalir);
  }, []);

  return {
    ruta,
    nodoKey,
    elegido,
    aLaVista: lugarALaVista(ruta.destino, ruta.rutaNodoKey ?? ruta.expediente?.clave ?? null, deLaRuta, elegido),
    elegirLugar,
    elegirNodo,
    miLugar: { origen, usarZona, olvidar },
  };
}

export type MiLugar = ReturnType<typeof useLugarElegido>['miLugar'];
