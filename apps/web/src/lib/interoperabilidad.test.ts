import { describe, expect, it } from 'vitest';
import type { SpatialGeometryRecord, TerritorioFeature } from '../data/federatedModel';
import type { FuenteCatalogo } from './laboratorioGis';
import {
  aCsv,
  aGeoJSON,
  aJsonLd,
  metadatosIdera,
  REGLA_FEDERACION,
  resumenExport,
  SIN_CONVERSION_POLYGON_V01,
  SIN_EXPORTACION_EN_SERVIDOR,
  SIN_REINTERPRETACION_DE_COORDENADAS,
} from './interoperabilidad';

// OBJE-CAMPUS RFC-029 (#596, épica #531): banco de exportación e
// interoperabilidad v0.1. R15: el par (x, y) de features es presentación
// (ADR-030) — jamás se interpreta como lat/lng; los vacíos se declaran.

const geom = (over: Partial<SpatialGeometryRecord> = {}): SpatialGeometryRecord => ({
  id: 'g1',
  nodeKey: 'capital',
  layerKey: 'assets',
  domain: 'assets',
  title: 'Punto público',
  geometryType: 'Point',
  srid: 4326,
  wkt: 'POINT(-68.53 -31.53)',
  metricLabel: '1 activo',
  custodians: ['community'],
  status: 'verified',
  quarter: '2026-Q4',
  schematicPath: [{ x: 10, y: 20 }],
  realCoords: [{ lat: -31.53, lng: -68.53 }],
  color: '#000000',
  ...over,
});

const feature = (over: Partial<TerritorioFeature> = {}): TerritorioFeature => ({
  id: 'f1',
  nodeKey: 'capital',
  layer: 'assets',
  x: 50,
  y: 50,
  title: 'Activo "central", verificado',
  status: 'verified',
  observedAt: '2026-11-01',
  sourceLabel: 'fuente pública',
  isSynthetic: false,
  type: 'asset',
  domain: 'assets',
  ...over,
});

const fuente = (over: Partial<FuenteCatalogo> = {}): FuenteCatalogo => ({
  key: 'fuente-x',
  organismo: 'Organismo X',
  nombre: 'Fuente X',
  url: 'https://example.gov.ar/x',
  tipo: 'cartografia',
  licencia: 'CC-BY',
  estado: 'vigente',
  cautela: 'cautela declarada',
  ...over,
});

describe('banco de exportación e interoperabilidad (RFC-029, #596)', () => {
  it('GeoJSON: un punto real se convierte a [longitud, latitud] (RFC 7946) con props crudas', () => {
    const fc = aGeoJSON([geom()]);
    expect(fc.type).toBe('FeatureCollection');
    expect(fc.features).toHaveLength(1);
    expect(fc.features[0].geometry).toEqual({ type: 'Point', coordinates: [-68.53, -31.53] });
    expect(fc.features[0].properties).toMatchObject({ id: 'g1', nodo: 'capital', estado: 'verified', srid: 4326 });
  });

  it('GeoJSON: LineString convierte cada par; Polygon queda null con motivo declarado (R15)', () => {
    const linea = aGeoJSON([geom({ geometryType: 'LineString', realCoords: [{ lat: -31.5, lng: -68.5 }, { lat: -31.6, lng: -68.6 }] })]);
    expect(linea.features[0].geometry).toEqual({ type: 'LineString', coordinates: [[-68.5, -31.5], [-68.6, -31.6]] });
    const poligono = aGeoJSON([geom({ geometryType: 'Polygon' })]);
    expect(poligono.features[0].geometry).toBeNull();
    expect(poligono.features[0].properties.conversion).toBe(SIN_CONVERSION_POLYGON_V01);
  });

  it('GeoJSON: punto sin realCoords no inventa geografía (null + declaración honesta)', () => {
    const fc = aGeoJSON([geom({ realCoords: [] })]);
    expect(fc.features[0].geometry).toBeNull();
    expect(String(fc.features[0].properties.conversion)).toContain('sin_coordenada_real_declarada');
  });

  it('resumenExport cuenta convertidas, sin conversión y sin coordenada real (null ≠ 0)', () => {
    const r = resumenExport([
      geom(),
      geom({ id: 'g2', geometryType: 'Polygon' }),
      geom({ id: 'g3', realCoords: [] }),
      geom({ id: 'g4', geometryType: 'LineString', realCoords: [{ lat: -31.5, lng: -68.5 }] }),
    ]);
    expect(r).toEqual({ total: 4, convertidas: 2, sin_conversion: 1, sin_coordenada_real: 1 });
  });

  it('CSV: encabezado etiqueta x/y como presentación (ADR-030) y escapa comillas', () => {
    const csv = aCsv([feature()]);
    const lineas = csv.split('\n');
    expect(lineas[0]).toContain('x_presentacion,y_presentacion');
    expect(lineas[1]).toContain('"Activo ""central"", verificado"');
    expect(lineas[1]).toContain(',50,50');
  });

  it('JSON-LD: @context schema.org + ItemList, sin GeoCoordinates (el par es presentación, R15)', () => {
    const ld = aJsonLd([feature(), feature({ isSynthetic: true })]) as Record<string, any>;
    expect(ld['@context']).toBe('https://schema.org');
    expect(ld['@type']).toBe('ItemList');
    expect(ld.numberOfItems).toBe(2);
    const item = ld.itemListElement[0].item;
    expect(item['@type']).toBe('Thing');
    expect(item.geo).toBeUndefined();
    expect(ld.itemListElement[1].item.additionalProperty).toEqual(
      expect.arrayContaining([expect.objectContaining({ name: 'es_sintetico', value: true })]),
    );
  });

  it('Metadatos IDERA: enlazan a la fuente, jamás copian el dato; sin enlace → null con cautela', () => {
    const metas = metadatosIdera([fuente(), fuente({ key: 'fuente-y', url: null, licencia: null })]);
    expect(metas).toHaveLength(2);
    expect(metas[0].enlace).toBe('https://example.gov.ar/x');
    expect(metas[0].resumen).toBeNull();
    expect(metas[0].perfil).toContain('IDERA');
    expect(metas[1].enlace).toBeNull();
    expect(metas[1].cautela).toContain('sin enlace declarado');
  });

  it('entradas nulas o vacías → vacío honesto (R15: ausencia declarada, no cero simulado)', () => {
    expect(aGeoJSON(null).features).toHaveLength(0);
    expect(aCsv(undefined).split('\n')).toHaveLength(1);
    const ld = aJsonLd([]) as Record<string, any>;
    expect(ld.numberOfItems).toBe(0);
    expect(metadatosIdera(null)).toEqual([]);
    expect(SIN_EXPORTACION_EN_SERVIDOR.length).toBeGreaterThan(20);
    expect(SIN_REINTERPRETACION_DE_COORDENADAS).toContain('ADR-030');
    expect(REGLA_FEDERACION).toContain('enlazar no copiar');
  });
});
