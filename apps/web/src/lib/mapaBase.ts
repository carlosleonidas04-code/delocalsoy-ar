/**
 * DELocalSoy.AR — Mapa base: Argenmap, del Instituto Geográfico Nacional
 * (D-AR-10, ratificada por la DH el 19-dic-2026: mapa oficial sin clave).
 *
 * La dirección, la atribución y los topes de zoom salen de la configuración
 * del visor oficial (github.com/ign-argentina/argenmap, src/config/default/
 * data.json, leída el 22-dic-2026). El mapa se arma con datos del IGN y de
 * OpenStreetMap: las dos fuentes piden ser nombradas a la vista.
 */
import { enSanJuan, type PuntoMapa } from './puntoMapa';

export const MAPA_BASE = {
  /** Teselas TMS: el eje vertical va invertido, por eso {-y}. */
  teselas:
    'https://wms.ign.gob.ar/geoserver/gwc/service/tms/1.0.0/capabaseargenmap@EPSG%3A3857@png/{z}/{x}/{-y}.png',
  zoomMinimo: 7,
  zoomMaximo: 18,
  fuentes: [
    { nombre: 'Instituto Geográfico Nacional', url: 'https://www.ign.gob.ar/AreaServicios/Argenmap/IntroduccionV2' },
    { nombre: 'OpenStreetMap', url: 'https://www.osm.org/copyright' },
  ],
} as const;

/**
 * Centro del departamento según la API (la coordenada oficial de su cabecera,
 * WP-0.12). null si no se pudo leer: el mapa abre entonces en toda la
 * provincia, sin inventar un lugar (R15).
 */
export async function centroDepartamento(
  clave: string,
  transporte: (ruta: string) => Promise<Response> = (ruta) => fetch(ruta)
): Promise<PuntoMapa | null> {
  try {
    const cuerpo = (await (await transporte('/api/nodos')).json()) as {
      data?: Array<{ key?: unknown; centro_lat?: unknown; centro_lng?: unknown }>;
    };
    const nodo = cuerpo.data?.find((n) => n.key === clave);
    if (typeof nodo?.centro_lat !== 'number' || typeof nodo.centro_lng !== 'number') return null;
    const centro = { lat: nodo.centro_lat, lng: nodo.centro_lng };
    return enSanJuan(centro) ? centro : null;
  } catch {
    return null;
  }
}
