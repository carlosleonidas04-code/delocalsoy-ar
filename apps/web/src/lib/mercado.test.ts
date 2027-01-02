import { describe, expect, it, vi } from 'vitest';
import { resolverRuta } from '../rutas';
import * as M from './mercado';

const e = (clave: string, nombre = clave) => ({ clave, nombre, tipo: 'barrio' }) as any;
const ESCALONES = [e('capital__centro', 'Centro'), e('capital', 'Capital'), e('todo_san_juan', 'San Juan')];
const vuelta = (x: M.Eleccion, lugar: string | null) => M.leerEleccion(M.hashDe('vidriera', x, lugar).split('?')[1] ?? '', lugar);

describe('la dirección', () => {
  it('guarda todo lo elegido y se lee igual', () => {
    const todo: M.Eleccion = { rubro: 'food_drink.bakery', q: 'pan & queso ñ', tipo: 'trabajo', hoy_hay: true, sin_cargo: true, promocion: true, se_hace: 'departamento', forma: 'por_encargo', hasta: 'capital', orden: 'precio' };
    expect(vuelta(todo, 'capital__centro')).toEqual(todo);
    expect(resolverRuta(M.hashDe('vidriera', todo, 'capital__centro'))?.ruta.id).toBe('vidriera');
    expect(vuelta({}, null)).toEqual({});
  });
  it('lo más largo que se puede escribir sigue siendo una dirección', () => {
    const hash = M.hashDe('vidriera', { q: 'ñ'.repeat(60), rubro: 'food_drink.bakery', hasta: 'a'.repeat(160) }, 'a'.repeat(160));
    expect(resolverRuta(hash)?.ruta.id).toBe('vidriera');
    for (const q of ["d'agostino (10)!", '¿pan?', '50%', 'a*b~c', '"dulce"', '<b>']) expect(resolverRuta(M.hashDe('mercado', { q }))?.ruta.id, q).toBe('mercado');
  });
  it('lo que no se entiende queda afuera, y el «hasta» de otro lugar también', () => {
    expect(M.leerEleccion('q=a&rubro=<x>&tipo=otro&orden=pagado&hoy_hay=no&forma=envio&hasta=MAL', null)).toEqual({});
    expect(M.leerEleccion('hasta=capital&desde=capital__centro', 'iglesia')).toEqual({});
    expect(M.leerEleccion('se_hace=departamento', null)).toEqual({});
  });
});

describe('lo que se pide', () => {
  it('la guía recibe solo lo que entiende', () => {
    expect(M.camino('comercios', 'capital', { rubro: 'retail', q: 'pan', hoy_hay: true, orden: 'precio' })).toBe('/api/mercado/comercios?lugar=capital&rubro=retail&q=pan');
    expect(M.camino('ofertas', null, { hoy_hay: true, orden: 'precio' }, 'abc')).toBe('/api/mercado/ofertas?hoy_hay=si&orden=precio&seguir=abc');
  });
  it('la ubicación va en el cuerpo, redondeada, y nunca en la dirección', async () => {
    const mandar = vi.fn(async (_ruta: string, _init: RequestInit) => new Response(JSON.stringify({ data: [] })));
    await M.pedirCerca('ofertas', 'capital', { q: 'pan', orden: 'precio' }, { lat: -31.53754321, lng: -68.52539876 }, null, mandar);
    const [ruta, init] = mandar.mock.calls[0];
    expect(ruta).toBe('/api/mercado/cerca');
    expect(JSON.parse(init.body as string)).toEqual({ ver: 'ofertas', lugar: 'capital', q: 'pan', lat: -31.538, lng: -68.525 });
  });
});

describe('cómo se dice', () => {
  const base = { lugar: ESCALONES[0], escalones: ESCALONES, en: 'capital', empieza: { en: 'capital', no_alcanzan: ['capital__centro'] } as any };
  it('por qué empieza más lejos, y calla si empieza en el lugar', () => {
    expect(M.porQueEmpieza(base, false, 'locales')).toBe('Empezamos por Capital porque en Centro hay menos de 5 locales con algo para ver. Igual, lo de Centro va primero.');
    expect(M.porQueEmpieza({ ...base, en: 'capital__centro', empieza: { en: 'capital__centro', no_alcanzan: [] } as any }, false, 'locales')).toBeNull();
    expect(M.porQueEmpieza({ ...base, lugar: null }, false, 'locales')).toBeNull();
    expect(M.porQueEmpieza(base, true, 'locales')).toBe('Lo de Centro va primero.');
  });
  it('la regla del orden se dice siempre, y nadie paga', () => {
    for (const o of ['lugar', 'cerca', 'nuevo', 'precio'] as const) for (const q of ['ofertas', 'comercios'] as const) for (const l of [true, false]) expect(M.reglaDelOrden(o, q, l)).toContain('Nadie paga para aparecer primero.');
    expect(M.reglaDelOrden('lugar', 'ofertas', false)).not.toContain('tu lugar');
  });
  it('los grupos siguen el orden del servidor, sin reordenar', () => {
    const filas = [{ sin_cargo: true, precio_centavos: 0, unidad: null }, { sin_cargo: false, precio_centavos: 100, unidad: 'docena' }, { sin_cargo: false, precio_centavos: 900, unidad: 'docena' }, { sin_cargo: false, precio_centavos: null, unidad: null }] as any[];
    expect(M.enGrupos(filas, M.grupoDePrecio).map((g) => [g.titulo, g.filas.length])).toEqual([['Sin cargo', 1], ['Por docena', 2], ['Sin precio', 1]]);
  });
  it('la distancia, el día de hoy y el escalón', () => {
    expect(M.aCuanto({ cuadras: 1 } as any)).toBe('a 1 cuadra');
    expect(M.aCuanto(null)).toBeNull();
    expect(M.comoEstaHoy({ hoy: null, hoy_confirmado: false, falta_para_empezar: false, tipo: 'producto' })).toBe('Sin dato de si hay');
    expect(M.comoEstaHoy({ hoy: 'disponible', hoy_confirmado: false, falta_para_empezar: false, tipo: 'producto' })).toContain('sin confirmar');
    expect([0, 1, 2].map((i) => M.tituloDelEscalon(ESCALONES[i].clave, ESCALONES))).toEqual(['En Centro', 'En el resto de Capital', 'En el resto de San Juan']);
  });
});
