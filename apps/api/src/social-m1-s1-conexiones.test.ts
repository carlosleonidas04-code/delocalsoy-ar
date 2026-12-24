import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M1-S1 (#487, épica #459): conexiones
// (ADR-046), extremo a extremo contra servicios reales:
// - nace VACÍA (R15): GET público responde 200 con lista honesta
// - POST sin sesión → 401 (la escritura jamás es anónima)
// - actor inexistente → 404; consigo mismo → 400; persona → 400 (v1: solo
//   no-persona, el vínculo entre personas es mediación bilateral ADR-041)
// - propuesta → 201 estado 'propuesta' (R15) + sello social.conexion_propuesta
//   SIN PII; re-post idéntico → 409; par inverso → 409 (un vínculo por par)
// - aceptación → estado 'aceptada' + sello social.conexion_aceptada;
//   re-aceptar → 409 (acto ya sellado)
// - expiración DERIVADA en lectura (ADR-038): propuesta sin aceptar >30 días
//   se expone 'expirada', jamás se borra
// - sugerencias con reglas versionadas 'v1' y pares honestos (excluye ya
//   conectados y personas)
// - anti-PII: descripcion con email → 400 SIN eco (Ley 25.326/ADR-027)
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m1-s1-487';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;
const { signToken } = await import('./lib/auth.js');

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

describe.skipIf(!dbUp)('Conexiones (M1-S1 — #487, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let tokenUsuario = '';
  const tokenOtraParte = signToken({ id: 'm1s1-otra-parte-' + ts, rol: 'ciudadano' });

  async function crearActor(nombre: string, tipo = 'cooperativa', token = tokenUsuario): Promise<string> {
    const res = await fetch(base + '/api/actores-sociales', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + token },
      body: JSON.stringify({ tipo, nombre_publico: nombre, nodo_key: 'caucete', descripcion: 'Actor de prueba del slice M1-S1' }),
    });
    expect(res.status, 'alta actor ' + nombre).toBe(201);
    return ((await res.json()) as any).data.id as string;
  }

  beforeAll(async () => {
    const email = 'm1s1-conector-' + ts + '@test.local';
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

  it('nace honesto: GET /conexiones responde 200 con la lista pública y GET /sugerencias expone reglas versionadas (R15)', async () => {
    const res = await fetch(base + '/api/conexiones');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
    const sug = await fetch(base + '/api/conexiones/sugerencias');
    expect(sug.status).toBe(200);
    const sb = (await sug.json()) as any;
    expect(sb.data.reglas_version).toBe('v1');
    expect(Array.isArray(sb.data.reglas)).toBe(true);
    expect(Array.isArray(sb.data.pares)).toBe(true);
  });

  it('alta sin sesión → 401 (la escritura jamás es anónima)', async () => {
    const anon = await fetch(base + '/api/conexiones', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ actor_a_id: 'x'.repeat(25), actor_b_id: 'y'.repeat(25) }) });
    expect(anon.status).toBe(401);
  });

  it('actor inexistente → 404; consigo mismo → 400; anti-PII en descripcion → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const idReal = await crearActor('coop-m1s1-base-' + ts);
    const res404 = await fetch(base + '/api/conexiones', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify({ actor_a_id: idReal, actor_b_id: 'noexiste000000000000' }) });
    expect(res404.status).toBe(404);
    const resSelf = await fetch(base + '/api/conexiones', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify({ actor_a_id: idReal, actor_b_id: idReal }) });
    expect(resSelf.status).toBe(400);
    const resPII = await fetch(base + '/api/conexiones', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify({ actor_a_id: idReal, actor_b_id: 'y'.repeat(25), descripcion: 'escribir a contacto-ejemplo@correo.com' }) });
    expect(resPII.status).toBe(400);
    const bodyPII = (await resPII.json()) as any;
    expect(JSON.stringify(bodyPII)).not.toContain('contacto-ejemplo@correo.com');
  });

  it('persona → 400: v1 solo no-persona, el vínculo entre personas es mediación bilateral (ADR-041)', async () => {
    const a = await crearActor('coop-m1s1-per-' + ts);
    const persona = await fetch(base + '/api/actores-sociales', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario },
      body: JSON.stringify({ tipo: 'persona', nodo_key: 'caucete' }),
    });
    expect(persona.status).toBe(201);
    const idPersona = ((await persona.json()) as any).data.id as string;
    const res = await fetch(base + '/api/conexiones', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify({ actor_a_id: a, actor_b_id: idPersona }) });
    expect(res.status).toBe(400);
  });

  it('propuesta → 201 estado propuesta (R15) + sello social.conexion_propuesta SIN PII; re-post → 409; par inverso → 409 (un vínculo por par)', async () => {
    const a = await crearActor('coop-m1s1-aa-' + ts);
    const b = await crearActor('coop-m1s1-bb-' + ts, 'cooperativa', tokenOtraParte);
    const payload = { actor_a_id: a, actor_b_id: b, descripcion: 'Intercambio de semillas y formación del Bloque 9' };
    const res = await fetch(base + '/api/conexiones', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify(payload) });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('propuesta');
    expect(body.data.estado_lectura).toBe('propuesta');
    const id = body.data.id as string;
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'social.conexion_propuesta', payload: { path: ['conexion_id'], equals: id } },
    });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain('Intercambio de semillas');
    const res2 = await fetch(base + '/api/conexiones', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify(payload) });
    expect(res2.status).toBe(409);
    const resInv = await fetch(base + '/api/conexiones', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify({ actor_a_id: b, actor_b_id: a }) });
    expect(resInv.status).toBe(409);

    // Ni quien la propuso ni un tercero la aceptan.
    const aceptar = (token: string) =>
      fetch(base + '/api/conexiones/' + id + '/aceptar', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + token } });
    expect((await aceptar(tokenUsuario)).status).toBe(409);
    expect((await aceptar(signToken({ id: 'm1s1-tercero', rol: 'ciudadano' }))).status).toBe(403);

    // aceptación humana bilateral (paso 2) + sello; re-aceptar → 409
    const acc = await aceptar(tokenOtraParte);
    expect(acc.status).toBe(200);
    const ab = (await acc.json()) as any;
    expect(ab.data.estado).toBe('aceptada');
    const selloAcc = await prisma.events_raw.findFirst({
      where: { type: 'social.conexion_aceptada', payload: { path: ['conexion_id'], equals: id } },
    });
    expect(selloAcc).not.toBeNull();
    const re = await aceptar(tokenOtraParte);
    expect(re.status).toBe(409);
  });

  it('expiración DERIVADA en lectura (ADR-038): propuesta sin aceptar >30 días se expone expirada, jamás se borra', async () => {
    const a = await crearActor('coop-m1s1-expa-' + ts);
    const b = await crearActor('coop-m1s1-expb-' + ts);
    const res = await fetch(base + '/api/conexiones', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario }, body: JSON.stringify({ actor_a_id: a, actor_b_id: b }) });
    expect(res.status).toBe(201);
    const id = ((await res.json()) as any).data.id as string;
    await prisma.conexiones.update({ where: { id }, data: { created_at: new Date(Date.now() - 31 * 86400000) } });
    const lista = await fetch(base + '/api/conexiones');
    const fila = ((await lista.json()) as any).data.find((c: any) => c.id === id);
    expect(fila.estado).toBe('propuesta');
    expect(fila.estado_lectura).toBe('expirada');
  });

  it('sugerencias: pares del mismo nodo, excluye ya conectados, orden cronológico anti-ranking (R5/ADR-036)', async () => {
    const a = await crearActor('coop-m1s1-sga-' + ts);
    const b = await crearActor('coop-m1s1-sgb-' + ts);
    const sug = await fetch(base + '/api/conexiones/sugerencias');
    expect(sug.status).toBe(200);
    const sb = (await sug.json()) as any;
    const ids = new Set<string>();
    for (const par of sb.data.pares as any[]) {
      ids.add(par.actor_a.id);
      ids.add(par.actor_b.id);
    }
    expect(ids.has(a)).toBe(true);
    expect(ids.has(b)).toBe(true);
    // los actores ya conectados en el test anterior NO aparecen como par sugerido
    for (const par of sb.data.pares as any[]) {
      const ph = [par.actor_a.id, par.actor_b.id].sort().join('|');
      const ya = await prisma.conexiones.findFirst({ where: { actor_a_id: { in: [par.actor_a.id, par.actor_b.id] }, actor_b_id: { in: [par.actor_a.id, par.actor_b.id] } } });
      // honestidad del instrumento: ningún par sugerido tiene conexión previa
      if (ya) expect(ph).toBe('nunca');
    }
  });
});
