// REF-R7 (#640, épica REF #633) + rediseño del territorio, slice 3: el mapa
// en texto, en lenguaje de vecino. Equivalente textual del mapa (WCAG 1.4.1
// persistente) + bloque «De dónde salen los datos de cada capa» (corte +
// cobertura + fuente, con DatoConFuente/PieDeFuente de REF-R5). Presentación
// pura: sin fetch, sin escritura (ADR-040/ADR-084). Anti-ranking R5/ADR-036:
// territorios en orden del dataset, capas en orden fijo de la fuente única.
// R15: sin dato ingerido se declara la ausencia. aria-live polite (patrón
// EV-122). Todos los textos visibles viven en lib/mapaLecturaTexto.ts
// (OP-R1: sin siglas de ingeniería ni etiquetas en inglés); el estilo va por
// clases con tokens (texto mínimo 0.875 rem, touch 44 px).

import { MAP_GEOMETRY_LAYER_GROUPS } from './TerritoriosMap';
import { conteosTerritoriales, type ConteoPorCapa, type ConteoPorNodo } from './conteosTerritoriales';
import { fuenteCapas } from './fuenteCapas';
import type { SpatialGeometryRecord } from '../data/federatedModel';
import type { Territorio } from '../App';
import { DatoConFuente } from './base/DatoConFuente';
import { PieDeFuente } from './base/PieDeFuente';
import {
  INTRO_MAPA_TEXTO,
  MENSAJE_SIN_NODOS,
  PIE_FUENTE_CAPAS,
  TITULO_FUENTE_CAPAS,
  TITULO_MAPA_TEXTO,
  UNIDAD_ELEMENTOS,
  etiquetaCapaVecino,
  lineasCapasNodo,
  pieCapaVecino,
  textoCoberturaCapa,
  textoEnlaceNodo,
} from '../lib/mapaLecturaTexto';

interface MapaLecturaPanelProps {
  territorios: Territorio[];
  spatialGeometries: SpatialGeometryRecord[];
}

const CLAVES_CAPAS: readonly string[] = MAP_GEOMETRY_LAYER_GROUPS.map((g) => g.key);

// Líneas textuales de un territorio: capas en orden fijo con conteo, sin ranking.
export function lineasTerritorio(nodo: ConteoPorNodo | null) {
  return lineasCapasNodo(nodo === null ? null : nodo.porCapa, CLAVES_CAPAS);
}

// Cobertura declarada por capa (patrón EV-131): estados con etiqueta de
// vecino + corte honesto. Nada inventado ni crudo (R15).
export function coberturaCapa(c: ConteoPorCapa): string {
  return textoCoberturaCapa(c);
}

export function MapaLecturaPanel({ territorios, spatialGeometries }: MapaLecturaPanelProps) {
  const conteo = conteosTerritoriales(spatialGeometries);
  const porNodo = new Map(conteo.nodos.map((n) => [n.nodeKey, n]));
  const capas = fuenteCapas(spatialGeometries);

  return (
    <section className="mapa-lectura" aria-labelledby="mapa-lectura-titulo">
      <h3 id="mapa-lectura-titulo">{TITULO_MAPA_TEXTO}</h3>
      <p className="section-caption mapa-lectura__intro" role="status" aria-live="polite">
        {INTRO_MAPA_TEXTO}
      </p>
      {territorios.length === 0 ? (
        <p role="status" aria-live="polite" className="mapa-lectura__nota">
          {MENSAJE_SIN_NODOS}
        </p>
      ) : (
        <ul className="mapa-lectura__lista">
          {territorios.map((t) => (
            <li key={t.key} className="mapa-lectura__nodo">
              <strong className="mapa-lectura__nombre">
                {t.nombre} ({t.provincia})
              </strong>
              <ul className="mapa-lectura__capas">
                {lineasTerritorio(porNodo.get(t.key) ?? null).map((l) => (
                  <li key={l.clave}>
                    {l.etiqueta}: {l.texto}
                  </li>
                ))}
              </ul>
              <a className="mapa-lectura__enlace" href={'#nodo/' + t.key}>
                {textoEnlaceNodo(t.nombre)}
              </a>
            </li>
          ))}
        </ul>
      )}

      <h4>{TITULO_FUENTE_CAPAS}</h4>
      {capas.capas.map((c) => {
        const grupo = MAP_GEOMETRY_LAYER_GROUPS.find((g) => g.key === c.capa);
        const enEstudio = grupo !== undefined && grupo.boundaryStatus === 'provisional';
        return (
          <div key={c.capa} className="mapa-lectura__capa">
            <DatoConFuente
              etiqueta={etiquetaCapaVecino(c.capa)}
              valor={c.total === 0 ? null : c.total}
              unidad={UNIDAD_ELEMENTOS}
              pie={pieCapaVecino(coberturaCapa(c), enEstudio)}
            />
          </div>
        );
      })}
      <PieDeFuente texto={PIE_FUENTE_CAPAS} />
    </section>
  );
}
