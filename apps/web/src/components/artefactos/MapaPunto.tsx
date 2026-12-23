/**
 * DELocalSoy.AR — Mapa para marcar el punto de un reporte (WP-0.13, adelanta
 * el paso «Dónde» del WP-2.5; ficha §8.3 del destrabe de pantallas,
 * ratificada por la DH el 20-dic-2026).
 *
 * Se elige el punto tocando el mapa; se puede arrastrar y, con teclado, las
 * flechas lo mueven. El fondo es Argenmap, sin clave. Con un dedo se desplaza
 * la página y con dos se mueve el mapa, igual que en la pantalla Mapa (§8.1).
 *
 * Este archivo se carga aparte (import() desde ReportarDestino): la biblioteca
 * de mapas no viaja en la primera carga. Leaflet y no MapLibre: medido en
 * EVIDENCIA (WP-2.5 pide elegir con una medición).
 */
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { divIcon, map as crearMapa, marker, tileLayer, type LatLng, type Map as Mapa, type Marker } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapaPunto.css';
import { MAPA_BASE, centroDepartamento } from '../../lib/mapaBase';
import { SAN_JUAN, enSanJuan, leerPunto } from '../../lib/puntoMapa';

/** Acercamiento con que abre: el pueblo entero, el barrio elegido o la cuadra del punto. */
const ZOOM_DEPARTAMENTO = 14;
const ZOOM_LUGAR = 15;
const ZOOM_PUNTO = 16;
/** Sin una sola imagen del mapa en este tiempo, se ofrece otro camino. */
const MS_SIN_MAPA = 12_000;
const MS_AVISO_GESTO = 3_000;

/** Cuánto mueve el punto cada flecha, en píxeles del mapa. */
const PASO_FLECHA: Record<string, readonly [number, number]> = {
  ArrowUp: [0, -10],
  ArrowDown: [0, 10],
  ArrowLeft: [-10, 0],
  ArrowRight: [10, 0],
};

const ICONO = divIcon({
  className: 'mapa-punto__pin',
  html: '<svg viewBox="0 0 32 40" width="32" height="40" aria-hidden="true"><path d="M16 1.5C8 1.5 2 7.5 2 15c0 9.5 14 23.5 14 23.5S30 24.5 30 15C30 7.5 24 1.5 16 1.5z"/><circle cx="16" cy="15" r="5.5"/></svg>',
  iconSize: [44, 44],
  iconAnchor: [22, 42],
});

const LIMITES: [[number, number], [number, number]] = [
  [SAN_JUAN.sur, SAN_JUAN.oeste],
  [SAN_JUAN.norte, SAN_JUAN.este],
];

export interface PropsMapaPunto {
  /** Clave del departamento elegido en el paso 1: ahí abre el mapa. */
  departamento: string;
  /** El punto del barrio, paraje o distrito elegido; null = abre en el departamento. */
  centro?: { lat: number; lng: number } | null;
  lat: string;
  lng: string;
  /** El punto elegido en el mapa, con seis decimales. */
  alMover: (lat: string, lng: string) => void;
  /** No se pudo mostrar el mapa: el paso ofrece los otros dos caminos. */
  alCaer: () => void;
}

