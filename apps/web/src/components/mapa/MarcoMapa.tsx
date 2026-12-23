/**
 * DELocalSoy.AR — Lo común a los dos mapas: el paso «Dónde» de Reportar
 * (WP-0.13) y la pantalla Mapa (WP-2.5). El fondo es Argenmap, sin clave. Con
 * un dedo se desplaza la página y con dos se mueve el mapa.
 *
 * Importa Leaflet: se llega siempre con import(), nunca en la primera carga.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject, type TouchEvent } from 'react';
import { map as crearMapa, tileLayer, type Map as Mapa } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MarcoMapa.css';
import { MAPA_BASE } from '../../lib/mapaBase';
import { SAN_JUAN } from '../../lib/puntoMapa';

/** Sin una sola imagen del mapa en este tiempo, se avisa y se ofrece otro camino. */
const MS_SIN_MAPA = 12_000;
const MS_AVISO_GESTO = 3_000;

export const LIMITES: [[number, number], [number, number]] = [
  [SAN_JUAN.sur, SAN_JUAN.oeste],
  [SAN_JUAN.norte, SAN_JUAN.este],
];

export const conMovimiento = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Crea el mapa, ya encuadrado por `encuadrar`, y le pone el fondo. */
export function crearMapaBase(
  caja: HTMLElement,
  encuadrar: (mapa: Mapa) => void,
  avisos: { alVerse: () => void; alCaer: () => void },
): { mapa: Mapa; sacar: () => void } {
  const animado = conMovimiento();
  const mapa = crearMapa(caja, {
    attributionControl: false,
    zoomControl: false,
    keyboard: false,
    scrollWheelZoom: false,
    boxZoom: false,
    dragging: !window.matchMedia('(pointer: coarse)').matches,
    minZoom: MAPA_BASE.zoomMinimo,
    maxZoom: MAPA_BASE.zoomMaximo,
    maxBounds: LIMITES,
    maxBoundsViscosity: 1,
    zoomAnimation: animado,
    fadeAnimation: animado,
    markerZoomAnimation: animado,
  });
  encuadrar(mapa);

  let hayImagen = false;
  const caer = () => {
    if (!hayImagen) avisos.alCaer();
  };
  tileLayer(MAPA_BASE.teselas, { minZoom: MAPA_BASE.zoomMinimo, maxZoom: MAPA_BASE.zoomMaximo })
    .on('tileload', () => {
      hayImagen = true;
      avisos.alVerse();
    })
    .on('load', caer)
    .addTo(mapa);
  const reloj = window.setTimeout(caer, MS_SIN_MAPA);

  return {
    mapa,
    sacar: () => {
      window.clearTimeout(reloj);
      /* Si se sale con un acercamiento a medio hacer, Leaflet 1.9 lo termina
         después, sobre un mapa que ya no está, y da error. */
      (mapa as Mapa & { _animatingZoom?: boolean })._animatingZoom = false;
      mapa.remove();
    },
  };
}

export interface PropsMarcoMapa {
  caja: RefObject<HTMLDivElement>;
  /** Nombre del mapa para el lector de pantalla. */
  nombre: string;
  ayudaTeclado: string;
  alTeclear: (e: KeyboardEvent) => void;
  acercar: (cuanto: 1 | -1) => void;
  cargando: boolean;
  /** Clase del alto; sin ella, el del paso «Dónde». */
  clase?: string;
  /** Qué se puede arrastrar con un dedo: ahí no va el aviso. */
  arrastrable?: string;
  children?: ReactNode;
}

export function MarcoMapa({
  caja,
  nombre,
  ayudaTeclado,
  alTeclear,
  acercar,
  cargando,
  clase = '',
  arrastrable,
  children,
}: PropsMarcoMapa) {
  const [avisoGesto, setAvisoGesto] = useState(false);
  const reloj = useRef(0);
  useEffect(() => () => window.clearTimeout(reloj.current), []);

  const alTocar = (e: TouchEvent) => {
    if (e.touches.length !== 1) return;
    if (arrastrable !== undefined && (e.target as Element).closest(arrastrable) !== null) return;
    setAvisoGesto(true);
    window.clearTimeout(reloj.current);
    reloj.current = window.setTimeout(() => setAvisoGesto(false), MS_AVISO_GESTO);
  };

  return (
    <div className="marco-mapa">
      <div className={`marco-mapa__marco ${clase}`}>
        <div
          ref={caja}
          className="marco-mapa__lienzo"
          role="application"
          tabIndex={0}
          aria-label={nombre}
          aria-describedby="marco-mapa-teclado"
          onKeyDown={alTeclear}
          onTouchMove={alTocar}
        />
        <p id="marco-mapa-teclado" className="marco-mapa__aviso marco-mapa__aviso--teclado">
          {ayudaTeclado}
        </p>
        {avisoGesto && (
          <p className="marco-mapa__aviso" role="status">Usá dos dedos para mover el mapa.</p>
        )}
        {cargando && (
          <p className="marco-mapa__cargando" role="status">Cargando el mapa…</p>
        )}
        <div className="marco-mapa__zoom">
          <button type="button" aria-label="Acercar" onClick={() => acercar(1)}>+</button>
          <button type="button" aria-label="Alejar" onClick={() => acercar(-1)}>−</button>
        </div>
      </div>
      <p className="marco-mapa__fuente">
        Mapa de fondo: Argenmap, del{' '}
        <a href={MAPA_BASE.fuentes[0].url} target="_blank" rel="noopener noreferrer">{MAPA_BASE.fuentes[0].nombre}</a>
        , con datos de{' '}
        <a href={MAPA_BASE.fuentes[1].url} target="_blank" rel="noopener noreferrer">{MAPA_BASE.fuentes[1].nombre}</a>.
      </p>
      {children}
    </div>
  );
}
