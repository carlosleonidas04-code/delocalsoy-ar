import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

// 5.9, parte A (y 7.10): guardar, mostrar y sacar fotos. Los números son los intentos del §10 de la especificación.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-fotos-mas-de-32-caracteres-si';
const CARPETA = mkdtempSync(join(tmpdir(), 'fotos-'));
process.env.FOTOS_CARPETA = CARPETA;

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { elDeposito } = await import('@delocalsoy/fotos');
const { signToken } = await import('./lib/auth.js');
const { soltarComercios } = await import('./lib/titular.js');
const { redisCommand } = await import('@delocalsoy/redis');
type Tx = Parameters<typeof soltarComercios>[0];

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `foto-${Date.now()}`;
const cuenta = (n: string) => `${marca}-${n}`;
const con = (n: string, rol: 'ciudadano' | 'moderador' = 'ciudadano') => signToken({ id: cuenta(n), rol });
const ANA = con('ana');
const BETO = con('beto');
const MOD = con('mod', 'moderador');

/** 60 × 30, con la ubicación adentro y girada por la cámara. */
const conUbicacion = (formato: 'jpeg' | 'png' | 'webp'): Promise<Buffer> =>
  sharp({ create: { width: 60, height: 30, channels: 3, background: '#a33' } })
    .withExif({ IFD0: { Make: 'TelefonoDeAna' }, IFD3: { GPSLatitudeRef: 'S', GPSLatitude: '31/1 32/1 0/1', GPSLongitudeRef: 'W', GPSLongitude: '68/1 31/1 0/1' } })
    .withMetadata({ orientation: 6 })
    [formato]()
    .toBuffer();
const comun = (ancho = 1600, alto = 900) => sharp({ create: { width: ancho, height: alto, channels: 3, background: '#3a3' } }).jpeg().toBuffer();

