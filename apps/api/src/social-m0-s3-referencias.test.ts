import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M0-S3 (#484, épica #459): referencias
// externas federadas (ADR-043/047/049), extremo a extremo contra servicios
// reales:
// - nace VACÍA (R15): GET público responde 200 con lista honesta
// - POST sin sesión → 401 (la escritura jamás es anónima); con sesión → 201
//   estado 'unverified' (R15) + sello social.referencia_enlazada SIN PII
// - idempotencia sha256 → 409 (re-post idéntico)
// - anti-PII: descripcion con email → 400 SIN eco (Ley 25.326/ADR-027)
// - guard cor_* → 400: los corredores viven en su dominio, jamás se duplican
// - estado_lectura computado en lectura (ADR-038): 'unverified' con
//   last_checked_at null; 'stale' si verificada hace > 90 días
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m0-s3-484';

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

describe.skipIf(!dbUp)('Referencias externas federadas (M0-S3 — #484, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let tokenUsuario = '';

  beforeAll(async () => {
    const email = 'm0s3-enlazador-' + ts + '@test.local';
    const reg = await fetch(base + '/api/auth/register', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email, password: PASSWORD }),
    });
    expect(reg.status, 'register').toBe(201);
    const login = await fetch(base + '/api/auth/login', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email, password: PASSWORD }),
    });
    expect(login.status, 'login').toBe(200);
    tokenUsuario = ((await login.json()) as any).data.token as string;
  }, 30000);

  it('nace honesto: GET /referencias-externas responde 200 con la lista pública (R15)', async () => {
    const res = await fetch(base + '/api/referencias-externas');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
  });

  it('alta sin sesión → 401 (la escritura jamás es anónima)', async () => {
    const payload = { fuente: 'inaes', referencia_externa: 'INAES-MAT-2026-' + ts };
    const anon = await fetch(base + '/api/referencias-externas', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(payload) });
    expect(anon.status).toBe(401);
  });

  it('alta con sesión → 201 estado unverified (R15) + sello social.referencia_enlazada SIN PII; re-post idéntico → 409 (idempotencia sha256)', async () => {
    const payload = { nodo_key: 'caucete', fuente: 'inaes', referencia_externa: 'INAES-LEG-2026-' + ts, descripcion: 'Legajo INAES de la cooperativa de prueba del slice M0-S3' };
    const res = await fetch(base + '/api/referencias-externas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify(payload) });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('unverified');
    expect(body.data.estado_lectura).toBe('unverified');
    const id = body.data.id as string;
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'social.referencia_enlazada', payload: { path: ['referencia_id'], equals: id } },
    });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain('INAES-LEG-2026-' + ts);
    const res2 = await fetch(base + '/api/referencias-externas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify(payload) });
    expect(res2.status).toBe(409);
  });

  it('anti-PII: descripcion con email → 400 SIN eco del valor (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/referencias-externas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify({ fuente: 'otra', referencia_externa: 'REF-PII-' + ts, descripcion: 'consultar a contacto-ejemplo@correo.com' }) });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('contacto-ejemplo@correo.com');
  });

  it('guard cor_* → 400: los corredores viven en su dominio, jamás se duplican (ADR-047/049)', async () => {
    const res = await fetch(base + '/api/referencias-externas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify({ fuente: 'ign', referencia_externa: 'cor_capital_caucete' }) });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('cor_capital_caucete');
  });

  it('estado_lectura computado en lectura (ADR-038): unverified con last_checked_at null; stale si verificada hace > 90 días', async () => {
    const payload = { nodo_key: 'caucete', fuente: 'economia_social_sj', referencia_externa: 'ESJ-CAT-2026-' + ts, descripcion: 'Entrada del catálogo Dirección de Economía Social SJ (26/10/2026)' };
    const alta = await fetch(base + '/api/referencias-externas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify(payload) });
    expect(alta.status).toBe(201);
    const id = ((await alta.json()) as any).data.id as string;
    const res1 = await fetch(base + '/api/referencias-externas?fuente=economia_social_sj');
    expect(res1.status).toBe(200);
    const b1 = (await res1.json()) as any;
    const fila1 = b1.data.find((r: any) => r.id === id);
    expect(fila1.estado_lectura).toBe('unverified');
    await prisma.referencias_externas.update({ where: { id }, data: { estado: 'verificada', last_checked_at: new Date(Date.now() - 100 * 86400000) } });
    const res2 = await fetch(base + '/api/referencias-externas?fuente=economia_social_sj');
    const b2 = (await res2.json()) as any;
    const fila2 = b2.data.find((r: any) => r.id === id);
    expect(fila2.estado_lectura).toBe('stale');
  });
});
