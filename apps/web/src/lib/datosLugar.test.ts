import { describe, expect, it } from 'vitest';
import { REPORTES_EN_EL_MAPA } from '@delocalsoy/contracts';
import {
  armarItems,
  capaDe,
  estadoEnPalabras,
  leerCabeceras,
  leerItems,
  leerParaComparar,
  notaDeReportes,
  pieDeCapa,
  type Registro,
} from './datosLugar';
import { FallaLectura } from './lectura';

const registro = (mas: Partial<Registro>): Registro => ({
  id: 'r1',
  layer: 'landmarks',
  domain: 'assets',
  titulo: 'Plaza 25 de Mayo',
  tipo: 'asset',
  estado: 'verified',
  fuente_label: 'Municipio',
  observado_at: '2026-11-05T12:00:00.000Z',
  lat: -31.53,
  lng: -68.53,
  is_synthetic: false,
  ...mas,
});
const reporte = {
  id: 'p1', categoria: 'broken_lamp', estado: 'resolved', created_at: '2026-12-23T02:00:00.000Z', lat: -31.62, lng: -68.3, is_synthetic: false,
};
const capas = [{ key: 'landmarks', nombre: 'Hitos', dominio: 'assets', geometria: 'Point' }];
const categorias = [{ id: '1', code: 'broken_lamp', label: 'Luminaria averiada', layer: '' }];

const servidor = (respuestas: Record<string, unknown>) => async (ruta: string) =>
  ruta in respuestas
    ? new Response(JSON.stringify({ success: true, data: respuestas[ruta] }))
    : new Response('{}', { status: 503 });

describe('lo que hay en un lugar (WP-2.5)', () => {
  it('un problema es un problema aunque su capa sea de recursos', () => {
    expect(capaDe({ tipo: 'problem', domain: 'assets' })).toBe('problems');
    expect(capaDe({ tipo: 'asset', domain: 'problems' })).toBe('assets');
    expect(capaDe({ tipo: 'asset', domain: 'community' })).toBe('public_space');
  });

  it('un dato de demostración lo dice aunque figure como verificado (R15)', () => {
    expect(estadoEnPalabras({ estado: 'verified', is_synthetic: true })).toBe('Dato de demostración');
    expect(estadoEnPalabras({ estado: 'verified', is_synthetic: false })).toBe('Verificado');
    expect(estadoEnPalabras({ estado: 'algo_nuevo', is_synthetic: false })).toBe('Sin clasificar');
  });

  it('junta recursos y reportes, de la A a la Z, con su nombre en palabras', () => {
    const items = armarItems([registro({})], [reporte, { ...reporte, id: 'p2', categoria: 'xx' }], capas, categorias);
    expect(items.map((i) => [i.nombre, i.tipo, i.capa])).toEqual([
      ['Luminaria averiada', 'Reporte', 'problems'],
      ['Plaza 25 de Mayo', 'Hitos', 'assets'],
      ['Problema sin categoría', 'Reporte', 'problems'],
    ]);
  });

  it('un reporte dice en qué está; uno de estado desconocido no muestra su código', () => {
    const estados = armarItems([], [reporte, { ...reporte, id: 'p2', estado: 'xx' }], capas, categorias).map((i) => i.estado);
    expect(estados).toEqual(['Resuelto', 'Sin clasificar']);
  });

  it('sin punto, o con uno fuera de San Juan, no se dibuja', () => {
    const [sin, fuera] = armarItems([registro({ lat: null }), registro({ id: 'r2', lat: 0, lng: 0 })], [], capas, []);
    expect([sin.punto, fuera.punto]).toEqual([null, null]);
  });

  it('el pie de la capa separa lo de demostración y dice de cuándo es lo último', () => {
    const items = armarItems([registro({ is_synthetic: true, tipo: 'problem' })], [reporte], capas, categorias);
    expect(pieDeCapa(items)).toBe(
      'Fuente: 1 de reportes de la comunidad, 1 de demostración. Último dato: 22 de diciembre de 2026.',
    );
    expect(pieDeCapa([])).toBeNull();
  });

  it('lee las cinco rutas públicas del departamento', async () => {
    const base = '/api/nodos/caucete';
    const items = await leerItems(
      'caucete',
      servidor({ [`${base}/features`]: [registro({})], [`${base}/reportes`]: [reporte], [`${base}/capas`]: capas, [`${base}/categorias`]: categorias,
        '/api/murales?lugar=caucete': { lugar: { clave: 'caucete', nombre: 'Caucete', escalon: 'departamento' }, departamento: 'caucete', centro: null, murales: [{ id: 'm1', nombre: null, donde: 'Pasaje Uno', lugar: { clave: 'caucete', nombre: 'Caucete', escalon: 'departamento' }, punto: null, artistas: [], foto_id: null, dominio_publico: false, autor: null }] } }),
    );
    expect(items).toHaveLength(3);
    expect(items.find((i) => i.capa === 'murales')).toMatchObject({ nombre: 'Mural sin nombre', estado: 'Espera a su artista', enlace: '#/mural/m1' });
  });

  it('si llegaron tantos reportes como manda el servidor de una vez, se dice que son los más nuevos', () => {
    const con = (n: number) => armarItems([registro({})], Array.from({ length: n }, (_, i) => ({ ...reporte, id: 'p' + i })), capas, categorias);
    expect(notaDeReportes(con(REPORTES_EN_EL_MAPA - 1))).toBeNull();
    expect(notaDeReportes(con(REPORTES_EN_EL_MAPA))).toBe('De los reportes, acá están los 500 más nuevos.');
  });

  it('una falla se dice con su causa: nunca una lista vacía', async () => {
    const causa = (transporte: (ruta: string) => Promise<Response>) =>
      leerParaComparar('caucete', transporte).then(() => 'listo', (e: FallaLectura) => e.causa);
    expect(await causa(servidor({}))).toBe('servidor');
    expect(await causa(() => Promise.reject(new TypeError('sin red')))).toBe('sinConexion');
    expect(await causa(async () => new Response('<html>'))).toBe('ilegible');
  });

  it('la cabecera que falta no se inventa', async () => {
    const cabeceras = await leerCabeceras(
      servidor({ '/api/nodos': [{ key: 'caucete', centro_lat: -31.65, centro_lng: -68.28 }, { key: 'jachal', centro_lat: null, centro_lng: null }] }),
    );
    expect([...cabeceras.keys()]).toEqual(['caucete']);
  });
});
