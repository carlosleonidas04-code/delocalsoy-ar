/**
 * DELocalSoy.AR — El punto de un reporte en un mapa chico (WP-3.5). Solo se
 * mira: el punto no se mueve. Se llega con import(), igual que los otros mapas.
 */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { circleMarker, type Map as Mapa } from 'leaflet';
import { MarcoMapa, crearMapaBase } from './MarcoMapa';

const ZOOM_PUNTO = 16;
const PASO: Record<string, [number, number]> = { ArrowUp: [0, -60], ArrowDown: [0, 60], ArrowLeft: [-60, 0], ArrowRight: [60, 0] };

export default function MapaDelReporte({ lat, lng }: { lat: number; lng: number }) {
  const caja = useRef<HTMLDivElement | null>(null);
  const mapa = useRef<Mapa | null>(null);
  const [conImagen, setConImagen] = useState(false);
  const [caido, setCaido] = useState(false);

  useEffect(() => {
    if (caja.current === null) return;
    const base = crearMapaBase(caja.current, (m) => m.setView([lat, lng], ZOOM_PUNTO), {
      alVerse: () => setConImagen(true),
      alCaer: () => setCaido(true),
    });
    circleMarker([lat, lng], { radius: 10, className: 'mapa-reporte__punto', interactive: false }).addTo(base.mapa);
    mapa.current = base.mapa;
    return () => {
      base.sacar();
      mapa.current = null;
    };
  }, [lat, lng]);

  const acercar = (cuanto: 1 | -1) => mapa.current?.setZoomAround([lat, lng], mapa.current.getZoom() + cuanto);
  const alTeclear = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const paso = PASO[e.key];
    if (e.key === '+' || e.key === '=') acercar(1);
    else if (e.key === '-') acercar(-1);
    else if (paso !== undefined) mapa.current?.panBy(paso);
    else return;
    e.preventDefault();
  };

  if (caido) return <p className="datos-nota">No se pudo mostrar el mapa.</p>;
  return (
    <MarcoMapa
      caja={caja}
      nombre="Mapa con el punto del reporte"
      ayudaTeclado="Las flechas mueven el mapa. Con + y − se acerca o se aleja."
      alTeclear={alTeclear}
      acercar={acercar}
      cargando={!conImagen}
      clase="marco-mapa__marco--reporte"
    />
  );
}
