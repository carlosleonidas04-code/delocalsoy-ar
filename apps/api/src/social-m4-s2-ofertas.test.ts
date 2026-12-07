import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M4-S2 (#489, épica #459): cuidado_ofertas
// federadas (ADR-052/D12), extremo a extremo:
// - nace VACÍA (R15): GET /ofertas responde 200 con lista pública honesta
// - POST sin sesión → 401; actor inexistente → 404; actor persona → 400
//   (la oferta es de organización/cooperativa/institución — ADR-041/052)
// - nodo distinto al del actor → 400; referencia externa inexistente → 400
//   (ENLAZAR, jamás copiar — DL-7/C15)
// - alta → 201 'activa' + sello social.cuidado_oferta_publicada SIN PII;
//   re-post idéntico → 409
// - ficha GET /:id → 200; 404 honesto
// - estado SOLO quien publicó: otra cuenta → 403; 'saturada' → 200 + sello;
//   estado inválido → 400
// - anti-PII: descripcion con email → 400 SIN eco (Ley 25.326/ADR-027)
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m4-s2-489';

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

describe.skipIf(!dbUp)('Cuidados — ofertas federadas (M4-S2 — #489, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let tokenA = '';
  let tokenB = '';

  async function crearCuenta(prefijo: string): Promise<string> {
    const email = prefijo + '-' + ts + '-' + Math.random().toString(36).slice(2, 8) + '@test.local';
    const reg = await fetch(base + '/api/auth/register', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(reg.status, 'register ' + prefijo).toBe(201);
    const login = await fetch(base + '/api/auth/login', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(login.status, 'login ' + prefijo).toBe(200);
    return ((await login.json()) as any).data.token as string;
  }

  async function crearActor(tipo: string): Promise<string> {
    const actor = await prisma.actores_sociales.create({
      data: {
        tipo,
        nodo_key: 'caucete',
        nombre_publico: tipo === 'persona' ? null : 'coop-m4s2-' + ts + '-' + Math.random().toString(36).slice(2, 8),
        descripcion: 'Actor de prueba del slice M4-S2',
        created_by_hash: 'm4s2' + ts.toString(36) + (tipo === 'persona' ? 'p' : 'c'),
        hash: 'm4s2hash-' + ts + '-' + tipo + '-' + Math.random().toString(36).slice(2, 8),
      },
    });
    return actor.id;
  }

  beforeAll(async () => {
    tokenA = await crearCuenta('m4s2-autor');
    tokenB = await crearCuenta('m4s2-otro');
  }, 30000);

  it('nace honesto: GET /ofertas responde 200 con lista pública (R15)', async () => {
    const res = await fetch(base + '/api/cuidados/ofertas');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
  });

  it('alta sin sesión → 401; actor inexistente → 404; actor persona → 400 (ADR-041/052)', async () => {
    const anon = await fetch(base + '/api/cuidados/ofertas', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ actor_social_id: 'x'.repeat(25), nodo_key: 'caucete', categoria: 'compania_y_participacion', modalidad: 'presencial' }) });
    expect(anon.status).toBe(401);
    const res404 = await fetch(base + '/api/cuidados/ofertas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ actor_social_id: 'noexiste000000000000', nodo_key: 'caucete', categoria: 'compania_y_participacion', modalidad: 'presencial' }) });
    expect(res404.status).toBe(404);
    const idPersona = await crearActor('persona');
    const resPersona = await fetch(base + '/api/cuidados/ofertas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ actor_social_id: idPersona, nodo_key: 'caucete', categoria: 'compania_y_participacion', modalidad: 'presencial' }) });
    expect(resPersona.status).toBe(400);
  });

  it('nodo distinto al del actor → 400; referencia externa inexistente → 400 (DL-7/C15)', async () => {
    const actor = await crearActor('cooperativa');
    const resNodo = await fetch(base + '/api/cuidados/ofertas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ actor_social_id: actor, nodo_key: 'capital', categoria: 'compania_y_participacion', modalidad: 'presencial' }) });
    expect(resNodo.status).toBe(400);
    const resRef = await fetch(base + '/api/cuidados/ofertas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ actor_social_id: actor, nodo_key: 'caucete', categoria: 'compania_y_participacion', modalidad: 'presencial', referencia_externa_id: 'noexiste000000000000' }) });
    expect(resRef.status).toBe(400);
  });

  it('alta → 201 activa + sello SIN PII; re-post idéntico → 409; ficha y 404 honesto', async () => {
    const actor = await crearActor('cooperativa');
    const payload = { actor_social_id: actor, nodo_key: 'caucete', categoria: 'apoyo_educativo', modalidad: 'presencial', cupo_declarado: 8, formacion_acreditada: true, formacion_fuente: 'Taller comunitario declarado', descripcion: 'Oferta de prueba del slice M4-S2' };
    const res = await fetch(base + '/api/cuidados/ofertas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify(payload) });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('activa');
    const id = body.data.id as string;
    const sello = await prisma.events_raw.findFirst({ where: { type: 'social.cuidado_oferta_publicada', payload: { path: ['oferta_id'], equals: id } } });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain('Oferta de prueba');
    const res2 = await fetch(base + '/api/cuidados/ofertas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify(payload) });
    expect(res2.status).toBe(409);
    const ficha = await fetch(base + '/api/cuidados/ofertas/' + id);
    expect(ficha.status).toBe(200);
    expect(((await ficha.json()) as any).data.categoria).toBe('apoyo_educativo');
    const f404 = await fetch(base + '/api/cuidados/ofertas/noexiste000000000000');
    expect(f404.status).toBe(404);
    const lista = await fetch(base + '/api/cuidados/ofertas');
    expect(((await lista.json()) as any).data.some((o: any) => o.id === id)).toBe(true);
  });

  it('estado SOLO quien publicó: otra cuenta → 403; autor → 200 saturada + sello; estado inválido → 400', async () => {
    const actor = await crearActor('cooperativa');
    const res = await fetch(base + '/api/cuidados/ofertas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ actor_social_id: actor, nodo_key: 'caucete', categoria: 'tareas_del_hogar', modalidad: 'domiciliaria' }) });
    expect(res.status).toBe(201);
    const id = ((await res.json()) as any).data.id as string;
    const res403 = await fetch(base + '/api/cuidados/ofertas/' + id + '/estado', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB }, body: JSON.stringify({ estado: 'saturada' }) });
    expect(res403.status).toBe(403);
    const res400 = await fetch(base + '/api/cuidados/ofertas/' + id + '/estado', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ estado: 'cerrada' }) });
    expect(res400.status).toBe(400);
    const resOk = await fetch(base + '/api/cuidados/ofertas/' + id + '/estado', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ estado: 'saturada' }) });
    expect(resOk.status).toBe(200);
    expect(((await resOk.json()) as any).data.estado).toBe('saturada');
    const sello = await prisma.events_raw.findFirst({ where: { type: 'social.cuidado_oferta_estado', payload: { path: ['oferta_id'], equals: id } } });
    expect(sello).not.toBeNull();
  });

  it('anti-PII: descripcion con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const actor = await crearActor('cooperativa');
    const res = await fetch(base + '/api/cuidados/ofertas', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA }, body: JSON.stringify({ actor_social_id: actor, nodo_key: 'caucete', categoria: 'compania_y_participacion', modalidad: 'remota', descripcion: 'escribir a contacto-ejemplo@correo.com' }) });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('contacto-ejemplo@correo.com');
  });
});
