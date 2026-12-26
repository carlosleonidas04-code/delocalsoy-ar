import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M4-S5 (#492, épica #459): Índice de Acogida v0
// (ADR-053), extremo a extremo:
// - recompute sin sesión → 401
// - recompute honesto (R15/ADR-069): nodo sin base (k<5) → indice null,
//   suficiente:false, SIN parciales (insuficiente_datos jamás 0)
// - nodo con base k≥5 (caucete sembrada) → índice 0..1 con 5 subindicadores
// - idempotencia: segundo recompute no duplica snapshots ni cambia valores
// - GET /indice público: fórmula publicada (ADR-047/R5) + nodos honestos
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m4-s5-492';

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
  // Otras pruebas cuentan los indicadores de un departamento: no se deja el de acá.
  if (dbUp) await prisma.kpi_snapshots.deleteMany({ where: { kpi_key: 'indice_acogida_v0' } });
  await new Promise((resolve, reject) => {
    server.close((err: any) => {
      if (err) reject(err);
      else resolve(null);
    });
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  });
});

describe.skipIf(!dbUp)('Cuidados — Índice de Acogida v0 (M4-S5 — #492, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let token = '';

  beforeAll(async () => {
    const email = 'm4s5-' + ts + '-' + Math.random().toString(36).slice(2, 8) + '@test.local';
    const reg = await fetch(base + '/api/auth/register', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(reg.status, 'register m4s5').toBe(201);
    const login = await fetch(base + '/api/auth/login', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(login.status, 'login m4s5').toBe(200);
    token = ((await login.json()) as any).data.token as string;
  }, 30000);

  it('recompute sin sesión → 401', async () => {
    const res = await fetch(base + '/api/cuidados/indice/recompute', { method: 'POST', headers: jsonHeaders, body: '{}' });
    expect(res.status).toBe(401);
  });

  it('recompute honesto: nodo sin base (k<5) → indice null, suficiente:false, SIN parciales (R15/ADR-069)', async () => {
    const res = await fetch(base + '/api/cuidados/indice/recompute', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + token }, body: '{}' });
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.formula.version).toBe(1);
    expect(body.data.formula.peso_por_subindicador).toBe(0.2);
    expect(body.data.formula.subindicadores).toHaveLength(5);
    const iglesia = body.data.nodos.find((n: any) => n.nodo_key === 'iglesia');
    if (iglesia && iglesia.k < 5) {
      expect(iglesia.indice).toBeNull();
      expect(iglesia.suficiente).toBe(false);
      expect(iglesia.subindicadores).toEqual([]);
    }
  });

  it('nodo con base k≥5 (caucete sembrada) → índice 0..1 con 5 subindicadores', async () => {
    for (let i = 0; i < 3; i++) {
      await prisma.cuidado_perfiles.create({
        data: {
          nodo_key: 'caucete',
          categorias_apoyo: ['compania_y_participacion'],
          titular_hash: 'm4s5titular' + ts.toString(36) + i,
          created_by_hash: 'm4s5perfil' + ts.toString(36) + i,
          hash: 'm4s5perfilhash-' + ts + '-' + i + '-' + Math.random().toString(36).slice(2, 8),
        },
      });
      await prisma.cuidado_demandas.create({
        data: {
          nodo_key: 'caucete',
          categoria: 'compania_y_participacion',
          consentimiento_confirmado: true,
          created_by_hash: 'm4s5demanda' + ts.toString(36) + i,
          hash: 'm4s5demandahash-' + ts + '-' + i + '-' + Math.random().toString(36).slice(2, 8),
        },
      });
    }
    const res = await fetch(base + '/api/cuidados/indice/recompute', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + token }, body: '{}' });
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    const caucete = body.data.nodos.find((n: any) => n.nodo_key === 'caucete');
    expect(caucete.suficiente).toBe(true);
    expect(caucete.k).toBeGreaterThanOrEqual(6);
    expect(caucete.indice).toBeGreaterThanOrEqual(0);
    expect(caucete.indice).toBeLessThanOrEqual(1);
    expect(caucete.subindicadores).toHaveLength(5);
    const perfiles = caucete.subindicadores.find((s: any) => s.clave === 'perfiles_funcionales');
    expect(perfiles.count).toBeGreaterThanOrEqual(3);
  });

  it('idempotencia: segundo recompute no duplica snapshots ni cambia valores', async () => {
    const r1 = await fetch(base + '/api/cuidados/indice/recompute', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + token }, body: '{}' });
    const n1 = ((await r1.json()) as any).data.nodos;
    const r2 = await fetch(base + '/api/cuidados/indice/recompute', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + token }, body: '{}' });
    const n2 = ((await r2.json()) as any).data.nodos;
    expect(n2).toEqual(n1);
    const total = await prisma.kpi_snapshots.count({ where: { kpi_key: 'indice_acogida_v0' } });
    expect(total).toBe(3);
  });

  it('GET /indice público: fórmula publicada (ADR-047/R5) + nodos honestos', async () => {
    const res = await fetch(base + '/api/cuidados/indice');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.formula.subindicadores).toHaveLength(5);
    expect(body.data.formula.subindicadores.map((s: any) => s.clave)).toEqual(['perfiles_funcionales', 'ofertas_activas', 'demandas_consentidas', 'vinculos_activos', 'evaluaciones_vigentes']);
    const caucete = body.data.nodos.find((n: any) => n.nodo_key === 'caucete');
    expect(caucete.suficiente).toBe(true);
    const iglesia = body.data.nodos.find((n: any) => n.nodo_key === 'iglesia');
    if (iglesia && iglesia.k < 5) {
      expect(iglesia.indice).toBeNull();
      expect(iglesia.suficiente).toBe(false);
    }
  });
});
