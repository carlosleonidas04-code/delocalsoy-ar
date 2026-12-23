/**
 * Franja «San Juan ▾ › Nodo › Subnodo» conectada a la dirección (MONTAJE #962,
 * EV-212). Elegir un lugar escribe el hash y abre el Mapa; nunca se escribe un
 * hash que no sepamos leer (R15). WP-2.2: salió de App.tsx sin cambios.
 */
import type { RutaProducto } from '../hooks/useRutaProducto';
import { SLUG_DE_NODO_CANONICO } from '../lib/nodoSlugs';
import { NODOS_NAV_ITEMS, getSubnodosByNode } from '../lib/nodosSubnodosCatalog';
import { TerritorialNavStrip } from './TerritorialNavStrip';

export function FranjaTerritorial({
  ruta,
  onElegirNodo,
}: {
  ruta: RutaProducto;
  onElegirNodo: (nodeKey: string) => void;
}) {
  const abrir = (hash: string) => {
    ruta.setDestino('mapa');
    window.location.hash = hash;
  };
  return (
    <TerritorialNavStrip
      activeNodeId={ruta.canonicoEnFranja}
      activeSubnodoId={ruta.subnodoId}
      onSelectNode={(nodeId) => {
        const slug = SLUG_DE_NODO_CANONICO[nodeId];
        if (!slug) return;
        onElegirNodo(slug);
        abrir(`#nodo/${slug}`);
      }}
      onSelectSubnodo={(subId) => {
        if (subId === null) {
          abrir(`#nodo/${SLUG_DE_NODO_CANONICO[ruta.canonicoActivo]}`);
          return;
        }
        for (const nodo of NODOS_NAV_ITEMS) {
          const sub = getSubnodosByNode(nodo.id).find((s) => s.id === subId);
          const slug = SLUG_DE_NODO_CANONICO[nodo.id];
          if (!sub || !slug) continue;
          onElegirNodo(slug);
          abrir(`#nodo/${slug}/${sub.slug}`);
          return;
        }
      }}
      onNavigateHash={(hash) => {
        window.location.hash = hash;
      }}
    />
  );
}
