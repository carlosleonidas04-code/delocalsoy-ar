/**
 * Mapa: cartografía de entrada (IT-R1 #610), lectura en texto (REF-R7 #640),
 * itinerario de un nodo (IT-R5 #614), comparación federada y Atlas (#532).
 * Navegación, no ranking (R5/ADR-036); sin clave de mapas entrega el
 * equivalente en texto (WCAG 1.4.1). WP-2.2: salió de App.tsx, mismo orden.
 */
import { useEffect } from 'react';
import { AtlasTerritorialPanel } from '../components/AtlasTerritorialPanel';
import { FallaLugares } from '../components/FallaLugares';
import { FederatedCompareView } from '../components/FederatedCompareView';
import { ItinerarioNodoPanel } from '../components/ItinerarioNodoPanel';
import { MapaLecturaPanel } from '../components/MapaLecturaPanel';
import { TerritoriosMap } from '../components/TerritoriosMap';
import type { DatosTerritorio } from '../hooks/useDatosTerritorio';
import type { FocoMapa } from '../hooks/useFocoMapa';
import { llevarA } from '../lib/llevarA';
import { textoEstadoModeloFederado } from '../lib/productoTexto';
import { defaultDataSource } from '../lib/territorioTypes';

export interface PropsPantallaMapa {
  datos: DatosTerritorio;
  foco: FocoMapa;
  rutaNodoKey: string | null;
  subInexistente: boolean;
  /** Si la lista de lugares no bajó y la ruta nombra uno: cómo volver a pedirla. */
  reintentarLugares: (() => void) | null;
  /** Se llegó con «Comparar»: abrir en la comparación. */
  abrirComparacion: boolean;
  onElegirNodo: (nodeKey: string) => void;
}

export default function PantallaMapa({
  datos,
  foco,
  rutaNodoKey,
  subInexistente,
  reintentarLugares,
  abrirComparacion,
  onElegirNodo,
}: PropsPantallaMapa) {
  const { territoriosItems, spatialGeometries, modeloFederadoEstado, modeloFederadoMensaje } = datos;

  useEffect(() => {
    if (rutaNodoKey === null) return;
    document.getElementById('itinerario-nodo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [rutaNodoKey]);

  const hayComparacion = territoriosItems.length >= 2;
  useEffect(() => {
    if (abrirComparacion && hayComparacion) llevarA('comparacion-federada');
  }, [abrirComparacion, hayComparacion]);

  return (
    <>
      <div id="cartografia-entrada">
        <TerritoriosMap
          territorios={territoriosItems}
          focusedTerritorioId={foco.focusedTerritorioId}
          spatialGeometries={spatialGeometries}
          focusedGeometry={foco.focusedGeometry}
        />
        <MapaLecturaPanel territorios={territoriosItems} spatialGeometries={spatialGeometries} />
        {/* Estado del modelo federado, sin fallo silencioso (R5); «Reintentar»
            solo en los dos estados de falla (CA-R4 #803). */}
        <p role="status" aria-live="polite" className="estado-modelo-federado" data-state={modeloFederadoEstado}>
          {textoEstadoModeloFederado(modeloFederadoEstado, modeloFederadoMensaje)}
          {(modeloFederadoEstado === 'sin_datos' || modeloFederadoEstado === 'error') && (
            <button
              type="button"
              className="btn-filter estado-modelo-federado__reintentar"
              onClick={() => { void datos.cargarModeloFederado(); }}
            >
              Reintentar
            </button>
          )}
        </p>
      </div>

      {/* WP-0.6·2 (H-2): un subnodo que no está en el catálogo se declara. */}
      {subInexistente && (
        <p role="alert" aria-live="polite">
          No encontramos ese lugar.
        </p>
      )}

      {reintentarLugares !== null && <FallaLugares onReintentar={reintentarLugares} />}

      {rutaNodoKey !== null && (
        <div id="itinerario-nodo">
          <ItinerarioNodoPanel
            nodoKey={rutaNodoKey}
            nodo={territoriosItems.find((t) => t.key === rutaNodoKey) ?? null}
            cargandoDirectorio={datos.territorios.status === 'loading'}
            onEnfocarSobreMapa={foco.enfocarTerritorio}
          />
        </div>
      )}

      {hayComparacion && (
        <FederatedCompareView
          territorios={territoriosItems}
          layersByNode={datos.layersByNode}
          features={datos.features}
          spatialGeometries={spatialGeometries}
          onInspectNode={(nodeKey) => {
            onElegirNodo(nodeKey);
            foco.setInspectedNodeKey(nodeKey);
          }}
        />
      )}

      <AtlasTerritorialPanel dataSource={defaultDataSource} />
    </>
  );
}
