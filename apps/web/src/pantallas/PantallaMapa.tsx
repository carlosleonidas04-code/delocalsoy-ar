/**
 * Mapa (WP-2.5, ficha §8): el mapa del lugar elegido, qué ver en él, lo mismo
 * en lista, el recorrido del lugar y la comparación de dos departamentos.
 * Sin lugar elegido se ve San Juan entero con sus 19 departamentos.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AtlasTerritorialPanel } from '../components/AtlasTerritorialPanel';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import { FallaLugares } from '../components/FallaLugares';
import { ItinerarioNodoPanel } from '../components/ItinerarioNodoPanel';
import { DosLugares } from '../components/mapa/DosLugares';
import { ListaLugares, type FilaLugar } from '../components/mapa/ListaLugares';
import type { MarcaMapa } from '../components/mapa/MapaLugares';
import { QueVer } from '../components/mapa/QueVer';
import type { DatosTerritorio } from '../hooks/useDatosTerritorio';
import type { FocoMapa } from '../hooks/useFocoMapa';
import { useLectura } from '../hooks/useLectura';
import { MAP_GEOMETRY_LAYER_GROUPS, nombreCapa, type MapGeometryLayerKey } from '../lib/capasMapa';
import { fechaLarga, leerCabeceras, leerItems, type ItemMapa } from '../lib/datosLugar';
import { DEPARTAMENTOS, nombreDepartamento } from '../lib/departamentos';
import { llevarA } from '../lib/llevarA';
import { hashDeLugar, type LugarElegido } from '../lib/lugarElegido';
import type { PuntoMapa } from '../lib/puntoMapa';
import { defaultDataSource } from '../lib/territorioTypes';
import { LimitePantalla, pantallaDiferida } from './diferida';
import './PantallaMapa.css';

const MapaLugares = pantallaDiferida(() => import('../components/mapa/MapaLugares'));

const ZOOM_DEPARTAMENTO = 13;
const ZOOM_LUGAR = 15;
const NADA: readonly ItemMapa[] = [];
const leerTodasLasCabeceras = () => leerCabeceras();
const leerDelDepartamento = (clave: string) => leerItems(clave);

export interface PropsPantallaMapa {
  datos: DatosTerritorio;
  foco: FocoMapa;
  /** El lugar que se muestra; null = San Juan entero. */
  lugar: LugarElegido | null;
  /** La dirección nombra un departamento o un lugar que no existe. */
  noExiste: boolean;
  /** Si la lista de lugares no bajó y la ruta nombra uno: cómo volver a pedirla. */
  reintentarLugares: (() => void) | null;
  /** Se llegó con «Comparar»: abrir en la comparación. */
  abrirComparacion: boolean;
  onElegirNodo: (nodeKey: string) => void;
}

/** Las capas con algo cargado arrancan a la vista; después manda lo que marque la persona. */
export function capasALaVista(
  items: readonly ItemMapa[],
  marcadas: Partial<Record<MapGeometryLayerKey, boolean>>,
): MapGeometryLayerKey[] {
  return MAP_GEOMETRY_LAYER_GROUPS.map((c) => c.key).filter(
    (k) => marcadas[k] ?? items.some((i) => i.capa === k),
  );
}

export function filasDe(items: readonly ItemMapa[], departamento: string): FilaLugar[] {
  return items.map((i) => ({
    id: i.id,
    nombre: i.nombre,
    detalle: [i.tipo, departamento, nombreCapa(i.capa), ...(i.deEjemplo ? ['Dato de demostración'] : [])].join(' · '),
    enElMapa: i.punto !== null,
  }));
}

function Tarjeta({ items, onCerrar }: { items: readonly ItemMapa[]; onCerrar: () => void }) {
  return (
    <div className="mapa-tarjeta" id="mapa-tarjeta" role="status">
      <ul>
        {items.map((i) => {
          const fecha = fechaLarga(i.fecha);
          return (
            <li key={i.id}>
              <strong>{i.nombre}</strong>
              <span>{i.tipo}</span>
              <span className="mapa-nota">
                {[`Fuente: ${i.fuente ?? 'sin dato'}`, i.estado, fecha].filter((p) => p !== null).join(' · ')}
              </span>
            </li>
          );
        })}
      </ul>
      <button type="button" className="mapa-boton" onClick={onCerrar}>
        Cerrar
      </button>
    </div>
  );
}

