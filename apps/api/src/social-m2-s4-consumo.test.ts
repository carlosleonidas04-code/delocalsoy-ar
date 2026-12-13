import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M2-S4 (#506, épica #459): dominio mercado —
// datos de consumo como bien común (ADR-069), extremo a extremo:
// - nace honesto: catálogo vacío con regla y cautela declaradas (R15/DL-5)
// - con < 5 productores distintos: agregados de pedidos NULL +
//   insuficiente_datos true (JAMÁS 0 fabricado, ADR-069)
// - al llegar a 5 productores distintos: agregados visibles (k_cumplido)
// - JAMÁS filas por persona ni por emprendimiento: sin productor_hash ni
//   identificadores individuales en la respuesta (Ley 25.326/ECO-1)
// - ciclos y anclas: recursos institucionales con conteo honesto (el 0 es
//   dato honesto, DL-5; sin gate k≥5, precedente ciclos GET)
// - lectura pura: sin sellos nuevos ni escrituras
//
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m2-s4-506';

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

describe.skipIf(!dbUp)('Mercado — consumo como bien común (M2-S4 — #506, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = ['', '', '', '', '', '', ''];

  beforeAll(async () => {
    for (let idx = 0; idx < 7; idx += 1) {
      const email = 'm2s4-consumo-' + idx + '-' + ts + '@test.local';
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
      tokens[idx] = ((await login.json()) as any).data.token as string;
    }
  }, 60000);

  async function cicloAbierto(tokenIdx: number, nombre: string): Promise<string> {
    const alta = await fetch(base + '/api/mercado/ciclos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[tokenIdx] },
      body: JSON.stringify({ nodo_key: 'caucete', nombre }),
    });
    expect(alta.status).toBe(201);
    const id = ((await alta.json()) as any).data.id as string;
    const paso = await fetch(base + '/api/mercado/ciclos/' + id + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[tokenIdx] },
      body: JSON.stringify({ estado: 'abierto' }),
    });
    expect(paso.status).toBe(200);
    return id;
  }

  async function pedido(tokenIdx: number, cicloId: string, titulo: string, modo: string, extra: Record<string, unknown> = {}) {
    const res = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[tokenIdx] },
      body: JSON.stringify({ ciclo_id: cicloId, titulo, modo, ...extra }),
    });
    expect(res.status, 'pedido ' + titulo).toBe(201);
  }

  it('nace honesto: catálogo con regla, cautela e insuficiente_datos declarados (R15/DL-5)', async () => {
    const res = await fetch(base + '/api/mercado/consumo');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(Array.isArray(body.data.por_nodo)).toBe(true);
    expect(typeof body.data.insuficiente_datos).toBe('number');
    expect(body.data.regla).toContain('k-anonimato');
    expect(body.data.cautela).toContain('nunca 0 fabricado');
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('productor_hash');
    expect(crudo).not.toContain('respondedor_hash');
  });

  it('con < 5 productores distintos: agregados de pedidos NULL + insuficiente_datos (ADR-069)', async () => {
    const cicloId = await cicloAbierto(0, 'Ciclo consumo insuficiente ' + ts);
    await pedido(0, cicloId, 'Bolsa A ' + ts, 'monetaria', { precio_declarado: 'Precio declarado' });
    await pedido(1, cicloId, 'Bolsa B ' + ts, 'mixta', { horas_comprometidas: 2 });

    const res = await fetch(base + '/api/mercado/consumo');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    const caucete = body.data.por_nodo.find((n: any) => n.nodo_key === 'caucete');
    expect(caucete).toBeDefined();
    // ciclos y anclas: recursos institucionales, conteo honesto sin gate
    expect(caucete.ciclos.total).toBeGreaterThanOrEqual(1);
    // pedidos: gate k≥5 (ADR-069). En CI los suites E2E corren en PARALELO
    // sobre la MISMA base: fixtures de otros suites pueden elevar el conteo
    // global de productores de caucete por encima de 5. La aserción honesta
    // es condicional: si el gate NO se cumplió → nulls (R15, jamás 0); si se
    // cumplió por fixtures concurrentes, los agregados deben ser coherentes.
    if (!caucete.pedidos.k_cumplido) {
      expect(caucete.pedidos.productores_distintos).toBeLessThan(5);
      expect(caucete.pedidos.insuficiente_datos).toBe(true);
      expect(caucete.pedidos.total).toBeNull();
      expect(caucete.pedidos.por_modo).toBeNull();
      expect(caucete.pedidos.horas_comprometidas).toBeNull();
      expect(body.data.insuficiente_datos).toBeGreaterThanOrEqual(1);
    } else {
      expect(caucete.pedidos.productores_distintos).toBeGreaterThanOrEqual(5);
      expect(caucete.pedidos.insuficiente_datos).toBe(false);
      expect(caucete.pedidos.total).toBeGreaterThanOrEqual(2);
    }
  });

  it('al llegar a 5 productores distintos: agregados visibles (k_cumplido) y jamás filas individuales', async () => {
    const cicloId = await cicloAbierto(0, 'Ciclo consumo k5 ' + ts);
    await pedido(0, cicloId, 'Panificado A ' + ts, 'monetaria', { precio_declarado: 'Precio declarado' });
    await pedido(1, cicloId, 'Panificado B ' + ts, 'monetaria', { precio_declarado: 'Precio declarado' });
    await pedido(2, cicloId, 'Panificado C ' + ts, 'mixta', { horas_comprometidas: 3 });
    await pedido(3, cicloId, 'Panificado D ' + ts, 'mixta', { horas_comprometidas: 2 });
    await pedido(4, cicloId, 'Panificado E ' + ts, 'monetaria', { precio_declarado: 'Precio declarado' });

    const res = await fetch(base + '/api/mercado/consumo');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    const caucete = body.data.por_nodo.find((n: any) => n.nodo_key === 'caucete');
    expect(caucete.pedidos.productores_distintos).toBeGreaterThanOrEqual(5);
    expect(caucete.pedidos.k_cumplido).toBe(true);
    expect(caucete.pedidos.insuficiente_datos).toBe(false);
    expect(caucete.pedidos.total).toBeGreaterThanOrEqual(5);
    expect(caucete.pedidos.por_modo).not.toBeNull();
    expect(caucete.pedidos.por_modo.monetaria).toBeGreaterThanOrEqual(3);
    expect(caucete.pedidos.por_modo.mixta).toBeGreaterThanOrEqual(2);
    expect(caucete.pedidos.horas_comprometidas).toBeGreaterThanOrEqual(5);

    // bien común: JAMÁS desglose por persona ni por emprendimiento
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('productor_hash');
    expect(crudo).not.toContain('titulo');
    // anclas institucionales con deuda visible honesta
    expect(typeof caucete.anclas.total).toBe('number');
    expect(typeof caucete.anclas.con_deuda).toBe('number');
  });
});