describe.skipIf(!dbUp)('las fotos', () => {
  let server: Server;
  let base = '';
  let deAna = '';
  let deBeto = '';
  type R = { status: number; body: any };
  const leer = async (res: Response): Promise<R> => ({ status: res.status, body: await res.json().catch(() => null) });
  const subir = async (datos: Buffer, token: string | null = ANA, comercio = deAna, tipo = 'image/jpeg') =>
    leer(await fetch(`${base}/api/comercios/${comercio}/fotos`, { method: 'POST', headers: { 'Content-Type': tipo, ...(token === null ? {} : { Authorization: 'Bearer ' + token }) }, body: new Uint8Array(datos) }));
  const pedir = async (metodo: string, id: string, token: string | null, cuerpo?: object) =>
    leer(await fetch(`${base}/api/fotos/${id}`, { method: metodo, headers: { 'Content-Type': 'application/json', ...(token === null ? {} : { Authorization: 'Bearer ' + token }) }, ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}) }));
  const ver = (id: string, token: string | null = null, medida: string | number = 1200) => fetch(`${base}/api/fotos/${id}/${medida}`, token === null ? {} : { headers: { Authorization: 'Bearer ' + token } });
  const subida = async (datos: Buffer): Promise<{ id: string; ancho: number; alto: number }> => {
    const r = await subir(datos);
    expect(r.status, JSON.stringify(r.body)).toBe(201);
    return r.body.data;
  };
  /** Lo que va a hacer el 5.9 B al publicar la oferta. */
  const poner = async (id: string, estado = 'puesta') => {
    const producto = await prisma.productos.create({ data: { activo_id: deAna, slug: id, nombre: 'Pan casero', temporada_meses: [], estado: 'aprobado', created_by_hash: 'x' } });
    await prisma.fotos.update({ where: { id }, data: { estado, producto_id: producto.id, orden: 1, que_se_ve: 'Pan casero redondo', borrar_en: null } });
    return producto.id as string;
  };

  beforeAll(async () => {
    await prisma.usuarios.createMany({ data: ['ana', 'beto', 'mod'].map((n) => ({ id: cuenta(n), email: `${cuenta(n)}@example.test`, password_hash: 'x', rol: n === 'mod' ? 'moderador' : 'ciudadano' })) });
    const comercio = async (titular: string) =>
      (await prisma.activos.create({
        data: {
          tipo: 'local', titulo: marca, nodo_key: 'jachal', estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
          comercio_ficha: { create: { rubro_id: 'retail.books', atributos: {}, habilitacion: {}, titularidad: { estado: 'verificada' } } },
          titulares: { create: { usuario_id: cuenta(titular), estado: 'comprobado', metodo: 'cuit' } },
        },
      })).id;
    [deAna, deBeto] = [await comercio('ana'), await comercio('beto')];
    server = createApp().listen(0);
    await new Promise((r) => server.once('listening', r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  beforeEach(async () => {
    process.env.FOTOS_CARPETA = CARPETA;
    await prisma.fotos.deleteMany({ where: { activo_id: { in: [deAna, deBeto] } } });
    await redisCommand(['DEL', 'rl:auth:fotos:' + deAna, 'rl:auth:escrituras:' + cuenta('ana')]).catch(() => undefined);
    for (const f of readdirSync(CARPETA)) rmSync(join(CARPETA, f));
  });
  afterAll(async () => {
    await prisma.fotos.deleteMany({ where: { activo_id: { in: [deAna, deBeto] } } });
    await prisma.activos.deleteMany({ where: { titulo: marca } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    rmSync(CARPETA, { recursive: true, force: true });
    await new Promise((r) => server.close(r));
  });

  it('1: con ubicación, en JPG, PNG y WebP: la que se baja no tiene ningún dato', async () => {
    for (const formato of ['jpeg', 'png', 'webp'] as const) {
      const original = await conUbicacion(formato);
      expect((await sharp(original).metadata()).exif).toBeDefined();
      const { id, ancho, alto } = await subida(original);
      // La cámara la giró: queda derecha.
      expect([ancho, alto]).toEqual([30, 60]);
      await poner(id);
      for (const medida of [400, 1200]) {
        const res = await ver(id, null, medida);
        expect(res.status).toBe(200);
        expect(Object.fromEntries(['content-type', 'cache-control', 'content-disposition', 'x-content-type-options'].map((h) => [h, res.headers.get(h)]))).toEqual({
          'content-type': 'image/webp', 'cache-control': 'public, max-age=3600', 'content-disposition': 'inline', 'x-content-type-options': 'nosniff',
        });
        const bajada = Buffer.from(await res.arrayBuffer());
        const { format, exif, xmp, iptc, icc, orientation } = await sharp(bajada).metadata();
        expect({ format, exif, xmp, iptc, icc, orientation }).toEqual({ format: 'webp', exif: undefined, xmp: undefined, iptc: undefined, icc: undefined, orientation: undefined });
        expect(bajada.toString('latin1')).not.toMatch(/TelefonoDeAna|EXIF|Exif/);
      }
    }
  });

  it('se guardan dos medidas, y la original no toca el disco', async () => {
    const original = await comun();
    const { id, ancho, alto } = await subida(original);
    expect([ancho, alto]).toEqual([1200, 675]);
    expect(readdirSync(CARPETA).sort()).toEqual([`${id}-1200.webp`, `${id}-400.webp`]);
    expect((await sharp(readFileSync(join(CARPETA, `${id}-400.webp`))).metadata()).width).toBe(400);
    // Ni agranda una chica ni deja pasar una tira.
    expect(await subida(await comun(200, 100))).toMatchObject({ ancho: 200, alto: 100 });
    expect((await subida(await comun(300, 9000))).alto).toBe(2400);
    const fila = await prisma.fotos.findUniqueOrThrow({ where: { id } });
    expect(fila).toMatchObject({ uso: 'oferta', estado: 'suelta', activo_id: deAna, producto_id: null, que_se_ve: null });
    expect(JSON.stringify(fila)).not.toContain(cuenta('ana'));
  });

  it('2 y 3: lo que no es una foto, o se abre en demasiados píxeles, no se guarda', async () => {
    const enorme = Buffer.concat([
      Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'),
      Buffer.from([0, 0, 0xc3, 0x50, 0, 0, 0xc3, 0x50, 1, 0, 0, 0, 0]), // 50.000 × 50.000
      Buffer.alloc(64),
    ]);
    const grande = await sharp({ create: { width: 6000, height: 4100, channels: 3, background: '#fff' } }).png().toBuffer();
    const buena = await comun();
    for (const malo of [
      Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
      Buffer.from('<!doctype html><script>alert(1)</script>'),
      Buffer.from('%PDF-1.7 una factura cualquiera'),
      Buffer.from('GIF89a_____________________'),
      Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.from('<script>alert(1)</script>')]),
      buena.subarray(0, 40),
      enorme,
      grande,
      Buffer.alloc(0),
    ])
      expect((await subir(malo)).status).toBe(400);
    expect((await subir(Buffer.from('{"foto":1}'), ANA, deAna, 'application/json')).status).toBe(400);
    expect((await subir(Buffer.concat([buena, Buffer.alloc(3 * 1024 * 1024)]))).status).toBe(413);
    const comprimida = await fetch(`${base}/api/comercios/${deAna}/fotos`, { method: 'POST', headers: { 'Content-Encoding': 'gzip', Authorization: 'Bearer ' + ANA }, body: new Uint8Array(buena) });
    expect(comprimida.status).toBe(415);
    expect(readdirSync(CARPETA)).toEqual([]);
    expect(await prisma.fotos.count({ where: { activo_id: deAna } })).toBe(0);
    expect((await fetch(base + '/api/health')).status).toBeLessThan(600);
  });

  it('4: cincuenta a la vez: de a una, y la API sigue contestando', async () => {
    const foto = await comun(4000, 3000);
    const todas = Promise.all(Array.from({ length: 50 }, () => subir(foto)));
    const antes = Date.now();
    expect((await ver('no-existe')).status).toBe(404);
    expect(Date.now() - antes).toBeLessThan(5000);
    const estados = (await todas).map((r) => r.status);
    expect(estados.every((e) => [201, 409, 429, 503].includes(e)), estados.join()).toBe(true);
    expect(estados).toContain(201);
    expect(estados).toContain(503);
    // Después no queda trabado.
    expect((await subir(await comun())).status).not.toBe(503);
  });

  it('6: la de otro comercio no se cuenta, no se saca y no se sube', async () => {
    expect((await subir(await comun(), null)).status).toBe(401);
    expect((await subir(await comun(), BETO)).status).toBe(404);
    expect((await subir(await comun(), MOD)).status).toBe(404);
    const { id } = await subida(await comun());
    for (const token of [BETO, MOD]) {
      expect((await pedir('PATCH', id, token, { que_se_ve: 'Otra cosa' })).status).toBe(404);
      expect((await pedir('DELETE', id, token)).status).toBe(404);
    }
    expect((await pedir('PATCH', id, ANA, { que_se_ve: 'ab' })).status).toBe(400);
    expect((await pedir('PATCH', id, ANA, { que_se_ve: 'Llamame al 264 512 3456' })).body.codigo).toBe('texto');
    expect((await pedir('PATCH', id, ANA, { que_se_ve: '  Pan casero redondo ' })).body.data).toEqual({ id, que_se_ve: 'Pan casero redondo' });
  });

  it('8 y 10: suelta, en revisión, oculta o borrada no se ve, igual que una que no existe', async () => {
    const { id } = await subida(await comun());
    const noExiste = await ver('4b1c0f6e-0000-4000-8000-000000000000').then(async (r) => ({ status: r.status, texto: await r.text() }));
    const afuera = async (token: string | null = null) => ver(id, token).then(async (r) => ({ status: r.status, texto: await r.text() }));
    expect(await afuera()).toEqual(noExiste);
    expect(await afuera(BETO)).toEqual(noExiste);
    expect(await afuera(MOD)).toEqual(noExiste);
    // Quien la subió, sí, y no queda guardada en el camino.
    const mia = await ver(id, ANA);
    expect([mia.status, mia.headers.get('cache-control')]).toEqual([200, 'private, no-store']);
    const producto = await poner(id, 'en_revision');
    expect(await afuera()).toEqual(noExiste);
    expect((await ver(id, MOD)).status).toBe(200);
    await prisma.fotos.update({ where: { id }, data: { estado: 'oculta' } });
    for (const token of [null, ANA, MOD]) expect(await afuera(token)).toEqual(noExiste);
    // Hasta que se decide, quien vende no la saca ni cambia lo que contó.
    expect((await pedir('DELETE', id, ANA)).status).toBe(409);
    expect((await pedir('PATCH', id, ANA, { que_se_ve: 'Otra cosa' })).status).toBe(409);
    await prisma.fotos.update({ where: { id }, data: { estado: 'puesta' } });
    expect((await ver(id)).status).toBe(200);
    expect((await ver(id, null, 800)).status).toBe(404);
    expect((await ver('%00')).status).toBe(404);
    // Con la oferta pausada o el comercio sacado, su foto tampoco.
    await prisma.productos.update({ where: { id: producto }, data: { estado: 'pausado' } });
    expect(await afuera()).toEqual(noExiste);
    await prisma.productos.update({ where: { id: producto }, data: { estado: 'aprobado' } });
    expect((await pedir('DELETE', id, ANA)).status).toBe(200);
    for (const token of [null, ANA]) expect(await afuera(token)).toEqual(noExiste);
    expect((await pedir('DELETE', id, ANA)).status).toBe(404);
    expect((await prisma.fotos.findUniqueOrThrow({ where: { id } })).borrar_en.getTime()).toBeLessThanOrEqual(Date.now());
    // La dirección no dice de quién es.
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('hasta 10 sueltas; y si cambia el titular, las que no puso se van', async () => {
    const chica = await comun(20, 20);
    for (let i = 0; i < 10; i++) await subida(chica);
    expect((await subir(chica)).status).toBe(409);
    await prisma.$transaction((tx: Tx) => soltarComercios(tx, cuenta('ana')));
    expect(await prisma.fotos.count({ where: { activo_id: deAna, estado: 'suelta' } })).toBe(0);
    await prisma.comercio_titulares.updateMany({ where: { activo_id: deAna }, data: { usuario_id: cuenta('ana'), estado: 'comprobado', terminado_en: null, borrar_en: null } });
  });

  it('sin depósito no se suben y todo lo demás sigue; en producción la carpeta no vale', async () => {
    delete process.env.FOTOS_CARPETA;
    expect((await subir(await comun())).status).toBe(503);
    expect((await ver('no-existe')).status).toBe(404);
    expect(elDeposito({ FOTOS_CARPETA: CARPETA, NODE_ENV: 'production' })).toBeNull();
    expect(elDeposito({ FOTOS_CARPETA: 'fotos' })).toBeNull();
    expect(elDeposito({ FOTOS_ENDPOINT: 'https://x.example', FOTOS_DEPOSITO: 'd', FOTOS_CLAVE: 'c' })).toBeNull();
    // Una carpeta donde no se puede escribir: 503, y la fila queda para que la limpie el worker.
    const archivo = join(CARPETA, 'ocupado');
    writeFileSync(archivo, '');
    process.env.FOTOS_CARPETA = join(archivo, 'adentro');
    expect((await subir(await comun())).status).toBe(503);
    expect(await prisma.fotos.findMany({ where: { activo_id: deAna }, select: { estado: true } })).toEqual([{ estado: 'borrada' }]);
  });
});
