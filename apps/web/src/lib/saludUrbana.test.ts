import { describe, expect, it } from 'vitest';

// Tablero SAL (#793): catálogo público LIC-R6 y coberturas honestas LIC-R9 /
// LIC-R8 contra las formas reales de la API (apps/api/src/routes/{salud,
// convenios,comunicacion}.ts, main @ 85dd4f9e).
// R15: par sin fuente ingestada o en custodia → valor null, jamás 0.
// R5: cobertura «X de N» con cobertura, jamás ranking entre nodos.

import {
  etiquetaEstadoPar,
  normalizarCatalogoSalud,
  normalizarCobertura,
} from './saludUrbana';

const CATALOGO_REAL = {
  success: true,
  data: {
    dominio: 'salud_urbana',
    regla: 'Solo agregados oficiales federados vía ingestas (DL-11)',
    cautela: 'Conteos departamentales/anuales REFES/DEIS — jamás ranking (R5)',
    indicadores: [{ key: 'camas_internacion', nombre: 'Camas de internación', unidad: 'camas', organismo: 'REFES' }],
    nodos: [
      {
        nodo_key: 'capital',
        pares: [
          {
            indicador: 'camas_internacion',
            nombre: 'Camas de internación',
            unidad: 'camas',
            organismo: 'REFES',
            periodo: '2025',
            valor: 42,
            estado: 'publicado',
            procedencia: { fuente_key: 'refes', source_id: 'refes-2025', fecha_corte: '2025-06-30' },
          },
          {
            indicador: 'camas_internacion',
            nombre: 'Camas de internación',
            unidad: 'camas',
            organismo: 'REFES',
            periodo: null,
            valor: null,
            estado: 'sin_fuente_ingestada',
            procedencia: null,
          },
          {
            indicador: 'camas_internacion',
            nombre: 'Camas de internación',
            unidad: 'camas',
            organismo: 'REFES',
            periodo: null,
            valor: null,
            estado: 'en_custodia',
            procedencia: null,
          },
        ],
      },
    ],
    cobertura: '1 de 3',
  },
  count: 1,
};

describe('normalizarCatalogoSalud (Tablero SAL #793 — GET /api/salud)', () => {
  it('normaliza el catálogo real con estados honestos y procedencia', () => {
    const c = normalizarCatalogoSalud(CATALOGO_REAL);
    expect(c).not.toBeNull();
    expect(c?.nodos).toHaveLength(1);
    expect(c?.nodos[0]?.pares).toHaveLength(3);
    expect(c?.cobertura).toBe('1 de 3');
    const publicado = c?.nodos[0]?.pares[0];
    expect(publicado?.valor).toBe(42);
    expect(publicado?.procedencia?.fuente_key).toBe('refes');
    // R15: null ≠ 0 — el vacío viaja como null, jamás como cero
    expect(c?.nodos[0]?.pares[1]?.valor).toBeNull();
    expect(c?.nodos[0]?.pares[2]?.estado).toBe('en_custodia');
  });

  it('payload inválido o vacío → null honesto (R15)', () => {
    expect(normalizarCatalogoSalud({ success: false, error: 'fallo al armar el catálogo de salud' })).toBeNull();
    expect(normalizarCatalogoSalud(null)).toBeNull();
    expect(normalizarCatalogoSalud({})).toBeNull();
    expect(normalizarCatalogoSalud({ success: true, data: { indicadores: 'no-array' } })).toBeNull();
  });

  it('etiquetas de estado de par en claro (brecha visible, no maquillada)', () => {
    expect(etiquetaEstadoPar('publicado')).toBe('Publicado');
    expect(etiquetaEstadoPar('en_custodia')).toContain('custodia');
    expect(etiquetaEstadoPar('sin_fuente_ingestada')).toContain('Sin fuente');
  });
});

describe('normalizarCobertura (Tablero SAL #793 — coberturas LIC-R9/LIC-R8)', () => {
  it('normaliza la cobertura de convenios «X de N» (nace 0 de N, DL-5)', () => {
    const c = normalizarCobertura({
      success: true,
      data: {
        dominio: 'cooperacion_convenios',
        regla: 'El convenio es acto institucional (DL-14)',
        cautela: 'jamás ranking entre nodos (R5)',
        nodos_con_convenios: 1,
        nodos_totales: 3,
        detalle: [
          { nodo_key: 'capital', convenios_declarados: 2 },
          { nodo_key: 'caucete', convenios_declarados: 0 },
          { nodo_key: 'iglesia', convenios_declarados: 0 },
        ],
        cobertura: '1 de 3',
      },
    }, 'convenios_declarados');
    expect(c?.cobertura).toBe('1 de 3');
    expect(c?.detalle[1]?.convenios_declarados).toBe(0);
    expect(c?.detalle[1]?.avisos_publicados).toBeNull();
  });

  it('normaliza la cobertura de avisos publicados «X de N» (DL-13.6)', () => {
    const c = normalizarCobertura({
      success: true,
      data: {
        dominio: 'comunicacion_publica',
        nodos_con_avisos: 0,
        nodos_totales: 3,
        detalle: [{ nodo_key: 'capital', avisos_publicados: 0 }],
        cobertura: '0 de 3',
      },
    }, 'avisos_publicados');
    expect(c?.nodos_con).toBe(0);
    expect(c?.cobertura).toBe('0 de 3');
    expect(c?.detalle[0]?.avisos_publicados).toBe(0);
    expect(c?.detalle[0]?.convenios_declarados).toBeNull();
  });

  it('payload inválido → null honesto (R15)', () => {
    expect(normalizarCobertura({ success: false, error: 'fallo' }, 'convenios_declarados')).toBeNull();
    expect(normalizarCobertura(null, 'avisos_publicados')).toBeNull();
    expect(normalizarCobertura({}, 'convenios_declarados')).toBeNull();
  });
});
