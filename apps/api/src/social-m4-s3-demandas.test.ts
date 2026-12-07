import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M4-S3 (#490, épica #459): cuidado_demandas
// (ADR-051/D11, CDPD art.12), extremo a extremo:
// - POST sin sesión → 401 (la escritura jamás es anónima)
// - consentimiento_confirmado false/ausente → 400 (literal true, CDPD art.12)
// - alta → 201 + sello social.cuidado_demanda_declarada SIN PII; re-post → 409
// - anti-PII: descripcion con email → 400 SIN eco (Ley 25.326/ADR-027)
// - JAMÁS listado individual: GET /demandas NO existe (visibilidad restringida)
// - agregado k-anónimo (ADR-069): k<5 → suficiente:false sin parciales (honesto);
//   k≥5 → por_categoria y por_nodo
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m4-s3-490';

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

describe.skipIf(!dbUp)('Cuidados — demandas con consentimiento CDPD (M4-S3 — #490, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let token = '';

  beforeAll(async () => {
    const email = 'm4s3-' + ts + '-' + Math.random().toString(36).slice(2, 8) + '@test.local';
    const reg = await fetch(base + '/api/auth/register', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(reg.status, 'register m4s3').toBe(201);
    const login = await fetch(base + '/api/auth/login', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(login.status, 'login m4s3').toBe(200);
    token = ((await login.json()) as any).data.token as string;
  }, 30000);

  it('escritura sin sesión → 401 (jamás anónima)', async () => {
    const res = await fetch(base + '/api/cuidados/demandas', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ nodo_key: 'caucete', categoria: 'compania_y_participacion', consentimiento_confirmado: true }) });
    expect(res.status).toBe(401);
  });

  it('consentimiento_confirmado false/ausente → 400 (CDPD art.12: literal true)', async () => {
    const rFalse = await fetch(base + '/api/cuidados/demandas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + token }, body: JSON.stringify({ nodo_key: 'caucete', categoria: 'compania_y_participacion', consentimiento_confirmado: false }) });
    expect(rFalse.status).toBe(400);
    const rSin = await fetch(base + '/api/cuidados/demandas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + token }, body: JSON.stringify({ nodo_key: 'caucete', categoria: 'compania_y_participacion' }) });
    expect(rSin.status).toBe(400);
  });

  it('alta → 201 + sello SIN PII; re-post idéntico → 409', async () => {
    const payload = { nodo_key: 'caucete', categoria: 'compania_y_participacion', modalidad: 'presencial', consentimiento_confirmado: true, descripcion: 'Declaración de prueba del slice M4-S3' };
    const res = await fetch(base + '/api/cuidados/demandas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + token }, body: JSON.stringify(payload) });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.consentimiento_confirmado).toBe(true);
    const sello = await prisma.events_raw.findFirst({ where: { type: 'social.cuidado_demanda_declarada', payload: { path: ['demanda_id'], equals: body.data.id } } });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain('Declaración de prueba');
    const res2 = await fetch(base + '/api/cuidados/demandas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + token }, body: JSON.stringify(payload) });
    expect(res2.status).toBe(409);
  });

  it('anti-PII: descripcion con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/cuidados/demandas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + token }, body: JSON.stringify({ nodo_key: 'caucete', categoria: 'tramites_digitales', consentimiento_confirmado: true, descripcion: 'avisar a persona-ejemplo@correo.com' }) });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('persona-ejemplo@correo.com');
  });

  it('JAMÁS listado individual: GET /demandas NO existe (visibilidad restringida, CDPD art.12)', async () => {
    const res = await fetch(base + '/api/cuidados/demandas');
    expect(res.status).toBe(404);
  });

  it('agregado k-anónimo (ADR-069): k<5 → suficiente:false SIN parciales (honesto R15)', async () => {
    const res = await fetch(base + '/api/cuidados/demandas/agregado?categoria=transporte_acompanado&nodo=iglesia');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.suficiente).toBe(false);
    expect(body.data.por_categoria).toEqual([]);
    expect(body.data.por_nodo).toEqual([]);
  });

  it('agregado k-anónimo (ADR-069): k≥5 → por_categoria y por_nodo', async () => {
    for (let i = 0; i < 5; i++) {
      await prisma.cuidado_demandas.create({
        data: {
          nodo_key: 'caucete',
          categoria: 'apoyo_educativo',
          modalidad: 'presencial',
          consentimiento_confirmado: true,
          created_by_hash: 'm4s3' + ts.toString(36) + i,
          hash: 'm4s3hash-' + ts + '-' + i + '-' + Math.random().toString(36).slice(2, 8),
        },
      });
    }
    const res = await fetch(base + '/api/cuidados/demandas/agregado?categoria=apoyo_educativo');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.suficiente).toBe(true);
    expect(body.data.k).toBeGreaterThanOrEqual(5);
    const fila = body.data.por_categoria.find((g: any) => g.categoria === 'apoyo_educativo');
    expect(fila.count).toBeGreaterThanOrEqual(5);
    expect(body.data.por_nodo.some((g: any) => g.nodo_key === 'caucete')).toBe(true);
  });
});
