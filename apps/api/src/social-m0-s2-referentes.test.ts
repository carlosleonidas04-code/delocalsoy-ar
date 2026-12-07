import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M0-S2 (#483, épica #459): referentes
// territoriales (ADR-044), extremo a extremo contra servicios reales:
// - nace VACÍA (R15): GET público responde 200 con lista honesta
// - POST sin sesión → 401; ciudadano → 403 (curaduría institucional, solo admin)
// - POST admin → 201 estado 'propuesto' (R15); idempotencia sha256 → 409
// - anti-PII: alias con email → 400 SIN eco (Ley 25.326/ADR-027)
// - mandato corto → 400; ratificar ciudadano → 403 (la DH ratifica, ADR-031)
// - ratificar admin → estado 'ratificado' + sello referente.ratificado SIN PII;
//   re-ratificar → 409 (acto ya sellado); el mandato jamás se persiste ni responde
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m0-s2-483';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

let server: any;
let base = '';

beforeAll(async () => {
  execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: repoRoot, stdio: 'pipe' });
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
}, 60000);

afterAll(async () => {
  await new Promise((resolve, reject) => {
    server.close((err: any) => {
      if (err) reject(err);
      else resolve(null);
    });
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  });
});

describe.skipIf(!dbUp)('Referentes territoriales (M0-S2 — #483, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let tokenAdmin = '';
  let tokenCiudadano = '';

  async function registrarYLoguear(email: string): Promise<string> {
    const reg = await fetch(base + '/api/auth/register', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email, password: PASSWORD }),
    });
    expect(reg.status, 'register ' + email).toBe(201);
    const login = await fetch(base + '/api/auth/login', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email, password: PASSWORD }),
    });
    expect(login.status, 'login ' + email).toBe(200);
    const { token } = ((await login.json()) as any).data;
    return token as string;
  }

  beforeAll(async () => {
    tokenCiudadano = await registrarYLoguear('m0s2-ciudadano-' + ts + '@test.local');
    const emailAdmin = 'm0s2-admin-' + ts + '@test.local';
    await registrarYLoguear(emailAdmin);
    await prisma.usuarios.update({ where: { email: emailAdmin }, data: { rol: 'admin' } });
    const loginAdmin = await fetch(base + '/api/auth/login', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email: emailAdmin, password: PASSWORD }),
    });
    expect(loginAdmin.status).toBe(200);
    tokenAdmin = ((await loginAdmin.json()) as any).data.token;
  }, 30000);

  it('nace honesto: GET /referentes responde 200 con la lista pública (R15)', async () => {
    const res = await fetch(base + '/api/referentes');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
  });

  it('alta sin sesión → 401; ciudadano → 403 (curaduría institucional, solo admin)', async () => {
    const payload = { nodo_key: 'caucete', alias: 'ref-anon-' + ts, ambito: 'educacion' };
    const anon = await fetch(base + '/api/referentes', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(payload) });
    expect(anon.status).toBe(401);
    const ciu = await fetch(base + '/api/referentes', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenCiudadano }, body: JSON.stringify(payload) });
    expect(ciu.status).toBe(403);
  });

  it('alta admin → 201 estado propuesto (R15); re-post idéntico → 409 (idempotencia sha256)', async () => {
    const payload = { nodo_key: 'caucete', subnodo_key: 'caucete_centro', alias: 'ref-m0s2-' + ts, ambito: 'produccion', descripcion: 'Referente de prueba del slice M0-S2' };
    const res = await fetch(base + '/api/referentes', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenAdmin }, body: JSON.stringify(payload) });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('propuesto');
    const res2 = await fetch(base + '/api/referentes', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenAdmin }, body: JSON.stringify(payload) });
    expect(res2.status).toBe(409);
  });

  it('anti-PII: alias con email → 400 SIN eco del valor (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/referentes', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenAdmin }, body: JSON.stringify({ nodo_key: 'caucete', alias: 'contacto-ejemplo@correo.com', ambito: 'salud' }) });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('contacto-ejemplo@correo.com');
  });

  it('mandato corto → 400; ratificar ciudadano → 403 (la DH ratifica, ADR-031)', async () => {
    const alta = await fetch(base + '/api/referentes', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenAdmin }, body: JSON.stringify({ nodo_key: 'caucete', alias: 'ref-ratif-' + ts, ambito: 'habitat' }) });
    expect(alta.status).toBe(201);
    const id = ((await alta.json()) as any).data.id as string;
    const corto = await fetch(base + '/api/referentes/' + id + '/ratificar', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenAdmin }, body: JSON.stringify({ mandato: 'corto' }) });
    expect(corto.status).toBe(400);
    const ciu = await fetch(base + '/api/referentes/' + id + '/ratificar', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenCiudadano }, body: JSON.stringify({ mandato: 'Resolución DH/2026/' + ts + ' — ratificación de referente' }) });
    expect(ciu.status).toBe(403);
  });

  it('ratificación admin → estado ratificado + sello referente.ratificado SIN PII; re-ratificar → 409; el mandato jamás se persiste ni responde', async () => {
    const MANDATO = 'Resolución DH/2026/' + ts + ' — ratificación de referente territorial (acto institucional)';
    const alta = await fetch(base + '/api/referentes', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenAdmin }, body: JSON.stringify({ nodo_key: 'caucete', alias: 'ref-dh-' + ts, ambito: 'comunicacion' }) });
    expect(alta.status).toBe(201);
    const id = ((await alta.json()) as any).data.id as string;
    const rat = await fetch(base + '/api/referentes/' + id + '/ratificar', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenAdmin }, body: JSON.stringify({ mandato: MANDATO }) });
    expect(rat.status).toBe(200);
    const body = (await rat.json()) as any;
    expect(body.data.estado).toBe('ratificado');
    expect(JSON.stringify(body)).not.toContain(MANDATO);
    const fila = await prisma.referentes.findUnique({ where: { id } });
    expect(fila).not.toBeNull();
    expect((fila as any).estado).toBe('ratificado');
    expect((fila as any).mandato_hash).not.toBeNull();
    expect((fila as any).mandato_hash.length).toBe(32);
    expect(JSON.stringify(fila)).not.toContain(MANDATO);
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'referente.ratificado', payload: { path: ['referente_id'], equals: id } },
    });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain(MANDATO);
    const re = await fetch(base + '/api/referentes/' + id + '/ratificar', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenAdmin }, body: JSON.stringify({ mandato: MANDATO }) });
    expect(re.status).toBe(409);
  });
});