export default function PantallaMapa({
  datos,
  foco,
  lugar,
  noExiste,
  reintentarLugares,
  abrirComparacion,
  onElegirNodo,
}: PropsPantallaMapa) {
  const departamento = lugar?.departamento ?? null;
  const nombre = nombreDepartamento(departamento);
  const cabeceras = useLectura(leerTodasLasCabeceras, 'todas');
  const lectura = useLectura(leerDelDepartamento, departamento);
  const items = lectura.datos ?? NADA;

  const [marcadas, setMarcadas] = useState<Partial<Record<MapGeometryLayerKey, boolean>>>({});
  const visibles = useMemo(() => capasALaVista(items, marcadas), [items, marcadas]);
  const aLaVista = useMemo(() => items.filter((i) => visibles.includes(i.capa)), [items, visibles]);
  const [elegidas, setElegidas] = useState<readonly string[]>([]);
  const anterior = useRef(departamento);
  useEffect(() => {
    if (anterior.current === departamento) return;
    anterior.current = departamento;
    setElegidas([]);
    /* La fila o la marca que se tocó ya no está: el foco va al título. */
    if (document.activeElement === document.body) llevarA('cartografia-entrada');
  }, [departamento]);
  const tarjeta = aLaVista.filter((i) => elegidas.includes(i.id));

  const marcas = useMemo<MarcaMapa[]>(() => {
    if (departamento === null) {
      return DEPARTAMENTOS.flatMap((d) => {
        const punto = cabeceras.datos?.get(d.clave);
        return punto === undefined ? [] : [{ id: d.clave, nombre: d.nombre, punto, forma: 'departamento' as const }];
      });
    }
    return aLaVista.flatMap((i) => (i.punto === null ? [] : [{ id: i.id, nombre: i.nombre, punto: i.punto, forma: i.capa }]));
  }, [departamento, cabeceras.datos, aLaVista]);

  /* El encuadre sigue al lugar, no a las capas: marcar una no mueve el mapa.
     null = todavía no se sabe dónde queda: se espera, para no pedir de más el fondo. */
  const puntoLugar = lugar?.lugar?.punto ?? null;
  const ubicado = cabeceras.estado !== 'cargando' && (departamento === null || lectura.estado !== 'cargando');
  const encuadre = useMemo<PuntoMapa[] | null>(() => {
    if (puntoLugar !== null) return [puntoLugar];
    if (!ubicado) return null;
    if (departamento === null) return [...(cabeceras.datos?.values() ?? [])];
    const cabecera = cabeceras.datos?.get(departamento);
    const puntos = items.flatMap((i) => (i.punto === null ? [] : [i.punto]));
    return cabecera === undefined ? puntos : [cabecera, ...puntos];
  }, [puntoLugar, ubicado, departamento, cabeceras.datos, items]);

  /* «Ver en el mapa» desde la ficha de un departamento. */
  const { focusedTerritorioId } = foco;
  const enfocado = datos.territoriosItems.find((t) => t.id === focusedTerritorioId)?.key;
  useEffect(() => {
    if (enfocado !== undefined) window.location.hash = hashDeLugar(enfocado);
  }, [enfocado]);

  const comparables = useMemo(
    () =>
      datos.territoriosItems
        .flatMap((t) => {
          const suNombre = nombreDepartamento(t.key);
          return suNombre === null ? [] : [{ clave: t.key, nombre: suNombre }];
        })
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es-AR', { numeric: true })),
    [datos.territoriosItems],
  );
  const hayComparacion = comparables.length >= 2;
  const [comparando, setComparando] = useState(abrirComparacion);
  useEffect(() => {
    if (!abrirComparacion || !hayComparacion) return;
    setComparando(true);
    llevarA('comparacion-federada');
  }, [abrirComparacion, hayComparacion]);

  const verEnMapa = useCallback((id: string) => {
    setElegidas([id]);
    llevarA('cartografia-entrada');
  }, []);
  /* El botón que se tocó desaparece: el foco vuelve al título del mapa. */
  const cerrarTarjeta = () => {
    setElegidas([]);
    llevarA('cartografia-entrada');
  };
  const [auditando, setAuditando] = useState(false);

  return (
    <>
      <section id="cartografia-entrada" className="card pantalla-mapa">
        <h2>Mapa</h2>
        {/* WP-0.6·2 (H-2): un lugar que no está en el catálogo se declara. */}
        {noExiste && <p role="alert">No encontramos ese lugar.</p>}
        {reintentarLugares !== null && <FallaLugares onReintentar={reintentarLugares} />}

        <LimitePantalla>
          <MapaLugares
            lugar={lugar?.lugar?.nombre ?? nombre ?? 'San Juan'}
            marcas={marcas}
            encuadre={encuadre}
            acercamiento={puntoLugar === null ? ZOOM_DEPARTAMENTO : ZOOM_LUGAR}
            elegidas={elegidas}
            onElegir={(ids) => {
              if (departamento === null) window.location.hash = hashDeLugar(ids[0]);
              else setElegidas(ids);
            }}
          >
            {tarjeta.length > 0 && <Tarjeta items={tarjeta} onCerrar={cerrarTarjeta} />}
          </MapaLugares>
        </LimitePantalla>

        {departamento === null || nombre === null ? (
          <>
            <p>Elegí un departamento para ver qué hay y qué se reportó.</p>
            <ListaLugares
              de="san-juan"
              filas={DEPARTAMENTOS.map((d) => ({
                id: d.clave,
                nombre: d.nombre,
                detalle: 'Departamento · San Juan',
                href: hashDeLugar(d.clave),
              }))}
              onVerEnMapa={verEnMapa}
            />
          </>
        ) : lectura.estado === 'cargando' ? (
          <Esperando texto="Cargando los lugares…" onReintentar={lectura.reintentar} />
        ) : lectura.estado === 'falla' ? (
          <FallaEnPalabras
            causa={lectura.falla.causa}
            detalle={{ camino: lectura.falla.camino, codigo: lectura.falla.codigo }}
            onReintentar={lectura.reintentar}
          />
        ) : (
          <>
            <QueVer
              items={items}
              visibles={visibles}
              onCambiar={(capa, visible) => setMarcadas((antes) => ({ ...antes, [capa]: visible }))}
            />
            <ListaLugares
              de={`${departamento}/${visibles.join()}`}
              nota={
                lugar?.lugar
                  ? `Se cargan por departamento: acá está todo lo de ${nombre}, no solo lo de ${lugar.lugar.nombre}.`
                  : null
              }
              filas={filasDe(aLaVista, nombre)}
              onVerEnMapa={verEnMapa}
            />
          </>
        )}
      </section>

      {departamento !== null && nombre !== null && <ItinerarioNodoPanel nodoKey={departamento} nombre={nombre} />}

      {hayComparacion && (
        <DosLugares
          lugares={comparables}
          deEntrada={departamento}
          abierta={comparando}
          onAbrir={setComparando}
          onFicha={(clave) => {
            onElegirNodo(clave);
            foco.setInspectedNodeKey(clave);
          }}
        />
      )}

      {/* El atlas pasa al expediente del lugar en la Ola 3; mientras tanto, queda acá. */}
      <details className="mapa-audita" onToggle={(e) => e.target === e.currentTarget && setAuditando(e.currentTarget.open)}>
        <summary>Detalle para quien audita</summary>
        {auditando && (
          <>
            <p>
              Lee <code>/api/nodos/:clave</code> con <code>/features</code>, <code>/reportes</code>, <code>/capas</code> y{' '}
              <code>/categorias</code>. Coordenadas en EPSG:4326. Mapa de fondo: Argenmap.
            </p>
            <AtlasTerritorialPanel dataSource={defaultDataSource} />
          </>
        )}
      </details>
    </>
  );
}
