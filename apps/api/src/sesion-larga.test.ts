import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// WP-8.1 (ADR-097): la sesión que se renueva. Con la base real.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-sesion-larga-mas-de-32-chars';
process.env.RATE_LIMIT_MAX = '50';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { verifyToken } = await import('./lib/auth.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const PASSWORD = 'una-contrasena-de-prueba';
const HORA = 3_600_000;
const DIA = 24 * HORA;
const marca = Date.now();
const correos: string[] = [];
let server: Server;
let base = '';

/** Un teléfono: guarda las cookies como un navegador. */
function telefono() {
  const cookies = new Map<string, string>();
  let crudas: string[] = [];
  const pedir = async (metodo: string, ruta: string, opciones: { cuerpo?: unknown; token?: string; desde?: string } = {}) => {
    const res = await fetch(base + ruta, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(opciones.token ? { Authorization: 'Bearer ' + opciones.token } : {}),
        ...(opciones.desde ? { 'Sec-Fetch-Site': opciones.desde } : {}),
        Cookie: [...cookies].map(([k, v]) => k + '=' + v).join('; '),
      },
      ...(opciones.cuerpo === undefined ? {} : { body: JSON.stringify(opciones.cuerpo) }),
    });
    crudas = res.headers.getSetCookie();
    for (const c of crudas) {
      const [, clave, valor] = /^([^=]+)=([^;]*)/.exec(c)!;
      if (valor === '') cookies.delete(clave);
      else cookies.set(clave, valor);
    }
    return { status: res.status, headers: res.headers, body: (await res.json().catch(() => null)) as any };
  };
  return {
    cookies,
    crudas: () => crudas,
    pedir,
    entrar: async (email: string) => (await pedir('POST', '/api/auth/login', { cuerpo: { email, password: PASSWORD } })).body.data.token as string,
    renovar: () => pedir('POST', '/api/auth/renovar'),
  };
}

async function cuenta(nombre: string, rol = 'ciudadano') {
  const email = `sesion-${nombre}-${marca}@example.test`;
  correos.push(email);
  const alta = await telefono().pedir('POST', '/api/auth/register', { cuerpo: { email, password: PASSWORD } });
  expect(alta.status).toBe(201);
  const { id } = await prisma.usuarios.update({ where: { email }, data: { rol } });
  return { email, id };
}
const sesionDe = (usuario_id: string) => prisma.sesiones.findFirstOrThrow({ where: { usuario_id } });

