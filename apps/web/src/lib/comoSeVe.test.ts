// WP-2.17: lo elegido en «Cómo se ve» y la bienvenida de la primera vez. Sin DOM: depósito inyectado.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HASH_BIENVENIDA, tocaBienvenida } from './bienvenida';
import { COMO_VIENE, atributosDe, estaComoViene, guardarComoSeVe, leerComoSeVe, type ComoSeVe } from './comoSeVe';

const telefono = (inicial: Record<string, string> = {}) => {
  const datos = new Map(Object.entries(inicial));
  return () => ({ getItem: (k: string) => datos.get(k) ?? null, setItem: (k: string, v: string) => void datos.set(k, v) });
};
const roto = () => {
  throw new Error('sin permiso');
};
const TODO: ComoSeVe = { letra: 'muy-grande', tema: 'contraste', simples: true, quieto: true, subrayados: true };

describe('Cómo se ve: guardar y leer', () => {
  it('lo que se guarda es lo que se lee', () => {
    const t = telefono();
    expect(guardarComoSeVe(TODO, t)).toBe(true);
    expect(leerComoSeVe(t)).toEqual(TODO);
  });

  it('quien ya había elegido un tema lo conserva', () => {
    expect(leerComoSeVe(telefono({ 'delocalsoy.tema': 'light' }))).toEqual({ ...COMO_VIENE, tema: 'light' });
  });

  it('lo que no se entiende queda como viene, sin perder el tema', () => {
    for (const malo of ['{', '7', '[]', 'null', '{"letra":"enorme","quieto":"si"}']) {
      const leido = leerComoSeVe(telefono({ 'delocalsoy.tema': 'dark', 'delocalsoy.como-se-ve': malo }));
      expect(leido, malo).toEqual({ ...COMO_VIENE, tema: 'dark' });
    }
  });

  it('si el teléfono no deja, no lanza y avisa que no guardó', () => {
    expect(leerComoSeVe(roto)).toEqual(COMO_VIENE);
    expect(guardarComoSeVe(TODO, roto)).toBe(false);
  });

  it('cualquier cambio, por chico que sea, deja de ser «como viene»', () => {
    expect(estaComoViene({ ...COMO_VIENE })).toBe(true);
    for (const k of Object.keys(TODO) as (keyof ComoSeVe)[]) expect(estaComoViene({ ...COMO_VIENE, [k]: TODO[k] }), k).toBe(false);
  });
});

describe('Cómo se ve: lo que se aplica a la página', () => {
  it('como viene, solo el tema; con todo elegido, cada atributo', () => {
    expect(atributosDe(COMO_VIENE, false)).toEqual({
      'data-theme': 'light', 'data-contraste': null, 'data-letra': null, 'data-movimiento': null, 'data-enlaces': null,
    });
    expect(atributosDe(TODO, false)).toEqual({
      'data-theme': 'dark', 'data-contraste': 'mucho', 'data-letra': 'muy-grande', 'data-movimiento': 'menos', 'data-enlaces': 'subrayados',
    });
  });

  it('cada valor de atributo tiene su regla en las hojas', () => {
    const hojas = ['tokens', 'como-se-ve'].map((h) => readFileSync(new URL(`../styles/${h}.css`, import.meta.url), 'utf8')).join('');
    const usados = [TODO, { ...TODO, letra: 'grande' as const }].flatMap((a) => Object.entries(atributosDe(a, false)));
    for (const [nombre, valor] of usados) expect(hojas).toContain(`:root[${nombre}='${valor}']`);
  });
});

describe('La bienvenida se abre sola una vez por teléfono', () => {
  it('la primera vez en Inicio sí; la segunda no', () => {
    for (const hash of ['', '#', '#inicio']) {
      const t = telefono();
      expect(tocaBienvenida(hash, t), hash).toBe(true);
      expect(tocaBienvenida(hash, t), hash).toBe(false);
    }
  });

  it('quien llega por un enlace ve esa pantalla, y la bienvenida le queda para cuando entre a Inicio', () => {
    const t = telefono();
    for (const hash of ['#mapa', '#lugar/abc', '#reportar', '#/mi', '#algo-raro', HASH_BIENVENIDA]) {
      expect(tocaBienvenida(hash, t), hash).toBe(false);
    }
    expect(tocaBienvenida('', t)).toBe(true);
  });

  it('si el teléfono no deja guardar, no insiste en cada visita', () => {
    expect(tocaBienvenida('', roto)).toBe(false);
  });
});
