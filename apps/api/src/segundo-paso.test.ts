import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// Segundo paso para entrar (TOTP, RFC 6238). El resto de las pruebas entra a
// moderar con la contraseña sola; esta lo exige, como fuera de las pruebas.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-segundo-paso-mas-de-32-chars';
process.env.SEGUNDO_PASO_KEY = 'test-clave-del-segundo-paso-con-mas-de-32';
process.env.SEGUNDO_PASO_EXIGIDO = '1';
// Estas pruebas entran muchas veces con la misma cuenta. El tope de siempre es 5.
process.env.RATE_LIMIT_MAX = '20';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { leerPermisos, pideRol } = await import('./lib/autorizacion.js');
const { dispositivoReconocido, firmarDispositivo, signToken, verifyToken } = await import('./lib/auth.js');
const { aBase32, cifrar, codigoDe, deBase32, descifrar, intervaloDe, intervaloQueCoincide, permisoParaActivar, permisoValido } = await import('./lib/segundoPaso.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const PASSWORD = 'una-contrasena-de-prueba';
const marca = Date.now();
const correos: string[] = [];
let server: Server;
let base = '';

type Respuesta = { status: number; body: any };
async function pedir(metodo: string, ruta: string, cuerpo?: unknown, token?: string): Promise<Respuesta> {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}
const entrar = (email: string, extra: object = {}) => pedir('POST', '/api/auth/login', { email, password: PASSWORD, ...extra });

/** El código de ahora corrido `mas` intervalos: el próximo también se acepta. */
const codigo = (clave: string, mas = 0): string => codigoDe(deBase32(clave), intervaloDe(Date.now()) + mas);

async function cuenta(nombre: string, rol: string): Promise<{ email: string; id: string; permiso: string }> {
  const email = `segundo-paso-${nombre}-${marca}@example.test`;
  correos.push(email);
  const alta = await pedir('POST', '/api/auth/register', { email, password: PASSWORD });
  expect(alta.status).toBe(201);
  const { id, session_epoch } = await prisma.usuarios.update({ where: { email }, data: { rol } });
  return { email, id, permiso: permisoParaActivar(id, session_epoch) };
}
async function activada(nombre: string, rol: string) {
  const c = await cuenta(nombre, rol);
  const primera = (await entrar(c.email)).body.data.token as string;
  const clave = (await pedir('POST', '/api/auth/segundo-paso', { password: PASSWORD }, primera)).body.data.clave as string;
  const activar = await pedir('POST', '/api/auth/segundo-paso/activar', { codigo: codigo(clave), permiso: c.permiso }, primera);
  expect(activar.status).toBe(200);
  return { ...c, clave, primera, token: activar.body.data.token as string, repuestos: activar.body.data.repuestos as string[] };
}

describe('el código (RFC 6238)', () => {
  it('da los valores publicados en la norma', () => {
    // Apéndice B, SHA1: las últimas 6 de sus 8 cifras.
    const clave = Buffer.from('12345678901234567890');
    for (const [segundos, esperado] of [[59, '287082'], [1111111109, '081804'], [1111111111, '050471'], [1234567890, '005924'], [2000000000, '279037'], [20000000000, '353130']] as const) {
      expect(codigoDe(clave, intervaloDe(segundos * 1000))).toBe(esperado);
    }
    expect(aBase32(clave)).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
    expect(deBase32(aBase32(clave))).toEqual(clave);
  });

  it('acepta un intervalo de diferencia a cada lado, no dos', () => {
    const clave = Buffer.from('12345678901234567890');
    const ahora = 1_800_000_000_000;
    const i = intervaloDe(ahora);
    expect([-2, -1, 0, 1, 2].map((d) => intervaloQueCoincide(clave, codigoDe(clave, i + d), ahora))).toEqual([null, i - 1, i, i + 1, null]);
  });

  it('la clave cifrada solo se abre para su cuenta', () => {
    const cifrada = cifrar(Buffer.from('secreto'), 'cuenta-a');
    expect(descifrar(cifrada, 'cuenta-a').toString()).toBe('secreto');
    expect(() => descifrar(cifrada, 'cuenta-b')).toThrow();
  });

  it('el permiso para activarlo vale tres días, para esa cuenta y una sola vez', () => {
    const dia = 86_400_000;
    const permiso = permisoParaActivar('u1', 2);
    expect(permiso).toMatch(/^([A-Z2-7]{4}-){3}[A-Z2-7]{4}$/);
    expect(permisoValido(permiso, 'u1', 2)).toBe(true);
    expect(permisoValido(permiso, 'u1', 2, Date.now() + 3 * dia)).toBe(true);
    expect(permisoValido(permiso, 'u1', 2, Date.now() + 4 * dia)).toBe(false);
    expect(permisoValido(permiso, 'u2', 2)).toBe(false);
    expect(permisoValido(permiso, 'u1', 3)).toBe(false); // activar sube session_epoch
    expect(permisoValido('', 'u1', 2)).toBe(false);
  });

  it('un teléfono reconocido no sirve como pase de entrada, ni al revés', () => {
    const telefono = firmarDispositivo('u1', 3);
    expect(verifyToken(telefono)).toBeNull();
    expect(dispositivoReconocido(telefono, 'u1', 3)).toBe(true);
    expect(dispositivoReconocido(telefono, 'u1', 4)).toBe(false);
    expect(dispositivoReconocido(telefono, 'u2', 3)).toBe(false);
    expect(dispositivoReconocido(signToken({ id: 'u1', rol: 'admin', ses: 3 }), 'u1', 3)).toBe(false);
  });
});

describe.skipIf(!dbUp)('entrar con el segundo paso', () => {
  beforeAll(async () => {
    server = createApp().listen(0);
    await new Promise((ok) => server.once('listening', ok));
    base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  });
  afterAll(async () => {
    const ids = (await prisma.usuarios.findMany({ where: { email: { in: correos } }, select: { id: true } })).map((u: { id: string }) => u.id);
    for (const id of ids) await prisma.events_raw.deleteMany({ where: { payload: { path: ['usuario_id'], equals: id } } });
    await prisma.usuarios.deleteMany({ where: { id: { in: ids } } });
    await new Promise((ok) => server.close(ok));
    await prisma.$disconnect();
  });

  it('con la contraseña sola, quien administra no pasa ninguna ruta de gestión', async () => {
    const { email } = await cuenta('sin-activar', 'admin');
    const r = await entrar(email);
    expect(r.status).toBe(200);
    expect(r.body.data).toMatchObject({ usuario: { rol: 'ciudadano', segundo_paso: 'configurar' } });
    const { token } = r.body.data;
    expect((await pedir('GET', '/api/auth/me', undefined, token)).body.data).toMatchObject({ rol: 'ciudadano', segundo_paso: 'configurar' });

    // Todas las rutas con rol, sacadas de los routers montados y no de una lista a mano.
    const { MODULOS } = await import('./modulos.js');
    const { readFileSync } = await import('node:fs');
    const conRol = new Set(leerPermisos().filter((f) => Object.values(f.operaciones).some(pideRol)).map((f) => f.archivo));
    let probadas = 0;
    for (const archivo of conRol) {
      const fuente = readFileSync(new URL('./routes/' + archivo, import.meta.url), 'utf8');
      const router = (await import('./routes/' + archivo.replace('.ts', '.js'))).default;
      const prefijo = MODULOS.find((m) => m.router === router)!.prefijo;
      for (const m of fuente.matchAll(/router\.(get|post|put|patch|delete)\(\s*'([^']+)',\s*requireJwt,\s*requireRole\(([^)]*)\)/g)) {
        if (m[3].includes('ciudadano')) continue;
        const ruta = prefijo + m[2].replace(/:\w+/g, 'x');
        const res = await pedir(m[1].toUpperCase(), ruta, m[1] === 'get' ? undefined : {}, token);
        expect(res.status, m[1] + ' ' + ruta).toBe(403);
        probadas++;
      }
    }
    expect(probadas).toBeGreaterThan(20);
  });

  it('activarlo da el rol, cierra los pases viejos y guarda todo cifrado', async () => {
    const m = await activada('activar', 'moderador');
    expect((await pedir('GET', '/api/auth/me', undefined, m.primera)).status).toBe(401);
    const yo = (await pedir('GET', '/api/auth/me', undefined, m.token)).body.data;
    expect(yo.rol).toBe('moderador');
    expect(yo).not.toHaveProperty('segundo_paso');
    expect(new Set(m.repuestos).size).toBe(8);
    const fila = JSON.stringify(await prisma.segundo_paso.findUnique({ where: { usuario_id: m.id } }));
    for (const secreto of [m.clave, ...m.repuestos]) expect(fila).not.toContain(secreto);
    const sello = await prisma.events_raw.findFirst({ where: { type: 'system.segundo_paso' }, orderBy: { occurred_at: 'desc' } });
    expect(sello?.payload).toEqual({ rol: 'moderador', accion: 'activado' });
    expect((await pedir('GET', '/api/auth/segundo-paso', undefined, m.token)).body.data).toEqual({
      activo: true, desde: expect.any(String), repuestos: 8, obligatorio: true, se_puede_quitar: false,
    });
    // No se puede cambiar la clave con el pase y la contraseña: hace falta un código.
    expect((await pedir('POST', '/api/auth/segundo-paso', { password: PASSWORD }, m.token)).status).toBe(409);
  });

  it('sin código no hay pase, y cada código entra una sola vez aunque lleguen dos juntos', async () => {
    const m = await activada('una-vez', 'moderador');
    const sin = await entrar(m.email);
    expect(sin.status).toBe(401);
    expect(sin.body.segundo_paso).toBe('pedir');
    expect(JSON.stringify(sin.body)).not.toContain('token');
    // La contraseña mala no cuenta que hay segundo paso.
    const mala = await pedir('POST', '/api/auth/login', { email: m.email, password: 'otra-cosa' });
    expect(mala.body).toEqual({ success: false, error: 'credenciales inválidas' });

    const juntos = await Promise.all([0, 1].map(() => entrar(m.email, { codigo: codigo(m.clave, 1) })));
    expect(juntos.map((r) => r.status).sort()).toEqual([200, 401]);
    expect(juntos.find((r) => r.status === 200)!.body.data.usuario.rol).toBe('moderador');
  });

  it('con la contraseña robada no alcanza para activarlo en lugar de quien modera', async () => {
    const m = await cuenta('robada', 'moderador');
    const { token } = (await entrar(m.email)).body.data;
    const { clave } = (await pedir('POST', '/api/auth/segundo-paso', { password: PASSWORD }, token)).body.data;
    const activar = (extra: object, mas: number) => pedir('POST', '/api/auth/segundo-paso/activar', { codigo: codigo(clave, mas), ...extra }, token);
    expect((await activar({}, -1)).status).toBe(403);
    expect((await activar({ permiso: permisoParaActivar('otra-cuenta', 1) }, 0)).status).toBe(403);
    expect((await prisma.segundo_paso.findUnique({ where: { usuario_id: m.id } }))?.activo_en).toBeNull();
    expect((await activar({ permiso: m.permiso.toLowerCase() }, 1)).status).toBe(200);
  });

  it('un código de repuesto entra una sola vez', async () => {
    const m = await activada('repuesto', 'moderador');
    const escrito = m.repuestos[0].toLowerCase().replace('-', ' ');
    expect((await entrar(m.email, { codigo: escrito })).body.data.repuestos_quedan).toBe(7);
    const otra = (await entrar(m.email, { codigo: escrito })).body;
    expect(otra.segundo_paso).toBe('mal');
    // Tope 20, y se agota primero el de la entrada: van el alta y tres ingresos.
    expect(otra.quedan).toBe(19);
    expect((await entrar(m.email, { codigo: codigo(m.clave, 1) })).body.data).not.toHaveProperty('repuestos_quedan');
    expect((await pedir('GET', '/api/auth/segundo-paso', undefined, m.token)).body.data.repuestos).toBe(7);
  });

  it('el teléfono reconocido saltea el código, no la contraseña, y cae al cerrar las sesiones', async () => {
    const m = await activada('telefono', 'moderador');
    const r = await entrar(m.email, { codigo: codigo(m.clave, 1), recordar: true });
    const { dispositivo } = r.body.data;
    const otra = await entrar(m.email, { dispositivo });
    expect(otra.status).toBe(200);
    expect(otra.body.data.usuario.rol).toBe('moderador');
    expect((await pedir('POST', '/api/auth/login', { email: m.email, password: 'otra-cosa', dispositivo })).status).toBe(401);
    await prisma.usuarios.update({ where: { id: m.id }, data: { session_epoch: { increment: 1 } } });
    expect((await entrar(m.email, { dispositivo })).body.segundo_paso).toBe('pedir');
  });

  it('al pasar el tope de intentos frena, también con el código bueno', async () => {
    const m = await activada('intentos', 'moderador'); // acertar al activar lo deja en cero
    // El freno por correo es otro: acá se agota solo el del código.
    const { consumirIntentos } = await import('./lib/rate-limit.js');
    for (let i = 0; i < 20; i++) await consumirIntentos('segundo-paso:' + m.id);
    const r = await entrar(m.email, { codigo: codigo(m.clave, 1) });
    expect(r.status).toBe(429);
    expect(JSON.stringify(r.body)).not.toContain('token');
  });

  it('acertar devuelve los intentos: quien usa bien el código no se frena solo', async () => {
    const m = await activada('sin-freno', 'ciudadano');
    const { consumirIntentos } = await import('./lib/rate-limit.js');
    for (let i = 0; i < 18; i++) await consumirIntentos('segundo-paso:' + m.id);
    expect((await entrar(m.email, { codigo: codigo(m.clave, 1) })).status).toBe(200);
    for (const repuesto of m.repuestos.slice(0, 3)) expect((await entrar(m.email, { codigo: repuesto })).status).toBe(200);
    expect((await entrar(m.email, { codigo: '000000' })).body).toMatchObject({ segundo_paso: 'mal', quedan: 19 });
  });

  it('acertar la contraseña también los devuelve', async () => {
    const m = await activada('clave-sin-freno', 'ciudadano');
    const nuevos = (password: string) => pedir('POST', '/api/auth/segundo-paso/repuestos', { password, codigo: '000-000-000' }, m.token);
    const clave = 'segundo-paso-clave:' + m.id;
    const { consumirIntentos, olvidarIntentos } = await import('./lib/rate-limit.js');
    await olvidarIntentos(clave);
    let tope = 0;
    while ((await consumirIntentos(clave)).permitido) tope++;
    expect((await nuevos(PASSWORD)).status).toBe(429); // frenada, tampoco con la buena
    await olvidarIntentos(clave);
    for (let i = 1; i < tope; i++) await consumirIntentos(clave);
    for (let i = 0; i < 3; i++) expect((await nuevos(PASSWORD)).status).toBe(400); // pasa la contraseña, falla el código
  });

  it('un vecino puede activarlo y quitarlo; quitarlo pide contraseña y código', async () => {
    const v = await activada('vecino', 'ciudadano');
    expect((await entrar(v.email)).body.segundo_paso).toBe('pedir');
    const quitar = (password: string, c: string) => pedir('POST', '/api/auth/segundo-paso/desactivar', { password, codigo: c }, v.token);
    expect((await quitar('otra-cosa', v.repuestos[0])).status).toBe(403);
    expect((await quitar(PASSWORD, '000-000-000')).status).toBe(400);
    expect((await quitar(PASSWORD, v.repuestos[0])).status).toBe(200);
    expect((await pedir('GET', '/api/auth/me', undefined, v.token)).status).toBe(401);
    expect((await entrar(v.email)).body.data.usuario.rol).toBe('ciudadano');
  });

  it('quien modera, administra o vende no lo quita, ni con la contraseña y un código bueno', async () => {
    const m = await activada('no-quita', 'moderador');
    const v = await activada('vende', 'ciudadano');
    const activo = await prisma.activos.create({ data: { titulo: 'Comercio de prueba', tipo: 'local', nodo_key: 'capital', created_by_hash: 'prueba' } });
    await prisma.comercio_titulares.create({ data: { activo_id: activo.id, usuario_id: v.id, estado: 'comprobado', metodo: 'cuit' } });
    try {
      for (const c of [m, v]) {
        const r = await pedir('POST', '/api/auth/segundo-paso/desactivar', { password: PASSWORD, codigo: c.repuestos[0] }, c.token);
        expect([r.status, r.body.codigo]).toEqual([409, 'no_se_quita']);
        // Y no le gastó el código.
        expect((await pedir('GET', '/api/auth/segundo-paso', undefined, c.token)).body.data).toMatchObject({ repuestos: 8, se_puede_quitar: false });
      }
    } finally {
      await prisma.comercio_titulares.deleteMany({ where: { activo_id: activo.id } });
      await prisma.activos.delete({ where: { id: activo.id } });
    }
  });

  it('ocho repuestos nuevos: piden contraseña y código, y los de antes dejan de servir', async () => {
    const m = await activada('ocho-nuevos', 'moderador');
    const pedirlos = (password: string, c: string) => pedir('POST', '/api/auth/segundo-paso/repuestos', { password, codigo: c }, m.token);
    expect((await pedirlos('otra-cosa', m.repuestos[0])).status).toBe(403);
    expect((await pedirlos(PASSWORD, '000-000-000')).status).toBe(400);
    const { repuestos } = (await pedirlos(PASSWORD, codigo(m.clave, 1))).body.data;
    expect(new Set([...repuestos, ...m.repuestos]).size).toBe(16);
    expect((await entrar(m.email, { codigo: m.repuestos[0] })).body.segundo_paso).toBe('mal');
    expect((await entrar(m.email, { codigo: repuestos[0] })).status).toBe(200);
    expect((await pedir('GET', '/api/auth/me', undefined, m.token)).status).toBe(200); // no cierra las sesiones
  });

  it('cambiar de teléfono: la clave de antes vale hasta que se prueba la nueva', async () => {
    const m = await activada('otro-telefono', 'moderador');
    const preparar = (password: string, c: string) => pedir('POST', '/api/auth/segundo-paso/telefono', { password, codigo: c }, m.token);
    const activar = (c: string) => pedir('POST', '/api/auth/segundo-paso/telefono/activar', { codigo: c }, m.token);
    expect((await activar('123456')).status).toBe(409);
    expect((await preparar('otra-cosa', m.repuestos[0])).status).toBe(403);
    expect((await preparar(PASSWORD, '000-000-000')).status).toBe(400);
    const { clave } = (await preparar(PASSWORD, m.repuestos[0])).body.data;
    expect(JSON.stringify(await prisma.segundo_paso.findUnique({ where: { usuario_id: m.id } }))).not.toContain(clave);
    expect((await activar(codigo(m.clave, 1))).status).toBe(400); // el de la clave vieja no la activa
    expect((await entrar(m.email, { codigo: codigo(clave) })).body.segundo_paso).toBe('mal');
    expect((await entrar(m.email, { codigo: codigo(m.clave, 1) })).status).toBe(200);

    // El mismo intervalo que se acaba de usar con la otra clave: igual sirve.
    const juntos = await Promise.all([0, 1].map(() => activar(codigo(clave, 1))));
    expect(juntos.filter((r) => r.status === 200)).toHaveLength(1);
    const { token, repuestos } = juntos.find((r) => r.status === 200)!.body.data;
    expect((await pedir('GET', '/api/auth/me', undefined, m.token)).status).toBe(401);
    expect((await pedir('GET', '/api/auth/me', undefined, token)).body.data.rol).toBe('moderador');
    expect((await entrar(m.email, { codigo: codigo(clave, 1) })).body.segundo_paso).toBe('mal'); // ya se usó
    expect((await entrar(m.email, { codigo: m.repuestos[1] })).body.segundo_paso).toBe('mal');
    expect((await entrar(m.email, { codigo: repuestos[0] })).status).toBe(200);
  });

  it('sin la clave del servidor, nadie lo activa y quien ya lo tiene no entra sin él', async () => {
    const m = await activada('sin-llave', 'moderador');
    const llave = process.env.SEGUNDO_PASO_KEY;
    delete process.env.SEGUNDO_PASO_KEY;
    try {
      expect((await entrar(m.email, { codigo: codigo(m.clave, 1) })).status).toBe(503);
      expect((await pedir('POST', '/api/auth/segundo-paso', { password: PASSWORD }, m.token)).status).toBe(503);
    } finally {
      process.env.SEGUNDO_PASO_KEY = llave;
    }
  });
});
