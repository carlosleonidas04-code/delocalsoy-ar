/**
 * El lugar elegido, arriba de cada pantalla, y la hoja para cambiarlo (WP-2.16).
 * En el Mapa, elegir escribe la dirección del lugar (MONTAJE #962, EV-212); en
 * las demás pantallas se queda donde está: cambiar de lugar en medio de un
 * reporte no lo cierra.
 */
import { useRef, useState } from 'react';
import type { RutaProducto } from '../hooks/useRutaProducto';
import { hashDeLugar, type LugarElegido } from '../lib/lugarElegido';
import { FranjaLugar, MigasTerritoriales } from './MigasTerritoriales';
import { SelectorLugar } from './SelectorLugar';

export function FranjaTerritorial({
  ruta,
  elegido,
  onElegir,
}: {
  ruta: RutaProducto;
  elegido: LugarElegido | null;
  onElegir: (elegido: LugarElegido) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const enMapa = ruta.destino === 'mapa';
  const Cabecera = enMapa ? MigasTerritoriales : FranjaLugar;

  return (
    <>
      <Cabecera elegido={elegido} botonCambiar={boton} onCambiar={() => setAbierto(true)} />
      {abierto && (
        <SelectorLugar
          elegido={elegido}
          onElegir={(nuevo) => {
            onElegir(nuevo);
            if (enMapa) window.location.hash = hashDeLugar(nuevo.departamento, nuevo.lugar?.slug);
          }}
          onCerrar={() => {
            setAbierto(false);
            boton.current?.focus();
          }}
        />
      )}
    </>
  );
}
