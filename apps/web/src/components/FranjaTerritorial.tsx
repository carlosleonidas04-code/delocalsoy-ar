/**
 * El lugar elegido, arriba de cada pantalla, y la hoja para cambiarlo (WP-2.16).
 * En el Mapa, elegir escribe la dirección del lugar (MONTAJE #962, EV-212); en
 * la ficha de un lugar abre la del lugar nuevo (WP-3.2); en las demás pantallas
 * se queda donde está: cambiar de lugar en medio de un
 * reporte no lo cierra.
 */
import { useRef } from 'react';
import type { RutaProducto } from '../hooks/useRutaProducto';
import { claveDe, hashDeExpediente, hashDeLugar, type LugarElegido } from '../lib/lugarElegido';
import { FranjaLugar, MigasTerritoriales } from './MigasTerritoriales';
import { SelectorLugar } from './SelectorLugar';

export function FranjaTerritorial({
  ruta,
  elegido,
  onElegir,
  abierto,
  onAbrir,
}: {
  ruta: RutaProducto;
  elegido: LugarElegido | null;
  onElegir: (elegido: LugarElegido) => void;
  /** La hoja también se abre desde la bienvenida: por eso el estado vive en App. */
  abierto: boolean;
  onAbrir: (abierto: boolean) => void;
}) {
  const boton = useRef<HTMLButtonElement>(null);
  const enMapa = ruta.destino === 'mapa';
  const Cabecera = enMapa ? MigasTerritoriales : FranjaLugar;

  return (
    <>
      <Cabecera elegido={elegido} botonCambiar={boton} onCambiar={() => onAbrir(true)} />
      {abierto && (
        <SelectorLugar
          elegido={elegido}
          onElegir={(nuevo) => {
            onElegir(nuevo);
            if (ruta.destino === 'expediente') window.location.hash = hashDeExpediente(claveDe(nuevo));
            if (enMapa) window.location.hash = hashDeLugar(nuevo.departamento, nuevo.lugar?.slug);
          }}
          onCerrar={() => {
            onAbrir(false);
            // Al cerrarse, la hoja le devuelve el foco a quien la abrió, si sigue ahí.
            const conFoco = document.activeElement;
            if (conFoco === null || conFoco === document.body) boton.current?.focus();
          }}
        />
      )}
    </>
  );
}
