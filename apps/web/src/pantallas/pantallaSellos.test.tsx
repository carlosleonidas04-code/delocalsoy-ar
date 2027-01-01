/** WP-2.11 (ficha §11): el Libro de sellos con datos, vacío y con fallas. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MATRIZ_SELLOS_V0_2 } from '../lib/artefactoA4';
import { FallaLectura } from '../lib/lectura';
import type { Sello } from '../lib/libroSellos';
import PantallaSellos from './PantallaSellos';

const lecturas = vi.hoisted(() => ({ valores: {} as Record<string, unknown>, claves: [] as (string | null)[] }));
vi.mock('../hooks/useLectura', () => ({
  useLectura: (_leer: unknown, clave: string | null) => {
    lecturas.claves.push(clave);
    return { ...(lecturas.valores[clave === 'tipos' ? 'tipos' : 'sellos'] as object), reintentar: () => {} };
  },
}));

const listo = (datos: unknown) => ({ estado: 'listo', datos, falla: null });
const cargando = { estado: 'cargando', datos: null, falla: null };
const HUELLA = 'ab'.repeat(32);
const sello = (mas: Partial<Sello> = {}): Sello => ({
  id: 's1',
  type: 'reporte.estado_cambiado',
  occurred_at: '2026-12-19T17:02:00.000Z',
  hash: HUELLA,
  payload: { nodo_key: 'iglesia', secreto: 'no-mostrar' },
  ...mas,
});
const libro = (data: Sello[], total = data.length) =>
  listo({ data, total, tipos_solo_conteo: ['residencia.declarada', 'system.user_registered'] });
const dibujar = (departamento: string | null = null) =>
  renderToStaticMarkup(createElement(PantallaSellos, { departamento }));

beforeEach(() => {
  lecturas.claves = [];
  lecturas.valores = {
    sellos: libro([sello()]),
    tipos: listo([
      { type: 'reporte.estado_cambiado', count: 61 },
      { type: 'residencia.declarada', count: 4 },
    ]),
  };
});

describe('Libro de sellos', () => {
  it('cada sello con fecha, texto, lugar y huella acortada; el contenido no se muestra', () => {
    const html = dibujar();
    expect(html).toContain('19 dic 2026, 14:02');
    expect(html).toContain('Cambió el estado de un reporte.');
    expect(html).toContain('Lugar: Iglesia');
    expect(html).toContain('abab…abab');
    expect(html).not.toContain(HUELLA);
    expect(html).toContain('Copiar huella');
    expect(html).not.toContain('no-mostrar');
    expect(html.replace(/value="[^"]*"/g, '')).not.toContain('reporte.estado_cambiado');
  });

  it('sin huella publicada, dice por qué y no ofrece copiarla', () => {
    lecturas.valores.sellos = libro([sello({ hash: null, payload: {} })]);
    const html = dibujar();
    expect(html).toContain('Su huella no se muestra: con ella se podría saber de quién es.');
    expect(html).not.toContain('Copiar huella');
    expect(html).not.toContain('Lugar: ');
  });

  it('un tipo que no conocemos se muestra igual y la cobertura lo cuenta', () => {
    lecturas.valores.sellos = libro([sello({ type: 'nuevo.tipo' })]);
    lecturas.valores.tipos = listo([{ type: 'nuevo.tipo', count: 2 }]);
    const html = dibujar();
    expect(html).toContain('Otro tipo de registro.');
    expect(html).toContain('Otro tipo de registro: 2');
    expect(html).toContain('1 tipo aparece en el libro sin estar documentado. Lo mostramos igual.');
    expect(html).toContain('Ver cuáles');
    expect(html).not.toContain('nuevo.tipo');
  });

  it('la cobertura suma todos los sellos documentados', () => {
    const SELLOS = MATRIZ_SELLOS_V0_2.length;
    expect(dibujar()).toContain(`Documentamos ${SELLOS} tipos de sellos. 2 ya tienen movimientos y ${SELLOS - 2} todavía no.`);
  });

  it('lo que solo se cuenta no se ofrece en el filtro, y se explica', () => {
    const html = dibujar();
    expect(html).toContain('Alguien declaró en qué zona vive: 4');
    expect(html).not.toContain('value="residencia.declarada"');
    expect(html).toContain('No se listan, para que nadie');
  });

  it('de a 20, con cuántos se ven y cuántos hay', () => {
    lecturas.valores.sellos = libro(Array.from({ length: 20 }, (_, i) => sello({ id: `s${i}` })), 33);
    expect(dibujar()).toContain('Mostrando 1 a 20 de 33<');
    expect(dibujar('iglesia')).toContain('Mostrando 1 a 20 de 33 con estos filtros');
  });

  it('el filtro ofrece los 19 departamentos y arranca en el elegido arriba', () => {
    const html = dibujar('rawson');
    expect(html).toMatch(/<option value="rawson" selected=""/);
    expect(html.match(/<select id="sellos-lugar".*?<\/select>/)?.[0].match(/<option/g)).toHaveLength(20);
    expect(lecturas.claves).toContain('nodo=rawson&limit=20&offset=0');
  });

  it('con un lugar elegido avisa que hay sellos que no dicen de dónde son, también si no hay ninguno', () => {
    const aviso = 'Algunos sellos no dicen de qué lugar son. Para verlos, elegí «Todos».';
    expect(dibujar()).not.toContain(aviso);
    expect(dibujar('zonda')).toContain(aviso);
    lecturas.valores.sellos = libro([]);
    expect(dibujar('zonda')).toContain(aviso);
  });

  it('vacío, cargando y sin conexión', () => {
    lecturas.valores.sellos = libro([]);
    expect(dibujar('zonda')).toContain('No hay sellos con estos filtros.');
    expect(dibujar('zonda')).toContain('Sacar los filtros');
    expect(dibujar()).toContain('Todavía no hay sellos.');
    expect(dibujar()).not.toContain('Sacar los filtros');
    lecturas.valores = { sellos: cargando, tipos: cargando };
    expect(dibujar().match(/class="esperando"/g)).toHaveLength(2);
    const cayo = { estado: 'falla', datos: null, falla: new FallaLectura('sinConexion', '/api/sellos') };
    lecturas.valores = { sellos: cayo, tipos: cayo };
    const html = dibujar();
    expect(html.match(/Sin conexión\./g)).toHaveLength(2);
    expect(html).not.toContain('Documentamos');
  });
});
