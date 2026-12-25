/** WP-2.13: Cargas de datos: la lista, el vacío, las fallas, el permiso y cómo se avanza. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PASOS, avanzarCarga, pasoPor, precisionEnPalabras } from '../lib/cargas';
import type { Carga } from '../lib/datosAbiertos';
import { FallaLectura } from '../lib/lectura';
import PantallaCargas from './PantallaCargas';

const mundo = vi.hoisted(() => ({
  rol: 'admin' as string | null,
  fuentes: {} as object,
  cargas: {} as object,
  claves: [] as (string | null)[],
}));
vi.mock('../hooks/useQuienEntra', () => ({
  useQuienEntra: () => ({
    revision: 'lista', revisar: () => {}, refrescar: async () => {}, sinSesion: mundo.rol === null,
    puedeModerar: mundo.rol !== null && mundo.rol !== 'ciudadano', puedeAdministrarIngestas: mundo.rol === 'admin',
  }),
}));
vi.mock('../hooks/useLectura', () => ({
  useLectura: (_leer: unknown, clave: string | null) => {
    mundo.claves.push(clave);
    return { ...(clave === 'fuentes' ? mundo.fuentes : mundo.cargas), reintentar: () => {} };
  },
}));

const listo = (datos: unknown) => ({ estado: 'listo', datos, falla: null });
const carga: Carga = {
  id: 'carga-1', source_id: 'conjunto-1', fuente_key: 'refes', nodo_key: 'caucete', capa_servicio: 'refes:efectores',
  fecha_acceso: '2026-12-02', fecha_corte: '2026-11-30', licencia: null, crs_origen: 'EPSG:22182',
  crs_normalizado: 'EPSG:4326', escala_precision: 'Una manzana', external_id: null,
  transformaciones: 'reproyección EPSG:22182',
};
const refes = {
  key: 'refes', organismo: 'Ministerio de Salud', nombre: 'Registro de establecimientos', url: null, tipo: 'api',
  licencia: null, estado: 'disponible', cautela: '', updated_at: null,
};
const dibujar = (departamento: string | null = null) => renderToStaticMarkup(createElement(PantallaCargas, { departamento }));
const textoDe = (html: string) => html.replace(/<details.*?<\/details>/gs, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

beforeEach(() => {
  mundo.rol = 'admin';
  mundo.claves = [];
  mundo.fuentes = listo([refes]);
  mundo.cargas = listo([carga]);
});

describe('Cargas de datos', () => {
  it('cada carga con su procedencia, y lo técnico solo en el detalle', () => {
    const html = dibujar();
    const texto = textoDe(html);
    for (const t of [
      'Registro de establecimientos · Ministerio de Salud', 'Lugar: Caucete', 'Datos al 30 de noviembre de 2026',
      'Consultado el 2 de diciembre de 2026', 'Licencia: sin dato', 'Precisión: Una manzana',
      'Pasó por: Se pasó a coordenadas del mapa', 'Mostrando 1 a 1 de 1',
    ]) expect(texto).toContain(t);
    expect(texto).not.toMatch(/EPSG|refes|carga-1/);
    for (const t of ['Código de la carga: carga-1', 'EPSG:22182, pasado a EPSG:4326']) {
      expect(html).toContain(t);
    }
  });

  it('arranca en el lugar elegido; vacío ofrece ver todos', () => {
    mundo.cargas = listo([]);
    const html = dibujar('capital');
    expect(mundo.claves).toContain('capital');
    expect(html).toContain('Todavía no hay cargas publicadas de este lugar.');
    expect(html).toContain('Ver todos los lugares');
    expect(dibujar()).toContain('Todavía no hay cargas publicadas.');
    expect(dibujar()).not.toContain('Ver todos los lugares');
  });

  it('si falla el catálogo no muestra cargas sin su fuente', () => {
    mundo.fuentes = { estado: 'falla', datos: null, falla: new FallaLectura('sinConexion', '/api/fuentes') };
    expect(dibujar()).toContain('Sin conexión.');
    expect(dibujar()).not.toContain('Lugar: Caucete');
  });

  it('avanzar es solo de la administración; los demás ven la lista y por qué no', () => {
    expect(dibujar()).toContain('Código de la carga</label>');
    for (const rol of ['moderador', 'ciudadano', null]) {
      mundo.rol = rol;
      const html = dibujar();
      expect(html).toContain('Solo la administración puede avanzar una carga.');
      expect(html).toContain('Lugar: Caucete');
      expect(html).not.toContain('carga-codigo');
      expect(html.includes('>Ingresar<')).toBe(rol === null);
    }
  });
});

describe('Cargas en palabras', () => {
  it('no inventa la precisión ni deja pasar códigos', () => {
    expect(precisionEnPalabras(' 1:50.000 ')).toBe('1:50.000');
    expect(precisionEnPalabras('')).toBe('sin dato');
    expect(precisionEnPalabras('WFS a 10 m')).toBe('está en el detalle para quien audita');
    expect(pasoPor({ crs_origen: 'epsg:4326', crs_normalizado: 'EPSG:4326' })).toBeNull();
  });
});

describe('Avanzar una carga', () => {
  it('avisa que el motivo es público junto al campo, antes de escribirlo', () => {
    mundo.rol = 'admin';
    const html = renderToStaticMarkup(createElement(PantallaCargas, { departamento: null }));
    expect(html).toMatch(/<p id="carga-aviso"[^>]*>Este motivo lo puede leer cualquiera/);
    expect(html).toContain('aria-describedby="carga-aviso"');
  });

  const responde = (status: number, error = '') => async () => new Response(JSON.stringify({ error }), { status });
  const avanzar = (escribir: () => Promise<Response>, motivo = '') => avanzarCarga('c/1', PASOS[2], motivo, escribir, () => ({}));

  it('manda el paso, y el motivo solo si hay', async () => {
    const escribir = vi.fn(responde(200)) as unknown as (camino: string, init: RequestInit) => Promise<Response>;
    expect(await avanzarCarga('c/1', PASOS[0], '  ', escribir, () => ({ Authorization: 'Bearer x' }))).toEqual({ ok: true });
    await avanzarCarga('c/1', PASOS[0], ' Se revisó ', escribir, () => ({}));
    const llamadas = vi.mocked(escribir).mock.calls;
    expect(llamadas[0][0]).toBe('/api/ingestas/c%2F1/estado');
    expect(llamadas[0][1]).toMatchObject({ method: 'PATCH', headers: { Authorization: 'Bearer x' } });
    expect(llamadas.map(([, init]) => JSON.parse(init.body as string))).toEqual([
      { estado: 'validado_tecnicamente' },
      { estado: 'validado_tecnicamente', motivo: 'Se revisó' },
    ]);
  });

  it.each([
    [400, "transición inválida: 'recibido' → 'publicado'", 'Ese no es el paso que sigue. Elegí el siguiente.'],
    [400, 'contiene datos personales identificables', 'El motivo parece incluir datos personales. Sacalos y probá de nuevo.'],
    [403, '', 'Solo la administración puede avanzar una carga.'],
    [404, '', 'No encontramos una carga con ese código. Revisalo y probá de nuevo.'],
    [409, "la ingesta ya está en estado 'publicado'", 'Esa carga ya está en ese paso.'],
    [409, 'cambio concurrente', 'Esa carga ya está en ese paso.'],
  ])('%i se dice en palabras', async (status, error, texto) => {
    expect(await avanzar(responde(status, error))).toEqual({ ok: false, sesion: false, texto });
  });

  it('la sesión vencida pide ingresar; un corte no afirma que falló', async () => {
    expect(await avanzar(responde(401))).toMatchObject({ ok: false, sesion: true });
    const corte = await avanzar(() => Promise.reject(new Error('red')));
    expect(corte).toMatchObject({ ok: false, texto: expect.stringContaining('no sabemos si avanzó') });
  });
});
