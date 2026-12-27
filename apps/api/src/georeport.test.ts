import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// WP-3.6: los reportes de la Capital en formato Open311 GeoReport v2.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { aXml, leerFiltro } = await import('./lib/georeport.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `geo-${Date.now()}`;
const hace = (dias: number) => new Date(Date.now() - dias * 86_400_000);
// Los campos de la respuesta, como los nombra el estándar y en su orden.
const CAMPOS = ['service_request_id', 'status', 'status_notes', 'service_name', 'service_code', 'description', 'agency_responsible', 'service_notice', 'requested_datetime', 'updated_datetime', 'expected_datetime', 'address', 'address_id', 'zipcode', 'lat', 'long', 'media_url'];
const [LUZ, VEREDA] = [`${marca}-luz`, `${marca}-vereda`];
const BARRIO = `${marca}-barrio`;
const creado = hace(10);
const cerradoEn = hace(2);

let server: Server;
let base = '';
const id: Record<string, string> = {};

async function pedir(ruta: string) {
  const res = await fetch(`${base}/api/georeport/v2/${ruta}`);
  const texto = await res.text();
  const tipo = res.headers.get('content-type') ?? '';
  return { status: res.status, tipo, texto, filas: tipo.includes('json') ? (JSON.parse(texto) as any[]) : [] };
}
/** Los de esta prueba: la base puede traer otros. */
const mios = async (consulta = '') =>
  (await pedir(`requests.json?service_code=${LUZ},${VEREDA}${consulta}`)).filas.map((f) => Object.keys(id).find((k) => id[k] === f.service_request_id)).sort();

describe('el pedido', () => {
  const ahora = new Date('2027-05-01T12:00:00Z');
  const dia = (d: Date) => d.toISOString().slice(0, 10);

  it('sin fechas son los últimos 90 días; con una sola, 90 desde ahí o hasta ahí', () => {
    expect(leerFiltro({}, ahora)).toMatchObject({ desde: new Date('2027-01-31T12:00:00Z'), hasta: ahora, ids: [], servicios: [], estados: [] });
    expect(dia(leerFiltro({ start_date: '2026-01-01T00:00:00Z' }, ahora).hasta)).toBe('2026-04-01');
    expect(dia(leerFiltro({ end_date: '2026-04-01T00:00:00-03:00' }, ahora).desde)).toBe('2026-01-01');
    expect(leerFiltro({ start_date: '', status: '', service_code: ',' }, ahora)).toEqual(leerFiltro({}, ahora));
  });

  it('un filtro se puede repetir o separar con comas', () => {
    expect(leerFiltro({ service_code: ['a,b', 'c'], status: 'open,closed' }, ahora)).toMatchObject({ servicios: ['a', 'b', 'c'], estados: ['open', 'closed'] });
  });

  it('dice qué está mal', () => {
    for (const mal of [
      { start_date: 'ayer' }, { start_date: '2026-13-01T00:00:00Z' }, { start_date: '2026-02-31T00:00:00Z' }, { start_date: '9999-12-01T00:00:00Z' }, { end_date: '0000-01-01' }, { start_date: '2026-01-01T00:00:00' }, { status: 'resuelto' },
      { start_date: '2026-01-01T00:00:00Z', end_date: '2026-04-02T00:00:00Z' }, { start_date: '2026-02-01T00:00:00Z', end_date: '2026-01-01T00:00:00Z' },
    ]) expect(() => leerFiltro(mal, ahora), JSON.stringify(mal)).toThrow();
  });
});

describe('el XML', () => {
  it('escapa lo que escribió un vecino y saca lo que XML no admite', () => {
    const xml = aXml('raiz', 'fila', [{ a: '<b> & "c" ]]>\u0000\u000B\uD800 ñ 🌳\nfin', b: null, c: 0 }]);
    expect(xml).toBe('<?xml version="1.0" encoding="utf-8"?>\n<raiz>\n<fila><a>&lt;b&gt; &amp; "c" ]]&gt; ñ 🌳\nfin</a><b></b><c>0</c></fila>\n</raiz>\n');
  });
});

