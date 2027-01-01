/** 5.8, §6: los borradores viven en el teléfono, separados por cuenta y por comercio. */
import { describe, expect, it, vi } from 'vitest';
import { MAXIMO_DE_BORRADORES, borrarBorrador, borrarTodosLosBorradores, claveNueva, cuantosBorradores, guardarBorrador, leerBorradores, type Borrador } from './borradoresDeOfertas';
import { formularioVacio } from './cargarOferta';

/** Como el del navegador: las claves guardadas son propiedades. */
const almacen = () => {
  const s: Record<string, string> = {};
  const metodo = (value: unknown) => ({ value, enumerable: false });
  Object.defineProperties(s, {
    getItem: metodo((k: string) => (Object.hasOwn(s, k) ? s[k] : null)),
    setItem: metodo((k: string, v: string) => void (s[k] = v)),
    removeItem: metodo((k: string) => void delete s[k]),
  });
  return s as unknown as Storage;
};
const borrador = (id: string, nombre = 'Pan'): Borrador => ({ id, guardado: '2027-01-01T12:00:00.000Z', oferta: { ...formularioVacio('producto'), nombre } });

describe('borradores', () => {
  it('guarda, pisa el mismo y borra', () => {
    const s = almacen();
    expect(guardarBorrador('ana', 'c1', borrador('b1'), () => s)).toBe('guardado');
    guardarBorrador('ana', 'c1', borrador('b2'), () => s);
    guardarBorrador('ana', 'c1', borrador('b1', 'Pan casero'), () => s);
    expect(leerBorradores('ana', 'c1', () => s).map((b) => [b.id, b.oferta.nombre])).toEqual([['b1', 'Pan casero'], ['b2', 'Pan']]);
    borrarBorrador('ana', 'c1', 'b1', () => s);
    expect(leerBorradores('ana', 'c1', () => s).map((b) => b.id)).toEqual(['b2']);
  });
  it('otra cuenta del mismo teléfono no los ve ni los borra', () => {
    const s = almacen();
    guardarBorrador('ana', 'c1', borrador('b1'), () => s);
    guardarBorrador('ana', 'c2', borrador('b2'), () => s);
    guardarBorrador('beto', 'c1', borrador('b3'), () => s);
    expect(leerBorradores('beto', 'c1', () => s).map((b) => b.id)).toEqual(['b3']);
    expect([cuantosBorradores('ana', () => s), cuantosBorradores('beto', () => s), cuantosBorradores('an', () => s)]).toEqual([2, 1, 0]);
    borrarTodosLosBorradores('ana', () => s);
    expect([cuantosBorradores('ana', () => s), cuantosBorradores('beto', () => s)]).toEqual([0, 1]);
  });
  it('hasta veinte, y el que ya estaba se puede seguir guardando', () => {
    const s = almacen();
    for (let i = 0; i < MAXIMO_DE_BORRADORES; i++) guardarBorrador('ana', 'c1', borrador(`b${i}`), () => s);
    expect(guardarBorrador('ana', 'c1', borrador('uno-mas'), () => s)).toBe('hay_muchos');
    expect(guardarBorrador('ana', 'c1', borrador('b3'), () => s)).toBe('guardado');
  });
  it('sin almacenamiento o con algo roto adentro, no se cae', () => {
    const roto = () => { throw new Error('bloqueado'); };
    expect(leerBorradores('ana', 'c1', roto)).toEqual([]);
    expect(guardarBorrador('ana', 'c1', borrador('b1'), roto)).toBe('no_se_pudo');
    expect(cuantosBorradores('ana', roto)).toBe(0);
    const s = almacen();
    s.setItem('delocalsoy.ofertas.borradores.ana.c1', '[null, {"id": 1}, {"id":"x","oferta":{"nombre":"a","tipo":"otra"}}]');
    expect(leerBorradores('ana', 'c1', () => s)).toEqual([]);
    s.setItem('delocalsoy.ofertas.borradores.ana.c1', '{no');
    expect(leerBorradores('ana', 'c1', () => s)).toEqual([]);
  });
  it('la clave sirve también en un teléfono sin randomUUID', () => {
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    expect(claveNueva()).toMatch(uuid);
    vi.stubGlobal('crypto', { getRandomValues: crypto.getRandomValues.bind(crypto) });
    expect(claveNueva()).toMatch(uuid);
    vi.unstubAllGlobals();
  });
});
