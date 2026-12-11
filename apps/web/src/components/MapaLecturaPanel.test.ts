// REF-R7 (#640, épica REF #633) + rediseño del territorio, slice 3: prueba de
// MapaLecturaPanel — líneas por capa sin ranking (orden fijo), cobertura
// honesta (R15) y lenguaje de vecino sin códigos ni etiquetas en inglés
// (REF-R4 / OP-R1).

import { describe, expect, it } from 'vitest';
import { coberturaCapa, lineasTerritorio } from './MapaLecturaPanel';
import type { ConteoPorCapa, ConteoPorNodo } from './conteosTerritoriales';

describe('MapaLecturaPanel — lectura textual y cobertura honesta (R15)', () => {
  it('un nodo sin conteo dice «sin dato» en cada capa, en orden fijo y con etiquetas de vecino', () => {
    const lineas = lineasTerritorio(null);
    expect(lineas.map((l) => l.etiqueta)).toEqual([
      'Activos del territorio',
      'Problemáticas',
      'Espacio público',
      'Corredores (en estudio)',
    ]);
    for (const l of lineas) expect(l.texto).toBe('sin dato');
  });

  it('un nodo con conteo muestra el total por capa sin reordenar por cantidad', () => {
    const base = (capa: ConteoPorCapa['capa'], total: number): ConteoPorCapa => ({
      capa, total, porEstado: {}, estadoOtroCrudo: [], ultimoQuarter: null,
    });
    const nodo: ConteoPorNodo = {
      nodeKey: 'capital',
      total: 9,
      porCapa: {
        assets: base('assets', 1),
        problems: base('problems', 7),
        public_space: base('public_space', 0),
        corredores: base('corredores', 1),
      },
    };
    const lineas = lineasTerritorio(nodo);
    expect(lineas.map((l) => l.clave)).toEqual(['assets', 'problems', 'public_space', 'corredores']);
    expect(lineas.map((l) => l.texto)).toEqual(['1', '7', '0', '1']);
  });

  it('cobertura con total 0 declara ausencia en llano', () => {
    const c: ConteoPorCapa = { capa: 'assets', total: 0, porEstado: {}, estadoOtroCrudo: [], ultimoQuarter: null };
    expect(coberturaCapa(c)).toBe('todavía no hay datos cargados en esta capa');
  });

  it('cobertura con datos declara estados y corte, y un estado desconocido nunca muestra su código', () => {
    const c: ConteoPorCapa = {
      capa: 'corredores',
      total: 3,
      porEstado: { verified: 1, pending: 1, otro: 1 },
      estadoOtroCrudo: ['estado_raro'],
      ultimoQuarter: '2026-Q2',
    };
    const s = coberturaCapa(c);
    expect(s).toContain('1 verificados');
    expect(s).toContain('1 pendientes de validación');
    expect(s).toContain('algunos sin clasificar');
    expect(s).toContain('último trimestre con datos: 2026-Q2');
    expect(s).not.toContain('estado_raro');
    expect(s).not.toContain('otro');
  });
});
