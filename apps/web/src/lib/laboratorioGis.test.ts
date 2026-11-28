// OBJE-RFC-005 (#576, épica OBJE-CAMPUS #531): tests del laboratorio GIS v0.1 —
// k-anonimato ADR-069, composición fuente → ingesta → capa sin duplicar el
// catálogo C6, y estados honestos (null ≠ 0, R15).

import { describe, expect, it } from 'vitest';
import {
  agregadoKAanon,
  componerProcedencia,
  resumenFuentes,
  K_ANON_MINIMO,
  type FuenteCatalogo,
  type IngestaPublicada,
} from './laboratorioGis';

const fuente = (over: Partial<FuenteCatalogo> = {}): FuenteCatalogo => ({
  key: 'IGN',
  organismo: 'Instituto Geográfico Nacional',
  nombre: 'Marco geodésico',
  url: null,
  tipo: 'api',
  licencia: null,
  estado: 'disponible',
  cautela: '',
  ...over,
});

const ingesta = (over: Partial<IngestaPublicada> = {}): IngestaPublicada => ({
  id: 'ing-1',
  fuente_key: 'IGN',
  nodo_key: 'capital',
  capa_servicio: 'marco',
  fecha_acceso: '2026-11-01',
  fecha_corte: '2026-10-31',
  licencia: null,
  crs_normalizado: 'EPSG:4326',
  escala_precision: '1:5000',
  estado: 'publicado',
  ...over,
});

describe('Laboratorio GIS — k-anonimato (ADR-069, patrón Iglesia)', () => {
  it('retiene agregados con menos de k=5 casos, con etiqueta humana', () => {
    const retenido = agregadoKAanon(4);
    expect(retenido.valor).toBeNull();
    expect(retenido.etiqueta).toContain('retenido');
  });

  it('publica agregados con k o más casos', () => {
    expect(agregadoKAanon(5).valor).toBe(5);
    expect(agregadoKAanon(K_ANON_MINIMO + 7).valor).toBe(K_ANON_MINIMO + 7);
  });

  it('null ≠ 0: la ausencia se declara, jamás se muestra como cero (R15)', () => {
    expect(agregadoKAanon(null).valor).toBeNull();
    expect(agregadoKAanon(null).etiqueta).toContain('no es un cero');
    expect(agregadoKAanon(undefined).valor).toBeNull();
  });
});

describe('Laboratorio GIS — composición fuente → ingesta → capa', () => {
  it('compone la matriz sin duplicar el catálogo y conserva el corte mayor real', () => {
    const m = componerProcedencia(
      [fuente(), fuente({ key: "INDEC", organismo: "INDEC", nombre: "Radios censales" })],
      [
        ingesta(),
        ingesta({ id: "ing-2", fuente_key: "IGN", capa_servicio: "hidria", fecha_corte: "2026-11-15" }),
        ingesta({ id: "ing-3", fuente_key: "INDEC", capa_servicio: "radios" }),
      ],
    );
    expect(m.filas).toHaveLength(2);
    expect(m.filas[0].capas.map((c) => c.capa)).toEqual(['marco', 'hidria']);
    expect(m.filas[0].capas[0].publicadas).toBe(1);
    expect(m.filas[0].capas[1].ultimoCorte).toBe('2026-11-15');
    expect(m.totalIngestas).toBe(3);
  });

  it('declara las ingestas que citan una fuente sin fila en el catálogo (hallazgo honesto, R15)', () => {
    const m = componerProcedencia([fuente()], [ingesta({ fuente_key: 'FANTASMA' })]);
    expect(m.sinFilaEnCatalogo).toEqual([{ ingestaId: 'ing-1', fuenteKey: 'FANTASMA' }]);
  });
});

describe('Laboratorio GIS — resumen de fuentes (R15)', () => {
  it('cuenta por estado en orden de aparición y declara las cautelas ausentes', () => {
    const r = resumenFuentes([fuente(), fuente({ key: 'X', estado: 'disponible', cautela: 'zona sensible: solo agregación' }), fuente({ key: 'Y', estado: 'caida', cautela: 'consultar al organismo antes de redistribuir' })]);
    expect(r.porEstado).toEqual([{ estado: 'disponible', count: 2 }, { estado: 'caida', count: 1 }]);
    expect(r.sinCautela).toEqual(['IGN']);
    expect(r.total).toBe(3);
  });

  it('catálogo vacío → ausencia declarada, jamás cero inventado (null ≠ 0)', () => {
    const r = resumenFuentes([]);
    expect(r.porEstado).toEqual([]);
    expect(r.total).toBe(0);
    expect(r.sinCautela).toEqual([]);
  });
});