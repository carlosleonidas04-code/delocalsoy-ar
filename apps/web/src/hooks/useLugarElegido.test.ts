/** WP-3.2: la zona de una cuenta no queda en el teléfono, que puede ser compartido. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LugarElegido } from '../lib/lugarElegido';
import { guardarLugar } from '../lib/lugarGuardado';
import { alVisitar, esLaZonaQueSale } from './useLugarElegido';

const lugar = (clave: string) => ({ departamento: 'capital', lugar: { clave } }) as LugarElegido;
const ZONA = lugar('zona');
const OTRO = lugar('otro');
afterEach(() => vi.unstubAllGlobals());

describe('el lugar elegido y la zona de la cuenta', () => {
  it('mirar la ficha de la propia zona no la vuelve una elección; ir a otro lugar, sí', () => {
    const antes = { elegido: ZONA, origen: 'cuenta' } as const;
    expect(alVisitar(antes, lugar('zona'))).toBe(antes);
    expect(alVisitar(antes, OTRO)).toEqual({ elegido: OTRO, origen: 'visita' });
    expect(alVisitar({ elegido: OTRO, origen: 'guardado' }, lugar('otro'))).toEqual({ elegido: OTRO, origen: 'visita' });
    expect(alVisitar({ elegido: null, origen: 'guardado' }, OTRO)).toEqual({ elegido: OTRO, origen: 'visita' });
  });

  it('al salir de la cuenta se suelta su zona, y no otro lugar', () => {
    expect(esLaZonaQueSale({ elegido: ZONA, origen: 'cuenta' }, null)).toBe(true);
    expect(esLaZonaQueSale({ elegido: ZONA, origen: 'visita' }, 'zona')).toBe(true);
    expect(esLaZonaQueSale({ elegido: OTRO, origen: 'visita' }, 'zona')).toBe(false);
    expect(esLaZonaQueSale({ elegido: OTRO, origen: 'visita' }, null)).toBe(false);
  });

  it('al borrar el lugar se borra también lo que se había leído de él', () => {
    const borrar = vi.fn();
    vi.stubGlobal('window', { localStorage: { removeItem: borrar } });
    guardarLugar(null);
    expect(borrar.mock.calls.flat()).toEqual(['delocalsoy.lugar', 'delocalsoy.lugar.lectura']);
  });
});
