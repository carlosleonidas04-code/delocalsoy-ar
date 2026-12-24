import { describe, expect, it, vi } from 'vitest';
import { crearCatalogoLugares, sePuedeRecargar, type CatalogoLugares } from './catalogoLugares';

const CATALOGO = {} as CatalogoLugares;

describe('WP-2.3a: la lista de lugares se descarga aparte', () => {
  it('se pide una sola vez aunque la necesiten dos partes de la pantalla', async () => {
    const descargar = vi.fn(async () => CATALOGO);
    const lugares = crearCatalogoLugares(descargar, vi.fn(), () => true);
    expect(lugares.leer().estado).toBe('sin_pedir');
    const primera = lugares.pedir();
    expect(lugares.leer().estado).toBe('cargando');
    await Promise.all([primera, lugares.pedir()]);
    await lugares.pedir();
    expect(lugares.leer()).toEqual({ estado: 'listo', catalogo: CATALOGO });
    expect(descargar).toHaveBeenCalledTimes(1);
  });

  it('si falla lo dice, avisa a quien la muestra y «Reintentar» la vuelve a pedir', async () => {
    const descargar = vi.fn<() => Promise<CatalogoLugares>>().mockRejectedValueOnce(new Error('sin señal')).mockResolvedValue(CATALOGO);
    const recargar = vi.fn();
    const lugares = crearCatalogoLugares(descargar, recargar, () => true);
    const estados: string[] = [];
    lugares.suscribir(() => estados.push(lugares.leer().estado));
    await lugares.pedir();
    lugares.reintentar();
    await vi.waitFor(() => expect(lugares.leer().estado).toBe('listo'));
    expect(estados).toEqual(['cargando', 'falla', 'cargando', 'listo']);
    expect(recargar).not.toHaveBeenCalled();
  });

  it.each([
    [true, 1, 2],
    [false, 0, 3],
  ])('segundo reintento, ¿se puede recargar? %s', async (puede, recargas, pedidos) => {
    const descargar = vi.fn(async (): Promise<CatalogoLugares> => {
      throw new Error('sin señal');
    });
    const recargar = vi.fn();
    const lugares = crearCatalogoLugares(descargar, recargar, () => puede);
    await lugares.pedir();
    for (let i = 0; i < 2; i++) {
      lugares.reintentar();
      await vi.waitFor(() => expect(lugares.leer().estado).toBe('falla'));
    }
    expect(recargar).toHaveBeenCalledTimes(recargas);
    expect(descargar).toHaveBeenCalledTimes(pedidos);
  });

  it('no recarga donde se puede estar escribiendo, ni sin señal', () => {
    expect(sePuedeRecargar('#mapa', true)).toBe(true);
    expect(sePuedeRecargar('#nodo/capital/centro', true)).toBe(true);
    expect(sePuedeRecargar('#reportar', true)).toBe(false);
    expect(sePuedeRecargar('#preguntar', true)).toBe(false);
    expect(sePuedeRecargar('#mas', true)).toBe(false);
    expect(sePuedeRecargar('#mapa', false)).toBe(false);
  });
});
