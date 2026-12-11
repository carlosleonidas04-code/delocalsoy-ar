// Slice 3 del rediseño del territorio — «El mapa en texto» en lenguaje de
// vecino. Prueba pura (sin DOM): ningún texto visible lleva jerga de
// ingeniería ni etiquetas en inglés (OP-R1, épica #724), la ausencia se dice
// sin inventar (R15) y el orden de las capas es el fijo (anti-ranking R5).

import { describe, expect, it } from 'vitest';
import {
  FUENTE_CAPA_VECINO,
  INTRO_MAPA_TEXTO,
  MENSAJE_SIN_NODOS,
  NOTA_CAPA_EN_ESTUDIO,
  PIE_FUENTE_CAPAS,
  TITULO_FUENTE_CAPAS,
  TITULO_MAPA_TEXTO,
  UNIDAD_ELEMENTOS,
  etiquetaCapaVecino,
  lineasCapasNodo,
  pieCapaVecino,
  textoCoberturaCapa,
  textoEnlaceNodo,
} from './mapaLecturaTexto';

const PROHIBIDAS = [
  'HITUB', 'PostGIS', 'SHA-256', 'Ed25519', 'CORE-0', 'Track A', 'Sincronizar núcleo',
  'WCAG', 'ADR', 'R15', 'R5', 'IT-R', 'REF-R', 'null', '≠', 'v0.1', 'hipótesis v',
  'Assets', 'Problems', 'Public Space', 'GET /', 'DataSource', 'MAP_GEOMETRY', 'geometría(s)', 'crudo',
];

const CLAVES = ['assets', 'problems', 'public_space', 'corredores'];

function textosVisibles(): string[] {
  return [
    TITULO_MAPA_TEXTO, INTRO_MAPA_TEXTO, MENSAJE_SIN_NODOS, TITULO_FUENTE_CAPAS, PIE_FUENTE_CAPAS,
    FUENTE_CAPA_VECINO, UNIDAD_ELEMENTOS, NOTA_CAPA_EN_ESTUDIO,
    ...CLAVES.map(etiquetaCapaVecino),
    etiquetaCapaVecino('clave_nueva'),
    textoEnlaceNodo('Capital'), textoEnlaceNodo(''),
    textoCoberturaCapa({ total: 0, porEstado: {}, estadoOtroCrudo: [], ultimoQuarter: null }),
    textoCoberturaCapa({
      total: 4,
      porEstado: { verified: 1, community_validated: 1, pending: 1, synthetic_demo: 1 },
      estadoOtroCrudo: [],
      ultimoQuarter: '2026-Q3',
    }),
    pieCapaVecino('1 verificados', true),
    pieCapaVecino('1 verificados', false),
  ];
}

describe('El mapa en texto — lenguaje de vecino (OP-R1)', () => {
  it('ningún texto visible contiene jerga de ingeniería ni etiquetas en inglés', () => {
    for (const texto of textosVisibles()) {
      for (const prohibida of PROHIBIDAS) {
        expect(texto.includes(prohibida), 'jerga "' + prohibida + '" en: ' + texto).toBe(false);
      }
    }
  });

  it('una capa desconocida no muestra su clave', () => {
    expect(etiquetaCapaVecino('clave_nueva')).toBe('Otra capa');
  });
});

describe('El mapa en texto — honestidad de la ausencia y orden fijo (R15, R5)', () => {
  it('sin conteo cada capa dice «sin dato» y el orden es el de las claves recibidas', () => {
    const lineas = lineasCapasNodo(null, CLAVES);
    expect(lineas.map((l) => l.clave)).toEqual(CLAVES);
    expect(lineas.every((l) => l.texto === 'sin dato')).toBe(true);
  });

  it('con conteo el total se muestra tal cual, un cero real sigue siendo 0 y el orden no depende del total', () => {
    const lineas = lineasCapasNodo({ assets: { total: 1 }, problems: { total: 9 }, public_space: { total: 0 } }, CLAVES);
    expect(lineas.map((l) => l.texto)).toEqual(['1', '9', '0', 'sin dato']);
    expect(lineas.map((l) => l.clave)).toEqual(CLAVES);
  });

  it('total 0 en cobertura dice que todavía no hay datos', () => {
    expect(textoCoberturaCapa({ total: 0, porEstado: {}, estadoOtroCrudo: [], ultimoQuarter: null })).toBe(
      'todavía no hay datos cargados en esta capa'
    );
  });

  it('los estados raros se cuentan sin clasificar y no exponen su código', () => {
    const s = textoCoberturaCapa({ total: 2, porEstado: { otro: 2 }, estadoOtroCrudo: [], ultimoQuarter: null });
    expect(s).toContain('algunos sin clasificar');
    expect(s).not.toContain('otro');
  });

  it('el pie de una capa en estudio lo avisa; el de una capa normal no', () => {
    expect(pieCapaVecino('x', true)).toContain('no un trazado oficial');
    expect(pieCapaVecino('x', false)).not.toContain('en estudio');
  });

  it('el enlace al nodo nombra al nodo para distinguirse de los demás', () => {
    expect(textoEnlaceNodo('Caucete')).toBe('Ver los datos de Caucete');
    expect(textoEnlaceNodo('  ')).toBe('Ver los datos del nodo');
  });
});
