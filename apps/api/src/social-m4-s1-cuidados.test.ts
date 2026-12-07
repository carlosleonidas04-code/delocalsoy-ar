import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M4-S1 (#491, épica #459): dominio cuidados
// + perfil funcional SIN diagnóstico (ADR-050/051), extremo a extremo:
// - nace VACÍA (R15): GET /perfil/agregado responde 200 con listas honestas
// - POST sin sesión → 401 (la escritura jamás es anónima)
// - .strict(): campo ajeno 'diagnostico' → 400 — el perfil jamás lleva
//   diagnóstico ni datos de salud (Ley 25.326)
// - categoría fuera del enum → 400
// - alta → 201 'activo' + sello social.perfil_cuidados_declarado SIN PII;
//   re-post idéntico → 409
// - anti-PII: descripcion con email → 400 SIN eco (Ley 25.326/ADR-027)
// - gate k≥5 (ADR-069): categoría con 4 perfiles NO se publica y queda
//   declarada en insuficiente_datos (null ≠ 0)
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m4-s1-491';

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

describe.skipIf(!dbUp)('Cuidados — perfil funcional sin diagnóstico (M4-S1 — #491, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let tokenUsuario = '';

  beforeAll(async () => {
    const email = 'm4s1-perfil-' + ts + '@test.local';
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

  it('nace honesto: GET /perfil/agregado responde 200 con listas declaradas (R15)', async () => {
    const res = await fetch(base + '/api/cuidados/perfil/agregado');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(typeof body.data.total).toBe('number');
    expect(Array.isArray(body.data.por_categoria)).toBe(true);
    expect(typeof body.data.insuficiente_datos).toBe('number');
  });

  it('alta sin sesión → 401 (la escritura jamás es anónima)', async () => {
    const anon = await fetch(base + '/api/cuidados/perfil', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', categorias_apoyo: ['compania_y_participacion'] }),
    });
    expect(anon.status).toBe(401);
  });

  it('.strict(): campo diagnóstico → 400 (ADR-051, Ley 25.326); categoría fuera del enum → 400', async () => {
    const res = await fetch(base + '/api/cuidados/perfil', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario },
      body: JSON.stringify({ nodo_key: 'caucete', categorias_apoyo: ['compania_y_participacion'], diagnostico: 'no corresponde' }),
    });
    expect(res.status).toBe(400);
    const resCat = await fetch(base + '/api/cuidados/perfil', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario },
      body: JSON.stringify({ nodo_key: 'caucete', categorias_apoyo: ['categoria_inexistente'] }),
    });
    expect(resCat.status).toBe(400);
  });

  it('alta → 201 activo + sello social.perfil_cuidados_declarado SIN PII; re-post idéntico → 409', async () => {
    const payload = { nodo_key: 'caucete', categorias_apoyo: ['movilidad_desplazamientos', 'tareas_del_hogar'], descripcion: 'Perfil de prueba del slice M4-S1' };
    const res = await fetch(base + '/api/cuidados/perfil', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario },
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('activo');
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'social.perfil_cuidados_declarado', payload: { path: ['perfil_id'], equals: body.data.id } },
    });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain('Perfil de prueba');
    const res2 = await fetch(base + '/api/cuidados/perfil', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario },
      body: JSON.stringify(payload),
    });
    expect(res2.status).toBe(409);
  });

  it('anti-PII: descripcion con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/cuidados/perfil', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario },
      body: JSON.stringify({ nodo_key: 'caucete', categorias_apoyo: ['compania_y_participacion'], descripcion: 'escribir a contacto-ejemplo@correo.com' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('contacto-ejemplo@correo.com');
  });

  it('gate k≥5 (ADR-069): categoría con 4 perfiles NO se publica y queda en insuficiente_datos (null ≠ 0)', async () => {
    for (let i = 0; i < 4; i++) {
      const res = await fetch(base + '/api/cuidados/perfil', {
        method: 'POST',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenUsuario },
        body: JSON.stringify({ nodo_key: 'caucete', subnodo_key: 'sj_caucete_zona_m4s1', categorias_apoyo: ['cuidado_de_ninos'], descripcion: 'perfil gate ' + i + ' ' + ts }),
      });
      expect(res.status, 'alta gate ' + i).toBe(201);
    }
    const agg = await fetch(base + '/api/cuidados/perfil/agregado');
    const body = (await agg.json()) as any;
    expect(body.data.por_categoria.find((c: any) => c.categoria === 'cuidado_de_ninos')).toBeUndefined();
    expect(body.data.insuficiente_datos).toBeGreaterThanOrEqual(1);
  });
});
