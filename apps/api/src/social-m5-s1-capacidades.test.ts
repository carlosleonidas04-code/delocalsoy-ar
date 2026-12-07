import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M5-S1 (#499, épica #459): dominio capacidades
// + perfiles de fortalezas (ADR-058), extremo a extremo:
// - nace VACÍA (R15): GET /agregado responde 200 con listas honestas
// - POST sin sesión → 401 (la escritura jamás es anónima)
// - .strict(): campo 'limitaciones' / 'cud' / 'diagnostico' → 400 — el perfil
//   jamás lleva limitaciones ni CUD como campo (Ley 25.326 / ADR-058)
// - fortaleza fuera del enum → 400
// - alta → 201 + sello capacidades.perfil_declarado SIN PII; segundo perfil
//   de la misma persona → 409 (un perfil por persona)
// - anti-PII: descripcion con email → 400 SIN eco (Ley 25.326/ADR-027)
// - PATCH: la visibilidad de los ajustes la controla la persona (nunca
//   default público) + sello capacidades.perfil_actualizado
// - CUD opt-in: enlace de referencia PROPIA → 200; ajena → 403; inexistente
//   → 404; el agregado jamás menciona el CUD (federación D3/C15, DL-7)
// - gate k≥5 (ADR-069): fortaleza con 4 perfiles NO se publica y queda
//   declarada en insuficiente_datos; con 5 se publica (null ≠ 0)
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m5-s1-499';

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

describe.skipIf(!dbUp)('Capacidades — perfiles de fortalezas (M5-S1 — #499, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = [];

  async function registrar(i: number): Promise<string> {
    const email = 'm5s1-cap-' + i + '-' + ts + '@test.local';
    const reg = await fetch(base + '/api/auth/register', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email, password: PASSWORD }),
    });
    expect(reg.status, 'register ' + i).toBe(201);
    const login = await fetch(base + '/api/auth/login', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email, password: PASSWORD }),
    });
    expect(login.status, 'login ' + i).toBe(200);
    return ((await login.json()) as any).data.token as string;
  }

  beforeAll(async () => {
    for (let i = 0; i < 6; i++) tokens.push(await registrar(i));
  }, 60000);

  const auth = (i: number) => ({ ...jsonHeaders, authorization: 'Bearer ' + tokens[i] });

  it('nace honesto: GET /agregado responde 200 con listas declaradas (R15)', async () => {
    const res = await fetch(base + '/api/capacidades/agregado');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(typeof body.data.total).toBe('number');
    expect(Array.isArray(body.data.por_fortaleza)).toBe(true);
    expect(typeof body.data.insuficiente_datos).toBe('number');
  });

  it('alta sin sesión → 401 (la escritura jamás es anónima)', async () => {
    const anon = await fetch(base + '/api/capacidades/perfil', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', fortalezas: ['cocina_y_alimentos'] }),
    });
    expect(anon.status).toBe(401);
  });

  it('.strict(): limitaciones/cud/diagnostico → 400 (ADR-058, Ley 25.326); fortaleza fuera del enum → 400', async () => {
    for (const campoAjeno of ['limitaciones', 'cud', 'diagnostico']) {
      const res = await fetch(base + '/api/capacidades/perfil', {
        method: 'POST',
        headers: auth(0),
        body: JSON.stringify({ nodo_key: 'caucete', fortalezas: ['cocina_y_alimentos'], [campoAjeno]: 'no corresponde' }),
      });
      expect(res.status, 'campo ajeno ' + campoAjeno).toBe(400);
    }
    const resEnum = await fetch(base + '/api/capacidades/perfil', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', fortalezas: ['fortaleza_inexistente'] }),
    });
    expect(resEnum.status).toBe(400);
  });

  it('alta → 201 + sello capacidades.perfil_declarado SIN PII; segundo perfil → 409; GET /perfil/mi; sin perfil → 404 honesto', async () => {
    // 404 honesto ANTES de declarar (usuario 5 aún sin perfil)
    const sinPerfil = await fetch(base + '/api/capacidades/perfil/mi', { headers: auth(5) });
    expect(sinPerfil.status).toBe(404);

    const payload = { nodo_key: 'caucete', fortalezas: ['oficios_y_manuales', 'cocina_y_alimentos'], ajustes_preferidos: ['apoyo_educativo', 'tramites_digitales'], descripcion: 'Perfil de prueba del slice M5-S1' };
    const res = await fetch(base + '/api/capacidades/perfil', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('activo');
    expect(body.data.visibilidad_ajustes).toBe('privado'); // NUNCA default público (ADR-058)
    expect(body.data.cud_enlazado).toBe(false);

    const sello = await prisma.events_raw.findFirst({
      where: { type: 'capacidades.perfil_declarado', payload: { path: ['perfil_id'], equals: body.data.id } },
    });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain('Perfil de prueba');

    const res2 = await fetch(base + '/api/capacidades/perfil', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', fortalezas: ['arte_y_cultura'] }),
    });
    expect(res2.status).toBe(409);

    const mi = await fetch(base + '/api/capacidades/perfil/mi', { headers: auth(0) });
    expect(mi.status).toBe(200);
    const miBody = (await mi.json()) as any;
    expect(miBody.data.fortalezas).toContain('oficios_y_manuales');
    expect(miBody.data.ajustes_preferidos).toContain('tramites_digitales');
  });

  it('anti-PII: descripcion con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/capacidades/perfil', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', fortalezas: ['arte_y_cultura'], descripcion: 'escribir a contacto-ejemplo@correo.com' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('contacto-ejemplo@correo.com');
  });

  it('PATCH: la visibilidad la controla la persona + sello capacidades.perfil_actualizado; sin campos → 400', async () => {
    const vacio = await fetch(base + '/api/capacidades/perfil', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({}),
    });
    expect(vacio.status).toBe(400);

    const res = await fetch(base + '/api/capacidades/perfil', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ visibilidad_ajustes: 'subnodo' }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.visibilidad_ajustes).toBe('subnodo');

    const sello = await prisma.events_raw.findFirst({
      where: { type: 'capacidades.perfil_actualizado', payload: { path: ['perfil_id'], equals: body.data.id } },
    });
    expect(sello).not.toBeNull();
  });

  it('gate k≥5 (ADR-069): fortaleza con 4 perfiles NO se publica; con 5 se publica (null ≠ 0)', async () => {
    for (let i = 1; i <= 4; i++) {
      const res = await fetch(base + '/api/capacidades/perfil', {
        method: 'POST',
        headers: auth(i),
        body: JSON.stringify({ nodo_key: 'caucete', subnodo_key: 'sj_caucete_zona_m5s1', fortalezas: ['huerta_y_ambiente'], descripcion: 'perfil gate ' + i + ' ' + ts }),
      });
      expect(res.status, 'alta gate ' + i).toBe(201);
    }
    const agg4 = await fetch(base + '/api/capacidades/agregado');
    const body4 = (await agg4.json()) as any;
    expect(body4.data.por_fortaleza.find((f: any) => f.fortaleza === 'huerta_y_ambiente')).toBeUndefined();
    expect(body4.data.insuficiente_datos).toBeGreaterThanOrEqual(1);

    const res5 = await fetch(base + '/api/capacidades/perfil', {
      method: 'POST',
      headers: auth(5),
      body: JSON.stringify({ nodo_key: 'caucete', subnodo_key: 'sj_caucete_zona_m5s1', fortalezas: ['huerta_y_ambiente'], descripcion: 'perfil gate 5 ' + ts }),
    });
    expect(res5.status).toBe(201);

    const agg5 = await fetch(base + '/api/capacidades/agregado');
    const body5 = (await agg5.json()) as any;
    const fila = body5.data.por_fortaleza.find((f: any) => f.fortaleza === 'huerta_y_ambiente');
    expect(fila).toBeDefined();
    expect(fila.perfiles).toBe(5);
    // orden alfabético anti-ranking (R5/ADR-036)
    const nombres = body5.data.por_fortaleza.map((f: any) => f.fortaleza);
    expect([...nombres].sort()).toEqual(nombres);
    // el agregado jamás menciona ajustes ni CUD (Ley 25.326)
    expect(JSON.stringify(body5)).not.toContain('cud');
    expect(JSON.stringify(body5)).not.toContain('ajustes');
  });

  it('CUD opt-in: enlace de referencia PROPIA → 200 + sello; ajena → 403; inexistente → 404 (federación D3/C15, DL-7)', async () => {
    // usuario 0 crea su propia referencia externa (opt-in)
    const ref = await fetch(base + '/api/referencias-externas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ fuente: 'otra', referencia_externa: 'https://verificacion-cud.ejemplo/' + ts, descripcion: 'referencia de verificación CUD opt-in del slice M5-S1' }),
    });
    expect(ref.status).toBe(201);
    const refId = ((await ref.json()) as any).data.id as string;

    // otra persona (usuario 1, con perfil propio) intenta enlazar la referencia ajena → 403
    const ajena = await fetch(base + '/api/capacidades/perfil/cud-enlace', {
      method: 'POST',
      headers: auth(1),
      body: JSON.stringify({ referencia_externa_id: refId }),
    });
    expect(ajena.status).toBe(403);

    // referencia inexistente → 404
    const inexistente = await fetch(base + '/api/capacidades/perfil/cud-enlace', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ referencia_externa_id: 'noexiste000000000000' }),
    });
    expect(inexistente.status).toBe(404);

    // enlace propio → 200 y la ficha propia lo refleja como booleano
    const ok = await fetch(base + '/api/capacidades/perfil/cud-enlace', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ referencia_externa_id: refId }),
    });
    expect(ok.status).toBe(200);
    const body = (await ok.json()) as any;
    expect(body.data.cud_enlazado).toBe(true);
    expect(JSON.stringify(body)).not.toContain('verificacion-cud.ejemplo'); // el documento jamás viaja (DL-7)

    const sello = await prisma.events_raw.findFirst({
      where: { type: 'capacidades.cud_enlazado', payload: { path: ['perfil_id'], equals: body.data.id } },
    });
    expect(sello).not.toBeNull();
  });
});
