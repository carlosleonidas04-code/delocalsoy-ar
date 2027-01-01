/**
 * DELocalSoy.AR — Las capas del Mapa (WP-2.5, ficha §8.1). Fuente única
 * de sus nombres y de su orden: siempre el mismo, nunca por cantidad (ADR-036).
 * Los corredores son una hipótesis de trabajo hasta que los confirme el
 * territorio (IT-R3 #612): sin trazado cargado no se dibuja nada (R15).
 */
import type { SpatialGeometryRecord } from '../data/federatedModel';

export type MapGeometryLayerKey = 'assets' | 'problems' | 'public_space' | 'murales' | 'corredores';

export interface CapaMapa {
  key: MapGeometryLayerKey;
  label: string;
  /** Lo que se lee cuando el lugar elegido no tiene nada en esta capa. */
  vacia: string;
  boundaryStatus?: 'provisional';
}

export const MAP_GEOMETRY_LAYER_GROUPS: readonly CapaMapa[] = [
  { key: 'assets', label: 'Recursos del lugar', vacia: 'Todavía no hay recursos cargados para este lugar.' },
  { key: 'problems', label: 'Problemas reportados', vacia: 'Todavía no hay problemas cargados para este lugar.' },
  {
    key: 'public_space',
    label: 'Espacio público y comunidad',
    vacia: 'Todavía no hay espacios públicos cargados para este lugar.',
  },
  { key: 'murales', label: 'Murales', vacia: 'Todavía no hay murales marcados para este lugar.' },
  {
    key: 'corredores',
    label: 'Corredores (trazado provisional)',
    vacia: 'Trazado provisional: todavía no lo confirmó el territorio.',
    boundaryStatus: 'provisional',
  },
];

export const nombreCapa = (clave: MapGeometryLayerKey): string =>
  MAP_GEOMETRY_LAYER_GROUPS.find((c) => c.key === clave)!.label;

export function classifySpatialGeometryLayer(geom: SpatialGeometryRecord): MapGeometryLayerKey {
  if ((geom.domain as string) === 'corredores') return 'corredores';
  if (geom.domain === 'problems') return 'problems';
  if (geom.domain === 'public_space' || geom.domain === 'community') return 'public_space';
  return 'assets';
}
