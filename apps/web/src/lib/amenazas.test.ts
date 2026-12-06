import { describe, expect, it } from 'vitest';

// Tablero A (#782): lógica del dominio «amenaza sísmica» contra la forma
// real de la API (apps/api/src/routes/amenazas.ts, main @ 32fff10c).
// R15: 'declarada' con ingesta null es un vacío declarado, no un cero.

import { etiquetaEstadoCapa, normalizarAmenazas } from './amenazas';

const CATALOGO = {
  success: true,
  data: {
    amenaza: 'sísmica',
    regla: 'Conteos con cobertura y fecha — jamás puntajes ni ranking de riesgo (R5/ADR-036)',
    nodos: [
      {
        nodo_key: 'capital',
        capa_key: 'seismic_risk',
        nombre: 'Amenaza sísmica (INPRES)',
        dominio: 'riesgo',
        estado: 'publicada',
        ingesta: {
          source_id: 'ing-001',
          fuente_key: 'inpres',
          fecha_corte: '2026-10-11',
          crs_normalizado: 'EPSG:4326',
          escala_precision: '1:250.000',
          licencia: null,
        },
      },
      {
        nodo_key: 'caucete',
        capa_key: 'seismic_risk',
        nombre: 'Amenaza sísmica (INPRES)',
        dominio: 'riesgo',
        estado: 'declarada',
        ingesta: null,
      },
    ],
  },
};

describe('normalizarAmenazas (Tablero A #782 — GET /api/amenazas)', () => {
  it('normaliza el catálogo real: nodo con ingesta y procedencia completa', () => {
    const c = normalizarAmenazas(CATALOGO);
    expect(c).not.toBeNull();
    expect(c?.nodos).toHaveLength(2);
    expect(c?.nodos[0]?.estado).toBe('publicada');
    expect(c?.nodos[0]?.ingesta?.fuente_key).toBe('inpres');
    expect(c?.nodos[0]?.ingesta?.fecha_corte).toBe('2026-10-11');
    expect(c?.nodos[0]?.ingesta?.escala_precision).toBe('1:250.000');
  });

  it('capa declarada sin ingesta → null honesto (null ≠ 0, R15)', () => {
    const c = normalizarAmenazas(CATALOGO);
    expect(c?.nodos[1]?.estado).toBe('declarada');
    expect(c?.nodos[1]?.ingesta).toBeNull();
  });

  it('404/500 o cuerpo malformado → null honesto', () => {
    expect(normalizarAmenazas({ success: false, error: 'fallo al armar el catálogo de amenazas' })).toBeNull();
    expect(normalizarAmenazas(null)).toBeNull();
    expect(normalizarAmenazas({})).toBeNull();
  });

  it('descarta nodos sin nodo_key sin inventar datos', () => {
    const c = normalizarAmenazas({ success: true, data: { nodos: [{ nombre: 'sin key' }, CATALOGO.data.nodos[0]] } });
    expect(c?.nodos).toHaveLength(1);
  });

  it('etiquetas en claro del estado de capa', () => {
    expect(etiquetaEstadoCapa('declarada')).toContain('no es un cero');
    expect(etiquetaEstadoCapa('publicada')).toContain('procedencia');
    expect(etiquetaEstadoCapa(null)).toBe('estado sin dato');
  });
});
