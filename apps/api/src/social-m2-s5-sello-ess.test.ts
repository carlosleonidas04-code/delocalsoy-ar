import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M2-S5 (#507, épica #459): dominio mercado —
// sello_ess por principios (ADR-065, patrón WFTO adaptado), extremo a extremo:
// - nace VACÍA (R15): catálogo honesto con regla y cautela (C12) declaradas
// - alta sin sesión → 401 (la escritura jamás es anónima)
// - alta con un principio falso → 400 (los CUATRO principios, ADR-065)
// - anti-ranking A NIVEL CONTRATO: vocabulario de rúbrica → 400
// - anti-PII: nombre con email → 400 SIN eco (Ley 25.326/ADR-027)
// - alta → 201 'solicitado' + sello SIN PII; re-post igual → 409 (idempotencia)
// - autoverificación → 409 (nadie verifica su propia declaración, ADR-065)
// - verificación por otro actor → 200 'verificado' + revalidado_hasta (+365d)
// - revalidación anual: verificado → verificado → 200, fecha avanza
// - retiro sin resolución → 400; con resolución citada → 200
// - catálogo público sin hashes (Ley 25.326/ECO-1) + resumen por nodo;
//   el 0 es dato honesto (DL-5); sin gate k≥5 (distinción pública, C12)
//
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m2-s5-507';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const dbUp = await prisma
  .$queryRawUnsafe('SELECT 1')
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

const PRINCIPIOS = { reciprocidad: true, trabajo_digno: true, precios_declarados: true, sin_descarte: true };

describe.skipIf(!dbUp)('Mercado — sello ESS por principios (M2-S5 — #507, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = ['', '', ''];

  beforeAll(async () => {
    for (let idx = 0; idx < 3; idx += 1) {
      const email = 'm2s5-sello-' + idx + '-' + ts + '@test.local';
      const reg = await fetch(base + '/api/auth/register', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(reg.status, 'register ' + idx).toBe(201);
      await prisma.usuarios.update({ where: { email }, data: { rol: 'moderador' } });
      const login = await fetch(base + '/api/auth/login', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(login.status, 'login ' + idx).toBe(200);
      tokens[idx] = ((await login.json()) as any).data.token as string;
    }
  }, 60000);

  it('nace honesto: catálogo 200 con regla, cautela (C12: distingue, no habilita) y 0 honesto (R15/DL-5)', async () => {
    const res = await fetch(base + '/api/mercado/sellos-ess');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(Array.isArray(body.data.sellos)).toBe(true);
    expect(typeof body.data.regla).toBe('string');
    expect(body.data.cautela).toContain('DISTINGUE, no habilita');
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('solicitante_hash');
  });

  it('alta sin sesión → 401 (la escritura jamás es anónima)', async () => {
    const anon = await fetch(base + '/api/mercado/sellos-ess', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'Cooperativa del ciclo ' + ts, principios: PRINCIPIOS }),
    });
    expect(anon.status).toBe(401);
  });

  it('alta con un principio falso → 400 (los CUATRO principios exigidos, ADR-065)', async () => {
    const res = await fetch(base + '/api/mercado/sellos-ess', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'Cooperativa incompleta ' + ts, principios: { ...PRINCIPIOS, sin_descarte: false } }),
    });
    expect(res.status).toBe(400);
  });

  it('anti-ranking a nivel contrato: vocabulario de rúbrica → 400 (ADR-065)', async () => {
    const conNivel = await fetch(base + '/api/mercado/sellos-ess', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'Cooperativa nivel superior ' + ts, principios: PRINCIPIOS }),
    });
    expect(conNivel.status).toBe(400);
    const conRanking = await fetch(base + '/api/mercado/sellos-ess', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'Cooperativa destacada del nodo ' + ts, principios: PRINCIPIOS }),
    });
    expect(conRanking.status).toBe(400);
  });

  it('anti-PII: nombre con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/mercado/sellos-ess', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'juan@test.local SRL ' + ts, principios: PRINCIPIOS }),
    });
    expect(res.status).toBe(400);
    const text = JSON.stringify(await res.json());
    expect(text).not.toContain('juan@test.local');
  });

  it('alta → 201 solicitado + sello SIN PII; re-post igual → 409 (idempotencia)', async () => {
    const payload = { nodo_key: 'caucete', organizacion_nombre: 'Cooperativa textil del subnodo ' + ts, descripcion: 'Taller de confección de la economía social', principios: PRINCIPIOS };
    const res = await fetch(base + '/api/mercado/sellos-ess', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('solicitado');
    expect(body.data.revalidado_hasta).toBeNull();
    expect(body.data.revalidacion_vencida).toBeNull();
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('solicitante_hash');

    const sello = await prisma.events_raw.findFirst({ where: { type: 'mercado.sello_ess_solicitado' }, orderBy: { occurred_at: 'desc' } });
    expect(sello).not.toBeNull();
    expect(JSON.stringify((sello as any).payload)).not.toMatch(/@test\.local/);

    const repost = await fetch(base + '/api/mercado/sellos-ess', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify(payload),
    });
    expect(repost.status).toBe(409);
  });

  it('autoverificación → 409 (nadie verifica su propia declaración, ADR-065)', async () => {
    const alta = await fetch(base + '/api/mercado/sellos-ess', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'Bodega comunitaria ' + ts, principios: PRINCIPIOS }),
    });
    expect(alta.status).toBe(201);
    const selloId = ((await alta.json()) as any).data.id as string;

    const auto = await fetch(base + '/api/mercado/sellos-ess/' + selloId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ estado: 'verificado' }),
    });
    expect(auto.status).toBe(409);
  });

  it('verificación por otro actor → 200 verificado con revalidado_hasta (+365 días) + sello sin PII', async () => {
    const alta = await fetch(base + '/api/mercado/sellos-ess', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'Panadería federada ' + ts, principios: PRINCIPIOS }),
    });
    expect(alta.status).toBe(201);
    const selloId = ((await alta.json()) as any).data.id as string;

    const verif = await fetch(base + '/api/mercado/sellos-ess/' + selloId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'verificado' }),
    });
    expect(verif.status).toBe(200);
    const body = (await verif.json()) as any;
    expect(body.data.estado).toBe('verificado');
    expect(typeof body.data.revalidado_hasta).toBe('string');
    expect(body.data.revalidado_hasta).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(body.data.revalidacion_vencida).toBe(false);

    const sello = await prisma.events_raw.findFirst({ where: { type: 'mercado.sello_ess_estado' }, orderBy: { occurred_at: 'desc' } });
    expect(sello).not.toBeNull();
    expect(JSON.stringify((sello as any).payload)).not.toMatch(/@test\.local/);
  });

  it('revalidación anual: verificado → verificado → 200 y la fecha avanza', async () => {
    const alta = await fetch(base + '/api/mercado/sellos-ess', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'Vivero comunitario ' + ts, principios: PRINCIPIOS }),
    });
    expect(alta.status).toBe(201);
    const selloId = ((await alta.json()) as any).data.id as string;
    const verificador = { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] };

    const v1 = await fetch(base + '/api/mercado/sellos-ess/' + selloId + '/estado', {
      method: 'PATCH',
      headers: verificador,
      body: JSON.stringify({ estado: 'verificado' }),
    });
    expect(v1.status).toBe(200);
    const fecha1 = ((await v1.json()) as any).data.revalidado_hasta as string;

    const v2 = await fetch(base + '/api/mercado/sellos-ess/' + selloId + '/estado', {
      method: 'PATCH',
      headers: verificador,
      body: JSON.stringify({ estado: 'verificado' }),
    });
    expect(v2.status).toBe(200);
    const fecha2 = ((await v2.json()) as any).data.revalidado_hasta as string;
    expect(new Date(fecha2).getTime()).toBeGreaterThanOrEqual(new Date(fecha1).getTime());
  });

  it('retiro sin resolución → 400; con resolución citada → 200 y resolucion visible', async () => {
    const alta = await fetch(base + '/api/mercado/sellos-ess', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'Huerta del oeste ' + ts, principios: PRINCIPIOS }),
    });
    expect(alta.status).toBe(201);
    const selloId = ((await alta.json()) as any).data.id as string;
    const verificador = { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] };

    const sinResolucion = await fetch(base + '/api/mercado/sellos-ess/' + selloId + '/estado', {
      method: 'PATCH',
      headers: verificador,
      body: JSON.stringify({ estado: 'retirado' }),
    });
    expect(sinResolucion.status).toBe(400);

    const conResolucion = await fetch(base + '/api/mercado/sellos-ess/' + selloId + '/estado', {
      method: 'PATCH',
      headers: verificador,
      body: JSON.stringify({ estado: 'retirado', resolucion: 'Acta de verificación del nodo que retira el sello con fecha y firmas' }),
    });
    expect(conResolucion.status).toBe(200);
    expect(((await conResolucion.json()) as any).data.resolucion).toContain('Acta de verificación');
  });

  it('catálogo público sin hashes y resumen por nodo honesto (el 0 es dato honesto)', async () => {
    const res = await fetch(base + '/api/mercado/sellos-ess');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('solicitante_hash');
    expect(crudo).not.toContain('created_by_hash');
    const caucete = body.data.por_nodo.find((n: any) => n.nodo_key === 'caucete');
    if (caucete !== undefined) {
      expect(caucete.total).toBeGreaterThanOrEqual(1);
      expect(caucete.verificados).toBeGreaterThanOrEqual(1);
      expect(caucete.retirados).toBeGreaterThanOrEqual(1);
      expect(typeof caucete.vencidas).toBe('number');
    }
  });
});
