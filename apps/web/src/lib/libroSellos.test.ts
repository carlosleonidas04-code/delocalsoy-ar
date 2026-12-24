import { describe, expect, it, vi } from 'vitest';
import { MATRIZ_SELLOS_V0_2 } from './artefactoA4';
import { fechaYHora } from './fechas';
import { CON_CODIGOS } from './fuentesEnPalabras';
import { consultaDeSellos, conteoEnPalabras, leerSellos, leerTipos, lugarDelSello } from './libroSellos';
import { SELLOS_EN_PALABRAS, selloEnPalabras } from './sellosEnPalabras';

describe('los sellos en palabras', () => {
  it('cada fila de la matriz tiene su texto, y ningún texto sobra', () => {
    expect(Object.keys(SELLOS_EN_PALABRAS).sort()).toEqual(MATRIZ_SELLOS_V0_2.map((f) => f.sello).sort());
  });

  it('una frase corta, sin siglas ni códigos, y distinta de las demás', () => {
    const textos = Object.values(SELLOS_EN_PALABRAS);
    expect(new Set(textos).size).toBe(textos.length);
    for (const t of textos) {
      expect(t).toMatch(/^[A-ZÁÉÍÓÚ][^.]*\.$/);
      expect(t.length, t).toBeLessThanOrEqual(80);
      expect(t).not.toMatch(CON_CODIGOS);
      expect(t).not.toMatch(/\b[A-ZÁÉÍÓÚ]{2,}\b|_/);
    }
  });

  it('un tipo que no está en la matriz se dice, con un texto propio', () => {
    for (const tipo of ['system.mode_change', 'toString', '']) expect(selloEnPalabras(tipo)).toBe('Otro tipo de registro.');
  });

  it('el conteo: solo con movimientos, por orden alfabético y con los desconocidos juntos', () => {
    expect(
      conteoEnPalabras([
        { type: 'system.mode_change', count: 3 },
        { type: 'reporte.recibido', count: 5 },
        { type: 'subnodo.creado', count: 0 },
        { type: 'test.x', count: 2 },
        { type: 'reporte.estado_cambiado', count: 1 },
      ]),
    ).toEqual([
      { texto: 'Cambió el estado de un reporte', cuantos: 1 },
      { texto: 'Otro tipo de registro', cuantos: 5 },
      { texto: 'Se recibió un reporte', cuantos: 5 },
    ]);
  });
});

describe('las lecturas del libro', () => {
  const responde = (cuerpo: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(cuerpo), { status }));

  it('pide de a 20, con sus filtros', async () => {
    expect(consultaDeSellos('', '', 1)).toBe('limit=20&offset=0');
    const t = responde({ data: [], total: 0, tipos_solo_conteo: [] });
    await leerSellos(consultaDeSellos('rawson', 'reporte.recibido', 3), t);
    expect(t).toHaveBeenCalledWith('/api/sellos?nodo=rawson&type=reporte.recibido&limit=20&offset=40');
  });

  it('una respuesta rara o un error no pasan por un libro vacío', async () => {
    await expect(leerSellos('', responde({ data: [] }))).rejects.toMatchObject({ causa: 'ilegible' });
    await expect(leerTipos(undefined, responde({ data: { x: 1 } }))).rejects.toMatchObject({ causa: 'ilegible' });
    await expect(leerTipos(undefined, responde({}, 500))).rejects.toMatchObject({ causa: 'servidor' });
  });

  it('el lugar, solo si el sello lo lleva', () => {
    expect(lugarDelSello({ payload: { nodo_key: 'iglesia' } })).toBe('iglesia');
    for (const payload of [null, {}, [], 'x', { nodo_key: 3 }]) expect(lugarDelSello({ payload })).toBeNull();
  });

  it('la hora es la de San Juan', () => {
    expect(fechaYHora('2026-12-19T17:02:00.000Z')).toBe('19 dic 2026, 14:02');
    expect(fechaYHora('2026-12-20T03:05:00.000Z')).toBe('20 dic 2026, 00:05');
    expect(fechaYHora('')).toBeNull();
  });
});
