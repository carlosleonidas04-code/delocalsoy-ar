/** Qué lugar está enfocado en el mapa y de cuál se abrió el detalle. WP-2.2: salió de App.tsx sin cambios. */
import { useCallback, useState } from 'react';
import type { SpatialGeometryRecord } from '../data/federatedModel';
import { conMovimiento } from '../lib/comoSeVe';

function irAlMapa(): void {
  document.getElementById('cartografia-entrada')?.scrollIntoView({ behavior: conMovimiento() ? 'smooth' : 'instant', block: 'start' });
}

export function useFocoMapa() {
  const [focusedTerritorioId, setFocusedTerritorioId] = useState<string | null>(null);
  const [focusedGeometry, setFocusedGeometry] = useState<SpatialGeometryRecord | null>(null);
  const [inspectedNodeKey, setInspectedNodeKey] = useState<string | null>(null);

  const enfocarTerritorio = useCallback((territorioId: string) => {
    setFocusedGeometry(null);
    setFocusedTerritorioId(territorioId);
    irAlMapa();
  }, []);
  const enfocarGeometria = useCallback((geom: SpatialGeometryRecord) => {
    setFocusedTerritorioId(null);
    setFocusedGeometry(geom);
    irAlMapa();
  }, []);

  return {
    focusedTerritorioId,
    focusedGeometry,
    enfocarTerritorio,
    enfocarGeometria,
    inspectedNodeKey,
    setInspectedNodeKey,
  };
}

export type FocoMapa = ReturnType<typeof useFocoMapa>;
