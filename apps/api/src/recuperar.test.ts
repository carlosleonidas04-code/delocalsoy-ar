import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createHash, randomBytes } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// 8.2 a 8.4: recuperar la contraseña, confirmar el correo y cambiarlo. El envío lo prueba el worker.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-recuperar-mas-de-32-caracteres';
process.env.SEGUNDO_PASO_KEY = Buffer.alloc(32, 7).toString('base64');
process.env.TRUST_PROXY = '1';
process.env.CORREO_CARPETA = '/tmp/delocalsoy-correos-de-prueba';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { firmarDispositivo, hashPassword, signToken } = await import('./lib/auth.js');
const { cifrar } = await import('./lib/segundoPaso.js');
const { redisCommand } = await import('@delocalsoy/redis');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `rec-${Date.now()}`;
const CLAVE = 'la-clave-de-antes';
const NUEVA = 'la-clave-de-ahora';
const HASH = hashPassword(CLAVE);
const HORA = 3_600_000;
let n = 0;
let server: Server;
let base = '';

type Respuesta = { status: number; body: any; cookies: string[] };
async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown, { cookie = '', ip = `10.8.3.${++n % 250}` } = {}): Promise<Respuesta> {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip, ...(cookie ? { cookie } : {}), ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  return { status: res.status, body: await res.json().catch(() => null), cookies: res.headers.getSetCookie() };
}
async function cuenta(nombre: string, { rol = 'ciudadano', confirmado = true } = {}) {
  const id = `${marca}-${nombre}`;
  const email = `${id}@example.test`;
  await prisma.usuarios.create({ data: { id, email, password_hash: HASH, rol, correo_confirmado_en: confirmado ? new Date() : null } });
  return { id, email, token: signToken({ id, rol: rol as 'ciudadano', ses: 1 }) };
}
const huellaDe = (s: string) => createHash('sha256').update(s).digest('hex');
/** Como lo deja el worker después de mandarlo. */
async function enlace(clase: string, usuario_id: string, para: string, vence = HORA): Promise<string> {
  const secreto = randomBytes(32).toString('base64url');
  await prisma.correos.create({ data: { clase, usuario_id, para, huella: huellaDe(secreto), vence_en: new Date(Date.now() + vence), mandado_en: new Date() } });
  return secreto;
}
const entrar = (email: string, password: string, mas: object = {}) => pedir('POST', '/api/auth/login', null, { email, password, ...mas });
const publica = (ruta: string, cuerpo: object) => pedir('POST', '/api/auth' + ruta, null, cuerpo);
const poner = (e: string, nueva = NUEVA) => publica('/recuperar/cambiar', { enlace: e, nueva });
const sesionDe = (r: Respuesta) => (r.cookies.find((c) => c.startsWith('dls_sesion=')) ?? '').split(';')[0];
const anotados = (para: string) => prisma.correos.findMany({ where: { para }, orderBy: { creado_en: 'asc' } }) as Promise<Array<{ clase: string; usuario_id: string | null; huella: string | null }>>;
const ultimoSello = async () => (await prisma.events_raw.findFirst({ where: { type: 'system.cuenta' }, orderBy: { occurred_at: 'desc' } }))?.payload;

