// OBJE-CAMPUS RFC-029 (#596, épica #531): «Exportación, Interoperabilidad y
// APIs Públicas» — slice v0.1: banco de exportación de lo ya público
// (GeoJSON / CSV / JSON-LD) + metadatos IDERA v2.0 del catálogo C6.
// REGLAS: 0 rutas nuevas (openapi v7.54.0, 83 paths, intacta — R9 por
// verificación); se serializa CLIENT-SIDE lo ya leído de la API pública,
// jamás datos nuevos; enlazar no copiar (D3). R15: null ≠ 0 — las cautelas
// ausentes se declaran, no se inventan.

import type {
  SpatialGeometryRecord,
  TerritorioFeature,
} from '../data/federatedModel';
import type { FuenteCatalogo } from './laboratorioGis';

/** Declaración honesta: la exportación serializa en el navegador lo ya leído
 * de la API pública — sin rutas nuevas y sin procesamiento en el servidor. */
export const SIN_EXPORTACION_EN_SERVIDOR =
  'La exportación serializa en el navegador lo ya leído de la API pública: sin rutas nuevas (openapi v7.54.0, 83 paths, intacta) y sin procesamiento en el servidor.';

/** Declaración honesta: la exportación convierte FORMATO de lo ya público —
 * no expone datos nuevos ni re-proyecta coordenadas. El par (x, y) de los
 * features es coordenada de PRESENTACIÓN (ADR-030, proyección 0–100 sobre la
 * envolvente del nodo): jamás se interpreta como lat/lng. */
export const SIN_REINTERPRETACION_DE_COORDENADAS =
  'La exportación convierte formato de lo ya público, no expone datos nuevos. El par (x, y) de los features es coordenada de presentación (ADR-030): jamás se interpreta como lat/lng.';

/** Regla de federación (D3): el metadato enlaza a la fuente declarada en el
 * catálogo C6, jamás copia el dato; el estado de vigencia viaja visible. */
export const REGLA_FEDERACION =
  'Los metadatos enlazan a la fuente declarada en el catálogo C6 (jamás copian el dato: enlazar no copiar, D3) y el estado de vigencia de cada fuente viaja visible (stale visible).';

/** Motivo declarado cuando un polígono no se convierte en v0.1. */
export const SIN_CONVERSION_POLYGON_V01 =
  'sin_conversion_polygon_v0.1: los anillos del polígono no se interpretan en v0.1 (R15: se declara, no se simula).';

// ---------- GeoJSON (RFC 7946) sobre geometrías con realCoords ----------

export type GeoJSONGeometry =
  | { type: 'Point'; coordinates: [number, number] }
  | { type: 'LineString'; coordinates: Array<[number, number]> }
  | null;

export interface GeoJSONFeature {
  type: 'Feature';
  geometry: GeoJSONGeometry;
  properties: Record<string, unknown>;
}

export interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}

/** Convierte un par real { lat, lng } a coordenada GeoJSON [longitud, latitud]
 * (RFC 7946). Aquí SÍ hay semántica declarada: realCoords es lat/lng real. */
function parGeo(p: { lat: number; lng: number }): [number, number] {
  return [p.lng, p.lat];
}

function propsDeGeometria(g: SpatialGeometryRecord): Record<string, unknown> {
  return {
    id: g.id,
    nodo: g.nodeKey,
    capa: g.layerKey,
    dominio: g.domain,
    titulo: g.title,
    tipo_geometria: g.geometryType,
    srid: g.srid,
    metrica: g.metricLabel,
    custodios: [...g.custodians],
    estado: g.status,
    trimestre: g.quarter,
    fuente: 'GET /api/modelo-federado (lectura pública, ADR-040)',
  };
}

export function aGeoJSON(
  geoms: readonly SpatialGeometryRecord[] | null | undefined,
): GeoJSONFeatureCollection {
  const lista = Array.isArray(geoms) ? geoms : [];
  return {
    type: 'FeatureCollection',
    features: lista.map((g) => {
      const props = propsDeGeometria(g);
      if (g.geometryType === 'Point') {
        const p = g.realCoords[0];
        return p
          ? { type: 'Feature' as const, geometry: { type: 'Point' as const, coordinates: parGeo(p) }, properties: props }
          : {
              type: 'Feature' as const,
              geometry: null,
              properties: { ...props, conversion: 'sin_coordenada_real_declarada (R15)' },
            };
      }
      if (g.geometryType === 'LineString') {
        return {
          type: 'Feature' as const,
          geometry: { type: 'LineString' as const, coordinates: g.realCoords.map(parGeo) },
          properties: props,
        };
      }
      return { type: 'Feature' as const, geometry: null, properties: { ...props, conversion: SIN_CONVERSION_POLYGON_V01 } };
    }),
  };
}

