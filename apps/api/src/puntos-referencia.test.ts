import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

// Red de puntos georreferenciados de San Juan, tanda 1 (EV-323): 13 puntos
// notables con coordenada verificada una por una contra Wikipedia el
// 25-dic-2026. GEOSanJuan queda como referencia documentada: sus Términos y
// Condiciones prohíben la descarga masiva de datos de ubicaciones y su
// robots.txt bloquea bots de IA; decisión DH: fuentes libres por ahora.
// Requiere Postgres/PostGIS real (job test de CI); sin base → skip honesto.
// Corre el comando REAL (db:seed), no una copia de la lógica.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-puntos-referencia-t1-32-chars';

const { prisma } = await import('@delocalsoy/db');

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

const seed = () =>
  execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: repoRoot, stdio: 'pipe' });

beforeAll(async () => {
  if (dbUp) seed();
}, 120000);

describe.skipIf(!dbUp)('Red de puntos georreferenciados, tanda 1 (EV-323)', () => {
  it('tanda 1: 13 puntos en la tabla nueva', async () => {
    expect(await prisma.puntos_referencia.count()).toBe(13);
  });

  it('por departamento: Capital 4, Caucete 2, Calingasta 2 y 1 en Rivadavia, Ullum, Iglesia, Valle Fértil y Zonda', async () => {
    const porNodo: Record<string, number> = {};
    for (const p of await prisma.puntos_referencia.findMany()) {
      porNodo[p.nodo_key] = (porNodo[p.nodo_key] ?? 0) + 1;
    }
    expect(porNodo).toEqual({
      capital: 4,
      caucete: 2,
      calingasta: 2,
      ullum: 1,
      iglesia: 1,
      rivadavia: 1,
      valle_fertil: 1,
      zonda: 1,
    });
  });

  it('cada punto cae dentro de San Juan y cita su fuente (R15)', async () => {
    for (const p of await prisma.puntos_referencia.findMany()) {
      expect(p.lat, p.key).toBeLessThan(-28);
      expect(p.lat, p.key).toBeGreaterThan(-33.5);
      expect(p.lng, p.key).toBeLessThan(-66.4);
      expect(p.lng, p.key).toBeGreaterThan(-70.7);
      expect(p.external_source, p.key).toBe('wikipedia_es');
      expect(p.fuente_url.startsWith('https://es.wikipedia.org/wiki/'), p.key).toBe(true);
      expect(p.lat, p.key).not.toBe(0);
      expect(p.lng, p.key).not.toBe(0);
    }
  });

  it('cada nodo_key es uno de los departamentos de la base (join sin FK)', async () => {
    const nodos = new Set((await prisma.nodos.findMany()).map((n: any) => n.key));
    for (const p of await prisma.puntos_referencia.findMany()) {
      expect(nodos.has(p.nodo_key), p.key + ' → ' + p.nodo_key).toBe(true);
    }
  });

  it('spot-check: Plaza 25 de Mayo y CASLEO con la coordenada verificada', async () => {
    const plaza = await prisma.puntos_referencia.findUnique({ where: { key: 'pr_capital_plaza_25_de_mayo' } });
    expect([plaza?.lat, plaza?.lng]).toEqual([-31.536944, -68.525]);
    const casleo = await prisma.puntos_referencia.findUnique({ where: { key: 'pr_calingasta_casleo' } });
    expect([casleo?.lat, casleo?.lng]).toEqual([-31.798611, -69.295556]);
  });

  it('una base sembrada antes de la corrección queda con el departamento correcto', async () => {
    const hospital = { key: 'pr_capital_hospital_marcial_quiroga' };
    const embalse = { key: 'pr_jachal_embalse_cuesta_del_viento' };
    await prisma.puntos_referencia.update({ where: hospital, data: { nodo_key: 'capital', nota: null } });
    await prisma.puntos_referencia.update({ where: embalse, data: { nodo_key: 'jachal', nota: null } });
    await prisma.nodos.update({ where: { key: 'capital' }, data: { poblacion: 115000 } });
    seed();
    const h = await prisma.puntos_referencia.findUnique({ where: hospital });
    const e = await prisma.puntos_referencia.findUnique({ where: embalse });
    expect([h?.nodo_key, e?.nodo_key]).toEqual(['rivadavia', 'iglesia']);
    expect(h?.nota).toContain('IGN');
    expect(e?.nota).toContain('IGN');
    expect((await prisma.nodos.findUnique({ where: { key: 'capital' } }))?.poblacion).toBe(115390);
  }, 180000);

  it('re-ejecutar db:seed no duplica (ON CONFLICT (key) DO NOTHING)', async () => {
    const antes = await prisma.puntos_referencia.count();
    seed();
    expect(await prisma.puntos_referencia.count()).toBe(antes);
  }, 180000);
});
