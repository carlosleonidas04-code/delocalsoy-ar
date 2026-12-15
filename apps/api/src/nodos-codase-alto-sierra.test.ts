import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Cierre de deuda territorial Tanda 1 (veredictos DH 15/12/2026): cod_ase de
// departamento para nodos (18 derivados de external_id BAHRA/Georef ya
// ratificados en seeds; Capital NULL honesto R15) + Alto de Sierra Este con
// cod_ase BAHRA 70063010 y centroide de fuente alternativa (Wikipedia es,
// ratificado DH, patrón #1016). Alto de Sierra (Santa Lucía) sigue NULL.
// Requiere Postgres/PostGIS real; sin base → skip honesto (patrón subnodos-rutas).

process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';

const { prisma } = await import('@delocalsoy/db');

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

beforeAll(() => {
  if (dbUp) execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: repoRoot, stdio: 'pipe' });
}, 60_000);

afterAll(async () => {
  await prisma.$disconnect();
});

describe('nodos cod_ase + Alto de Sierra Este (veredicto DH 15/12)', () => {
  it.skipIf(!dbUp)('19 nodos: 18 con cod_ase BAHRA/INDEC derivado de seeds, capital NULL honesto', async () => {
    const nodos = await prisma.nodos.findMany({ select: { key: true, cod_ase: true } });
    expect(nodos.length).toBe(19);
    const mapa: Record<string, string | null> = Object.fromEntries(nodos.map((n: any) => [n.key, n.cod_ase]));
    expect(mapa['capital'], 'capital sin fuente ratificada (R15)').toBeNull();
    const esperados: Record<string, string> = {
      albardon: '70007', angaco: '70014', calingasta: '70021', caucete: '70035',
      chimbas: '70042', iglesia: '70049', jachal: '70056', nueve_de_julio: '70063',
      pocito: '70070', rawson: '70077', rivadavia: '70084', san_martin: '70091',
      santa_lucia: '70098', sarmiento: '70105', ullum: '70112', valle_fertil: '70119',
      veinticinco_de_mayo: '70126', zonda: '70133'
    };
    for (const [k, v] of Object.entries(esperados)) {
      expect(mapa[k], 'cod_ase de ' + k).toBe(v);
    }
  });

  it.skipIf(!dbUp)('veredicto DH: Alto de Sierra Este 70063010 + punto ratificado; Santa Lucía NULL', async () => {
    const este = await prisma.subnodos.findFirst({ where: { key: 'sj_nueve_de_julio_alto_de_sierra_este' } });
    expect(este).not.toBeNull();
    expect(este!.external_id).toBe('70063010');
    expect(este!.external_source).toBe('wikipedia_es');
    expect(este!.lat).toBeCloseTo(-31.5383, 4);
    expect(este!.lng).toBeCloseTo(-68.4136, 4);
    const sl = await prisma.subnodos.findFirst({ where: { key: 'sj_santa_lucia_alto_de_sierra' } });
    expect(sl!.external_id).toBeNull();
    expect(sl!.lat).toBeNull();
    expect(sl!.lng).toBeNull();
  });
});
