import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M0-S1 (#482, épica #459): actores_sociales
// (ADR-041) + hogares sin geometría exacta (ADR-042), extremo a extremo
// contra servicios reales (PostgreSQL/PostGIS):
// - lectura pública honesta: la tabla nace VACÍA (R15); el agregado declara
//   insuficiente_datos debajo del gate k≥5 (ADR-069) — jamás 0 maquillado
// - alta sin sesión → 401; con sesión → 201 + sello; idempotencia sha256 → 409
// - ADR-041: persona con nombre_publico → 400 (persona = pseudónimo)
// - ADR-042: hogares con lat → 400 (sin geometría exacta jamás)
// - anti-PII (Ley 25.326/ADR-027): descripcion con email → 400 sin eco
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m0-s1-482';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const dbUp = await prisma
  .$queryRaw\`SELECT 1\`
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

describe.skipIf(!dbUp)('Actores sociales y hogares (M0-S1 — #482, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let ciudadanoToken = '';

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
    ciudadanoToken = await registrarYLoguear(\`m0s1-ciudadano-\${ts}@test.local\`);
  }, 30000);

  it('nace honesto: GET /actores-sociales responde con la tabla pública (R15)', async () => {
    const res = await fetch(base + '/api/actores-sociales');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
  });

  it('alta sin sesión → 401 (la escritura requiere identidad, jamás anónima)', async () => {
    const res = await fetch(base + '/api/actores-sociales', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ tipo: 'cooperativa', nombre_publico: 'Coop Anónima ' + ts, nodo_key: 'caucete' }),
    });
    expect(res.status).toBe(401);
  });

  it('alta de cooperativa con sesión → 201 + sello; re-post idéntico → 409 (idempotencia sha256)', async () => {
    const payload = { tipo: 'cooperativa', nombre_publico: 'Cooperativa M0S1 ' + ts, nodo_key: 'caucete', descripcion: 'Cooperativa de prueba del slice M0-S1' };
    const res = await fetch(base + '/api/actores-sociales', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + ciudadanoToken },
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.verificacion).toBe('declarado');
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'social.actor_declarado', payload: { path: ['actor_id'], equals: body.data.id } },
    });
    expect(sello).not.toBeNull();
    const res2 = await fetch(base + '/api/actores-sociales', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + ciudadanoToken },
      body: JSON.stringify(payload),
    });
    expect(res2.status).toBe(409);
  });

  it('ADR-041: persona con nombre_publico → 400 (persona = pseudónimo, jamás nombre público)', async () => {
    const res = await fetch(base + '/api/actores-sociales', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + ciudadanoToken },
      body: JSON.stringify({ tipo: 'persona', nombre_publico: 'Nombre Apellido', nodo_key: 'caucete' }),
    });
    expect(res.status).toBe(400);
  });

  it('anti-PII: descripcion con email → 400 SIN eco del valor (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/actores-sociales', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + ciudadanoToken },
      body: JSON.stringify({ tipo: 'organizacion', nombre_publico: 'Org PII ' + ts, nodo_key: 'caucete', descripcion: 'Escribinos a secretaria-ejemplo@correo.com' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('secretaria-ejemplo@correo.com');
  });

  it('ADR-042: hogar con lat → 400 (hogares sin geometría exacta jamás)', async () => {
    const res = await fetch(base + '/api/hogares', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + ciudadanoToken },
      body: JSON.stringify({ nodo_key: 'caucete', subnodo_key: 'caucete_centro', lat: -31.52, lng: -68.32 }),
    });
    expect(res.status).toBe(400);
  });

  it('hogar textual OK → 201; agregado k-anónimo: subnodo bajo el gate NO se publica (ADR-069)', async () => {
    const res = await fetch(base + '/api/hogares', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + ciudadanoToken },
      body: JSON.stringify({ nodo_key: 'caucete', subnodo_key: 'caucete_centro', ubicacion_referencia: 'zona centro ' + ts }),
    });
    expect(res.status).toBe(201);
    const agg = await fetch(base + '/api/hogares/agregado');
    expect(agg.status).toBe(200);
    const body = (await agg.json()) as any;
    expect(body.success).toBe(true);
    expect(typeof body.data.total).toBe('number');
    const fila = (body.data.por_subnodo as any[]).find((f) => f.subnodo_key === 'caucete_centro');
    // 1 hogar < gate k=5 → la fila NO se publica (insuficiente_datos, nunca 0 maquillado)
    expect(fila).toBeUndefined();
    expect(body.data.insuficiente_datos).toBeGreaterThanOrEqual(1);
  });

  it('404 honesto sin eco: GET /actores-sociales/:id inexistente', async () => {
    const res = await fetch(base + '/api/actores-sociales/no-existe-' + ts);
    expect(res.status).toBe(404);
  });
});
