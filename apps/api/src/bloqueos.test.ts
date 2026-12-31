import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// 5.13, parte D (D-MA-32): bloquear. El 9 y el 13 son los intentos del §11 de la especificación.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-bloqueos-mas-de-32-caracteres-si';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { soltarComercios } = await import('./lib/titular.js');
const { seudonimo } = await import('./nucleo/index.js');
type Tx = Parameters<typeof soltarComercios>[0];

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `bloqueo-${Date.now()}`;
const cuenta = (n: string) => `${marca}-${n}`;
const con = (n: string, rol: 'ciudadano' | 'moderador' = 'ciudadano') => signToken({ id: cuenta(n), rol });
const ANA = con('ana'); // vende
const BETO = con('beto'); // compra
const CARLA = con('carla');
const MOD = con('mod', 'moderador');

describe.skipIf(!dbUp)('bloquear', () => {
  let server: Server;
  let base = '';
  let n = 0;
  async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown): Promise<{ status: number; body: any }> {
    const res = await fetch(base + ruta, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
      ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  }
  const nuevoComercio = async () =>
    (await prisma.activos.create({
      data: {
        tipo: 'local', titulo: `${marca} ${++n}`, nodo_key: 'jachal', estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
        comercio_ficha: { create: { rubro_id: 'retail.books', atributos: {}, habilitacion: {}, titularidad: { estado: 'verificada' } } },
        titulares: { create: { usuario_id: cuenta('ana'), estado: 'comprobado', metodo: 'cuit' } },
      },
    })).id as string;
  const escribir = (c: string, token = BETO) => pedir('POST', `/api/comercios/${c}/relay`, token, { mensaje: `Hola, ¿tienen cuadernos? ${++n}` });
  const mensajeDe = async (c: string, token = BETO): Promise<string> => {
    const r = await escribir(c, token);
    expect(r.status, JSON.stringify(r.body)).toBe(202);
    return r.body.data.relay_id;
  };
  const bloquearPersona = (c: string, mensaje_id: string, token = ANA) => pedir('POST', `/api/comercios/${c}/bloqueos`, token, { mensaje_id });
  const bandeja = async (c: string) => (await pedir('GET', '/api/comercios/relay/mios', ANA)).body.data.find((b: any) => b.comercio_id === c);

  beforeAll(async () => {
    await prisma.usuarios.createMany({ data: ['ana', 'beto', 'carla', 'mod'].map((q) => ({ id: cuenta(q), email: cuenta(q) + '@example.test', password_hash: 'x', rol: q === 'mod' ? 'moderador' : 'ciudadano' })) });
    server = createApp().listen(0);
    await new Promise((r) => server.once('listening', r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(async () => {
    await prisma.activos.deleteMany({ where: { titulo: { startsWith: marca } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    await new Promise((r) => server.close(r));
  });

  it('quien compra bloquea a un comercio: no le puede escribir, y se deshace', async () => {
    const c = await nuevoComercio();
    expect((await pedir('POST', '/api/me/bloqueos', null, { comercio_id: c })).status).toBe(401);
    const r = await pedir('POST', '/api/me/bloqueos', BETO, { comercio_id: c });
    expect(r.status).toBe(201);
    // Dos veces, y dos a la vez: queda uno.
    const otra = await Promise.all([1, 2].map(() => pedir('POST', '/api/me/bloqueos', BETO, { comercio_id: c })));
    expect(otra.map((x) => [x.status, x.body.data.id])).toEqual([[200, r.body.data.id], [200, r.body.data.id]]);
    const [mio] = (await pedir('GET', '/api/me/bloqueos', BETO)).body.data;
    expect(mio).toMatchObject({ id: r.body.data.id, comercio_id: c, comercio: `${marca} 1` });
    expect(await escribir(c)).toMatchObject({ status: 409, body: { codigo: 'lo_bloqueaste' } });
    expect((await pedir('DELETE', `/api/me/bloqueos/${r.body.data.id}`, CARLA)).status).toBe(404);
    expect((await pedir('DELETE', `/api/me/bloqueos/${r.body.data.id}`, BETO)).status).toBe(200);
    expect((await escribir(c)).status).toBe(202);
    expect((await pedir('POST', '/api/me/bloqueos', ANA, { comercio_id: c })).body.codigo).toBe('propio');
    expect((await pedir('POST', '/api/me/bloqueos', BETO, { comercio_id: 'no-existe' })).status).toBe(404);
  });

  it('el comercio bloquea a quien le escribió, sin saber quién es (intento 9)', async () => {
    const c = await nuevoComercio();
    const [m1, , m3] = [await mensajeDe(c), await mensajeDe(c), await mensajeDe(c, CARLA)];
    expect((await bloquearPersona(c, m1, CARLA)).status).toBe(404);
    expect((await bloquearPersona(c, m1, MOD)).status).toBe(404);
    expect((await bloquearPersona(await nuevoComercio(), m1)).status).toBe(404);
    const r = await bloquearPersona(c, m1);
    expect(r.status, JSON.stringify(r.body)).toBe(201);
    const lista = await pedir('GET', `/api/comercios/${c}/bloqueos`, ANA);
    expect(lista.body.data).toEqual([{ id: r.body.data.id, desde: expect.any(String), mensaje: expect.stringContaining('cuadernos'), escribio_en: expect.any(String) }]);
    // Sus dos mensajes quedan marcados; el de otra persona, no.
    expect((await bandeja(c)).mensajes.map((m: any) => m.bloqueada)).toEqual([true, true, false]);
    for (const [ruta, token] of [[`/api/comercios/${c}/bloqueos`, ANA], ['/api/comercios/relay/mios', ANA], [`/api/comercios/${c}/relay`, ANA], ['/api/gestion/avisos-de-contenido?ver=sin_decidir&pagina=1', MOD]] as const) {
      const texto = JSON.stringify((await pedir('GET', ruta, token)).body);
      expect(texto).not.toContain(cuenta('beto'));
      expect(texto).not.toContain(seudonimo(cuenta('beto')));
    }
    for (const token of [CARLA, MOD, BETO]) expect((await pedir('GET', `/api/comercios/${c}/bloqueos`, token)).status).toBe(404);
    // A quien está bloqueado no se le dice en ningún lado.
    expect((await pedir('GET', '/api/me/bloqueos', BETO)).body.data).toEqual([]);
    expect((await pedir('GET', '/api/me/export', BETO)).body.data.lo_que_contaste.bloqueos).toEqual([]);
    expect(await prisma.avisos_propios.count({ where: { usuario_id: cuenta('beto') } })).toBe(0);
    expect((await escribir(c, CARLA)).status).toBe(202);
    expect((await pedir('DELETE', `/api/comercios/${c}/bloqueos/${r.body.data.id}`, BETO)).status).toBe(404);
    expect((await pedir('DELETE', `/api/comercios/${c}/bloqueos/${r.body.data.id}`, ANA)).status).toBe(200);
    expect((await escribir(c)).status).toBe(202);
    expect(m3).toBeTruthy();
  });

  it('bloqueado o con los mensajes apagados, la respuesta es igual (intento 13)', async () => {
    const [a, b] = [await nuevoComercio(), await nuevoComercio()];
    await bloquearPersona(a, await mensajeDe(a));
    expect((await pedir('PATCH', `/api/comercios/${b}/recibe-mensajes`, BETO, { recibe: false })).status).toBe(404);
    expect((await pedir('PATCH', `/api/comercios/${b}/recibe-mensajes`, ANA, { recibe: false })).body.data).toEqual({ recibe: false });
    const [bloqueado, apagado] = [await escribir(a), await escribir(b)];
    expect(bloqueado.status).toBe(409);
    expect(bloqueado).toEqual(apagado);
    // Lo público tampoco los distingue: ni al cortar, ni cuando después les escribe otra persona.
    await mensajeDe(a, CARLA);
    expect((await escribir(b, CARLA)).status).toBe(409);
    const publico = async (c: string) => {
      const [sellos, historial] = [await pedir('GET', '/api/sellos?limit=200', null), await pedir('GET', `/api/comercios/${c}/historial`, null)];
      expect([sellos.status, historial.status]).toEqual([200, 200]);
      const suyos = (sellos.body.data as Array<{ type: string; payload: unknown }>).filter((s) => JSON.stringify(s.payload).includes(c)).map((s) => s.type);
      return { suyos, historial: JSON.parse(JSON.stringify(historial.body.data).replaceAll(c, 'C')) };
    };
    expect(await publico(a)).toEqual(await publico(b));
    // Afuera no se ve que los apagó.
    expect(JSON.stringify((await pedir('GET', `/api/comercios/${b}`, null)).body)).not.toContain('recibe_mensajes');
    expect((await bandeja(b)).recibe_mensajes).toBe(false);
    await pedir('PATCH', `/api/comercios/${b}/recibe-mensajes`, ANA, { recibe: true });
    expect((await escribir(b)).status).toBe(202);
  });

  it('una cuenta borrada, y un comercio que cambia de titular', async () => {
    const c = await nuevoComercio();
    await prisma.usuarios.create({ data: { id: cuenta('dora'), email: cuenta('dora') + '@example.test', password_hash: 'x', rol: 'ciudadano' } });
    const deDora = await mensajeDe(c, con('dora'));
    await prisma.bloqueos.create({ data: { usuario_id: cuenta('dora'), activo_id: c, lo_puso: 'persona' } });
    await prisma.usuarios.delete({ where: { id: cuenta('dora') } });
    expect(await prisma.bloqueos.count({ where: { activo_id: c } })).toBe(0);
    expect((await bloquearPersona(c, deDora)).body.codigo).toBe('sin_cuenta');
    // Bloquearla justo cuando borra su cuenta: o entra antes y se va con ella, o ya no existe.
    for (let i = 0; i < 6; i++) {
      const id = cuenta(`eva${i}`);
      await prisma.usuarios.create({ data: { id, email: id + '@example.test', password_hash: 'x', rol: 'ciudadano' } });
      const suyo = await mensajeDe(c, con(`eva${i}`));
      const [r] = await Promise.all([bloquearPersona(c, suyo), prisma.$transaction(async (tx: Tx) => { await tx.usuarios.delete({ where: { id } }); await new Promise((ok) => setTimeout(ok, i * 15)); })]);
      expect([201, 409], JSON.stringify(r.body)).toContain(r.status);
      expect(await prisma.bloqueos.count({ where: { activo_id: c } })).toBe(0);
    }
    // Los del comercio se van con quien los puso; los de quien compra quedan.
    await bloquearPersona(c, await mensajeDe(c));
    await pedir('POST', '/api/me/bloqueos', CARLA, { comercio_id: c });
    await pedir('PATCH', `/api/comercios/${c}/recibe-mensajes`, ANA, { recibe: false });
    await prisma.$transaction((tx: Tx) => soltarComercios(tx, cuenta('ana')));
    expect(await prisma.bloqueos.findMany({ where: { activo_id: c }, select: { usuario_id: true, lo_puso: true } })).toEqual([{ usuario_id: cuenta('carla'), lo_puso: 'persona' }]);
    expect((await prisma.comercio_ficha.findUniqueOrThrow({ where: { activo_id: c } })).recibe_mensajes).toBe(true);
  });

  it('el sello solo cuenta', async () => {
    const sellos = (await prisma.events_raw.findMany({ where: { type: 'mercado.bloqueo' }, select: { payload: true } })) as Array<{ payload: object }>;
    expect(sellos.length).toBeGreaterThan(4);
    for (const { payload } of sellos) expect(Object.keys(payload)).toEqual(['accion']);
    expect((await pedir('GET', '/api/sellos?type=mercado.bloqueo', null)).body.data).toEqual([]);
  });
});
