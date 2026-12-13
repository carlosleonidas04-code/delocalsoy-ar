import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Contrato OpenAPI ↔ rutas reales (riesgo #53, prueba de #59). Vive en SU
// PROPIA suite CON base (PR A #949): el barrido toca rutas que consultan
// Prisma, y contra base muerta (localhost:9, patrón health.test.ts) cada
// intento puede colgar o romper el run entero — fue la causa visible del
// job test rojo de #1008 (auto-reports 13/12: fuentes.ts:146 + timeout de
// health.test.ts). La honestidad R15 que este test custodia es del ROUTER
// (ningún path declarado responde 404), no del estado de la base: por eso
// exige base real y se salta sin ella, como las suites E2E de la casa.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-openapi-contract-053';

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

describe.skipIf(!dbUp)('Contrato OpenAPI ↔ rutas reales (riesgo #53 — con base, PR A #949)', () => {
  it('ningún path declarado en docs/api/openapi.json responde 404', async () => {
    const spec = JSON.parse(
      readFileSync(new URL('../../../docs/api/openapi.json', import.meta.url), 'utf-8'),
    ) as { paths: Record<string, Record<string, unknown>> };
    const paths = Object.keys(spec.paths);
    expect(paths.length).toBeGreaterThan(0);

    for (const path of paths) {
      for (const method of ['get', 'post', 'patch'] as const) {
        const methods = spec.paths[path] ?? {};
        if (!(method in methods)) continue;
        const res = await fetch(base + path, {
          method: method.toUpperCase(),
          headers: { 'content-type': 'application/json' },
          body: method === 'get' ? undefined : '{}',
        });
        if (res.status === 404) {
          // ADR-036: un 404 honesto de negocio responde JSON y PRUEBA que la
          // ruta está montada (activo inexistente/restricted -> 404 sin eco).
          // El 404 de Express sin ruta responde HTML: ese sí es el defecto.
          const tipo = res.headers.get('content-type') ?? '';
          expect(
            tipo,
            method.toUpperCase() + ' ' + path + ' declarado en OpenAPI pero no montado (404 sin JSON = ruta de Express inexistente)',
          ).toContain('application/json');
        }
        await res.arrayBuffer();
      }
    }
  }, 120000);
});
