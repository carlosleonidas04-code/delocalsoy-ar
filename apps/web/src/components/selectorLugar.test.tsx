/** WP-2.16: lo que dice la cabecera de lugar y cada nivel de la hoja (ficha §7). */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { lugarALaVista } from '../hooks/useLugarElegido';
import * as arbol from '../lib/arbolLugares';
import type { LugarElegido } from '../lib/lugarElegido';
import { FranjaLugar, MigasTerritoriales } from './MigasTerritoriales';
import { EstadoLista, NivelesLugar, ResultadosLugar, nivelInicial, type Nivel } from './SelectorLugar';

const nada = () => {};
const lugar = (departamento: string, slug: string): LugarElegido => ({
  departamento,
  lugar: arbol.buscarPorSlug(departamento, slug)!,
});
const agros = arbol.buscar('barrio agros').resultados[0].elegido;
const migas = (elegido: LugarElegido | null) => renderToStaticMarkup(createElement(MigasTerritoriales, { elegido, onCambiar: nada }));
const franja = (elegido: LugarElegido | null) => renderToStaticMarkup(createElement(FranjaLugar, { elegido, onCambiar: nada }));
const nivel = (n: Nivel, elegido: LugarElegido | null = null, conLista = true) =>
  renderToStaticMarkup(
    createElement(NivelesLugar, {
      nivel: n,
      arbol: conLista ? arbol : null,
      elegido,
      aviso: createElement(EstadoLista, { estado: conLista ? 'listo' : 'falla', haySenal: true, onReintentar: nada }),
      onNivel: nada,
      onElegir: nada,
    }),
  );

describe('las migas del Mapa', () => {
  it('el último tramo va en negrita y sin enlace; los otros llevan a su lugar', () => {
    const html = migas(lugar('capital', 'centro'));
    expect(html).toContain('<a href="#/territorio">San Juan</a>');
    expect(html).toContain('<a href="#nodo/capital">Capital</a>');
    expect(html).toContain('<strong aria-current="page">Centro</strong>');
    expect(html.match(/aria-current/g)).toHaveLength(1);
    for (const texto of ['Cambiar lugar', 'Recorrido del lugar', 'Comparar']) expect(html).toContain(texto);
  });

  it('sin lugar elegido dicen solo «San Juan»', () => {
    const html = migas(null);
    expect(html.match(/<li>/g)).toHaveLength(1);
    expect(html).not.toContain('Capital');
    expect(html).not.toContain('Recorrido del lugar');
  });
});

describe('la franja de las demás pantallas', () => {
  it('el lugar más chico, y debajo lo que lo contiene', () => {
    expect(franja(agros)).toContain('<span>Barrio Agros</span><span class="lugar-actual__dentro">Capital › Desamparados</span>');
    expect(franja({ departamento: 'caucete', lugar: null })).toContain('<span>Caucete</span></p>');
    expect(franja(null)).toContain('<span>San Juan</span></p>');
  });
});

describe('de qué lugar habla la pantalla', () => {
  const caucete: LugarElegido = { departamento: 'caucete', lugar: null };
  it('sin elegir: Capital donde se muestran sus datos, San Juan en las demás', () => {
    expect(lugarALaVista('preguntar', null, null, null)?.departamento).toBe('capital');
    // Mi lugar pide elegir uno (WP-3.2): no muestra Capital a quien no la eligió.
    expect(lugarALaVista('inicio', null, null, null)).toBeNull();
    expect(lugarALaVista('mapa', null, null, null)).toBeNull();
    expect(lugarALaVista('reportar', null, null, null)).toBeNull();
  });
  it('lo elegido vale en todas, y la dirección manda en el Mapa', () => {
    expect(lugarALaVista('inicio', null, null, caucete)).toBe(caucete);
    expect(lugarALaVista('mapa', 'capital', agros, caucete)).toBe(agros);
  });
  it('una dirección que no existe no se disfraza de otro lugar (R15)', () => {
    expect(lugarALaVista('mapa', 'marte', null, caucete)).toBeNull();
  });
});

