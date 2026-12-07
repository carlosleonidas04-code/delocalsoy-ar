import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M5-S3 (#500, épica #459): taller_transito
// (ADR-060), extremo a extremo:
// - nace VACÍA (R15): catálogo y cobertura honestos
// - alta sin sesión → 401 (la escritura jamás es anónima)
// - actor de tipo persona → 400 (el taller es de organización — ADR-041)
// - alta → 201 'en_taller' con 'sin_plan_transito' VISIBLE (R15);
//   re-post idéntico → 409 (idempotencia)
// - anti-PII: nombre con email → 400 SIN eco (Ley 25.326/ADR-027)
// - plan: solo quien publicó (403 si no) + sello taller_transito.plan_declarado
// - matriz cerrada: salto en_taller→insercion_inclusiva → 409; avance → 200
// - catálogo público sin created_by_hash; cobertura «X de N» honesta
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m5-s3-500';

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

describe.skipIf(!dbUp)('Taller de tránsito — ciclo Ley 26.816 (M5-S3 — #500, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let tokenA = '';
  let tokenB = '';
  let actorId = '';

  beforeAll(async () => {
    for (const [idx, setter] of [
      [0, (t: string) => (tokenA = t)],
      [1, (t: string) => (tokenB = t)],
    ] as const) {
      const email = 'm5s3-taller-' + idx + '-' + ts + '@test.local';
      const reg = await fetch(base + '/api/auth/register', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(reg.status, 'register ' + idx).toBe(201);
      const login = await fetch(base + '/api/auth/login', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(login.status, 'login ' + idx).toBe(200);
      setter(((await login.json()) as any).data.token as string);
    }
    // actor social NO persona (cooperativa) para los talleres
    const actor = await fetch(base + '/api/actores-sociales', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ tipo: 'cooperativa', nombre_publico: 'Cooperativa Taller Tránsito ' + ts, nodo_key: 'caucete' }),
    });
    expect(actor.status, 'alta actor').toBe(201);
    actorId = ((await actor.json()) as any).data.id as string;
  }, 60000);

  it('nace honesto: catálogo y cobertura responden 200 con listas declaradas (R15)', async () => {
    const lista = await fetch(base + '/api/talleres-transito/talleres');
    expect(lista.status).toBe(200);
    const cob = await fetch(base + '/api/talleres-transito/talleres/cobertura');
    expect(cob.status).toBe(200);
    const body = (await cob.json()) as any;
    expect(typeof body.data.total).toBe('number');
    expect(typeof body.data.con_plan).toBe('number');
    expect(typeof body.data.sin_plan_transito).toBe('number');
    expect(Array.isArray(body.data.por_nodo)).toBe(true);
  });

  it('alta sin sesión → 401 (la escritura jamás es anónima)', async () => {
    const anon = await fetch(base + '/api/talleres-transito/talleres', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ actor_social_id: actorId, nodo_key: 'caucete', nombre: 'Taller anónimo ' + ts }),
    });
    expect(anon.status).toBe(401);
  });

  it('actor persona → 400 (ADR-041); actor inexistente → 404', async () => {
    // actor persona: el contrato exige que persona NO lleve nombre_publico
    const persona = await fetch(base + '/api/actores-sociales', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ tipo: 'persona', nodo_key: 'caucete' }),
    });
    expect(persona.status).toBe(201);
    const personaId = ((await persona.json()) as any).data.id as string;
    const resPersona = await fetch(base + '/api/talleres-transito/talleres', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ actor_social_id: personaId, nodo_key: 'caucete', nombre: 'Taller con persona ' + ts }),
    });
    expect(resPersona.status).toBe(400);
    const res404 = await fetch(base + '/api/talleres-transito/talleres', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ actor_social_id: 'noexiste000000000000000', nodo_key: 'caucete', nombre: 'Taller fantasma ' + ts }),
    });
    expect(res404.status).toBe(404);
  });

  it('alta → 201 en_taller + sin_plan_transito VISIBLE + sello; re-post → 409 (idempotencia)', async () => {
    const payload = { actor_social_id: actorId, nodo_key: 'caucete', nombre: 'Taller de Panificación ' + ts, descripcion: 'Taller de prueba del slice M5-S3' };
    const res = await fetch(base + '/api/talleres-transito/talleres', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('en_taller');
    expect(body.data.plan_estado).toBe('sin_plan_transito'); // visible, jamás maquillado (R15)
    expect(body.data.plan).toBeNull();

    const sello = await prisma.events_raw.findFirst({
      where: { type: 'taller_transito.alta', payload: { path: ['taller_id'], equals: body.data.id } },
    });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain('Taller de Panificación');

    const res2 = await fetch(base + '/api/talleres-transito/talleres', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify(payload),
    });
    expect(res2.status).toBe(409);
  });

  it('anti-PII: nombre con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/talleres-transito/talleres', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ actor_social_id: actorId, nodo_key: 'caucete', nombre: 'inscripciones@taller-ejemplo.com' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('inscripciones@taller-ejemplo.com');
  });

  it('plan: solo quien publicó (403 si no) → declarado + sello; sin_plan_transito desaparece para ESE taller', async () => {
    // taller del usuario A
    const alta = await fetch(base + '/api/talleres-transito/talleres', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ actor_social_id: actorId, nodo_key: 'caucete', subnodo_key: 'sj_caucete_zona_m5s3', nombre: 'Taller de Jardinería ' + ts }),
    });
    expect(alta.status).toBe(201);
    const tallerId = ((await alta.json()) as any).data.id as string;

    const ajeno = await fetch(base + '/api/talleres-transito/talleres/' + tallerId + '/plan', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB },
      body: JSON.stringify({ plan: 'Plan declarado por alguien que no publicó el taller' }),
    });
    expect(ajeno.status).toBe(403);

    const ok = await fetch(base + '/api/talleres-transito/talleres/' + tallerId + '/plan', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ plan: 'Etapa 1: oficio en taller; Etapa 2: práctica supervisada; Etapa 3: inserción en cooperativa' }),
    });
    expect(ok.status).toBe(200);
    const body = (await ok.json()) as any;
    expect(body.data.plan_estado).toBe('declarado');

    const sello = await prisma.events_raw.findFirst({
      where: { type: 'taller_transito.plan_declarado', payload: { path: ['taller_id'], equals: tallerId } },
    });
    expect(sello).not.toBeNull();

    // un segundo taller SIN plan queda declarado honestamente en la cobertura
    const cob = await fetch(base + '/api/talleres-transito/talleres/cobertura');
    const cobBody = (await cob.json()) as any;
    expect(cobBody.data.sin_plan_transito).toBeGreaterThanOrEqual(1);
  });

  it('matriz cerrada: salto → 409; avance en dos pasos → 200; sello de estado; ajeno → 403', async () => {
    const alta = await fetch(base + '/api/talleres-transito/talleres', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ actor_social_id: actorId, nodo_key: 'caucete', subnodo_key: 'sj_caucete_zona_m5s3', nombre: 'Taller de Carpintería ' + ts }),
    });
    expect(alta.status).toBe(201);
    const tallerId = ((await alta.json()) as any).data.id as string;

    const salto = await fetch(base + '/api/talleres-transito/talleres/' + tallerId + '/estado', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ estado: 'insercion_inclusiva' }),
    });
    expect(salto.status).toBe(409); // en_taller → insercion_inclusiva no existe en la matriz

    const ajeno = await fetch(base + '/api/talleres-transito/talleres/' + tallerId + '/estado', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB },
      body: JSON.stringify({ estado: 'en_transito' }),
    });
    expect(ajeno.status).toBe(403);

    const paso1 = await fetch(base + '/api/talleres-transito/talleres/' + tallerId + '/estado', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ estado: 'en_transito' }),
    });
    expect(paso1.status).toBe(200);
    expect(((await paso1.json()) as any).data.estado).toBe('en_transito');

    const paso2 = await fetch(base + '/api/talleres-transito/talleres/' + tallerId + '/estado', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ estado: 'insercion_inclusiva' }),
    });
    expect(paso2.status).toBe(200);
    expect(((await paso2.json()) as any).data.estado).toBe('insercion_inclusiva');

    const sello = await prisma.events_raw.findFirst({
      where: { type: 'taller_transito.estado', payload: { path: ['taller_id'], equals: tallerId } },
    });
    expect(sello).not.toBeNull();
  });

  it('catálogo público jamás expone created_by_hash; cobertura «X de N» honesta', async () => {
    const lista = await fetch(base + '/api/talleres-transito/talleres');
    expect(lista.status).toBe(200);
    const raw = JSON.stringify(await lista.json());
    expect(raw).not.toContain('created_by_hash');

    const cob = await fetch(base + '/api/talleres-transito/talleres/cobertura');
    const body = (await cob.json()) as any;
    expect(body.data.con_plan + body.data.sin_plan_transito).toBe(body.data.total);
  });
});
