// WP-0.7 (plan de lanzamiento #1107): la categoría del reporte se lee con su
// nombre («Luminaria averiada») y el código del contrato («broken_lamp») no
// llega a la pantalla. Node pura (sin DOM, sin red): los componentes se
// renderizan con react-dom/server y las lecturas usan un cliente de prueba.

import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ReporteAltaSchema } from '@delocalsoy/contracts';
import { describe, expect, it } from 'vitest';
import type { CategoriaNodo } from '../../lib/artefactoA1';
import { CATEGORIA_OTRO_PROBLEMA, nombreCategoria, ordenarCategorias, vocabulariosPorNodo } from '../../lib/categoriasReporte';
import { CategoriaVoz } from './MisReportesVecino';

const CAPITAL: CategoriaNodo[] = [
  { id: 'c-1', code: 'broken_lamp', label: 'Luminaria averiada', layer: 'public_lighting' },
  { id: 'c-2', code: 'sin_label', label: '  ', layer: 'public_lighting' },
];
const CAUCETE: CategoriaNodo[] = [
  { id: 'c-3', code: 'obstructed_channel', label: 'Acequia o canal obstruido', layer: 'hydrology' },
];

const voz = (codigo: string, vocabulario: CategoriaNodo[] | null | undefined) =>
  renderToStaticMarkup(createElement(CategoriaVoz, { codigo, vocabulario }));

describe('nombreCategoria — del código del contrato al nombre del vocabulario', () => {
  it('devuelve el nombre que declara el nodo', () => {
    expect(nombreCategoria('broken_lamp', CAPITAL)).toBe('Luminaria averiada');
  });

  it('código fuera del vocabulario, nombre vacío o vocabulario sin cargar → null (R15)', () => {
    expect(nombreCategoria('flood_risk', CAPITAL)).toBeNull();
    expect(nombreCategoria('sin_label', CAPITAL)).toBeNull();
    expect(nombreCategoria('broken_lamp', null)).toBeNull();
  });
});

describe('ordenarCategorias — las opciones del paso 1 (WP-0.9)', () => {
  const opcion = (code: string, label: string): CategoriaNodo => ({ id: code, code, label, layer: '' });

  it('de la A a la Z por nombre, con «Otro problema» al final', () => {
    const deLaApi = [
      opcion('broken_lamp', 'Luminaria averiada'),
      opcion('damaged_sidewalk', 'Vereda dañada'),
      opcion('other_problem', 'Otro problema'),
      opcion('at_risk_tree', 'Árbol en riesgo'),
      opcion('waste_dumping', 'Microbasural o residuos abandonados'),
    ];
    expect(ordenarCategorias(deLaApi).map((c) => c.label)).toEqual([
      'Árbol en riesgo',
      'Luminaria averiada',
      'Microbasural o residuos abandonados',
      'Vereda dañada',
      'Otro problema',
    ]);
    expect(deLaApi[0].code).toBe('broken_lamp'); // no toca la lista original
  });

  it('«Otro problema» es un código que el contrato acepta, no texto libre', () => {
    const alta = (categoria: string) =>
      ReporteAltaSchema.safeParse({ nodo_key: 'rawson', categoria, descripcion: 'Un cartel caído', lat: -31.58, lng: -68.53 });
    expect(alta(CATEGORIA_OTRO_PROBLEMA).success).toBe(true);
    expect(alta('cartel caído').success).toBe(false);
  });

  it('guardia: Reportar no ofrece escribir la categoría a mano', () => {
    const fuente = readFileSync(new URL('ReportarDestino.tsx', import.meta.url), 'utf8');
    expect(fuente).not.toMatch(/onChange=\{\(e\) => setCategoria/);
  });
});

describe('vocabulariosPorNodo — «Mis reportes» puede traer varios nodos', () => {
  it('lee una vez cada nodo, y el que falla no arrastra a los demás', async () => {
    const leidos: string[] = [];
    const v = await vocabulariosPorNodo(
      async (nodo) => {
        leidos.push(nodo);
        if (nodo === 'iglesia') throw new Error('sin conexión');
        return nodo === 'capital' ? CAPITAL : CAUCETE;
      },
      ['capital', 'caucete', 'capital', null, 'iglesia']
    );
    expect(leidos).toEqual(['capital', 'caucete', 'iglesia']);
    expect(v).toEqual({ capital: CAPITAL, caucete: CAUCETE, iglesia: null });
  });
});

describe('CategoriaVoz — lo que lee el vecino', () => {
  it('muestra el nombre y nunca el código', () => {
    expect(voz('broken_lamp', CAPITAL)).toBe('Luminaria averiada');
    for (const vocabulario of [undefined, null, CAUCETE]) {
      expect(voz('broken_lamp', vocabulario)).not.toContain('broken_lamp');
    }
  });

  it('cargando, falla y sin nombre son tres textos distintos (R5/R15)', () => {
    const textos = [voz('broken_lamp', undefined), voz('broken_lamp', null), voz('broken_lamp', CAUCETE)];
    expect(textos).toEqual(['cargando la categoría…', 'no se pudo cargar la categoría', 'categoría sin nombre']);
  });
});

describe('guardia — ninguna pantalla de Reportar imprime la categoría cruda', () => {
  it.each(['ReportarDestino.tsx', 'MisReportesVecino.tsx'])('%s', (archivo) => {
    const fuente = readFileSync(new URL(archivo, import.meta.url), 'utf8');
    // {r.categoria} como hijo de JSX; codigo={r.categoria} es una propiedad y sí vale.
    expect(fuente.match(/(?<!=)\{\s*(?:\w+\.)*categoria\s*\}/g) ?? []).toEqual([]);
  });
});