export function MapaPunto(props: PropsMapaPunto) {
  const { departamento, lat, lng } = props;
  const caja = useRef<HTMLDivElement | null>(null);
  const mapa = useRef<Mapa | null>(null);
  const pin = useRef<Marker | null>(null);
  /** Lo último que llegó por props: el mapa se crea después de un pedido. */
  const actual = useRef(props);
  actual.current = props;
  const [creado, setCreado] = useState(false);
  const [conImagen, setConImagen] = useState(false);
  const [avisoGesto, setAvisoGesto] = useState(false);
  const relojGesto = useRef(0);

  const poner = (punto: { lat: number; lng: number }) => {
    if (pin.current !== null) {
      pin.current.setLatLng(punto);
    } else if (mapa.current !== null) {
      pin.current = marker(punto, { icon: ICONO, draggable: true, autoPan: true, keyboard: false })
        .on('dragend', (e) => avisar((e.target as Marker).getLatLng()))
        .addTo(mapa.current);
    }
  };
  const avisar = (punto: LatLng) => actual.current.alMover(punto.lat.toFixed(6), punto.lng.toFixed(6));
  const elegir = (punto: LatLng) => {
    poner(punto);
    avisar(punto);
  };

  useEffect(() => {
    let vivo = true;
    let reloj = 0;
    void (async () => {
      const punto = leerPunto(actual.current.lat, actual.current.lng);
      const conPunto = punto !== null && enSanJuan(punto);
      const centro = conPunto ? punto : actual.current.centro ?? (await centroDepartamento(departamento));
      if (!vivo || caja.current === null) return;
      const tactil = window.matchMedia('(pointer: coarse)').matches;
      const conMovimiento = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const m = crearMapa(caja.current, {
        attributionControl: false,
        zoomControl: false,
        keyboard: false,
        scrollWheelZoom: false,
        boxZoom: false,
        dragging: !tactil,
        minZoom: MAPA_BASE.zoomMinimo,
        maxZoom: MAPA_BASE.zoomMaximo,
        maxBounds: LIMITES,
        maxBoundsViscosity: 1,
        zoomAnimation: conMovimiento,
        fadeAnimation: conMovimiento,
        markerZoomAnimation: conMovimiento,
      });
      if (centro === null) m.fitBounds(LIMITES);
      else m.setView(centro, conPunto ? ZOOM_PUNTO : actual.current.centro ? ZOOM_LUGAR : ZOOM_DEPARTAMENTO);
      m.on('click', (e) => elegir(e.latlng));

      let hayImagen = false;
      const caer = () => {
        if (!hayImagen) actual.current.alCaer();
      };
      tileLayer(MAPA_BASE.teselas, { minZoom: MAPA_BASE.zoomMinimo, maxZoom: MAPA_BASE.zoomMaximo })
        .on('tileload', () => {
          hayImagen = true;
          setConImagen(true);
        })
        .on('load', caer)
        .addTo(m);
      reloj = window.setTimeout(caer, MS_SIN_MAPA);
      mapa.current = m;
      setCreado(true);
    })();
    return () => {
      vivo = false;
      window.clearTimeout(reloj);
      window.clearTimeout(relojGesto.current);
      pin.current = null;
      if (mapa.current !== null) {
        /* Al salir del paso con un acercamiento a medio hacer, Leaflet 1.9 lo
           termina después, sobre un mapa que ya no está, y da error. */
        (mapa.current as Mapa & { _animatingZoom?: boolean })._animatingZoom = false;
        mapa.current.remove();
      }
      mapa.current = null;
    };
    // El departamento se elige en el paso 1: acá no cambia.
  }, [departamento]);

  /* El punto también llega de afuera: de «usar mi ubicación» o escrito a mano.
     Entonces el mapa va hasta ahí; si lo movió el propio mapa, no se mueve. */
  useEffect(() => {
    if (mapa.current === null) return;
    const punto = leerPunto(lat, lng);
    if (punto === null || !enSanJuan(punto)) {
      pin.current?.remove();
      pin.current = null;
      return;
    }
    const puesto = pin.current?.getLatLng();
    if (puesto !== undefined && puesto.lat.toFixed(6) === lat && puesto.lng.toFixed(6) === lng) return;
    poner(punto);
    mapa.current.setView(punto, Math.max(mapa.current.getZoom(), ZOOM_PUNTO));
  }, [lat, lng, creado]);

  /** Acercar o alejar sin perder de vista el punto ya elegido. */
  const acercar = (cuanto: 1 | -1) => {
    const m = mapa.current;
    if (m === null) return;
    const destino = m.getZoom() + cuanto;
    if (pin.current !== null) m.setZoomAround(pin.current.getLatLng(), destino);
    else m.setZoom(destino);
  };

  const alTeclear = (e: KeyboardEvent) => {
    const m = mapa.current;
    if (m === null || e.altKey || e.ctrlKey || e.metaKey) return;
    const paso = PASO_FLECHA[e.key];
    if (e.key === '+' || e.key === '=') acercar(1);
    else if (e.key === '-') acercar(-1);
    else if (paso !== undefined || e.key === 'Enter' || e.key === ' ') {
      if (pin.current === null) {
        elegir(m.getCenter());
      } else if (paso !== undefined) {
        elegir(m.containerPointToLatLng(m.latLngToContainerPoint(pin.current.getLatLng()).add(paso as [number, number])));
        m.panInside(pin.current.getLatLng(), { padding: [44, 44] });
      }
    } else return;
    e.preventDefault();
  };

  const alTocar = (e: TouchEvent) => {
    if (e.touches.length !== 1 || (e.target as Element).closest('.mapa-punto__pin') !== null) return;
    setAvisoGesto(true);
    window.clearTimeout(relojGesto.current);
    relojGesto.current = window.setTimeout(() => setAvisoGesto(false), MS_AVISO_GESTO);
  };

  return (
    <div className="mapa-punto">
      <div className="mapa-punto__marco">
        <div
          ref={caja}
          className="mapa-punto__lienzo"
          role="application"
          tabIndex={0}
          aria-label="Mapa para elegir el punto"
          aria-describedby="mapa-punto-teclado"
          onKeyDown={alTeclear}
          onTouchMove={alTocar}
        />
        <p id="mapa-punto-teclado" className="mapa-punto__aviso mapa-punto__aviso--teclado">
          Las flechas mueven el punto. Con + y − se acerca o se aleja el mapa.
        </p>
        {avisoGesto && (
          <p className="mapa-punto__aviso" role="status">Usá dos dedos para mover el mapa.</p>
        )}
        {!conImagen && (
          <p className="mapa-punto__cargando" role="status">Cargando el mapa…</p>
        )}
        <div className="mapa-punto__zoom">
          <button type="button" aria-label="Acercar" onClick={() => acercar(1)}>+</button>
          <button type="button" aria-label="Alejar" onClick={() => acercar(-1)}>−</button>
        </div>
      </div>
      <p className="mapa-punto__fuente">
        Mapa de fondo: Argenmap, del{' '}
        <a href={MAPA_BASE.fuentes[0].url} target="_blank" rel="noopener noreferrer">{MAPA_BASE.fuentes[0].nombre}</a>
        , con datos de{' '}
        <a href={MAPA_BASE.fuentes[1].url} target="_blank" rel="noopener noreferrer">{MAPA_BASE.fuentes[1].nombre}</a>.
      </p>
    </div>
  );
}
