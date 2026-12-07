import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M1-S2 (#486, épica #459): scoring con
// FÓRMULA PUBLICADA Y VERSIONADA (ADR-047), extremo a extremo:
// - GET /api/scoring-social/formula → 200 con la fórmula social v1
// - diente anti-drift: la respuesta es 1:1 con FORMULA_SOCIAL de contracts
// - honestidad de la fórmula (R15): pesos que suman 1.0, reglas declaradas,
//   version explícita, sin score opaco
// - R5/ADR-036: la fórmula declara el anti-ranking (jamás ranking entre
//   actores) y el gate k≥5 (ADR-069)
// Requiere Postgres real (job test de CI) para levantar la app; sin base el
// suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m1-s2-486';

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

describe.skipIf(!dbUp)('Scoring social — fórmula publicada y versionada (M1-S2 — #486, épica #459)', () => {
  it('GET /formula → 200; diente anti-drift: respuesta 1:1 con FORMULA_SOCIAL de contracts', async () => {
    const { FORMULA_SOCIAL } = await import('@delocalsoy/contracts');
    const res = await fetch(base + '/api/scoring-social/formula');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data).toEqual(FORMULA_SOCIAL);
  });

  it('honestidad de la fórmula (R15): version explícita, pesos que suman 1.0, reglas declaradas, sin score opaco', async () => {
    const res = await fetch(base + '/api/scoring-social/formula');
    const body = (await res.json()) as any;
    const f = body.data;
    expect(f.version).toBe('v1');
    expect(typeof f.formula).toBe('string');
    expect(f.formula.length).toBeGreaterThan(10);
    expect(Array.isArray(f.reglas)).toBe(true);
    expect(f.reglas.length).toBeGreaterThanOrEqual(3);
    const suma = Object.values(f.pesos as Record<string, number>).reduce((acc: number, v: number) => acc + v, 0);
    expect(suma).toBeCloseTo(1.0, 10);
    expect(JSON.stringify(f)).not.toContain('score_opaco');
  });

  it('anti-ranking y k-anonimato declarados en la fórmula (R5/ADR-036, ADR-069)', async () => {
    const res = await fetch(base + '/api/scoring-social/formula');
    const f = ((await res.json()) as any).data;
    expect(JSON.stringify(f.reglas)).toContain('jamás ranking');
    expect(JSON.stringify(f.reglas)).toContain('formula_version');
    expect(JSON.stringify(f.reglas)).toContain('k-anonimato ≥5');
  });
});
