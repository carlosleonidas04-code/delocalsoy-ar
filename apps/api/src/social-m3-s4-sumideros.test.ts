import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M3-S4 (#495, épica #459): tiempo_sumideros —
// catálogo de canje desde el día uno (anti-rezago de reciprocidad IJCCR,
// conexión C13 Índice de Acogida):
// - POST /sumideros sin sesión → 401; GET /sumideros público → 200
// - alta con sesión → 201 'activo'; el catálogo jamás expone publicado_por_hash
// - anti-PII (ADR-027): nombre con dato personal → 400 sin eco
// - idempotencia (nodo|subnodo|nombre|publicador) → 409
// - estado honesto (R15): PATCH → 'agotado' con motivo visible, se DECLARA
//   en el catálogo, jamás se borra; PATCH sin sesión → 401; inexistente → 404
// - cobertura: subnodo con 1 sumidero activo → cumple_minimo false; con ≥2 →
//   true (regla anti-rezago; agregado sobre recursos, no sobre personas)
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m3-s4-495';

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

describe.skipIf(!dbUp)('Reciprocidad — tiempo_sumideros: catálogo de canje desde el día uno (M3-S4 — #495, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let tokenA = '';

  async function crearCuenta(prefijo: string): Promise<string> {
    const email = prefijo + '-' + ts + '-' + Math.random().toString(36).slice(2, 8) + '@test.local';
    const reg = await fetch(base + '/api/auth/register', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(reg.status, 'register ' + prefijo).toBe(201);
    const login = await fetch(base + '/api/auth/login', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(login.status, 'login ' + prefijo).toBe(200);
    return ((await login.json()) as any).data.token as string;
  }

  async function altaSumidero(nombre: string, subnodo: string, extra: Record<string, unknown> = {}, token = tokenA): Promise<Response> {
    return fetch(base + '/api/reciprocidad/sumideros', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + token },
      body: JSON.stringify({ nodo_key: 'caucete', subnodo_key: subnodo, nombre, ...extra }),
    });
  }

  async function catalogo(): Promise<any[]> {
    const res = await fetch(base + '/api/reciprocidad/sumideros');
    expect(res.status).toBe(200);
    return ((await res.json()) as any).data as any[];
  }

  beforeAll(async () => {
    tokenA = await crearCuenta('m3s4-a');
  }, 60000);

  it('alta sin sesión → 401; catálogo público → 200', async () => {
    const anon = await fetch(base + '/api/reciprocidad/sumideros', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', subnodo_key: 'm3s4-x', nombre: 'huerta comunitaria ' + ts }),
    });
    expect(anon.status).toBe(401);
    const pub = await fetch(base + '/api/reciprocidad/sumideros');
    expect(pub.status).toBe(200);
  });

  it('alta con sesión → 201 estado activo; el catálogo público jamás expone publicado_por_hash', async () => {
    const res = await altaSumidero('mercadito de trueque ' + ts, 'm3s4-catalogo', { descripcion: 'destino de canje m3s4', costo_horas: 2 });
    expect(res.status).toBe(201);
    const fila = ((await res.json()) as any).data;
    expect(fila.estado).toBe('activo');
    const lista = await catalogo();
    const enCatalogo = lista.find((x: any) => x.id === fila.id);
    expect(enCatalogo).toBeDefined();
    expect(enCatalogo.nombre).toContain('mercadito');
    const crudo = JSON.stringify(lista);
    expect(crudo.includes('publicado_por_hash')).toBe(false);
  });

  it('anti-PII (ADR-027): nombre con dato personal → 400 sin eco', async () => {
    const res = await altaSumidero('canje con juan@mail.com ' + ts, 'm3s4-pii');
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(String(body.error)).toContain('datos personales');
  });

  it('idempotencia honesta (nodo|subnodo|nombre|publicador) → 409', async () => {
    const nombre = 'taller de costura ' + ts;
    const primera = await altaSumidero(nombre, 'm3s4-idem');
    expect(primera.status).toBe(201);
    const duplicada = await altaSumidero(nombre, 'm3s4-idem');
    expect(duplicada.status).toBe(409);
  });

  it('estado honesto (R15): PATCH → agotado con motivo visible, se declara en el catálogo, jamás se borra; sin sesión → 401; inexistente → 404', async () => {
    const alta = await altaSumidero('biblioteca de herramientas ' + ts, 'm3s4-agotado');
    expect(alta.status).toBe(201);
    const fila = ((await alta.json()) as any).data;
    const sinSesion = await fetch(base + '/api/reciprocidad/sumideros/' + fila.id + '/estado', {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify({ estado: 'agotado', motivo: 'sin stock esta semana' }),
    });
    expect(sinSesion.status).toBe(401);
    const ok = await fetch(base + '/api/reciprocidad/sumideros/' + fila.id + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ estado: 'agotado', motivo: 'sin stock esta semana' }),
    });
    expect(ok.status).toBe(200);
    const estado = ((await ok.json()) as any).data;
    expect(estado.estado).toBe('agotado');
    expect(String(estado.motivo_estado)).toContain('sin stock');
    const lista = await catalogo();
    const enCatalogo = lista.find((x: any) => x.id === fila.id);
    expect(enCatalogo.estado).toBe('agotado');
    const inexistente = await fetch(base + '/api/reciprocidad/sumideros/no-existe-m3s4/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ estado: 'agotado', motivo: 'motivo de prueba' }),
    });
    expect(inexistente.status).toBe(404);
  });

  it('cobertura (anti-rezago IJCCR): subnodo con 1 sumidero activo → cumple_minimo false; con ≥2 → true', async () => {
    const uno = await altaSumidero('sumidero unico ' + ts, 'm3s4-uno');
    expect(uno.status).toBe(201);
    const dosA = await altaSumidero('sumidero par a ' + ts, 'm3s4-dos');
    const dosB = await altaSumidero('sumidero par b ' + ts, 'm3s4-dos');
    expect(dosA.status).toBe(201);
    expect(dosB.status).toBe(201);
    const res = await fetch(base + '/api/reciprocidad/sumideros/cobertura');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.minimo_sumideros).toBe(2);
    const unoFila = body.data.por_subnodo.find((x: any) => x.subnodo_key === 'm3s4-uno');
    const dosFila = body.data.por_subnodo.find((x: any) => x.subnodo_key === 'm3s4-dos');
    expect(unoFila).toBeDefined();
    expect(unoFila.sumideros_activos).toBe(1);
    expect(unoFila.cumple_minimo).toBe(false);
    expect(dosFila).toBeDefined();
    expect(dosFila.sumideros_activos).toBeGreaterThanOrEqual(2);
    expect(dosFila.cumple_minimo).toBe(true);
  });
});
