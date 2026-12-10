import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M9-S5 (#512, épica #459): federación de
// contexto (ADR-043, conexión C15 referencias_externas · C6 catálogo de
// fuentes), extremo a extremo:
// - catálogo PUBLICADO y VERSIONADO en contracts (FUENTES_FEDERADAS: INAES
//   18.379 oct 2026, Dirección de Economía Social SJ, RUPEPYS, IGN)
// - GET /api/visibilizacion/tablero-contexto nace honesto: cobertura
//   "X de N", el 0 es dato honesto (DL-5), stale COMPUTADO visible
//   (ADR-038: jamás se maquilla)
// - anti-ranking (R5/ADR-036): SIN leaderboard, ninguna vista ordena
//   fuentes ni subnodos por puntaje — orden alfabético declarado; la
//   respuesta jamás lleva un campo score/ranking/orden-por-valor
// - telemetría NO punitiva (ADR-043): índice bajo = inversión, no sanción
// - gate M9-S4 (#511): auditoria_privacidad sobre el agregado antes de
//   responder
//
// Requiere Postgres real (job test de CI); sin base el suite E2E se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m9-s5-512';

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

import { FUENTES_FEDERADAS } from '@delocalsoy/contracts';

describe('Federación de contexto — unidad (M9-S5 — #512, épica #459)', () => {
  it('catálogo federado v1: 4 fuentes con contexto (INAES 18.379, ESS SJ, RUPEPYS, IGN)', () => {
    expect(FUENTES_FEDERADAS.length).toBe(4);
    expect(FUENTES_FEDERADAS.map((f) => f.clave).sort()).toEqual(['ess_sj', 'ign', 'inaes', 'rupepys']);
    expect(FUENTES_FEDERADAS.find((f) => f.clave === 'inaes')?.contexto).toContain('18.379');
    expect(FUENTES_FEDERADAS.find((f) => f.clave === 'ess_sj')?.nombre).toContain('San Juan');
  });
});

describe.skipIf(!dbUp)('Tablero de contexto federado — E2E (M9-S5 — #512, épica #459)', () => {
  it('GET /api/visibilizacion/tablero-contexto nace honesto: 4 fuentes, cobertura X de N, el 0 es honesto (DL-5)', async () => {
    const res = await fetch(base + '/api/visibilizacion/tablero-contexto');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.fuentes.length).toBe(4);
    expect(body.data.cobertura).toMatch(/de 4 fuentes federadas/);
    for (const f of body.data.fuentes) {
      expect(f.por_estado_lectura.verificada).toBeGreaterThanOrEqual(0);
      expect(f.total_referencias).toBeGreaterThanOrEqual(0);
      expect(f).not.toHaveProperty('score');
      expect(f).not.toHaveProperty('ranking');
    }
  });

  it('anti-ranking (R5/ADR-036): orden alfabético DECLARADO, sin leaderboard ni orden por puntaje', async () => {
    const res = await fetch(base + '/api/visibilizacion/tablero-contexto');
    const body = (await res.json()) as any;
    expect(body.data.regla).toContain('SIN leaderboard');
    expect(body.data.regla).toContain('ninguna vista ordena fuentes ni subnodos por puntaje');
    const nombres = (body.data.fuentes as any[]).map((f) => f.nombre);
    const ordenado = nombres.slice().sort((a: string, b: string) => a.localeCompare(b));
    expect(nombres).toEqual(ordenado);
    // anti-ranking estructural: la prohibición es de CLAVES/semántica, no de substrings —
    // la regla misma contiene la palabra «leaderboard» al explicarlo (ver línea anterior).
    const claves = Object.keys(body.data).concat(...(body.data.fuentes as any[]).flatMap((f: any) => Object.keys(f)));
    expect(claves).not.toContain('leaderboard');
    expect(claves).not.toContain('puntaje_total');
    expect(claves).not.toContain('orden_por_valor');
  });

  it('telemetría NO punitiva declarada (ADR-043): índice bajo = inversión, no sanción', async () => {
    const res = await fetch(base + '/api/visibilizacion/tablero-contexto');
    const body = (await res.json()) as any;
    expect(body.data.telemetria).toContain('NO punitiva');
    expect(body.data.telemetria).toContain('invertir');
    expect(body.data.telemetria).toContain('jamás a quién sancionar');
  });

  it('stale COMPUTADO visible (ADR-038): stale_visible expuesto por fuente, jamás maquillado', async () => {
    const res = await fetch(base + '/api/visibilizacion/tablero-contexto');
    const body = (await res.json()) as any;
    for (const f of body.data.fuentes) {
      expect(f.por_estado_lectura).toHaveProperty('verificada');
      expect(f.por_estado_lectura).toHaveProperty('stale');
      expect(f.por_estado_lectura).toHaveProperty('unverified');
      expect(f.stale_visible).toBe(f.por_estado_lectura.stale);
    }
  });

  it('gate M9-S4 (#511): auditoria_privacidad presente y no bloqueada (sin hashes ni PII en el agregado)', async () => {
    const res = await fetch(base + '/api/visibilizacion/tablero-contexto');
    const body = (await res.json()) as any;
    expect(body.data.auditoria_privacidad).toBeDefined();
    expect(body.data.auditoria_privacidad.bloqueada).toBe(false);
    expect(JSON.stringify(body.data)).not.toContain('@test.local');
  });
});
