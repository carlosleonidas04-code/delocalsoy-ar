import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M4-S4 (#488, épica #459): cuidado_vinculos
// (ADR-053), extremo a extremo:
// - POST sin sesión → 401 en las tres escrituras (jamás anónimas)
// - propuesta con oferta/demanda inexistentes → 404; nodos distintos → 400
// - propuesta → 201 'propuesto' + sello social.vinculo_propuesto; re-post → 409
// - DOBLE ACEPTACIÓN BILATERAL REAL: el mismo usuario que propuso → 409
//   (corrige el hallazgo de conexiones M1-S1); otra parte → 200 'activo' con
//   revisión a 30 días + sello social.vinculo_aceptado; re-aceptación → 409
// - evaluación participativa (CDPD art.12): solo vínculo activo → 409 si no;
//   ok → 200 + sello social.vinculo_evaluado + revisión reprogramada;
//   anti-PII → 400 SIN eco (Ley 25.326/ADR-027)
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m4-s4-488';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;
const { seudonimo } = await import('./nucleo/hash.js');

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

describe.skipIf(!dbUp)('Cuidados — vínculos con doble aceptación bilateral (M4-S4 — #488, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let tokenA = '';
  let tokenB = '';

  const idDeToken = (token: string): string =>
    JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8')).sub;

  async function crearCuenta(prefijo: string): Promise<string> {
    const email = prefijo + '-' + ts + '-' + Math.random().toString(36).slice(2, 8) + '@test.local';
    const reg = await fetch(base + '/api/auth/register', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(reg.status, 'register ' + prefijo).toBe(201);
    const login = await fetch(base + '/api/auth/login', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(login.status, 'login ' + prefijo).toBe(200);
    return ((await login.json()) as any).data.token as string;
  }

  async function crearOferta(nodo = 'caucete'): Promise<string> {
    const o = await prisma.cuidado_ofertas.create({
      data: {
        actor_social_id: 'm4s4actor' + ts.toString(36),
        nodo_key: nodo,
        categoria: 'compania_y_participacion',
        modalidad: 'presencial',
        created_by_hash: seudonimo(idDeToken(tokenA)),
        hash: 'm4s4ofertahash-' + ts + '-' + nodo + '-' + Math.random().toString(36).slice(2, 8),
      },
    });
    return o.id;
  }

  async function crearDemanda(nodo = 'caucete'): Promise<string> {
    const d = await prisma.cuidado_demandas.create({
      data: {
        nodo_key: nodo,
        categoria: 'compania_y_participacion',
        consentimiento_confirmado: true,
        created_by_hash: seudonimo(idDeToken(tokenB)),
        hash: 'm4s4demandahash-' + ts + '-' + nodo + '-' + Math.random().toString(36).slice(2, 8),
      },
    });
    return d.id;
  }

  beforeAll(async () => {
    tokenA = await crearCuenta('m4s4-autor');
    tokenB = await crearCuenta('m4s4-otro');
  }, 30000);

  it('escrituras sin sesión → 401 (jamás anónimas)', async () => {
    const r1 = await fetch(base + '/api/cuidados/vinculos', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ oferta_id: 'x'.repeat(25), demanda_id: 'y'.repeat(25) }) });
    expect(r1.status).toBe(401);
    const r2 = await fetch(base + '/api/cuidados/vinculos/noexiste000000000000/aceptacion', { method: 'POST', headers: jsonHeaders, body: '{}' });
    expect(r2.status).toBe(401);
    const r3 = await fetch(base + '/api/cuidados/vinculos/noexiste000000000000/evaluacion', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ evaluacion: 'x' }) });
    expect(r3.status).toBe(401);
  });

  it('propuesta: oferta/demanda inexistentes → 404; nodos distintos → 400', async () => {
    const demanda = await crearDemanda();
    const r404a = await fetch(base + '/api/cuidados/vinculos', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ oferta_id: 'noexiste000000000000', demanda_id: demanda }) });
    expect(r404a.status).toBe(404);
    const oferta = await crearOferta();
    const r404b = await fetch(base + '/api/cuidados/vinculos', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ oferta_id: oferta, demanda_id: 'noexiste000000000000' }) });
    expect(r404b.status).toBe(404);
    const ofertaIglesia = await crearOferta('iglesia');
    const r400 = await fetch(base + '/api/cuidados/vinculos', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ oferta_id: ofertaIglesia, demanda_id: demanda }) });
    expect(r400.status).toBe(400);
  });

  it('propuesta → 201 propuesto + sello; re-post → 409', async () => {
    const oferta = await crearOferta();
    const demanda = await crearDemanda();
    const res = await fetch(base + '/api/cuidados/vinculos', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ oferta_id: oferta, demanda_id: demanda }) });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('propuesto');
    const sello = await prisma.events_raw.findFirst({ where: { type: 'social.vinculo_propuesto', payload: { path: ['vinculo_id'], equals: body.data.id } } });
    expect(sello).not.toBeNull();
    const res2 = await fetch(base + '/api/cuidados/vinculos', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ oferta_id: oferta, demanda_id: demanda }) });
    expect(res2.status).toBe(409);
  });

  it('DOBLE ACEPTACIÓN BILATERAL REAL: el mismo usuario → 409; otra parte → activo con revisión a 30 días + sello', async () => {
    const oferta = await crearOferta();
    const demanda = await crearDemanda();
    const res = await fetch(base + '/api/cuidados/vinculos', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ oferta_id: oferta, demanda_id: demanda }) });
    expect(res.status).toBe(201);
    const id = ((await res.json()) as any).data.id as string;
    const rMismo = await fetch(base + '/api/cuidados/vinculos/' + id + '/aceptacion', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: '{}' });
    expect(rMismo.status).toBe(409);
    const rOk = await fetch(base + '/api/cuidados/vinculos/' + id + '/aceptacion', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB }, body: '{}' });
    expect(rOk.status).toBe(200);
    const body = (await rOk.json()) as any;
    expect(body.data.estado).toBe('activo');
    expect(new Date(body.data.proxima_revision_at).getTime()).toBeGreaterThan(Date.now() + 29 * 24 * 60 * 60 * 1000);
    const sello = await prisma.events_raw.findFirst({ where: { type: 'social.vinculo_aceptado', payload: { path: ['vinculo_id'], equals: id } } });
    expect(sello).not.toBeNull();
    const rRe = await fetch(base + '/api/cuidados/vinculos/' + id + '/aceptacion', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB }, body: '{}' });
    expect(rRe.status).toBe(409);
  });

  it('evaluación participativa: solo vínculo activo → 409 si no; ok → 200 + sello + revisión reprogramada; anti-PII → 400 sin eco', async () => {
    const oferta = await crearOferta();
    const demanda = await crearDemanda();
    const res = await fetch(base + '/api/cuidados/vinculos', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ oferta_id: oferta, demanda_id: demanda }) });
    const id = ((await res.json()) as any).data.id as string;
    const rPropuesto = await fetch(base + '/api/cuidados/vinculos/' + id + '/evaluacion', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB }, body: JSON.stringify({ evaluacion: 'Sin evaluar todavía' }) });
    expect(rPropuesto.status).toBe(409);
    await fetch(base + '/api/cuidados/vinculos/' + id + '/aceptacion', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB }, body: '{}' });
    const rPII = await fetch(base + '/api/cuidados/vinculos/' + id + '/evaluacion', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB }, body: JSON.stringify({ evaluacion: 'escribir a cuidador-ejemplo@correo.com' }) });
    expect(rPII.status).toBe(400);
    expect(JSON.stringify(await rPII.json())).not.toContain('cuidador-ejemplo@correo.com');
    const rOk = await fetch(base + '/api/cuidados/vinculos/' + id + '/evaluacion', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB }, body: JSON.stringify({ evaluacion: 'La persona cuidada evaluó positivamente el acompañamiento' }) });
    expect(rOk.status).toBe(200);
    const body = (await rOk.json()) as any;
    expect(body.data.tiene_evaluacion).toBe(true);
    expect(new Date(body.data.evaluacion_at).getTime()).toBeGreaterThan(Date.now() - 60000);
    expect(new Date(body.data.proxima_revision_at).getTime()).toBeGreaterThan(Date.now() + 29 * 24 * 60 * 60 * 1000);
    const sello = await prisma.events_raw.findFirst({ where: { type: 'social.vinculo_evaluado', payload: { path: ['vinculo_id'], equals: id } } });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain('positivamente el acompañamiento');
  });
});
