import { describe, expect, it } from 'vitest';

// Tablero C (#781): lógica del dominio «corredores» contra las formas reales
// de la API (apps/api/src/routes/corredores.ts, main @ 1e02c0ba).
// R15: la red es relacional (sin geometría) y 'candidate' es hipótesis de
// diseño DH, jamás traza oficial.

import {
  etiquetaContinuidad,
  etiquetaModo,
  etiquetaStatusCorredor,
  normalizarDetalleCorredor,
  normalizarListaCorredores,
} from './corredores';

const LISTA = {
  success: true,
  data: [
    {
      key: 'cor_eje_north_sur_v1',
      label: 'Eje norte–sur del nodo Capital',
      proposito: 'ordenar la lectura de movilidad del eje céntrico',
      status: 'candidate',
      nodo_key: 'capital',
      segmentos_count: 3,
      hitos_count: 2,
      continuidad: 'ok',
    },
    {
      key: 'cor_rio_prefloud',
      label: 'Corredor del río',
      proposito: 'hipótesis de conexión costera',
      status: 'candidate',
      nodo_key: 'capital',
      segmentos_count: 2,
      hitos_count: 1,
      continuidad: 'ruptura',
    },
  ],
};

const DETALLE = {
  success: true,
  data: {
    key: 'cor_eje_north_sur_v1',
    label: 'Eje norte–sur del nodo Capital',
    proposito: 'ordenar la lectura de movilidad del eje céntrico',
    status: 'candidate',
    nodo_key: 'capital',
    hitos: [
      { key: 'hito_plaza_25_mayo', label: 'Plaza 25 de Mayo', tipo: 'plaza', lat: -31.53, lng: -68.53, notas: null },
    ],
    subnodos: [{ key: 'sn_centro', label: 'Centro' }],
    segmentos: [
      {
        secuencia: 1,
        from: { tipo: 'hito', key: 'hito_plaza_25_mayo' },
        to: { tipo: 'subnodo', key: 'sn_centro' },
        modos: ['walk', 'bus'],
        observaciones: 'testimonio de diseño, no catastro',
        observed_at: '2026-11-01',
        fuente: 'https://ejemplo.ar/fuente-tramo-1',
      },
    ],
    continuidad: 'ruptura',
    rupturas: ['segmento 2 sin eslabón previo (secuencia discontinua)'],
  },
};

describe('normalizarListaCorredores (Tablero C #781 — GET /api/corredores)', () => {
  it('normaliza la lista real con continuidad y conteos', () => {
    const l = normalizarListaCorredores(LISTA);
    expect(l).toHaveLength(2);
    expect(l[0]?.key).toBe('cor_eje_north_sur_v1');
    expect(l[0]?.segmentos_count).toBe(3);
    expect(l[1]?.continuidad).toBe('ruptura');
  });

  it('404/500 o cuerpo sin data → lista vacía honesta', () => {
    expect(normalizarListaCorredores({ success: false, error: 'fallo al listar corredores' })).toEqual([]);
    expect(normalizarListaCorredores(null)).toEqual([]);
    expect(normalizarListaCorredores({})).toEqual([]);
  });

  it('descarta filas sin key sin inventar datos (R15)', () => {
    expect(normalizarListaCorredores({ success: true, data: [{ label: 'sin key' }, LISTA.data[0]] })).toHaveLength(1);
  });
});

describe('normalizarDetalleCorredor (GET /api/corredores/:key)', () => {
  it('normaliza el detalle real con hitos, subnodos y segmentos con fuente', () => {
    const d = normalizarDetalleCorredor(DETALLE);
    expect(d).not.toBeNull();
    expect(d?.hitos).toHaveLength(1);
    expect(d?.hitos[0]?.lat).toBe(-31.53);
    expect(d?.subnodos[0]?.key).toBe('sn_centro');
    expect(d?.segmentos[0]?.modos).toEqual(['walk', 'bus']);
    expect(d?.segmentos[0]?.fuente).toBe('https://ejemplo.ar/fuente-tramo-1');
    expect(d?.rupturas).toHaveLength(1);
  });

  it('404 sin eco → null honesto (ADR-036)', () => {
    expect(normalizarDetalleCorredor({ success: false, error: 'corredor inexistente' })).toBeNull();
    expect(normalizarDetalleCorredor(null)).toBeNull();
    expect(normalizarDetalleCorredor({ success: true, data: {} })).toBeNull();
  });

  it('jamás presenta el status candidate como traza oficial', () => {
    expect(etiquetaStatusCorredor('candidate')).toContain('Hipótesis de diseño');
    expect(etiquetaStatusCorredor('candidate')).toContain('no es traza oficial');
    expect(etiquetaStatusCorredor(null)).toBe('estado sin dato');
    expect(etiquetaContinuidad('ruptura')).toContain('rupturas');
    expect(etiquetaModo('walk')).toBe('a pie');
    expect(etiquetaModo('financiado_por_nadie')).toBe('financiado_por_nadie');
  });
});
