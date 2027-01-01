/** WP-2.5 (ficha §8): Mapa, qué ver, lista y comparación. Sin DOM ni red. */
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DosLugares } from '../components/mapa/DosLugares';
import { ListaLugares, POR_PAGINA } from '../components/mapa/ListaLugares';
import { QueVer } from '../components/mapa/QueVer';
import type { DatosTerritorio } from '../hooks/useDatosTerritorio';
import type { FocoMapa } from '../hooks/useFocoMapa';
import type { ItemMapa } from '../lib/datosLugar';
import type { LugarElegido } from '../lib/lugarElegido';
import PantallaMapa, { capasALaVista, filasDe } from './PantallaMapa';

const nada = () => {};
const item = (mas: Partial<ItemMapa>): ItemMapa => ({
  id: 'a', capa: 'assets', nombre: 'Plaza', tipo: 'Hitos', punto: { lat: -31.5, lng: -68.5 },
  fuente: 'Municipio', estado: 'Verificado', fecha: null, deEjemplo: false, ...mas,
});
const pantalla = (lugar: LugarElegido | null, noExiste = false) =>
  renderToStaticMarkup(
    createElement(PantallaMapa, {
      datos: { territoriosItems: [] } as unknown as DatosTerritorio,
      foco: { focusedTerritorioId: null } as unknown as FocoMapa,
      lugar, noExiste, reintentarLugares: null, abrirComparacion: false, onElegirNodo: nada,
    }),
  );

describe('Mapa', () => {
  it('sin lugar elegido: los 19 departamentos en lista, cada uno con su dirección', () => {
    const html = pantalla(null);
    expect(html).toContain('<h2>Mapa</h2>');
    expect(html.match(/href="#nodo\//g)).toHaveLength(19);
    expect(html).not.toContain('Recorrido del lugar');
  });

  it('un departamento sin nada cargado abre igual, con su recorrido (H-4)', () => {
    const html = pantalla({ departamento: 'rawson', lugar: null });
    expect(html).toContain('Recorrido del lugar');
    expect(html).toContain('Lo que se publicó de Rawson');
    expect(html).not.toContain('No encontramos');
  });

  it('la pantalla no guarda ni reescribe la dirección: no puede volver sola a otro lugar', () => {
    const fuente = readFileSync(new URL('./PantallaMapa.tsx', import.meta.url), 'utf-8');
    expect(fuente).not.toContain('focusedTerritorioId');
  });

  it('un lugar que no existe se declara y no muestra otro en su nombre', () => {
    expect(pantalla(null, true)).toContain('No encontramos ese lugar.');
  });

  it('no habla de claves ni de Google (H-6)', () => {
    const fuentes = ['./PantallaMapa.tsx', '../components/mapa/MapaLugares.tsx', '../components/mapa/MarcoMapa.tsx'];
    for (const f of fuentes) expect(readFileSync(new URL(f, import.meta.url), 'utf-8')).not.toMatch(/google|VITE_/i);
  });
});

describe('qué ver en el mapa', () => {
  it('arrancan a la vista las que tienen algo; después manda la persona', () => {
    const items = [item({}), item({ id: 'b', capa: 'problems' })];
    expect(capasALaVista(items, {})).toEqual(['assets', 'problems']);
    expect(capasALaVista(items, { assets: false, corredores: true })).toEqual(['problems', 'corredores']);
  });

  it('dice cuántos hay o «Sin dato», nunca un cero (R15)', () => {
    const html = renderToStaticMarkup(createElement(QueVer, { items: [item({})], visibles: ['assets'], onCambiar: nada }));
    expect(html.match(/que-ver__cuantos">([^<]*)/g)!.map((m) => m.split('>')[1])).toEqual(['1', 'Sin dato', 'Sin dato', 'Sin dato', 'Sin dato']);
    expect(html).toContain('Trazado provisional: todavía no lo confirmó el territorio.');
  });
});

describe('los lugares, en lista', () => {
  const lista = (cuantos: number) =>
    renderToStaticMarkup(
      createElement(ListaLugares, {
        de: 'x', onVerEnMapa: nada,
        filas: filasDe(Array.from({ length: cuantos }, (_, i) => item({ id: String(i) })), 'Capital'),
      }),
    );

  it('nunca más de 20 por pantalla, y dice cuántos son en total', () => {
    const html = lista(43);
    expect(html.match(/<li>/g)).toHaveLength(POR_PAGINA);
    expect(html).toContain('Mostrando 1 a 20 de 43');
    expect(html).toContain('Página 1 de 3');
    expect(html).toContain('En orden alfabético.');
  });

  it('con una sola página no hay botones; sin nada, se dice', () => {
    expect(lista(20)).not.toContain('Siguiente');
    expect(lista(0)).toContain('Todavía no hay lugares cargados para esto. Que no figure ninguno no quiere decir que no existan.');
  });

  it('cada fila dice qué es, de dónde y si es de demostración; sin punto no promete el mapa', () => {
    const [reporte] = filasDe([item({ tipo: 'Reporte', capa: 'problems', estado: 'Resuelto' })], 'Capital');
    expect(reporte.detalle).toBe('Reporte · Capital · Problemas reportados · Resuelto');
    const [fila] = filasDe([item({ deEjemplo: true, punto: null })], 'Capital');
    expect(fila.detalle).toBe('Hitos · Capital · Recursos del lugar · Dato de demostración');
    expect(fila.enElMapa).toBe(false);
  });
});

describe('dos lugares, la misma lectura', () => {
  const html = renderToStaticMarkup(
    createElement(DosLugares, {
      lugares: [{ clave: 'capital', nombre: 'Capital' }, { clave: 'caucete', nombre: 'Caucete' }, { clave: 'iglesia', nombre: 'Iglesia' }],
      deEntrada: 'iglesia', abierta: false, onAbrir: nada, onFicha: nada,
    }),
  );

  it('llega plegada y arranca en «Problemáticas urbanas», con el lugar elegido primero', () => {
    expect(html).not.toMatch(/<details[^>]* open/);
    expect(html).toMatch(/aria-pressed="true">Problemáticas urbanas/);
    expect(html).toMatch(/comparar-primero">.*?<option value="iglesia" selected=""/);
  });

  it('las dos listas ofrecen todos los lugares: si se repite uno, se avisa (WP-2.19)', () => {
    const listas = html.split('<select').slice(1).map((s) => s.split('</select>')[0]);
    for (const l of listas) expect(l.match(/<option/g)).toHaveLength(3);
    expect(html).not.toContain('Elegiste el mismo lugar');
  });

  it('sin proporción ni palabras de ingeniería (ADR-036)', () => {
    expect(html).not.toMatch(/%|WKT|PostGIS|R5|dominio|nodo/i);
  });
});