describe.skipIf(!dbUp)('GeoReport v2 de la Capital', () => {
  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const nodo = async (key: string) =>
      prisma.nodos.upsert({ where: { key }, update: {}, create: { key, nombre: key === 'capital' ? 'Capital' : 'Caucete', subtitle: 'x', foco: 'x', centro_lat: -31.5, centro_lng: -68.5, poblacion: 0 } });
    const [capital, caucete] = [await nodo('capital'), await nodo('caucete')];
    for (const n of [capital, caucete]) await prisma.categorias.createMany({ data: [{ nodo_id: n.id, code: LUZ, label: 'Luz & sombra' }, { nodo_id: n.id, code: VEREDA, label: 'Vereda rota' }] });
    await prisma.subnodos.create({ data: { key: BARRIO, nodo_key: 'capital', label: 'Barrio de Prueba', type: 'locality', assignment_status: 'confirmed' } });
    const reporte = async (nombre: string, extra: object = {}) => {
      const fila = await prisma.reportes.create({
        data: { nodo_id: capital.id, categoria: LUZ, descripcion: 'No <anda> & hace ruido', lat: -31.53, lng: -68.52, is_synthetic: false, hash: `${marca}-${nombre}`, created_at: creado, created_by_hash: 'autor-secreto', reportado_por: 'alias-secreto', mediador_ref: 'mediador-secreto', ...extra },
      });
      id[nombre] = fila.id;
    };
    await reporte('abierto', { subnodo_key: BARRIO, precision: 'aproximado' });
    await reporte('cerrado', { categoria: VEREDA, estado: 'resolved' });
    await reporte('viejo', { created_at: hace(200) });
    await reporte('descartado', { estado: 'descartado' });
    await reporte('muestra', { is_synthetic: true });
    await reporte('deOtroLugar', { nodo_id: caucete.id });
    for (const [n, en, justificacion] of [[1, hace(5), 'Se avisó a la cuadrilla.'], [2, cerradoEn, 'La cuadrilla la arregló.']] as const) {
      await prisma.events_raw.create({ data: { type: 'reporte.estado_cambiado', hash: `${marca}-${n}`, occurred_at: en, payload: { reporte_id: id.cerrado, estado_nuevo: 'resolved', justificacion, moderador_hash: 'moderador-secreto' } } });
    }
  });
  afterAll(async () => {
    await prisma.events_raw.deleteMany({ where: { hash: { startsWith: marca } } });
    await prisma.reportes.deleteMany({ where: { hash: { startsWith: marca } } });
    await prisma.subnodos.deleteMany({ where: { key: BARRIO } });
    await prisma.categorias.deleteMany({ where: { code: { in: [LUZ, VEREDA] } } });
    server.closeAllConnections();
    await new Promise((listo) => server.close(listo));
  });

  it('dice qué tipos de reporte hay', async () => {
    const r = await pedir('services.json');
    expect(r.status).toBe(200);
    expect(r.filas.find((s) => s.service_code === LUZ)).toEqual({ service_code: LUZ, service_name: 'Luz & sombra', description: 'Reportes de vecinos: Luz & sombra', metadata: 'false', type: 'realtime', keywords: '', group: '' });
    expect((await pedir('services.xml')).texto).toContain(`<service><service_code>${LUZ}</service_code><service_name>Luz &amp; sombra</service_name>`);
  });

  it('un reporte trae los campos del estándar y nada de quien reportó o modera', async () => {
    const r = await pedir(`requests/${id.abierto}.json`);
    expect(r.filas).toHaveLength(1);
    expect(Object.keys(r.filas[0])).toEqual(CAMPOS);
    expect(r.filas[0]).toMatchObject({
      service_request_id: id.abierto, status: 'open', status_notes: 'Recibido por la plataforma. La ubicación es aproximada.', service_name: 'Luz & sombra', service_code: LUZ,
      description: 'No <anda> & hace ruido', agency_responsible: null, requested_datetime: creado.toISOString(), updated_datetime: creado.toISOString(),
      address: 'Barrio de Prueba, Capital, San Juan, Argentina', lat: -31.53, long: -68.52,
    });
    // Cerrado: la fecha es la del cierre y va lo último que se explicó.
    const c = await pedir(`requests/${id.cerrado}.json`);
    expect(c.filas[0]).toMatchObject({ status: 'closed', status_notes: 'Resuelto. La cuadrilla la arregló.', updated_datetime: cerradoEn.toISOString() });
    for (const formato of ['json', 'xml']) expect((await pedir(`requests.${formato}?service_code=${LUZ},${VEREDA}`)).texto).not.toMatch(/secreto|hash/);
  });

  it('solo los de la Capital que ya son públicos, y los filtros del estándar', async () => {
    expect(await mios()).toEqual(['abierto', 'cerrado']);
    expect(await mios('&status=open')).toEqual(['abierto']);
    expect(await mios('&status=closed')).toEqual(['cerrado']);
    expect(await mios('&status=open,closed')).toEqual(['abierto', 'cerrado']);
    expect(await mios(`&start_date=${hace(210).toISOString()}`)).toEqual(['viejo']);
    expect(await mios(`&end_date=${hace(11).toISOString()}`)).toEqual([]);
    // Al pedir por número no cuentan los demás filtros, pero lo que no es público sigue sin salir.
    const todos = Object.values(id).join(',');
    expect(await mios(`&status=closed&service_request_id=${todos}`)).toEqual(['abierto', 'cerrado', 'viejo']);
    for (const no of ['descartado', 'muestra', 'deOtroLugar']) expect((await pedir(`requests/${id[no]}.json`)).status).toBe(404);
  });

  it('en XML va lo mismo que en JSON', async () => {
    const r = await pedir(`requests/${id.abierto}.xml`);
    expect(r.tipo).toBe('text/xml; charset=utf-8');
    expect(r.texto.startsWith('<?xml version="1.0" encoding="utf-8"?>\n<service_requests>\n<request>')).toBe(true);
    expect([...r.texto.matchAll(/<(\w+)>/g)].map((m) => m[1])).toEqual(['service_requests', 'request', ...CAMPOS]);
    expect(r.texto).toContain('<description>No &lt;anda&gt; &amp; hace ruido</description>');
  });

  it('un pedido mal hecho contesta como pide el estándar, en el mismo formato', async () => {
    for (const [ruta, codigo] of [
      ['requests.json?start_date=ayer', 400], ['requests.json?status=x', 400], ['requests.json?jurisdiction_id=caucete', 404],
      ['requests/no-existe.json', 404], ['requests/a%00b.json', 404], ['requests/%20.json', 404], ['requests/,.json', 404], ['requests.json?start_date=9999-12-01T00:00:00Z', 400], ['services.csv', 400],
    ] as const) {
      const r = await pedir(ruta);
      expect(r.status, ruta).toBe(codigo);
      expect(r.filas, ruta).toEqual([{ code: codigo, description: expect.any(String) }]);
    }
    expect((await pedir('services.json?jurisdiction_id=capital')).status).toBe(200);
    expect((await pedir('requests/no-existe.xml')).texto).toContain('<errors>\n<error><code>404</code><description>');
  });
});
