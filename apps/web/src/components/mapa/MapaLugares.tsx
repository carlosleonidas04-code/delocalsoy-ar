/**
 * DELocalSoy.AR — El mapa de la pantalla Mapa (WP-2.5, ficha §8.1): las marcas
 * de lo que hay en el lugar elegido o, sin lugar, los 19 departamentos. Lo que
 * se ve acá está también en la lista de abajo: las marcas no paran el teclado.
 * Se descarga aparte (import() desde PantallaMapa).
 */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { divIcon, latLngBounds, layerGroup, marker, type LayerGroup, type Map as Mapa } from 'leaflet';
import { conMovimiento } from '../../lib/comoSeVe';
import type { PuntoMapa } from '../../lib/puntoMapa';
import { svgDeMarca, type FormaMarca } from './FormaCapa';
import { LIMITES, MarcoMapa, crearMapaBase } from './MarcoMapa';

export interface MarcaMapa {
  id: string;
  nombre: string;
  punto: PuntoMapa;
  forma: FormaMarca;
}

export interface PropsMapaLugares {
  /** Nombre del lugar que se ve, para el lector de pantalla. */
  lugar: string;
  marcas: readonly MarcaMapa[];
  /** Los que tienen que entrar en el encuadre; vacío = la provincia entera; null = todavía no se sabe. */
  encuadre: readonly PuntoMapa[] | null;
  acercamiento: number;
  /** Lo que la persona tocó, o eligió en la lista. */
  elegidas: readonly string[];
  /** Un punto puede tener varias cosas: se eligen todas. */
  onElegir: (ids: string[]) => void;
  children?: ReactNode;
}

const PASO: Record<string, [number, number]> = {
  ArrowUp: [0, -80],
  ArrowDown: [0, 80],
  ArrowLeft: [-80, 0],
  ArrowRight: [80, 0],
};
const ZOOM_ELEGIDA = 15;

/** Las que caen en el mismo punto (a un metro) van en una sola marca. */
export function agruparPorPunto(marcas: readonly MarcaMapa[]): MarcaMapa[][] {
  const grupos = new Map<string, MarcaMapa[]>();
  for (const m of marcas) {
    const clave = `${m.punto.lat.toFixed(5)},${m.punto.lng.toFixed(5)}`;
    grupos.set(clave, [...(grupos.get(clave) ?? []), m]);
  }
  return [...grupos.values()];
}

function encuadrar(m: Mapa, puntos: readonly PuntoMapa[], acercamiento: number): void {
  if (puntos.length === 0) m.fitBounds(LIMITES, { animate: false });
  else if (puntos.length === 1) m.setView(puntos[0], acercamiento, { animate: false });
  else {
    const limites = latLngBounds(puntos.map((p) => [p.lat, p.lng] as [number, number]));
    m.fitBounds(limites, { padding: [28, 28], maxZoom: acercamiento, animate: false });
  }
}

export default function MapaLugares(props: PropsMapaLugares) {
  const { lugar, marcas, encuadre, acercamiento, elegidas, children } = props;
  const caja = useRef<HTMLDivElement | null>(null);
  const mapa = useRef<Mapa | null>(null);
  const capa = useRef<LayerGroup | null>(null);
  const actual = useRef(props);
  actual.current = props;
  const [fondo, setFondo] = useState<'cargando' | 'listo' | 'falla'>('cargando');

  const ubicado = encuadre !== null;
  useEffect(() => {
    if (caja.current === null || !ubicado) return;
    const base = crearMapaBase(
      caja.current,
      (m) => encuadrar(m, actual.current.encuadre ?? [], actual.current.acercamiento),
      { alVerse: () => setFondo('listo'), alCaer: () => setFondo('falla') },
    );
    mapa.current = base.mapa;
    capa.current = layerGroup().addTo(base.mapa);
    return () => {
      base.sacar();
      mapa.current = null;
      capa.current = null;
      setFondo('cargando');
    };
  }, [ubicado]);

  useEffect(() => {
    if (mapa.current !== null && encuadre !== null) encuadrar(mapa.current, encuadre, acercamiento);
  }, [encuadre, acercamiento]);

  useEffect(() => {
    if (capa.current === null) return;
    capa.current.clearLayers();
    for (const grupo of agruparPorPunto(marcas)) {
      const estaElegida = grupo.some((m) => elegidas.includes(m.id));
      const cuantas = grupo.length > 1 ? `<span class="marca-cuantas">${grupo.length}</span>` : '';
      marker(grupo[0].punto, {
        icon: divIcon({
          className: `marca-mapa${estaElegida ? ' marca-mapa--elegida' : ''}`,
          html: svgDeMarca(grupo[0].forma) + cuantas,
          iconSize: [32, 32],
        }),
        keyboard: false,
        zIndexOffset: estaElegida ? 1000 : 0,
      })
        .on('click', () => actual.current.onElegir(grupo.map((m) => m.id)))
        .addTo(capa.current);
    }
  }, [ubicado, marcas, elegidas]);

  /* Lo elegido en la lista puede estar fuera del cuadro. */
  useEffect(() => {
    const marca = actual.current.marcas.find((m) => elegidas.includes(m.id));
    const m = mapa.current;
    if (marca === undefined || m === null || m.getBounds().pad(-0.1).contains(marca.punto)) return;
    m.setView(marca.punto, Math.max(m.getZoom(), ZOOM_ELEGIDA), { animate: conMovimiento() });
  }, [elegidas]);

  const acercar = (cuanto: 1 | -1) => mapa.current?.setZoom(mapa.current.getZoom() + cuanto);

  const alTeclear = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === '+' || e.key === '=') acercar(1);
    else if (e.key === '-') acercar(-1);
    else if (PASO[e.key] !== undefined) mapa.current?.panBy(PASO[e.key], { animate: conMovimiento() });
    else return;
    e.preventDefault();
  };

  return (
    <MarcoMapa
      caja={caja}
      nombre={`Mapa de ${lugar}`}
      ayudaTeclado="Las flechas mueven el mapa. Con + y − se acerca o se aleja."
      alTeclear={alTeclear}
      acercar={acercar}
      cargando={fondo === 'cargando'}
      clase="marco-mapa__marco--pantalla"
    >
      {fondo === 'falla' && (
        <p className="mapa-aviso" role="status">
          No pudimos cargar el mapa de fondo. Los lugares siguen en la lista de abajo.
        </p>
      )}
      {children}
    </MarcoMapa>
  );
}