describe.skipIf(!dbUp)('la cuenta, desde el correo', () => {
  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  beforeEach(async () => {
    const claves = (await redisCommand(['KEYS', 'rl:auth:*']).catch(() => [])) as string[] | null;
    if (claves?.length) await redisCommand(['DEL', ...claves]).catch(() => null);
  });
  afterAll(async () => {
    await prisma.correos.deleteMany({ where: { para: { startsWith: marca } } });
    await prisma.usuarios.deleteMany({ where: { OR: [{ id: { startsWith: marca } }, { email: { startsWith: marca } }] } });
    server.closeAllConnections();
    await new Promise((listo) => server.close(listo));
  });

  it('pedir el enlace contesta y anota lo mismo con cuenta, sin cuenta y sin confirmar', async () => {
    const [con, sinConfirmar] = [await cuenta('con'), await cuenta('sin-confirmar', { confirmado: false })];
    const nadie = `${marca}-nadie@example.test`;
    const respuestas = [];
    for (const email of [con.email, sinConfirmar.email, nadie]) {
      const r = await publica('/recuperar', { email: ` ${email.toUpperCase()} ` });
      respuestas.push([r.status, r.body]);
      expect(await anotados(email)).toMatchObject([{ clase: 'contrasena', usuario_id: null, huella: null }]);
    }
    expect(respuestas[0]).toEqual([202, { success: true, data: { pedido: true } }]);
    expect(respuestas[1]).toEqual(respuestas[0]);
    expect(respuestas[2]).toEqual(respuestas[0]);
    expect((await publica('/recuperar', { email: 'no-es-un-correo' })).status).toBe(400);
  });

  it('hay un límite por conexión y otro por correo, que tampoco dicen si hay cuenta', async () => {
    const email = `${marca}-limite@example.test`;
    const desde = (ip: string) => pedir('POST', '/api/auth/recuperar', null, { email }, { ip });
    const mismos = [];
    for (let i = 0; i < 6; i += 1) mismos.push((await desde('10.9.9.9')).status);
    expect(mismos).toEqual([202, 202, 202, 202, 202, 429]);
    const otros = [];
    for (let i = 0; i < 6; i += 1) otros.push((await desde(`10.9.8.${i}`)).status);
    expect(otros).toEqual([202, 202, 202, 202, 202, 429]);
    expect(await anotados(email)).toHaveLength(10);
  });

  it('con el enlace se pone la contraseña nueva, una vez; se cierran todas las sesiones y no se abre ninguna', async () => {
    const c = await cuenta('cambia');
    const dentro = await entrar(c.email, CLAVE);
    const [e, otro, cambio] = [await enlace('contrasena', c.id, c.email), await enlace('contrasena', c.id, c.email), await enlace('cambiar', c.id, `${marca}-otro@example.test`)];
    await publica('/recuperar', { email: c.email }); // pedido y todavía sin mandar

    expect((await publica('/recuperar/comprobar', { enlace: e })).status).toBe(200);
    expect((await poner(e, 'corta')).status).toBe(400);
    const r = await poner(e);
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(r.body.data).toEqual({ cambiada: true });
    expect(r.cookies).toEqual([]);
    expect(await ultimoSello()).toEqual({ accion: 'contrasena', rol: 'ciudadano' });

    expect((await pedir('GET', '/api/auth/me', dentro.body.data.token)).status).toBe(401);
    expect((await pedir('POST', '/api/auth/renovar', null, {}, { cookie: sesionDe(dentro) })).status).toBe(401);
    expect((await entrar(c.email, CLAVE)).status).toBe(401);
    expect((await entrar(c.email, NUEVA)).status).toBe(200);

    // Ni ese, ni los que se habían pedido antes, ni el cambio de correo a medio hacer.
    for (const viejo of [e, otro]) {
      expect((await publica('/recuperar/comprobar', { enlace: viejo })).status).toBe(410);
      expect((await poner(viejo, 'otra-mas-larga')).status).toBe(410);
    }
    expect((await publica('/correo/cambiar', { enlace: cambio })).status).toBe(410);
    expect((await anotados(c.email)).map((f) => f.clase)).toEqual(['aviso_contrasena']);
  });

  it('dos a la vez con el mismo enlace: entra uno solo', async () => {
    const c = await cuenta('dos');
    const e = await enlace('contrasena', c.id, c.email);
    const r = await Promise.all([poner(e, 'primera-clave'), poner(e, 'segunda-clave')]);
    expect(r.map((x) => x.status).sort()).toEqual([200, 410]);
  });

  it('cambiar la contraseña por correo, desde la cuenta y cambiar el correo a la vez: esperan, ninguno se traba', async () => {
    for (let i = 0; i < 8; i += 1) {
      const c = await cuenta(`juntos-${i}`);
      const [clave, correo] = [await enlace('contrasena', c.id, c.email), await enlace('cambiar', c.id, `${marca}-juntos-nuevo-${i}@example.test`)];
      const estados = (
        await Promise.all([poner(clave), publica('/correo/cambiar', { enlace: correo }), pedir('PUT', '/api/me/contrasena', c.token, { password: CLAVE, nueva: 'desde-la-cuenta' }), poner(clave)])
      ).map((r) => r.status);
      expect(estados.filter((e) => e === 500), estados.join()).toEqual([]);
      expect(estados).toContain(200);
    }
  });

  it('no sirve vencido, de otra clase, inventado, de un correo que ya no es el de la cuenta ni sin confirmar', async () => {
    const [c, sin] = [await cuenta('malos'), await cuenta('malos-sin', { confirmado: false })];
    const malos = [
      await enlace('contrasena', c.id, c.email, -1000),
      await enlace('confirmar', c.id, c.email),
      await enlace('cambiar', c.id, c.email),
      await enlace('contrasena', c.id, `${marca}-viejo@example.test`),
      await enlace('contrasena', sin.id, sin.email),
      randomBytes(32).toString('base64url'),
    ];
    for (const malo of malos) expect((await poner(malo)).status, malo).toBe(410);
    expect((await publica('/recuperar/comprobar', { enlace: 'x' })).status).toBe(410);
    expect((await entrar(c.email, CLAVE)).status).toBe(200);
  });

  it('no saltea el segundo paso, y el teléfono reconocido deja de serlo', async () => {
    const c = await cuenta('paso', { rol: 'moderador' });
    await prisma.segundo_paso.create({ data: { usuario_id: c.id, clave_cifrada: cifrar(randomBytes(20), c.id), activo_en: new Date() } });
    const dispositivo = firmarDispositivo(c.id, 1);
    expect((await entrar(c.email, CLAVE, { dispositivo })).status).toBe(200);
    expect((await poner(await enlace('contrasena', c.id, c.email))).status).toBe(200);
    for (const mas of [{}, { dispositivo }]) {
      const r = await entrar(c.email, NUEVA, mas);
      expect([r.status, r.body.segundo_paso]).toEqual([401, 'pedir']);
    }
    expect((await prisma.segundo_paso.findUnique({ where: { usuario_id: c.id } }))?.activo_en).not.toBeNull();
  });

  it('los intentos con la contraseña olvidada no frenan la entrada con la nueva', async () => {
    const c = await cuenta('frenada');
    const ip = '10.9.7.7';
    for (let i = 0; i < 6; i += 1) await pedir('POST', '/api/auth/login', null, { email: c.email, password: 'no-me-acuerdo' }, { ip });
    expect((await pedir('POST', '/api/auth/login', null, { email: c.email, password: CLAVE }, { ip })).status).toBe(429);
    expect((await pedir('POST', '/api/auth/recuperar', null, { email: c.email }, { ip })).status).toBe(202);
    const e = await enlace('contrasena', c.id, c.email);
    expect((await pedir('POST', '/api/auth/recuperar/cambiar', null, { enlace: e, nueva: NUEVA }, { ip })).status).toBe(200);
    expect((await pedir('POST', '/api/auth/login', null, { email: c.email, password: NUEVA }, { ip })).status).toBe(200);
  });

  it('crear la cuenta pide confirmar el correo; el enlace lo confirma una vez', async () => {
    const email = `${marca}-alta@example.test`;
    const alta = await publica('/register', { email, password: CLAVE });
    expect(alta.status).toBe(201);
    const { id } = alta.body.data;
    expect(await anotados(email)).toMatchObject([{ clase: 'confirmar', usuario_id: id }]);
    const yo = async () => (await pedir('GET', '/api/auth/me', signToken({ id, rol: 'ciudadano', ses: 1 }))).body.data;
    expect(await yo()).toMatchObject({ correo_confirmado: false, manda_correos: true });
    const e = await enlace('confirmar', id, email);
    expect((await publica('/correo/confirmar', { enlace: e })).status).toBe(200);
    expect(await yo()).toMatchObject({ correo_confirmado: true });
    expect((await publica('/correo/confirmar', { enlace: e })).status).toBe(410);
  });

  it('pedir otro para confirmar: también quien entró de visita; con el correo confirmado no manda nada', async () => {
    const [v, c] = [await cuenta('visita', { rol: 'visitante', confirmado: false }), await cuenta('ya')];
    expect((await pedir('POST', '/api/me/correo/confirmar', v.token)).body.data).toEqual({ confirmado: false });
    expect(await anotados(v.email)).toMatchObject([{ clase: 'confirmar' }]);
    expect((await pedir('POST', '/api/me/correo/confirmar', c.token)).body.data).toEqual({ confirmado: true });
    expect(await anotados(c.email)).toEqual([]);
    expect((await pedir('POST', '/api/me/correo/confirmar', null)).status).toBe(401);
  });

  it('el correo cambia recién con el enlace que llega al nuevo, y al de antes se le avisa', async () => {
    const c = await cuenta('muda');
    const nuevo = `${marca}-muda-nuevo@example.test`;
    const cambiar = (email: string, password = CLAVE) => pedir('POST', '/api/me/correo', c.token, { email, password });
    expect((await cambiar(nuevo, 'otra')).status).toBe(403);
    expect((await cambiar(c.email)).status).toBe(409);
    expect((await cambiar(nuevo)).status).toBe(202);
    expect((await anotados(c.email)).map((f) => f.clase)).toEqual(['aviso_cambio']);
    expect((await anotados(nuevo)).map((f) => f.clase)).toEqual(['cambiar']);
    expect((await entrar(c.email, CLAVE)).status).toBe(200);
    expect((await entrar(nuevo, CLAVE)).status).toBe(401);

    const alViejo = await enlace('contrasena', c.id, c.email);
    await publica('/recuperar', { email: c.email });
    const e = await enlace('cambiar', c.id, nuevo);
    expect((await publica('/correo/cambiar', { enlace: e })).status).toBe(200);
    expect(await ultimoSello()).toEqual({ accion: 'correo', rol: 'ciudadano' });
    expect((await entrar(nuevo, CLAVE)).status).toBe(200);
    expect((await entrar(c.email, CLAVE)).status).toBe(401);
    expect((await poner(alViejo)).status).toBe(410);
    expect((await anotados(c.email)).map((f) => f.clase)).toEqual(['aviso_cambio']);
    expect((await publica('/correo/cambiar', { enlace: e })).status).toBe(410);
  });

  it('si el correo nuevo ya tiene una cuenta, al pedirlo no se dice; y el enlace no se la pisa', async () => {
    const [c, otra] = [await cuenta('quiere'), await cuenta('ocupada')];
    const r = await pedir('POST', '/api/me/correo', c.token, { email: otra.email, password: CLAVE });
    expect([r.status, r.body]).toEqual([202, { success: true, data: { pedido: true } }]);
    expect((await publica('/correo/cambiar', { enlace: await enlace('cambiar', c.id, otra.email) })).status).toBe(409);
    expect((await prisma.usuarios.findUnique({ where: { id: c.id } }))?.email).toBe(c.email);
  });

  it('a una dirección le llegan diez por hora, contando el alta y los avisos de cambio', async () => {
    const email = `${marca}-tope@example.test`;
    expect((await publica('/register', { email, password: CLAVE })).status).toBe(201);
    const { id } = (await prisma.usuarios.findUniqueOrThrow({ where: { email } })) as { id: string };
    const token = signToken({ id, rol: 'ciudadano', ses: 1 });
    for (let i = 0; i < 4; i += 1) expect((await pedir('POST', '/api/me/correo', token, { email: `${marca}-tope-${i}@example.test`, password: CLAVE })).status).toBe(202);
    for (let i = 0; i < 5; i += 1) expect((await publica('/recuperar', { email })).status).toBe(202);
    expect((await publica('/recuperar', { email })).status).toBe(429);
    expect((await pedir('POST', '/api/me/correo', token, { email: `${marca}-tope-9@example.test`, password: CLAVE })).status).toBe(429);
    expect(await anotados(email)).toHaveLength(10);
  });

  it('la copia de los datos no muestra lo que otra cuenta pidió para este correo', async () => {
    const [c, sinConfirmar, otra] = [await cuenta('copia'), await cuenta('copia-sin', { confirmado: false }), await cuenta('copia-otra')];
    for (const x of [c, sinConfirmar]) {
      await enlace('cambiar', otra.id, x.email);
      await publica('/recuperar', { email: x.email });
    }
    const de = async (x: { token: string }) => (await pedir('GET', '/api/me/export', x.token)).body.data.correos.map((f: { clase: string }) => f.clase);
    expect(await de(c)).toEqual(['contrasena']);
    expect(await de(sinConfirmar)).toEqual([]);
  });

  it('cambiar la contraseña desde la cuenta frena el cambio de correo y avisa', async () => {
    const c = await cuenta('frena');
    const e = await enlace('cambiar', c.id, `${marca}-ladron@example.test`);
    expect((await pedir('PUT', '/api/me/contrasena', c.token, { password: CLAVE, nueva: NUEVA })).status).toBe(200);
    expect((await publica('/correo/cambiar', { enlace: e })).status).toBe(410);
    expect((await anotados(c.email)).map((f) => f.clase)).toEqual(['aviso_contrasena']);
  });

  it('borrar la cuenta se lleva sus enlaces, y la copia de los datos los nombra sin el secreto', async () => {
    const c = await cuenta('borra');
    const e = await enlace('contrasena', c.id, c.email);
    const { data } = (await pedir('GET', '/api/me/export', c.token)).body;
    expect(data.correos).toMatchObject([{ clase: 'contrasena', para: c.email }]);
    expect(JSON.stringify(data)).not.toContain(huellaDe(e));
    expect((await pedir('POST', '/api/me/borrar', c.token, { password: CLAVE, entiendo: true })).status).toBe(200);
    expect(await anotados(c.email)).toEqual([]);
    expect((await poner(e)).status).toBe(410);
  });

  it('sin correo configurado se dice, y crear la cuenta sigue andando', async () => {
    const c = await cuenta('sin-servicio', { confirmado: false });
    const email = `${marca}-alta-sin@example.test`;
    delete process.env.CORREO_CARPETA;
    try {
      expect((await publica('/recuperar', { email: c.email })).status).toBe(503);
      expect((await pedir('POST', '/api/me/correo', c.token, { email, password: CLAVE })).status).toBe(503);
      expect((await pedir('POST', '/api/me/correo/confirmar', c.token)).status).toBe(503);
      expect((await pedir('GET', '/api/auth/me', c.token)).body.data).toMatchObject({ correo_confirmado: false, manda_correos: false });
      expect((await publica('/register', { email, password: CLAVE })).status).toBe(201);
      expect(await anotados(email)).toEqual([]);
    } finally {
      process.env.CORREO_CARPETA = '/tmp/delocalsoy-correos-de-prueba';
    }
  });

  it('el visitante corrige y borra lo suyo, y sigue sin escribir en ninguna otra parte', async () => {
    const v = await cuenta('visitante', { rol: 'visitante', confirmado: false });
    expect((await pedir('PUT', '/api/me/nombre', v.token, { display_name: 'De paso' })).status).toBe(200);
    expect((await pedir('POST', '/api/me/correo/confirmar', v.token, {})).status).toBeLessThan(300);
    for (const [metodo, ruta] of [['POST', '/api/reportes'], ['PUT', '/api/me/residencia']]) {
      expect((await pedir(metodo, ruta, v.token, {})).status, ruta).toBe(403);
    }
    expect((await pedir('POST', '/api/me/borrar', v.token, { password: 'otra', entiendo: true })).status).toBe(403);
    expect((await pedir('POST', '/api/me/borrar', v.token, { password: CLAVE, entiendo: true })).status).toBe(200);
    expect((await pedir('GET', '/api/auth/me', v.token)).status).toBe(401);
  });
});
