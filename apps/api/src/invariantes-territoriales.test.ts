import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// WP-0.3 del rediseño (Ola 0 — Suelo firme, ADR-094 propuesto): prueba
// guardián de invariantes territoriales. El territorio del repo está
// partido (radiografía 18-dic, P2): las tablas de dominio anclan por texto
// (nodo_key / subnodo_key) SIN FK, y una clave huérfana no rompe ni build
// ni migraciones — solo desaparece el ancla del lugar. Este test recorre
// TODAS las columnas nodo_key / subnodo_key que existan en el esquema
// public (descubrimiento dinámico vía information_schema: las tablas nuevas
// quedan cubiertas solas) y exige 0 filas huérfanas contra nodos / subnodos.
//
// Sobre una base vacía no prueba nada (aceptación del WP-0.3): primero
// acredita que el vocabulario está cargado (19 nodos, > 1300 subnodos) y
// después reclama las invariantes. Sin base → skip honesto (patrón
// nodos-codase-alto-sierra.test.ts).
//
// NOTA de alcance: los invariantes I-1 a I-5 de la especificación del slice
// «una sola fuente» (ADR-088) aún no están en el repo; cuando aterricen,
// este archivo es el lugar natural para sumarlos.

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

interface ColumnaTerritorial {
  tabla: string;
  columna: 'nodo_key' | 'subnodo_key';
}

/** Columnas nodo_key / subnodo_key del esquema public (descubrimiento dinámico). */
async function columnasTerritoriales(): Promise<ColumnaTerritorial[]> {
  const filas = (await prisma.$queryRawUnsafe(
    `SELECT table_name AS tabla, column_name AS columna
       FROM information_schema.columns
      WHERE table_schema = 'public'
        AND column_name IN ('nodo_key', 'subnodo_key')
      ORDER BY table_name, column_name`,
  )) as Array<{ tabla: string; columna: string }>;
  return filas.map((f) => ({ tabla: f.tabla, columna: f.columna as ColumnaTerritorial['columna'] }));
}

/** Filas de una tabla cuyo ancla territorial no existe en el vocabulario. */
async function huerfanos(col: ColumnaTerritorial): Promise<number> {
  const vocabulario = col.columna === 'nodo_key' ? 'nodos' : 'subnodos';
  const filas = (await prisma.$queryRawUnsafe(
    `SELECT COUNT(*)::int AS total
       FROM "${col.tabla}" t
      WHERE t."${col.columna}" IS NOT NULL
        AND t."${col.columna}" <> ''
        AND NOT EXISTS (
          SELECT 1 FROM ${vocabulario} v WHERE v."key" = t."${col.columna}"
        )`,
  )) as Array<{ total: number }>;
  return filas[0]?.total ?? 0;
}

describe.skipIf(!dbUp)('Guardián WP-0.3: invariantes territoriales (con base y semilla)', () => {
  it('la base tiene el vocabulario cargado — sobre una base vacía esto no prueba nada', async () => {
    const nodos = await prisma.nodos.count();
    const subnodos = await prisma.subnodos.count();
    expect(nodos, '19 departamentos (expansión #1014)').toBe(19);
    expect(subnodos, 'distritos, parajes y barrios GSN (6/6 tandas)').toBeGreaterThan(1300);
  });

  it('el descubrimiento dinámico encuentra las tablas de dominio (sanidad del guardián)', async () => {
    const columnas = await columnasTerritoriales();
    expect(columnas.length, 'columnas nodo_key/subnodo_key en el esquema').toBeGreaterThan(20);
    // El propio vocabulario ancla: subnodos.nodo_key → nodos.
    expect(columnas).toContainEqual({ tabla: 'subnodos', columna: 'nodo_key' });
  });

  it('ninguna nodo_key de dominio queda huérfana contra nodos', async () => {
    const columnas = (await columnasTerritoriales()).filter((c) => c.columna === 'nodo_key');
    const huerfanas: string[] = [];
    for (const col of columnas) {
      const total = await huerfanos(col);
      if (total > 0) huerfanas.push(`${col.tabla}: ${total}`);
    }
    expect(
      huerfanas,
      'tablas con nodo_key que no existe en nodos (ancla rota, radiografía P2)',
    ).toEqual([]);
  });

  it('ninguna subnodo_key de dominio queda huérfana contra subnodos', async () => {
    const columnas = (await columnasTerritoriales()).filter((c) => c.columna === 'subnodo_key');
    const huerfanas: string[] = [];
    for (const col of columnas) {
      const total = await huerfanos(col);
      if (total > 0) huerfanas.push(`${col.tabla}: ${total}`);
    }
    expect(
      huerfanas,
      'tablas con subnodo_key que no existe en subnodos (ancla rota, radiografía P2)',
    ).toEqual([]);
  });

  it('el detector encuentra una clave huérfana plantada a propósito (eficacia de la guarda)', async () => {
    // Acreditación de aceptación del WP-0.3: se planta una tabla con una
    // nodo_key inexistente, el MISMO detector debe encontrarla y, tras
    // limpiarla, el invariante vuelve a 0. La tabla se elimina en finally:
    // sin residuos para las suites siguientes.
    const tablaGuarda = 'wp03_guardia_huerfanos';
    const antes = (await columnasTerritoriales()).map((c) => `${c.tabla}.${c.columna}`);
    expect(antes).not.toContain(`${tablaGuarda}.nodo_key`);
    try {
      await prisma.$executeRawUnsafe(
        `CREATE TABLE "${tablaGuarda}" (id serial PRIMARY KEY, nodo_key text)`,
      );
      await prisma.$executeRawUnsafe(
        `INSERT INTO "${tablaGuarda}" (nodo_key) VALUES ('zz_wp03_clave_inexistente')`,
      );
      const descubiertas = (await columnasTerritoriales()).filter(
        (c) => c.tabla === tablaGuarda && c.columna === 'nodo_key',
      );
      expect(descubiertas.length, 'la tabla nueva queda cubierta por el descubrimiento dinámico').toBe(1);
      const total = await huerfanos({ tabla: tablaGuarda, columna: 'nodo_key' });
      expect(total, 'la clave plantada debe detectarse').toBe(1);
    } finally {
      await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS "${tablaGuarda}"`).catch(() => undefined);
    }
    const despues = (await columnasTerritoriales()).map((c) => `${c.tabla}.${c.columna}`);
    expect(despues).not.toContain(`${tablaGuarda}.nodo_key`);
  });
});