describe('la hoja, un nivel por vez', () => {
  it('1 de 3: los diecinueve departamentos', () => {
    const html = nivel({ departamento: null, zona: null });
    expect(html).toContain('>Departamento</h3><span>1 de 3</span>');
    expect(html.match(/<button/g)).toHaveLength(19);
    expect(html.indexOf('9 de Julio')).toBeLessThan(html.indexOf('25 de Mayo'));
  });

  it('2 de 3: «Todo Caucete», los distritos y localidades con su tipo, y «Sin distrito» al final', () => {
    const html = nivel({ departamento: 'caucete', zona: null });
    expect(html).toContain('>Departamento</span><span>Caucete</span></span><span class="selector-lugar__cambiar">Cambiar</span>');
    expect(html).toContain('>Distrito o localidad</h3><span>2 de 3</span>');
    expect(html.indexOf('Todo Caucete')).toBeLessThan(html.indexOf('Bermejo'));
    expect(html).toContain('>Localidad</span>');
    expect(html).toContain('<h4>Sin distrito</h4>');
    expect(html).toContain('Barrios y parajes de Caucete');
    expect(html).toContain('No tienen un distrito cargado');
  });

  it('3 de 3: dice que falta confirmar el distrito, y marca el elegido', () => {
    const html = nivel(nivelInicial(agros), agros);
    expect(html).toContain('>Barrio o paraje</h3><span>3 de 3</span>');
    expect(html).toContain('Agrupados por cercanía. Falta confirmar el distrito.');
    expect(html).toContain('Todo Desamparados');
    expect(html.match(/✓ Elegido/g)).toHaveLength(1);
  });

  it('en «Sin distrito» no se habla de cercanía ni se ofrece «Todo»', () => {
    const cobas = arbol.buscar('felipe cobas').resultados[0].elegido;
    const html = nivel(nivelInicial(cobas), cobas);
    expect(html).toContain('>Distrito o localidad</span><span>Sin distrito</span>');
    expect(html).not.toContain('cercanía');
    expect(html).not.toContain('Todo ');
    expect(html).toContain('✓ Elegido');
  });

  it('se reabre donde está el lugar elegido', () => {
    expect(nivelInicial(null)).toEqual({ departamento: null, zona: null });
    expect(nivelInicial(lugar('capital', 'centro'))).toEqual({ departamento: 'capital', zona: null });
    expect(nivelInicial(agros).zona).toMatchObject({ nombre: 'Desamparados' });
  });

  it('sin la lista se dice, y se puede elegir el departamento entero', () => {
    const html = nivel({ departamento: 'caucete', zona: null }, null, false);
    expect(html).toContain('Todo Caucete');
    expect(html).toContain('No pudimos cargar los lugares.');
    expect(html).toContain('Reintentar');
  });
});

describe('los avisos', () => {
  const aviso = (estado: string, haySenal = true) =>
    renderToStaticMarkup(createElement(EstadoLista, { estado, haySenal, onReintentar: nada }));
  const resultados = (pedido: string) =>
    renderToStaticMarkup(createElement(ResultadosLugar, { pedido, arbol, elegido: null, onElegir: nada }));

  it('cargando, falla y sin conexión', () => {
    expect(aviso('cargando')).toContain('Cargando los lugares…');
    expect(aviso('falla', false)).toContain('Sin conexión. Probá de nuevo cuando tengas señal.');
    expect(aviso('listo')).toBe('');
  });

  it('búsqueda sin resultados y con de más', () => {
    expect(resultados('zzz')).toContain('No encontramos ese lugar. Probá con otra parte del nombre.');
    expect(resultados('barrio')).toContain('Hay más resultados. Escribí más del nombre para encontrarlo.');
    expect(resultados('barrio agros')).toContain('Barrio · Desamparados · Capital');
  });
});