export interface ResumenExport {
  total: number;
  convertidas: number;
  sin_conversion: number;
  sin_coordenada_real: number;
}

export function resumenExport(
  geoms: readonly SpatialGeometryRecord[] | null | undefined,
): ResumenExport {
  const lista = Array.isArray(geoms) ? geoms : [];
  const r = { total: lista.length, convertidas: 0, sin_conversion: 0, sin_coordenada_real: 0 };
  for (const g of lista) {
    if (g.geometryType === 'Polygon') r.sin_conversion += 1;
    else if (g.geometryType === 'Point' && g.realCoords.length === 0) r.sin_coordenada_real += 1;
    else r.convertidas += 1;
  }
  return r;
}

// ---------- CSV tabular de features públicas ----------

const COLUMNAS_CSV = [
  'id',
  'nodo',
  'capa',
  'dominio',
  'titulo',
  'tipo',
  'estado_epistemico',
  'observado_en',
  'fuente',
  'es_sintetico',
  'x_presentacion',
  'y_presentacion',
] as const;

function escapeCsv(val: unknown): string {
  if (val === null || val === undefined) return '';
  const s = String(val);
  return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

/** CSV de features públicas: atributos crudos; el par (x, y) viaja etiquetado
 * como PRESENTACIÓN (ADR-030), jamás como geografía. */
export function aCsv(
  features: readonly TerritorioFeature[] | null | undefined,
): string {
  const lista = Array.isArray(features) ? features : [];
  const filas = lista.map((f) =>
    [
      f.id,
      f.nodeKey,
      f.layer,
      f.domain,
      f.title,
      f.type,
      f.status,
      f.observedAt,
      f.sourceLabel,
      f.isSynthetic === true,
      f.x,
      f.y,
    ]
      .map(escapeCsv)
      .join(','),
  );
  return [COLUMNAS_CSV.join(','), ...filas].join('\n');
}

// ---------- JSON-LD (schema.org) ----------

/** JSON-LD (patrón jsonLdComercio MK-3c, EV-096): ItemList de las features
 * públicas — SOLO atributos que el contrato ya publica; sin GeoCoordinates:
 * el par (x, y) es presentación (ADR-030), no geografía (R15). */
export function aJsonLd(
  features: readonly TerritorioFeature[] | null | undefined,
): Record<string, unknown> {
  const lista = Array.isArray(features) ? features : [];
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Capas públicas DELocalSoy.AR (modelo federado, lectura pública)',
    numberOfItems: lista.length,
    itemListElement: lista.map((f, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Thing',
        name: f.title,
        identifier: f.id,
        additionalProperty: [
          { '@type': 'PropertyValue', name: 'nodo', value: f.nodeKey },
          { '@type': 'PropertyValue', name: 'capa', value: f.layer },
          { '@type': 'PropertyValue', name: 'dominio', value: f.domain },
          { '@type': 'PropertyValue', name: 'tipo', value: f.type },
          { '@type': 'PropertyValue', name: 'estado_epistemico', value: f.status },
          { '@type': 'PropertyValue', name: 'es_sintetico', value: f.isSynthetic === true },
        ],
      },
    })),
  };
}

// ---------- Metadatos IDERA v2.0 (catálogo C6 → enlazar no copiar) ----------

export interface MetadatoIdera {
  titulo: string;
  clave: string;
  organismo_responsable: string;
  tipo: string;
  /** El catálogo C6 no declara un resumen abstracto: null ≠ 0 (R15). */
  resumen: null;
  licencia: string | null;
  /** Enlace a la fuente declarada; jamás copia del dato (D3). */
  enlace: string | null;
  estado_vigencia: string;
  /** Cautela declarada por la propia fuente en el catálogo. */
  cautela: string | null;
  perfil: string;
}

const PERFIL_IDERA = 'IDERA Perfil de Metadatos v2.0 (núcleo, mapeo v0.1)';

export function metadatosIdera(
  fuentes: readonly FuenteCatalogo[] | null | undefined,
): MetadatoIdera[] {
  const lista = Array.isArray(fuentes) ? fuentes : [];
  return lista.map((f) => ({
    titulo: f.nombre,
    clave: f.key,
    organismo_responsable: f.organismo,
    tipo: f.tipo,
    resumen: null,
    licencia: f.licencia ?? null,
    enlace: f.url ?? null,
    estado_vigencia: f.estado,
    cautela: f.url
      ? f.cautela && f.cautela.trim().length > 0
        ? f.cautela
        : null
      : 'sin enlace declarado en el catálogo (null ≠ 0, R15)',
    perfil: PERFIL_IDERA,
  }));
}
