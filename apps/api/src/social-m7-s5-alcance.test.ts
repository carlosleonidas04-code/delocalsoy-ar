import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M7-S5 (#522, épica #459): alcance v1 de la
// gobernanza interna (ADR-077), extremo a extremo:
// - catálogo PÚBLICO y versionado en contracts (ALCANCE_GOBERNANZA_V1:
//   versiones del Índice M9, reglas del fondo M6, topes del nodo M3,
//   prioridades de inversión M7)
// - cobertura honesta COMPUTADA contra datos reales (el 0 es dato honesto,
//   DL-5; cobertura "X de N" nace honesta, R15)
// - comisión emisora EJECUTORA, jamás legisladora paralela (regla declarada)
// - federación PP Capital DIFERIDA declarada (segundo paso vía C15,
//   referencia_externa_creada: false honesto)
// - gate M9-S4 (auditoria_privacidad); sin datos de personas; orden
//   declarado anti-ranking
//
// Requiere Postgres real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m7-s5-522';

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

import { ALCANCE_GOBERNANZA_V1 } from '@delocalsoy/contracts';

describe('Alcance de gobernanza interna — E2E (M7-S5 — #522, épica #459)', () => {
  it('catálogo v1: 4 instrumentos con módulo, ADR y fuente de datos', () => {
    expect(ALCANCE_GOBERNANZA_V1.length).toBe(4);
    expect(ALCANCE_GOBERNANZA_V1.map((i) => i.clave).sort()).toEqual(['prioridades_inversion', 'reglas_fondo', 'topes_nodo', 'versiones_indice']);
    expect(ALCANCE_GOBERNANZA_V1.find((i) => i.clave === 'versiones_indice')?.adr).toBe('ADR-068');
    expect(ALCANCE_GOBERNANZA_V1.find((i) => i.clave === 'reglas_fondo')?.modulo).toBe('M6');
  });

  it('GET /api/participacion/alcance: cobertura honesta X de 4, el 0 es honesto, comisión ejecutora, PP diferido', async () => {
    const res = await fetch(base + '/api/participacion/alcance');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.instrumentos.length).toBe(4);
    expect(body.data.cobertura).toMatch(/de 4 instrumentos con gobernanza acreditada/);
    for (const i of body.data.instrumentos) {
      expect(i.acciones_gobernanza).toBeGreaterThanOrEqual(0); // conteo honesto, jamás fabricado
      expect(typeof i.gobernado).toBe('boolean');
    }
    const prioridades = body.data.instrumentos.find((i: any) => i.clave === 'prioridades_inversion');
    expect(prioridades.modulo).toBe('M7');
    expect(body.data.comision_emisora).toContain('JAMÁS legisladora paralela');
    expect(body.data.federacion_pp_capital.estado).toBe('diferida');
    expect(body.data.federacion_pp_capital.referencia_externa_creada).toBe(false); // honesto (R15)
    expect(body.data.federacion_pp_capital.via).toContain('referencias_externas');
    expect(body.data.auditoria_privacidad.bloqueada).toBe(false);
    expect(JSON.stringify(body.data)).not.toMatch(/[0-9a-f]{32}/);
    expect(JSON.stringify(body.data)).not.toContain('@test.local');
  });

  it('reglas_fondo y topes_nodo nacen gobernados (reglas públicas y versionadas vigentes desde el diseño)', () => {
    return fetch(base + '/api/participacion/alcance').then(async (res) => {
      const body = (await res.json()) as any;
      expect(body.data.instrumentos.find((i: any) => i.clave === 'reglas_fondo').reglas_vigentes).toBe(true);
      expect(body.data.instrumentos.find((i: any) => i.clave === 'topes_nodo').reglas_vigentes).toBe(true);
      expect(body.data.instrumentos.find((i: any) => i.clave === 'prioridades_inversion').reglas_vigentes).toBe(false);
    });
  });
});
