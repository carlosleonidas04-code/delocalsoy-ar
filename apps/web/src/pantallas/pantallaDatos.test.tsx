/** WP-2.10 (ficha §10): Datos abiertos con datos, vacía, a medias y con fallas. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  enlaceDe,
  estadoDeControl,
  leerCargas,
  leerControles,
  leerFuentes,
  resumenDeControles,
  type Carga,
  type Control,
  type Fuente,
} from '../lib/datosAbiertos';
import { fechaDelDato } from '../lib/fechas';
import { FallaLectura } from '../lib/lectura';
import PantallaDatos from './PantallaDatos';

const lecturas = vi.hoisted(() => ({ valores: {} as Record<string, unknown>, claves: [] as (string | null)[] }));
vi.mock('../hooks/useLectura', () => ({
  useLectura: (_leer: unknown, clave: string | null) => {
    lecturas.claves.push(clave);
    const cual = clave === 'fuentes' || clave === 'controles' ? clave : 'cargas';
    return { ...(lecturas.valores[cual] as object), reintentar: () => {} };
  },
}));

const listo = (datos: unknown) => ({ estado: 'listo', datos, falla: null });
const cargando = { estado: 'cargando', datos: null, falla: null };
const cayo = (causa: 'servidor' | 'sinConexion') => ({
  estado: 'falla',
  datos: null,
  falla: new FallaLectura(causa, '/api/fuentes', '500'),
});

const fuente = (mas: Partial<Fuente> = {}): Fuente => ({
  key: 'ign',
  organismo: 'Instituto Geográfico Nacional',
  nombre: 'WFS Argenmap',
  url: 'https://www.ign.gob.ar',
  tipo: 'wfs',
  licencia: null,
  estado: 'disponible',
  cautela: 'WMS = visualización; ver ADR-035.',
  updated_at: '2026-10-15T12:00:00.000Z',
  ...mas,
});
const carga = (mas: Partial<Carga> = {}): Carga => ({
  id: 'c1',
  source_id: 'conjunto-1',
  fuente_key: 'ign',
  nodo_key: 'valle_fertil',
  capa_servicio: 'ign:departamento',
  fecha_acceso: '2026-12-02',
  fecha_corte: '2026-11-30',
  licencia: null,
  crs_origen: 'EPSG:4326',
  crs_normalizado: 'EPSG:4326',
  escala_precision: '1:250.000',
  external_id: null,
  transformaciones: null,
  ...mas,
});
const control = (code: string, status: string): Control => ({ id: code, code, status, title: `Control ${code}`, verified_at: null });

const dibujar = (departamento: string | null = null) =>
  renderToStaticMarkup(createElement(PantallaDatos, { departamento }));

beforeEach(() => {
  lecturas.claves = [];
  lecturas.valores = {
    fuentes: listo([fuente()]),
    cargas: listo([carga()]),
    controles: listo([control('EV-001', 'ok'), control('EV-002', 'pendiente')]),
  };
});

describe('Datos abiertos', () => {
  it('cada fuente con licencia, cautela, fecha y enlace, sin códigos a la vista', () => {
    const html = dibujar();
    expect(html).toContain('Argenmap y centro de descargas');
    expect(html).toContain('Instituto Geográfico Nacional');
    expect(html).toContain('Licencia: sin dato');
    expect(html).toContain('Tené en cuenta: Cada mapa tiene su propia fecha.');
    expect(html).toContain('Ficha revisada el 15 de octubre de 2026');
    expect(html).toMatch(/href="https:\/\/www\.ign\.gob\.ar" target="_blank" rel="noopener noreferrer"/);
    expect(html).not.toMatch(/EV-|ADR-|EPSG|SRID|WKT|WFS|WMS|ign:departamento|conjunto-1/);
  });

  it('una fuente sin dirección, o con una que no es web, lo dice', () => {
    lecturas.valores.fuentes = listo([fuente({ url: null }), fuente({ key: 'otra', url: 'javascript:alert(1)' })]);
    const html = dibujar();
    expect(html.match(/Sin enlace público/g)).toHaveLength(2);
    expect(html).not.toContain('javascript:');
    expect(enlaceDe('http://a.ar')).toBe('http://a.ar');
  });

  it('cada carga con fuente, lugar, fechas y licencia', () => {
    const html = dibujar();
    expect(html).toContain('Lugar: Valle Fértil');
    expect(html).toContain('Datos al 30 de noviembre de 2026');
    expect(html).toContain('Consultado el 2 de diciembre de 2026');
    expect(html).toContain('Acá solo aparecen las cargas que ya se publicaron.');
  });

  it('si no se leyó el catálogo, la carga no inventa el nombre de su fuente', () => {
    lecturas.valores.fuentes = cayo('servidor');
    const html = dibujar();
    expect(html).toContain('Fuente sin nombre cargado');
    expect(html).toContain('No pudimos traer la información.');
    expect(html).toContain('1 verificado · 1 pendiente · 0 no pasaron');
  });

  it('de a 10, con cuántas se ven y cuántas hay', () => {
    lecturas.valores.fuentes = listo(Array.from({ length: 14 }, (_, i) => fuente({ key: `f${i}`, nombre: `Fuente ${i}` })));
    const html = dibujar();
    expect(html).toContain('Mostrando 1 a 10 de 14');
    expect(html).toContain('Fuente 9');
    expect(html).not.toContain('Fuente 10');
    expect(html.match(/<button[^>]*disabled[^>]*>Anterior/)).not.toBeNull();
  });

  it('con 100 cargas avisa que puede haber más', () => {
    lecturas.valores.cargas = listo(Array.from({ length: 100 }, (_, i) => carga({ id: `c${i}` })));
    expect(dibujar()).toContain('Son las últimas 100. Puede haber más.');
  });

  it('vacía: cada sección lo dice con sus palabras', () => {
    lecturas.valores = { fuentes: listo([]), cargas: listo([]), controles: listo([]) };
    const html = dibujar();
    expect(html).toContain('Todavía no hay fuentes registradas.');
    expect(html).toContain('Todavía no hay cargas publicadas para este lugar.');
    expect(html).toContain('Todavía no hay controles registrados.');
    expect(html).not.toContain('Mostrando');
  });

  it('sin conexión o cargando: cada sección por separado', () => {
    lecturas.valores = { fuentes: cayo('sinConexion'), cargas: cargando, controles: listo([]) };
    const html = dibujar();
    expect(html).toContain('Sin conexión.');
    expect(html).toContain('class="esperando"');
    expect(html).toContain('Todavía no hay controles registrados.');
  });

  it('el filtro arranca en el departamento elegido arriba; sin elegir, en todos', () => {
    expect(dibujar('caucete')).toMatch(/<option value="caucete" selected=""/);
    expect(lecturas.claves).toContain('caucete');
    expect(dibujar()).toMatch(/<option value="todos" selected=""/);
  });
});

describe('las lecturas de Datos abiertos', () => {
  const responde = (cuerpo: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(cuerpo), { status }));

  it('fuentes en orden alfabético por el nombre que se ve', async () => {
    const datos = [fuente({ key: 'b', nombre: 'Zonda' }), fuente({ key: 'a', nombre: 'Árboles' }), fuente()];
    const leidas = await leerFuentes(undefined, responde({ success: true, data: datos }));
    expect(leidas.map((f) => f.key)).toEqual(['a', 'ign', 'b']);
  });

  it('cargas: con lugar pide solo ese; sin lugar, todas', async () => {
    const t = responde({ data: [] });
    await leerCargas('todos', t);
    await leerCargas('valle_fertil', t);
    expect(t.mock.calls).toEqual([['/api/ingestas'], ['/api/ingestas?nodo=valle_fertil']]);
  });

  it('controles: vienen sin el sobre de las demás, y una respuesta rara no pasa por vacía', async () => {
    expect(await leerControles(undefined, responde({ count: 1, evidencias: [control('EV-001', 'ok')] }))).toHaveLength(1);
    await expect(leerControles(undefined, responde({ count: 0 }))).rejects.toMatchObject({ causa: 'ilegible' });
  });

  it('un estado que no conocemos no se suma a los verificados', () => {
    expect(resumenDeControles([control('a', 'ok'), control('b', 'ok'), control('c', 'fallido'), control('d', 'raro')])).toBe(
      '2 verificados · 0 pendientes · 1 no pasó · 1 sin clasificar',
    );
    expect(estadoDeControl('raro')).toBe('Sin clasificar');
  });

  it('una fecha sin hora es ese día en San Juan', () => {
    expect(fechaDelDato('2026-12-01')).toBe('1 de diciembre de 2026');
    expect(fechaDelDato('2022')).toBe('2022');
    expect(fechaDelDato('ayer')).toBeNull();
    expect(fechaDelDato('2026-13-40')).toBeNull();
  });
});
