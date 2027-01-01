import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createHash, randomBytes } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// 8.1: sacar el segundo paso a quien lo perdió. La espera y la otra persona las exige el servidor.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-recuperaciones-mas-de-32-caracteres';
process.env.SEGUNDO_PASO_KEY = Buffer.alloc(32, 7).toString('base64');
process.env.TRUST_PROXY = '1';
process.env.CORREO_CARPETA = '/tmp/delocalsoy-correos-de-prueba';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { hashPassword, signToken } = await import('./lib/auth.js');
const { cifrar, codigoDe, hashRepuesto, intervaloDe, permisoValido } = await import('./lib/segundoPaso.js');
const { redisCommand } = await import('@delocalsoy/redis');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `recu-${Date.now()}`;
const CLAVE = 'la-clave-de-siempre';
const HASH = hashPassword(CLAVE);
const SEMILLA = Buffer.alloc(20, 9);
const HORA = 3_600_000;
const SIN = { sin_relacion: true };
let n = 0;
let server: Server;
let base = '';

async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown): Promise<{ status: number; body: any }> {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.9.${(n >> 8) & 255}.${++n & 255}`, ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}
async function cuenta(nombre: string, rol = 'ciudadano') {
  const id = `${marca}-${nombre}-${++n}`;
  const email = `${id}@example.test`;
  await prisma.usuarios.create({ data: { id, email, password_hash: HASH, rol, display_name: nombre, correo_confirmado_en: new Date() } });
  await prisma.segundo_paso.create({ data: { usuario_id: id, clave_cifrada: cifrar(SEMILLA, id), activo_en: new Date() } });
  return { id, email, token: signToken({ id, rol: rol as 'ciudadano', ses: 1 }) };
}
type Cuenta = Awaited<ReturnType<typeof cuenta>>;
const ayuda = (c: Cuenta, password = CLAVE) => pedir('POST', '/api/auth/sin-segundo-paso', null, { email: c.email, password });
const abiertaDe = (c: Cuenta) => prisma.recuperaciones.findFirst({ where: { usuario_id: c.id }, orderBy: { pedida_en: 'desc' } });
async function pedido(c: Cuenta): Promise<string> {
  expect((await ayuda(c)).status).toBe(202);
  return (await abiertaDe(c))!.id;
}
const en = (id: string, que: string, quien: Cuenta, cuerpo: object) => pedir('POST', `/api/gestion/cuentas/${id}/${que}`, quien.token, cuerpo);
const avisar = (id: string, quien: Cuenta, correo = true, persona = true) => en(id, 'avisar', quien, { correo, persona, ...SIN });
/** Cada código sirve una vez: para el siguiente se olvida el anterior. */
async function sacar(id: string, quien: Cuenta) {
  await prisma.segundo_paso.updateMany({ where: { usuario_id: quien.id }, data: { ultimo_intervalo: 0 } });
  return en(id, 'sacar', quien, { codigo: codigoDe(SEMILLA, intervaloDe(Date.now())) });
}
/** Como lo deja el worker al mandar el aviso. */
async function salio(c: Cuenta, hace: number): Promise<string> {
  const secreto = randomBytes(32).toString('base64url');
  await prisma.correos.updateMany({
    where: { usuario_id: c.id, clase: 'no_fui_yo' },
    data: { huella: createHash('sha256').update(secreto).digest('hex'), vence_en: new Date(Date.now() + HORA), mandado_en: new Date() },
  });
  await prisma.recuperaciones.updateMany({ where: { usuario_id: c.id, estado: 'avisada' }, data: { aviso_salio_en: new Date(Date.now() - hace) } });
  return secreto;
}
const conPaso = (c: Cuenta) => prisma.segundo_paso.count({ where: { usuario_id: c.id } });

describe.skipIf(!dbUp)('sacar el segundo paso a quien lo perdió', () => {
  let ana: Cuenta;
  let beto: Cuenta;
  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    [ana, beto] = [await cuenta('ana', 'admin'), await cuenta('beto', 'admin')];
  });
  beforeEach(async () => {
    const claves = (await redisCommand(['KEYS', 'rl:*']).catch(() => [])) as string[] | null;
    if (claves?.length) await redisCommand(['DEL', ...claves]).catch(() => null);
  });
  afterAll(async () => {
    await prisma.accesos_a_datos.deleteMany({ where: { usuario_id: { startsWith: marca } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    server.closeAllConnections();
    await new Promise((listo) => server.close(listo));
  });

  it('se pide con la contraseña; repetirlo no suma otro, y sin ella no dice nada', async () => {
    const c = await cuenta('vecina');
    const mala = await ayuda(c, 'otra');
    const nadie = await pedir('POST', '/api/auth/sin-segundo-paso', null, { email: `${marca}-no@example.test`, password: CLAVE });
    expect([mala.status, mala.body]).toEqual([401, nadie.body]);
    expect(nadie.status).toBe(401);
    expect((await ayuda(c)).status).toBe(202);
    expect((await ayuda(c)).status).toBe(202);
    expect(await prisma.recuperaciones.count({ where: { usuario_id: c.id } })).toBe(1);
    await prisma.segundo_paso.delete({ where: { usuario_id: c.id } });
    expect((await ayuda(c)).status).toBe(409);
  });

  it('solo administra, la lista no trae el correo y abrir uno queda anotado', async () => {
    const c = await cuenta('vecina');
    const id = await pedido(c);
    const modera = await cuenta('modera', 'moderador');
    for (const quien of [c, modera]) {
      expect((await pedir('GET', '/api/gestion/cuentas', quien.token)).status).toBe(403);
      expect((await avisar(id, quien)).status).toBe(403);
    }
    const lista = await pedir('GET', '/api/gestion/cuentas', ana.token);
    expect(lista.body.data.find((p: { id: string }) => p.id === id)).toMatchObject({ tipo: 'vecino', nombre: 'vecina', estado: 'pedida', falta_otra: false, propia: false });
    expect(JSON.stringify(lista.body)).not.toContain('@');
    expect((await pedir('GET', `/api/gestion/cuentas/${id}`, ana.token)).body.data.correo).toBe(c.email);
    expect(await prisma.accesos_a_datos.count({ where: { objeto_id: id, usuario_id: ana.id } })).toBe(1);
  });

  it('un vecino: aviso, 24 horas desde que sale, y recién ahí se saca', async () => {
    const c = await cuenta('vecina');
    const id = await pedido(c);
    expect((await avisar(id, ana, false, true)).status).toBe(422);
    expect((await sacar(id, ana)).status).toBe(409);
    expect((await avisar(id, ana, true, false)).status).toBe(202);
    expect((await avisar(id, ana, true, false)).status).toBe(409);
    // El aviso todavía no salió; después, falta un minuto.
    expect((await sacar(id, ana)).status).toBe(409);
    await salio(c, 24 * HORA - 60_000);
    expect((await sacar(id, ana)).status).toBe(409);
    expect(await conPaso(c)).toBe(1);
    await salio(c, 24 * HORA);
    expect((await en(id, 'sacar', ana, { codigo: '000000' })).status).toBe(403);
    expect((await sacar(id, ana)).body).toEqual({ success: true, data: { tipo: 'vecino', codigo: null } });
    expect(await conPaso(c)).toBe(0);
    expect((await pedir('GET', '/api/auth/me', c.token)).status).toBe(401);
    expect((await pedir('POST', '/api/auth/login', null, { email: c.email, password: CLAVE })).status).toBe(200);
    expect(await prisma.correos.count({ where: { usuario_id: c.id, clase: 'aviso_sin_segundo_paso' } })).toBe(1);
    const sello = await prisma.events_raw.findFirst({ where: { type: 'system.segundo_paso' }, orderBy: { occurred_at: 'desc' } });
    expect(sello?.payload).toEqual({ rol: 'ciudadano', accion: 'quitado_por_el_equipo' });
  });

  it('quien modera: además hay que verse y lo confirma otra persona, que no es la misma ni la dueña', async () => {
    const c = await cuenta('modera', 'admin');
    const id = await pedido(c);
    expect((await avisar(id, c)).status).toBe(403);
    expect((await avisar(id, ana, true, false)).status).toBe(422);
    expect((await avisar(id, ana)).status).toBe(202);
    await salio(c, 25 * HORA);
    expect((await sacar(id, ana)).status).toBe(409);
    expect((await en(id, 'confirmar', ana, SIN)).status).toBe(403);
    expect((await en(id, 'confirmar', c, SIN)).status).toBe(403);
    expect((await en(id, 'confirmar', beto, SIN)).status).toBe(200);
    const { codigo } = (await sacar(id, ana)).body.data;
    expect(permisoValido(codigo, c.id, 2)).toBe(true);
  });

  it('si empezó a moderar en el medio, lo que alcanzaba deja de alcanzar', async () => {
    const c = await cuenta('vecina');
    const id = await pedido(c);
    await avisar(id, ana, true, false);
    await salio(c, 25 * HORA);
    await prisma.usuarios.update({ where: { id: c.id }, data: { rol: 'moderador' } });
    expect((await sacar(id, ana)).status).toBe(422);
    expect(await conPaso(c)).toBe(1);
  });

  it('«No fui yo» cancela y cierra las sesiones; tarde también las cierra, y lo dice', async () => {
    const [c, tarde] = [await cuenta('vecina'), await cuenta('tarde')];
    const noFui = (enlace: string) => pedir('POST', '/api/auth/correo/no-fui-yo', null, { enlace });
    const id = await pedido(c);
    await avisar(id, ana, true, false);
    const enlace = await salio(c, 25 * HORA);
    expect((await noFui(enlace)).body.data).toEqual({ a_tiempo: true });
    expect((await noFui(enlace)).status).toBe(410);
    expect((await sacar(id, ana)).status).toBe(409);
    expect(await conPaso(c)).toBe(1);
    expect((await pedir('GET', '/api/auth/me', c.token)).status).toBe(401);
    expect((await pedir('GET', `/api/gestion/cuentas/${id}`, ana.token)).body.data).toMatchObject({ estado: 'no_fui_yo', cerrada: true });

    const otro = await pedido(tarde);
    await avisar(otro, ana, true, false);
    const suyo = await salio(tarde, 25 * HORA);
    expect((await sacar(otro, ana)).status).toBe(200);
    expect((await noFui(suyo)).body.data).toEqual({ a_tiempo: false });
  });

  it('cerrar no cambia nada; el motivo no lleva datos de nadie', async () => {
    const c = await cuenta('vecina');
    const id = await pedido(c);
    expect((await en(id, 'cerrar', ana, { motivo: 'corto' })).status).toBe(400);
    expect((await en(id, 'cerrar', ana, { motivo: 'Dice que su DNI es 30.123.456' })).status).toBe(422);
    expect((await en(id, 'cerrar', ana, { motivo: 'No contestó desde su correo' })).status).toBe(200);
    expect(await conPaso(c)).toBe(1);
    expect((await avisar(id, ana)).status).toBe(409);
    expect(await prisma.correos.findMany({ where: { usuario_id: c.id } })).toMatchObject([{ clase: 'aviso_no_comprobado' }]);
    // Puede pedirlo de nuevo.
    expect(await pedido(c)).not.toBe(id);
  });

  it('cambiar la contraseña anula el pedido', async () => {
    const c = await cuenta('vecina');
    const id = await pedido(c);
    expect((await pedir('PUT', '/api/me/contrasena', c.token, { password: CLAVE, nueva: 'otra-clave-larga' })).status).toBe(200);
    expect((await avisar(id, ana, true, false)).status).toBe(404);
  });

  it('dos a la vez con el mismo pedido: se saca una vez', async () => {
    const c = await cuenta('vecina');
    const id = await pedido(c);
    await avisar(id, ana, true, false);
    await salio(c, 25 * HORA);
    const estados = (await Promise.all([sacar(id, ana), sacar(id, beto)])).map((r) => r.status).sort();
    expect(estados).toEqual([200, 409]);
  });

  it('«No fui yo», sacar y cambiar la contraseña a la vez: nadie se traba', async () => {
    for (let vez = 0; vez < 6; vez += 1) {
      const c = await cuenta('a-la-vez');
      const id = await pedido(c);
      await avisar(id, ana, true, false);
      const enlace = await salio(c, 25 * HORA);
      const estados = (
        await Promise.all([
          sacar(id, ana),
          pedir('POST', '/api/auth/correo/no-fui-yo', null, { enlace }),
          pedir('PUT', '/api/me/contrasena', c.token, { password: CLAVE, nueva: 'otra-clave-larga' }),
          ayuda(c),
        ])
      ).map((r) => r.status);
      expect(estados.filter((e) => e >= 500)).toEqual([]);
    }
  });

  it('usar su código o uno de repuesto prueba que no lo perdió: el pedido se anula', async () => {
    const entrar = (c: Cuenta, codigo?: string) => pedir('POST', '/api/auth/login', null, { email: c.email, password: CLAVE, ...(codigo ? { codigo } : {}) });
    const REPUESTO = 'ABCDE-23456';
    for (const codigo of [codigoDe(SEMILLA, intervaloDe(Date.now())), REPUESTO]) {
      const c = await cuenta('no-lo-perdio');
      await prisma.segundo_paso.update({ where: { usuario_id: c.id }, data: { repuestos: [hashRepuesto(c.id, REPUESTO)] } });
      const id = await pedido(c);
      await avisar(id, ana, true, false);
      await salio(c, 25 * HORA);
      // Sin el código, o con uno malo, sigue.
      expect((await entrar(c)).status).toBe(401);
      expect((await entrar(c, '000000')).status).toBe(401);
      expect(await abiertaDe(c)).not.toBeNull();
      expect((await entrar(c, codigo)).status).toBe(200);
      expect(await abiertaDe(c)).toBeNull();
      expect((await sacar(id, ana)).status).toBe(404);
      expect(await conPaso(c)).toBe(1);
    }
  });

  it('pasarlo a otro teléfono también lo anula', async () => {
    const c = await cuenta('otro-telefono');
    const nueva = Buffer.alloc(20, 3);
    await prisma.segundo_paso.update({ where: { usuario_id: c.id }, data: { clave_nueva_cifrada: cifrar(nueva, c.id) } });
    await pedido(c);
    expect((await pedir('POST', '/api/auth/segundo-paso/telefono/activar', c.token, { codigo: codigoDe(nueva, intervaloDe(Date.now())) })).status).toBe(200);
    expect(await abiertaDe(c)).toBeNull();
  });

  it('si el aviso se descartó, lo dice y se manda de nuevo; y uno avisado se puede cerrar', async () => {
    const c = await cuenta('aviso-perdido');
    const id = await pedido(c);
    await avisar(id, ana, true, false);
    const ver = async () => (await pedir('GET', `/api/gestion/cuentas/${id}`, ana.token)).body.data.aviso_perdido;
    expect(await ver()).toBe(false);
    expect((await avisar(id, ana, true, false)).status).toBe(409);
    await prisma.correos.deleteMany({ where: { usuario_id: c.id } });
    expect(await ver()).toBe(true);
    expect((await avisar(id, beto, true, false)).status).toBe(202);
    await salio(c, HORA);
    expect(await ver()).toBe(false);
    expect((await en(id, 'cerrar', ana, { motivo: 'La cuenta empezó a vender' })).status).toBe(200);
  });

  it('un carácter que la base no admite no es un error del servidor', async () => {
    const id = await pedido(await cuenta('caracteres'));
    for (const malo of ['\0', '\ud83d']) expect((await en(id, 'cerrar', ana, { motivo: 'No contestó nunca ' + malo })).status).toBe(400);
    expect((await en(id, 'cerrar', ana, { motivo: 'No contestó nunca 🙂' })).status).toBe(200);
    expect((await pedir('GET', '/api/gestion/cuentas/a%00b', ana.token)).status).toBe(404);
    expect((await en('a%00b', 'cerrar', ana, { motivo: 'No contestó nunca' })).status).toBe(404);
  });
});
