/**
 * El lugar que eligió la persona, en toda la plataforma (WP-2.16). Sin elegir,
 * las pantallas que necesitan un departamento arrancan en Capital, pero eso no
 * cuenta como una elección: ni la franja del Mapa ni Reportar la dan por hecha.
 */
import { useCallback, useEffect, useState } from 'react';
import { mismoLugar, type LugarElegido } from '../lib/lugarElegido';
import type { DestinoIA } from '../lib/navegacionIA';
import { useRutaProducto } from './useRutaProducto';

const DE_ARRANQUE: LugarElegido = { departamento: 'capital', lugar: null };
/** Pantallas que, sin lugar elegido, muestran los datos de Capital. */
const MUESTRAN_CAPITAL: readonly DestinoIA[] = ['inicio', 'preguntar', 'mas'];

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

export function useLugarElegido() {
  const [elegido, setElegido] = useState<LugarElegido | null>(null);
  const nodoKey = (elegido ?? DE_ARRANQUE).departamento;
  const ruta = useRutaProducto(nodoKey, false);
  const { deLaRuta } = ruta;

  const elegirLugar = useCallback(
    (nuevo: LugarElegido) => setElegido((antes) => (mismoLugar(antes, nuevo) ? antes : nuevo)),
    [],
  );
  /** Para quien solo sabe de departamentos: conserva el barrio si es el mismo. */
  const elegirNodo = useCallback(
    (departamento: string) =>
      setElegido((antes) => (antes?.departamento === departamento ? antes : { departamento, lugar: null })),
    [],
  );
  // Entrar por la dirección de un lugar también es elegirlo.
  useEffect(() => {
    if (deLaRuta !== null) elegirLugar(deLaRuta);
  }, [deLaRuta, elegirLugar]);

  return {
    ruta,
    nodoKey,
    elegido,
    aLaVista: lugarALaVista(ruta.destino, ruta.rutaNodoKey, deLaRuta, elegido),
    elegirLugar,
    elegirNodo,
  };
}
