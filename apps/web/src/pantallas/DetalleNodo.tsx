/** Detalle de un nodo, abierto desde la comparación del Mapa. WP-2.2: se descarga al abrirlo. */
import { FederatedNodeDetailModal } from '../components/FederatedNodeDetailModal';
import type { DatosTerritorio } from '../hooks/useDatosTerritorio';
import { useFederatedMutationHandlers } from '../hooks/useFederatedMutationHandlers';
import type { FocoMapa } from '../hooks/useFocoMapa';
import { conMovimiento } from '../lib/comoSeVe';
import { llevarA } from '../lib/llevarA';
import { hashDeLugar } from '../lib/lugarElegido';
import { alternarSoberaniaNodo } from '../lib/soberaniaNodo';

export interface PropsDetalleNodo {
  datos: DatosTerritorio;
  foco: FocoMapa;
  onElegirNodo: (nodeKey: string) => void;
  /** El laboratorio pasa la suya para mostrar la última alerta. */
  onToggleNodeSovereignty?: (nodeKey: string) => Promise<void>;
  /** El laboratorio no tiene la pantalla Mapa: pasa la suya. */
  onVerEnMapa?: (territorioId: string) => void;
}

/** Abre el Mapa en ese departamento, en el momento: no queda nada guardado que lo reabra después. */
function verEnMapa(clave: string): void {
  window.location.hash = hashDeLugar(clave);
  window.setTimeout(() => llevarA('cartografia-entrada'));
}

export default function DetalleNodo({ datos, foco, onElegirNodo, onToggleNodeSovereignty, onVerEnMapa }: PropsDetalleNodo) {
  const acciones = useFederatedMutationHandlers({ reloadModel: datos.cargarModeloFederado, eventsRaw: datos.eventsRaw });
  const clave = foco.inspectedNodeKey;
  if (clave === null) return null;

  return (
    <FederatedNodeDetailModal
      territorio={datos.territoriosItems.find((t) => t.key === clave) ?? null}
      onClose={() => foco.setInspectedNodeKey(null)}
      layers={datos.layersByNode[clave] ?? []}
      categories={datos.categoriesByNode[clave] ?? []}
      features={datos.features}
      reports={datos.reports}
      spatialGeometries={datos.spatialGeometries}
      sovereigntyRecord={datos.federalSovereignty.find((s) => s.nodeKey === clave) ?? null}
      onAdvanceReport={acciones.handleAdvanceReport}
      onToggleNodeSovereignty={
        onToggleNodeSovereignty ??
        (async (nodeKey) => {
          await alternarSoberaniaNodo(nodeKey, datos.federalSovereignty, datos.cargarModeloFederado);
        })
      }
      onNavigateToExplorer={(nodeKey) => {
        onElegirNodo(nodeKey);
        document.getElementById('nodos-federados')?.scrollIntoView({ behavior: conMovimiento() ? 'smooth' : 'instant', block: 'start' });
      }}
      onVerEnMapa={onVerEnMapa ?? (() => verEnMapa(clave))}
      onVisualValidateAsset={acciones.handleVisualValidateAsset}
      onExportVerified={acciones.handleWorkspaceExportVerified}
    />
  );
}