describe.skipIf(!dbUp)('la sesión que se renueva (WP-8.1)', () => {
  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((r) => server.once('listening', r));
    base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  });
  afterAll(async () => {
    await prisma.usuarios.deleteMany({ where: { email: { in: correos } } });
    await new Promise((r) => server.close(r));
  });

  it('al entrar deja una cookie que la página no puede leer, y en la base solo su huella', async () => {
    const { email, id } = await cuenta('cookie');
    const t = telefono();
    await t.entrar(email);
    const larga = t.crudas().find((c) => c.startsWith('dls_sesion='))!;
    expect(larga).toMatch(/; HttpOnly/);
    expect(larga).toMatch(/; SameSite=Strict/);
    expect(larga).toMatch(/; Path=\/api\/auth;/);
    const senal = t.crudas().find((c) => c.startsWith('dls_hay_sesion='))!;
    expect(senal).toMatch(/^dls_hay_sesion=1; Path=\/;/);
    expect(senal).not.toMatch(/HttpOnly/);
    const fila = await sesionDe(id);
    expect(fila.huella).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(fila)).not.toContain(t.cookies.get('dls_sesion'));
  });

  it('da otro pase que sirve, las veces que haga falta y con dos pestañas a la vez', async () => {
    const { email, id } = await cuenta('renueva');
    const t = telefono();
    await t.entrar(email);
    const dos = await Promise.all([t.renovar(), t.renovar()]);
    const tres = await t.renovar();
    for (const r of [...dos, tres]) {
      expect(r.status).toBe(200);
      expect(r.headers.get('cache-control')).toBe('no-store');
      expect(verifyToken(r.body.data.token)).toMatchObject({ id, rol: 'ciudadano' });
      expect((await t.pedir('GET', '/api/auth/me', { token: r.body.data.token })).status).toBe(200);
    }
  });

  it('si no se puede abrir la sesión al entrar, no queda la de la cuenta anterior', async () => {
    const [una, otra] = [await cuenta('anterior'), await cuenta('siguiente')];
    const t = telefono();
    await t.entrar(una.email);
    await prisma.$executeRawUnsafe('ALTER TABLE sesiones RENAME TO sesiones_fuera');
    try {
      const pase = await t.entrar(otra.email);
      expect((await t.pedir('GET', '/api/auth/me', { token: pase })).body.data.id).toBe(otra.id);
    } finally {
      await prisma.$executeRawUnsafe('ALTER TABLE sesiones_fuera RENAME TO sesiones');
    }
    expect([...t.cookies.keys()]).toEqual([]);
    expect((await t.renovar()).status).toBe(401);
  });

  it('otro sitio no puede cerrar la sesión: se rechaza sin tocar las cookies', async () => {
    const { email } = await cuenta('otrositio');
    const t = telefono();
    await t.entrar(email);
    for (const ruta of ['/api/auth/renovar', '/api/auth/salir']) {
      const res = await t.pedir('POST', ruta, { desde: 'cross-site' });
      expect(res.status).toBe(403);
      expect(t.crudas()).toEqual([]);
    }
    expect((await t.pedir('POST', '/api/auth/renovar', { desde: 'same-origin' })).status).toBe(200);
  });

  it('sin cookie, o con una inventada, no renueva y borra las cookies', async () => {
    const t = telefono();
    expect((await t.renovar()).status).toBe(401);
    t.cookies.set('dls_sesion', 'x'.repeat(43));
    t.cookies.set('dls_hay_sesion', '1');
    expect((await t.renovar()).status).toBe(401);
    expect(t.cookies.size).toBe(0);
  });

  it('una persona: 30 días sin uso y 90 en total; quien modera: 2 horas y 12', async () => {
    for (const [rol, sinUso, total] of [['ciudadano', 30 * DIA, 90 * DIA], ['moderador', 2 * HORA, 12 * HORA]] as const) {
      const { email, id } = await cuenta('dura-' + rol, rol);
      const t = telefono();
      await t.entrar(email);
      const fila = await sesionDe(id);
      expect(fila.vence_en.getTime() - fila.creada_en.getTime()).toBeGreaterThan(sinUso - 5_000);
      expect(fila.vence_en.getTime() - fila.creada_en.getTime()).toBeLessThan(sinUso + 5_000);

      // Cerca del total, renovar no la estira más allá.
      const creada_en = new Date(Date.now() - total + 60_000);
      await prisma.sesiones.update({ where: { huella: fila.huella }, data: { creada_en } });
      expect((await t.renovar()).status).toBe(200);
      expect((await sesionDe(id)).vence_en.getTime()).toBe(creada_en.getTime() + total);

      await prisma.sesiones.update({ where: { huella: fila.huella }, data: { vence_en: new Date(Date.now() - 1) } });
      expect((await t.renovar()).status).toBe(401);
      expect(await prisma.sesiones.count({ where: { usuario_id: id } })).toBe(0);
    }
  });

  it('salir cierra la de este teléfono y no la del otro', async () => {
    const { email } = await cuenta('salir');
    const [a, b] = [telefono(), telefono()];
    await a.entrar(email);
    await b.entrar(email);
    const copia = a.cookies.get('dls_sesion')!;
    expect((await a.pedir('POST', '/api/auth/salir')).status).toBe(200);
    expect(a.cookies.size).toBe(0);
    a.cookies.set('dls_sesion', copia);
    expect((await a.renovar()).status).toBe(401);
    expect((await b.renovar()).status).toBe(200);
    expect((await telefono().pedir('POST', '/api/auth/salir')).status).toBe(200);
  });

  it('cerrar en todos los dispositivos corta también las que se renuevan', async () => {
    const { email, id } = await cuenta('todas');
    const [a, b] = [telefono(), telefono()];
    const token = await a.entrar(email);
    await b.entrar(email);
    expect((await a.pedir('POST', '/api/me/logout-all', { token })).status).toBe(200);
    expect(await prisma.sesiones.count({ where: { usuario_id: id } })).toBe(0);
    expect((await a.renovar()).status).toBe(401);
    expect((await b.renovar()).status).toBe(401);
  });

  it('si la época de la cuenta cambió, no renueva aunque la fila siga', async () => {
    const { email, id } = await cuenta('epoca');
    const t = telefono();
    await t.entrar(email);
    await prisma.usuarios.update({ where: { id }, data: { session_epoch: { increment: 1 } } });
    expect((await t.renovar()).status).toBe(401);
  });

  it('quien perdió el rol de moderar no lo recupera al renovar; quien lo ganó sigue como entró', async () => {
    const perdio = await cuenta('perdio', 'moderador');
    const t = telefono();
    await t.entrar(perdio.email);
    await prisma.usuarios.update({ where: { id: perdio.id }, data: { rol: 'ciudadano' } });
    expect((await t.renovar()).status).toBe(401);

    const gano = await cuenta('gano');
    const u = telefono();
    await u.entrar(gano.email);
    await prisma.usuarios.update({ where: { id: gano.id }, data: { rol: 'moderador' } });
    expect(verifyToken((await u.renovar()).body.data.token)?.rol).toBe('ciudadano');
  });

  it('entrar de nuevo reemplaza la sesión del teléfono; borrar la cuenta las borra', async () => {
    const { email, id } = await cuenta('reemplaza');
    const t = telefono();
    await t.entrar(email);
    await t.entrar(email);
    expect(await prisma.sesiones.count({ where: { usuario_id: id } })).toBe(1);
    await prisma.usuarios.delete({ where: { id } });
    expect(await prisma.sesiones.count({ where: { usuario_id: id } })).toBe(0);
    expect((await t.renovar()).status).toBe(401);
  });

  it('el 401 del pase se reconoce, y la contraseña equivocada no lo lleva', async () => {
    const t = telefono();
    const sinPase = await t.pedir('GET', '/api/auth/me', { token: 'vencido' });
    expect([sinPase.status, sinPase.headers.get('www-authenticate')]).toEqual([401, 'Bearer']);
    const mala = await t.pedir('POST', '/api/auth/login', { cuerpo: { email: 'nadie@example.test', password: PASSWORD } });
    expect([mala.status, mala.headers.get('www-authenticate')]).toEqual([401, null]);
    expect(t.cookies.size).toBe(0);
  });

  it('bajar los datos propios dice qué sesiones hay, sin la huella', async () => {
    const { email } = await cuenta('datos');
    const t = telefono();
    const token = await t.entrar(email);
    const { sesiones } = (await t.pedir('GET', '/api/me/export', { token })).body.data;
    expect(sesiones).toEqual([{ rol: 'ciudadano', creada_en: expect.any(String), vence_en: expect.any(String) }]);
  });
});
