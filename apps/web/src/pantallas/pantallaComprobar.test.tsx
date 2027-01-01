/** WP-2.18: «Comprobar un registro» por código, por huella y entero; qué dice y qué no afirma. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  codigoPosible,
  huellaCompleta,
  leerHistoria,
  leerHuella,
  pasoEnPalabras,
  type SelloComprobado,
} from '../lib/comprobar';
import { MATRIZ_SELLOS_V0_2 } from '../lib/artefactoA4';
import PantallaComprobar, { type PropsPantallaComprobar } from './PantallaComprobar';

const lecturas = vi.hoisted(() => ({ valores: {} as Record<string, unknown>, claves: [] as (string | null)[] }));
vi.mock('../hooks/useLectura', () => ({
  useLectura: (_leer: unknown, clave: string | null) => {
    lecturas.claves.push(clave);
    return { ...(lecturas.valores[clave ?? 'nada'] as object), reintentar: () => {} };
  },
}));
const listo = (datos: unknown) => ({ estado: 'listo', datos, falla: null });
const cargando = { estado: 'cargando', datos: null, falla: null };
const dibujar = (props: Partial<PropsPantallaComprobar> = {}) =>
  renderToStaticMarkup(createElement(PantallaComprobar, { vista: 'codigo', codigo: null, ...props }));
const respuesta = (estado: number, cuerpo: unknown) =>
  vi.fn(async () => new Response(JSON.stringify(cuerpo), { status: estado }));

beforeEach(() => {
  lecturas.claves = [];
  lecturas.valores = { nada: cargando };
});

describe('con un código', () => {
  it('abre sin pedir nada, con la vista marcada', () => {
    const html = dibujar();
    expect(lecturas.claves).toEqual([null]);
    expect(html).toContain('href="#/comprobar/codigo" aria-current="page"');
    expect(html).toContain('Ver su historia');
    expect(html).not.toContain('Su historia');
  });

  it('con el código en la dirección muestra la historia, en orden y sin decir quién', () => {
    lecturas.valores.r1 = listo({
      codigo: 'r1',
      clase: 'reporte',
      titulo: 'Vereda rota',
      pasos: [
        { type: 'reporte.recibido', occurred_at: '2026-12-03T13:12:00.000Z' },
        { type: 'reporte.corroborado', occurred_at: '2026-12-07T13:00:00.000Z', cuantos: 5 },
        { type: 'reporte.estado_cambiado', occurred_at: '2026-12-09T13:00:00.000Z', estado: 'evaluating', motivo: 'Hay fotos.' },
      ],
    });
    const html = dibujar({ codigo: 'r1' });
    const donde = ['Reporte: Vereda rota', 'Se recibió', '3 dic 2026, 10:12', '5 personas lo confirmaron', 'La última, 7 dic', 'Pasó a «En evaluación»', 'Motivo: Hay fotos.', 'No decimos quién lo hizo.'].map((t) => html.indexOf(t));
    expect(donde.every((d) => d > 0)).toBe(true);
    expect(donde).toEqual([...donde].sort((a, b) => a - b));
  });

  it('un código que no existe se dice, no es una falla', () => {
    lecturas.valores.x = listo(null);
    expect(dibujar({ codigo: 'x' })).toContain('No encontramos ese código');
  });

  it('los pasos en palabras, también los de un comercio y una oportunidad', () => {
    const paso = (type: string, mas = {}) => ({ type, occurred_at: '', ...mas });
    expect(pasoEnPalabras('reporte', paso('reporte.corroborado', { cuantos: 1 }))).toBe('1 persona lo confirmó');
    expect(pasoEnPalabras('comercio', paso('comercio.estado_cambiado', { estado: 'aprobado' }))).toBe('Pasó a «Publicado»');
    expect(pasoEnPalabras('oportunidad', paso('oportunidad.estado_cambiado', { estado: 'active' }))).toBe('Pasó a «Activa»');
    // Un estado que no conocemos no se traduce ni se muestra crudo.
    expect(pasoEnPalabras('comercio', paso('comercio.estado_cambiado', { estado: 'raro' }))).toBe('Cambió el estado de un comercio');
    expect(pasoEnPalabras('comercio', paso('comercio.titularidad_verificada'))).toBe('Se verificó quién es el titular de un comercio');
  });
});

describe('con una huella', () => {
  it('una incompleta no se busca; las de las cargas iniciales sí', () => {
    const H = 'AB'.repeat(32);
    expect(huellaCompleta(` ${H.slice(0, 32)}\n${H.slice(32)} `)).toBe(H.toLowerCase());
    expect(huellaCompleta('seed-subnodo-sj_iglesia_rodeo')).toBe('seed-subnodo-sj_iglesia_rodeo');
    for (const mala of ['', '  ', 'abab…abab', 'ab'.repeat(31), 'ab'.repeat(33), 'corta']) {
      expect(huellaCompleta(mala), mala).toBeNull();
    }
    expect(codigoPosible(' cm4x ')).toBe('cm4x');
    for (const malo of ['', 'con espacio', '../x', 'a'.repeat(65)]) expect(codigoPosible(malo), malo).toBeNull();
  });

  it('un 404 es «no existe»; lo demás es una falla', async () => {
    expect(await leerHuella('h', respuesta(404, {}))).toBeNull();
    expect(await leerHistoria('a/b', respuesta(404, {}))).toBeNull();
    await expect(leerHuella('h', respuesta(500, {}))).rejects.toMatchObject({ codigo: '500' });
    const t = respuesta(200, { data: { type: 't', occurred_at: '', control: 'coincide' } as SelloComprobado });
    expect(await leerHuella('a b', t)).toMatchObject({ control: 'coincide' });
    expect(t).toHaveBeenCalledWith('/api/sellos/comprobar?huella=a%20b');
  });

  it('avisa antes que los sellos con datos de una persona no se comprueban por acá', () => {
    expect(dibujar({ vista: 'huella' })).toContain('Los sellos con datos de una persona no la muestran');
  });
});

describe('todo el registro', () => {
  const SELLOS = MATRIZ_SELLOS_V0_2.length;
  const con = (control: object) => {
    lecturas.valores = {
      control: listo({ guardados: 254, controlados: 254, no_coinciden: 0, controlado_en: '2026-12-19T06:00:00.000Z', ...control }),
      tipos: listo([{ type: 'reporte.recibido', count: 3 }]),
    };
    return dibujar({ vista: 'registro' });
  };
  it('cuenta los sellos, los que no están como se guardaron y cuándo se controló', () => {
    const html = con({});
    for (const t of ['254', '0 de 254', '19 dic 2026, 03:00', `1 de ${SELLOS}`, `${SELLOS - 1} de ${SELLOS}`, 'No alcanza']) expect(html).toContain(t);
    expect(html).not.toContain('Anteriores al control');
  });
  it('los sellos de antes del control se cuentan aparte: no se dan por buenos', () => {
    const html = con({ controlados: 200 });
    expect(html).toContain('Anteriores al control');
    expect(html).toContain('54 de 254');
    expect(html).toContain('0 de 200');
  });
});
