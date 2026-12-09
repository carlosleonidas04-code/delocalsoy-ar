import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// OBJE-CAMPUS RFC-006 (#577, épica #531) como código: ARCO acceso
// (GET /api/me/export — datos PROPIOS, jamás terceros, Ley 25.326) +
// revocación global de sesiones (POST /api/me/logout-all — epoch de sesión
// en usuarios.session_epoch viajando en el JWT, sin tabla de sesiones).
// Requiere Postgres/PostGIS real (job test de CI + db:deploy con la
// migración 20261203030000_obje_rfc006_session_epoch); sin base alcanzable
// el suite se salta (honesto, R5). Lecciones horneadas: fixtures caucete
// (emails únicos por stamp), aserciones sobre el SUJETO de la aserción,
// login único JWT por flujo.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
// El guard es fail-closed: la suite fija su secret ANTES de importar la app.
process.env.JWT_SECRET = 'test-jwt-secret-rfc006-con-mas-de-32-chars-0000';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

let server: any;
let base = '';

const stamp = Date.now();
const email1 = 'rfc006-a-' + stamp + '@example.test';
const email2 = 'rfc006-b-' + stamp + '@example.test';
const password = 'contrasena-muy-secreta-8+chars';

beforeAll(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});

afterAll(async () => {
  await new Promise((resolve, reject) => {
    server.close((err: any) => {
      if (err) reject(err);
      else resolve(null);
    });
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  });
});

async function registrar(email: string): Promise<string> {
  const reg = await fetch(base + '/api/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  expect(reg.status, 'register ' + email).toBe(201);
  const body: any = await reg.json();
  return body.data.id as string;
}

async function loguear(email: string): Promise<string> {
  const login = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  expect(login.status, 'login ' + email).toBe(200);
  const body: any = await login.json();
  return body.data.token as string;
}

function claimSes(token: string): number | undefined {
  const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8')) as { ses?: number };
  return payload.ses;
}

describe.skipIf(!dbUp)('RFC-006: ARCO acceso + revocación global (#577)', () => {
  let id1 = '';
  let token1 = '';

  it('login emite JWT con claim ses = 1 (epoch inicial de la migración)', async () => {
    id1 = await registrar(email1);
    await registrar(email2); // cuenta 2 para los chequeos de jamás-terceros
    token1 = await loguear(email1);
    expect(token1.split('.').length).toBe(3);
    expect(claimSes(token1)).toBe(1);
  });

  it('export: 401 sin token; 401 con token basura', async () => {
    const sin = await fetch(base + '/api/me/export');
    expect(sin.status).toBe(401);
    const basura = await fetch(base + '/api/me/export', { headers: { authorization: 'Bearer a.b.c' } });
    expect(basura.status).toBe(401);
  });

  it('export: 200 con datos PROPIOS + huella propia en events_raw', async () => {
    const res = await fetch(base + '/api/me/export', { headers: { authorization: 'Bearer ' + token1 } });
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.cuenta.email).toBe(email1);
    expect(body.data.cuenta.id).toBe(id1);
    expect(body.data.cuenta.session_epoch).toBe(1);
    const tipos = (body.data.sellos as any[]).map((s) => s.type);
    expect(tipos).toContain('system.user_registered');
    expect(tipos).toContain('system.user_session');
    const crudo = JSON.stringify(body);
    expect(crudo).toContain(id1);
  });

  it('export JAMÁS terceros: la respuesta no contiene datos de la cuenta 2', async () => {
    const id2 = await (async () => {
      const u = await prisma.usuarios.findUnique({ where: { email: email2 } });
      return (u as { id: string } | null)!.id;
    })();
    const res = await fetch(base + '/api/me/export', { headers: { authorization: 'Bearer ' + token1 } });
    const body: any = await res.json();
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain(id2);
    expect(crudo).not.toContain(email2);
  });

  it('logout-all: 200 y sube el epoch a 2', async () => {
    const res = await fetch(base + '/api/me/logout-all', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + token1 },
    });
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.session_epoch).toBe(2);
  });

  it('el JWT previo queda INVALIDADO: me → 401, export → 401, logout-all → 401', async () => {
    const me = await fetch(base + '/api/auth/me', { headers: { authorization: 'Bearer ' + token1 } });
    expect(me.status).toBe(401);
    const ex = await fetch(base + '/api/me/export', { headers: { authorization: 'Bearer ' + token1 } });
    expect(ex.status).toBe(401);
    const out = await fetch(base + '/api/me/logout-all', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + token1 },
    });
    expect(out.status).toBe(401);
  });

  it('re-login post-revocación: token nuevo con ses = 2 y me → 200', async () => {
    const tokenNuevo = await loguear(email1);
    expect(claimSes(tokenNuevo)).toBe(2);
    const me = await fetch(base + '/api/auth/me', { headers: { authorization: 'Bearer ' + tokenNuevo } });
    expect(me.status).toBe(200);
    const body: any = await me.json();
    expect(body.data.id).toBe(id1);
  });

  it('export de la cuenta 2 jamás incluye datos de la cuenta 1', async () => {
    const token2 = await loguear(email2);
    const res = await fetch(base + '/api/me/export', { headers: { authorization: 'Bearer ' + token2 } });
    expect(res.status).toBe(200);
    const crudo = JSON.stringify(await res.json());
    expect(crudo).not.toContain(id1);
    expect(crudo).not.toContain(email1);
  });
});
