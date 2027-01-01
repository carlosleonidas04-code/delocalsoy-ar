import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// 5.9, parte A: lo que se saca se borra de verdad (intentos 7, 9 y 13 del §10), contra un depósito S3 de prueba.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
const { prisma } = await import('@delocalsoy/db');
const { nombreDe, s3 } = await import('@delocalsoy/fotos');
const { borrarFotos, compararFotos } = await import('./fotos.js');
const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `fotos-${Date.now()}`;
const HORA = 3_600_000;

describe.skipIf(!dbUp)('las fotos que se van', () => {
  const archivos = new Map<string, Date>();
  let cortado = false;
  let server: Server;
  let endpoint = '';
  let activo = '';

  beforeAll(async () => {
    // Entrega de a dos, para que haya que pedir la página que sigue.
    server = createServer((req, res) => {
      const url = new URL(req.url!, 'http://x');
      const nombre = decodeURIComponent(url.pathname.replace(/^\/deposito\/?/, ''));
      req.resume();
      if (cortado) return void res.writeHead(500).end('<Error/>');
      if (!/^AWS4-HMAC-SHA256 Credential=clave\//.test(req.headers.authorization ?? '')) return void res.writeHead(403).end();
      if (!url.pathname.startsWith('/deposito')) return void res.writeHead(404).end('<Error><Code>NoSuchBucket</Code></Error>');
      if (nombre === '') {
        const todos = [...archivos].sort(([a], [b]) => (a < b ? -1 : 1));
        const desde = Number((url.searchParams.get('continuation-token') ?? '0&').slice(0, -1));
        const xml = todos.slice(desde, desde + 2).map(([k, d]) => `<Contents><Key>${k}</Key><LastModified>${d.toISOString()}</LastModified></Contents>`);
        return void res.end(`<R>${xml.join('')}${desde + 2 < todos.length ? `<NextContinuationToken>${desde + 2}&amp;</NextContinuationToken>` : ''}</R>`);
      }
      if (req.method === 'PUT') archivos.set(nombre, new Date());
      if (req.method === 'DELETE') archivos.delete(nombre);
      res.writeHead(req.method === 'GET' && !archivos.has(nombre) ? 404 : req.method === 'DELETE' ? 204 : 200).end(req.method === 'DELETE' ? undefined : 'foto');
    }).listen(0);
    await new Promise((r) => server.once('listening', r));
    endpoint = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
    activo = (await prisma.activos.create({ data: { tipo: 'local', titulo: marca, nodo_key: 'capital', created_by_hash: 'x' } })).id;
  });
  afterAll(async () => {
    await prisma.fotos.deleteMany({ where: { activo_id: activo } });
    await prisma.activos.deleteMany({ where: { titulo: marca } });
    server.close();
  });
  const deposito = () => s3({ endpoint, deposito: 'deposito', clave: 'clave', secreto: 'secreto' });
  const foto = async (mas: object): Promise<string> => {
    const { id } = await prisma.fotos.create({ data: { uso: 'oferta', activo_id: activo, ancho: 10, alto: 10, ...mas } });
    for (const m of [400, 1200] as const) await deposito().guardar(nombreDe(id, m), Buffer.from('foto'));
    return id;
  };
  const quedan = async (id: string) => [await prisma.fotos.count({ where: { id } }), [...archivos.keys()].filter((n) => n.startsWith(id)).length];

  it('7: sin la clave no entra nadie, y un nombre raro no se pide', async () => {
    const id = await foto({ estado: 'suelta', borrar_en: new Date(Date.now() + HORA) });
    expect((await fetch(`${endpoint}deposito/${nombreDe(id, 400)}`)).status).toBe(403);
    expect((await deposito().leer(nombreDe(id, 400)))?.toString()).toBe('foto');
    expect(await deposito().leer(nombreDe('4b1c0f6e-0000-4000-8000-000000000000', 400))).toBeNull();
    await expect(deposito().leer('../otra-cosa')).rejects.toThrow('nombre de foto inválido');
    await prisma.fotos.deleteMany({ where: { id } });
    archivos.clear();
  });

  it('9 y 13: se borra el archivo y después la fila; con el depósito cortado, cuando vuelve', async () => {
    const ahora = new Date();
    const sacada = await foto({ estado: 'borrada', borrar_en: ahora });
    const vencida = await foto({ estado: 'suelta', borrar_en: ahora });
    const nueva = await foto({ estado: 'suelta', borrar_en: new Date(ahora.getTime() + HORA) });
    const producto = await prisma.productos.create({ data: { activo_id: activo, slug: marca, nombre: 'Pan', temporada_meses: [], created_by_hash: 'x' } });
    const puesta = await foto({ estado: 'puesta', producto_id: producto.id, que_se_ve: 'Pan casero' });
    cortado = true;
    expect(await borrarFotos(ahora, deposito())).toEqual({ borradas: 0, pendientes: 2 });
    expect(await borrarFotos(ahora, null)).toEqual({ borradas: 0, pendientes: 2 });
    // Ya no se ve, aunque el archivo siga.
    expect((await prisma.fotos.findUniqueOrThrow({ where: { id: vencida } })).estado).toBe('borrada');
    cortado = false;
    expect(await borrarFotos(ahora, deposito())).toEqual({ borradas: 2, pendientes: 0 });
    expect(await borrarFotos(ahora, deposito())).toEqual({ borradas: 0, pendientes: 0 });
    expect(await Promise.all([sacada, vencida, nueva, puesta].map(quedan))).toEqual([[0, 0], [0, 0], [1, 2], [1, 2]]);
    // Sin su oferta, se va también.
    await prisma.productos.delete({ where: { id: producto.id } });
    expect(await borrarFotos(ahora, deposito())).toEqual({ borradas: 1, pendientes: 0 });
    expect(await quedan(puesta)).toEqual([0, 0]);
  });

  it('la de un mural que ya no está y las pruebas de un reclamo que se borró se van', async () => {
    const ahora = new Date();
    const mural = await prisma.murales.create({ data: { nodo_key: 'capital', donde: marca } });
    const deMural = { uso: 'mural', activo_id: null };
    const conMural = await foto({ ...deMural, estado: 'en_revision', mural_id: mural.id });
    const sinMural = await foto({ ...deMural, estado: 'en_revision' });
    const suelta = await foto({ ...deMural, estado: 'suelta', borrar_en: new Date(ahora.getTime() + HORA) });
    const prueba = await foto({ uso: 'prueba_mural', activo_id: null, estado: 'en_revision' });
    expect(await borrarFotos(ahora, deposito())).toEqual({ borradas: 2, pendientes: 0 });
    expect(await Promise.all([conMural, sinMural, suelta, prueba].map(quedan))).toEqual([[1, 2], [0, 0], [1, 2], [0, 0]]);
    await prisma.murales.delete({ where: { id: mural.id } });
    expect(await borrarFotos(ahora, deposito())).toEqual({ borradas: 1, pendientes: 0 });
    await prisma.fotos.deleteMany({ where: { id: suelta } });
  });

  it('con el nombre del depósito mal puesto, la foto no figura borrada', async () => {
    const mal = s3({ endpoint, deposito: 'otro', clave: 'clave', secreto: 'secreto' });
    const id = await foto({ estado: 'borrada', borrar_en: new Date() });
    expect((await borrarFotos(new Date(), mal)).pendientes).toBeGreaterThanOrEqual(1);
    expect(await quedan(id)).toEqual([1, 2]);
    await expect(mal.leer(nombreDe(id, 400))).rejects.toThrow('el depósito no existe');
    // Bien puesto, se va. Y borrar lo que ya no está no es un error.
    await deposito().borrar(nombreDe(id, 400));
    await borrarFotos(new Date(), deposito());
    expect(await quedan(id)).toEqual([0, 0]);
  });

  it('compara el depósito con la base y dice cuántos, no cuáles', async () => {
    const enDosDias = new Date(Date.now() + 48 * HORA);
    const antes = (await compararFotos(enDosDias, deposito()))!;
    archivos.set(nombreDe('4b1c0f6e-0000-4000-8000-000000000001', 400), new Date());
    archivos.set('otra-cosa.txt', new Date());
    const id = await foto({ estado: 'suelta', borrar_en: enDosDias });
    archivos.delete(nombreDe(id, 1200));
    expect(await compararFotos(enDosDias, deposito())).toEqual({ sobran: antes.sobran + 1, faltan: antes.faltan + 1 });
    expect(await compararFotos(new Date(), deposito())).toMatchObject({ sobran: 0 });
    expect(await compararFotos(new Date(), null)).toBeNull();
  });
});
