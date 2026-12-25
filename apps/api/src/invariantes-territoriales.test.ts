import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ResidenciaAltaSchema } from '@delocalsoy/contracts';
import { afterAll, describe, expect, it } from 'vitest';

// WP-0.3 del rediseño (Ola 0 — Suelo firme, ADR-094 propuesto): prueba
// guardián de invariantes territoriales. El territorio del repo está
// partido (radiografía 18-dic, P2): las tablas de dominio anclan por texto
// (nodo_key / subnodo_key) SIN FK, y una clave huérfana no rompe ni build
// ni migraciones — solo desaparece el ancla del lugar. Este test recorre
// TODAS las columnas nodo_key / subnodo_key que existan en el esquema
// public (descubrimiento dinámico vía information_schema: las tablas nuevas
// quedan cubiertas solas) y exige 0 filas huérfanas contra nodos / subnodos.
//
// CONTRA UNA BASE EFÍMERA PROPIA CON SEMILLA (iteración 2, tras el hallazgo
// del propio CI, run #1950 del PR de este paquete): el job `test` comparte
// UNA base entre todas las suites y varias de ellas siembran filas con
// subnodo_key que NO existe en subnodos — fixtures legítimos de prueba
// (p. ej. social-m3-s4-sumideros crea 'm3s4-x' vía POST y la API la
// acepta: el alta no valida el ancla territorial, síntoma P2 real
// documentado en el issue #1044). Contra la base compartida el guardián
// reportaba esos fixtures como huérfanos y el verde dependía del ORDEN de
// las suites, no del dato. La guarda corre entonces contra una base
// efímera creada por este propio test: CREATE DATABASE → CREATE EXTENSION
// postgis (idempotente; la migración 0_init también la crea) → db:deploy
// (las mismas migraciones versionadas que el job `test`) → db:seed (las
// 30 semillas canónicas, mismo lote atómico de seed.mjs (28 + lote 4 Capital +
// corrección de labels) → invariantes →
// DROP DATABASE. Es la «base con semilla» que exige la aceptación del
// paquete, sin la contaminación de fixtures de otras suites (R15: nada se
// simula; el dato contra el que se reclama es el real de las semillas).
//
// Sobre una base inalcanzable → skip honesto (patrón
// nodos-codase-alto-sierra.test.ts). Sin privilegio CREATE DATABASE →
// skip honesto con aviso (la guarda no puede correr; no toca la base
// compartida). Si el montaje falla por cualquier otra causa → la primera
// prueba queda ROJA con el error: una guarda que no puede correr no
// puede quedar verde.
//
// WP-0.3b (R6): el skip honesto vale FUERA del runner — en una máquina
// sin Postgres el desarrollador no debe ver rojo. Pero DENTRO del job
// `test` de CI (CI=true, que GitHub Actions define siempre) un skip
// esconde la guarda: el job provee Postgres y el privilegio, así que si
// no puede correr, el CI tiene que quedar ROJO, no verde por ausencia.
// El describe «en CI la guarda corre o el CI queda rojo» implementa
// exactamente eso.
//
// WP-0.3b (cierre): los invariantes I-1 a I-5 de la especificación del
// slice «una sola fuente» (ADR-088) aterrizaron en docs/rediseno/
// ESPECIFICACION_SLICE_UNA_SOLA_FUENTE.md y corren acá abajo, verbatim
// de su §5, contra la misma base efímera con semilla. I-6 es prueba de
// contrato (tipos contra SubnodoTipoSchema), no SQL: le toca al slice
// S1 en la web.

process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
const URL_ADMIN = process.env.DATABASE_URL;

const { prisma } = await import('@delocalsoy/db');

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

// Base efímera: mismo servidor y credenciales, otro nombre.
const BASE_EFIMERA = 'delocalsoy_wp03_guardian';
const urlEfimera = (): string => {
  const u = new URL(URL_ADMIN);
  u.pathname = '/' + BASE_EFIMERA;
  return u.toString();
};

let errorMontaje: string | undefined;
let sinPrivilegioCrearBase = false;

if (dbUp) {
  let baseCreada = false;
  try {
    // Limpieza defensiva de corridas previas interrumpidas (WITH (FORCE):
    // desconecta sesiones remanentes; PostgreSQL >= 13, el CI corre 16).
    await prisma.$executeRawUnsafe(`DROP DATABASE IF EXISTS "${BASE_EFIMERA}" WITH (FORCE)`);
    await prisma.$executeRawUnsafe(`CREATE DATABASE "${BASE_EFIMERA}"`);
    baseCreada = true;
    // El proxy de @delocalsoy/db reconstruye el cliente al cambiar la URL
    // (fix #949): las consultas siguientes ya apuntan a la base efímera.
    process.env.DATABASE_URL = urlEfimera();
    await prisma.$executeRawUnsafe('CREATE EXTENSION IF NOT EXISTS postgis');
    // db:deploy + db:seed: exactamente los pasos del job `test` de CI,
    // heredando el DATABASE_URL efímero del proceso.
    execSync('pnpm --filter @delocalsoy/db db:deploy', { cwd: repoRoot, stdio: 'pipe', timeout: 240_000 });
    execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: repoRoot, stdio: 'pipe', timeout: 240_000 });
  } catch (err) {
    // Limpieza completa por el camino del error: sin base efímera remanente
    // y con el env del worker restaurado (lección #949) antes de reportar.
    await Promise.resolve(prisma.$disconnect?.()).catch(() => undefined);
    process.env.DATABASE_URL = URL_ADMIN;
    if (baseCreada) {
      await prisma
        .$executeRawUnsafe(`DROP DATABASE IF EXISTS "${BASE_EFIMERA}" WITH (FORCE)`)
        .catch(() => undefined);
    }
    const e = err as { message?: string; stderr?: { toString(): string } };
    const detalle = [e?.message, e?.stderr?.toString().slice(-1500)].filter(Boolean).join('\n');
    if (/permission denied to create database|must be owner/i.test(detalle)) {
      sinPrivilegioCrearBase = true;
      console.warn(
        '[wp03] sin privilegio CREATE DATABASE: la guarda se salta (no puede correr) y la base compartida queda intacta',
      );
    } else {
      errorMontaje = detalle.slice(0, 2000) || String(err);
    }
  }
}

afterAll(async () => {
  // #949: restaurar el env del worker para las suites siguientes.
  await Promise.resolve(prisma.$disconnect?.()).catch(() => undefined);
  process.env.DATABASE_URL = URL_ADMIN;
  if (dbUp && !errorMontaje && !sinPrivilegioCrearBase) {
    await prisma
      .$executeRawUnsafe(`DROP DATABASE IF EXISTS "${BASE_EFIMERA}" WITH (FORCE)`)
      .catch(() => undefined);
  }
  await Promise.resolve(prisma.$disconnect?.()).catch(() => undefined);
});

// WP-0.3b (R6): en CI la guarda corre, o el CI queda rojo. GitHub Actions
// define CI=true en todos sus runners; fuera de CI este describe se salta
// (skip honesto en la máquina del desarrollador sin base).
const EN_CI = process.env.CI === 'true';
const guardaNoCorre = !dbUp || sinPrivilegioCrearBase;

describe.skipIf(!(EN_CI && guardaNoCorre))(
  'Guardián WP-0.3b: en CI la guarda corre o el CI queda rojo (R6)',
  () => {
    it('sin base o sin privilegio CREATE DATABASE, el job test no puede saltarse la guarda', () => {
      throw new Error(
        dbUp
          ? '[wp03] CI sin privilegio CREATE DATABASE: la guarda se saltó y el CI quedaría verde por ausencia (R6). El job test debe correr con un rol con ese privilegio.'
          : '[wp03] CI sin base alcanzable: la guarda se saltó y el CI quedaría verde por ausencia (R6). El job test debe proveer Postgres (servicio postgres del workflow).',
      );
    });
  },
);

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

describe.skipIf(!dbUp || sinPrivilegioCrearBase)(
  'Guardián WP-0.3: invariantes territoriales (base efímera con semilla)',
  () => {
    it('la base efímera se monta y se siembra (db:deploy + db:seed)', () => {
      expect(errorMontaje, 'falla el montaje de la base efímera').toBeUndefined();
    });

    it.skipIf(!!errorMontaje)(
      'la base con semilla tiene el vocabulario cargado — sobre una base vacía esto no prueba nada',
      async () => {
        const nodos = await prisma.nodos.count();
        const subnodos = await prisma.subnodos.count();
        expect(nodos, '19 departamentos (expansión #1014)').toBe(19);
        expect(subnodos, 'distritos, parajes y barrios GSN (6/6 tandas)').toBeGreaterThan(1300);
      },
    );

    it.skipIf(!!errorMontaje)(
      'el descubrimiento dinámico encuentra las tablas de dominio (sanidad del guardián)',
      async () => {
        const columnas = await columnasTerritoriales();
        expect(columnas.length, 'columnas nodo_key/subnodo_key en el esquema').toBeGreaterThan(20);
        // El propio vocabulario ancla: subnodos.nodo_key → nodos.
        expect(columnas).toContainEqual({ tabla: 'subnodos', columna: 'nodo_key' });
      },
    );

    it.skipIf(!!errorMontaje)('ninguna nodo_key de dominio queda huérfana contra nodos', async () => {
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

    it.skipIf(!!errorMontaje)('ninguna subnodo_key de dominio queda huérfana contra subnodos', async () => {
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

    it.skipIf(!!errorMontaje)(
      'el detector encuentra una clave huérfana plantada a propósito (eficacia de la guarda)',
      async () => {
        // Acreditación de aceptación del WP-0.3: se planta una tabla con una
        // nodo_key inexistente, el MISMO detector debe encontrarla y, tras
        // limpiarla, el invariante vuelve a 0. La tabla se elimina en finally
        // (y la base entera se elimina en afterAll: sin residuos).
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
          expect(
            descubiertas.length,
            'la tabla nueva queda cubierta por el descubrimiento dinámico',
          ).toBe(1);
          const total = await huerfanos({ tabla: tablaGuarda, columna: 'nodo_key' });
          expect(total, 'la clave plantada debe detectarse').toBe(1);
        } finally {
          await prisma
            .$executeRawUnsafe(`DROP TABLE IF EXISTS "${tablaGuarda}"`)
            .catch(() => undefined);
        }
        const despues = (await columnasTerritoriales()).map((c) => `${c.tabla}.${c.columna}`);
        expect(despues).not.toContain(`${tablaGuarda}.nodo_key`);
      },
    );

    // ---- I-1 a I-5: slice «una sola fuente» (ADR-088, docs/rediseno/
    // ESPECIFICACION_SLICE_UNA_SOLA_FUENTE.md §5). El SQL es verbatim de
    // la especificación; cada consulta debe devolver 0 filas contra la
    // base con semilla (verificación del veedor 18-dic sobre main @
    // 295c074: las cinco dan 0 y 166 subnodos tienen parent_key, no es
    // cero por vacío).
    // WP-2.16: el selector de la web usa una lista generada desde la base. Si
    // una semilla cambia un tipo o un distrito, hay que volver a generarla:
    // packages/db/scripts/generar-lugares-web.ts.
    it.skipIf(!!errorMontaje)('la lista de lugares de la web dice lo mismo que la base', async () => {
      const fuente = readFileSync(`${repoRoot}apps/web/src/lib/lugaresDatos.ts`, 'utf8');
      const TIPOS: Record<string, string> = { district: 'd', locality: 'l', barrio: 'b', paraje: 'p', subparaje: 'p' };
      const enWeb = new Map<string, string[]>();
      for (const [, departamento, filas] of fuente.matchAll(/^ {2}(\w+): `\n([^`]+)\n`,$/gm)) {
        for (const fila of filas.split('\n')) {
          const [cola, , tipo, padre, punto] = fila.split('|');
          enWeb.set(`sj_${departamento}_${cola}`, [departamento, tipo, padre && `sj_${departamento}_${padre}`, punto]);
        }
      }
      const base = (await prisma.$queryRawUnsafe(
        'SELECT key, nodo_key, type, parent_key, lat, lng FROM subnodos',
      )) as Array<{ key: string; nodo_key: string; type: string; parent_key: string | null; lat: number | null; lng: number | null }>;
      expect([...enWeb.keys()].sort()).toEqual(base.map((s) => s.key).sort());
      const distintos = base.filter((s) => {
        const [departamento, tipo, padre, punto] = enWeb.get(s.key)!;
        const [lat, lng] = punto.split(',').map(Number);
        return (
          departamento !== s.nodo_key ||
          (tipo !== '=' && (tipo !== TIPOS[s.type] || padre !== (s.parent_key ?? ''))) ||
          (punto !== '' && (Math.abs(lat - s.lat!) > 1e-5 || Math.abs(lng - s.lng!) > 1e-5))
        );
      });
      expect(distintos.map((s) => s.key), 'volver a generar la lista de la web').toEqual([]);
    });

    // WP-2.9: 60 barrios tenían una clave más larga que el tope del contrato.
    it.skipIf(!!errorMontaje)('en cualquier lugar de la base se puede declarar que uno vive', async () => {
      const claves = (await prisma.$queryRawUnsafe('SELECT key FROM subnodos')) as Array<{ key: string }>;
      expect(claves.length).toBeGreaterThan(1000);
      const rechazadas = claves.filter(({ key }) => !ResidenciaAltaSchema.safeParse({ subnodo_key: key }).success);
      expect(rechazadas.map(({ key }) => key)).toEqual([]);
    });

    it.skipIf(!!errorMontaje)('I-1: ningún subnodo apunta a un padre inexistente', async () => {
      const filas = (await prisma.$queryRawUnsafe(
        `SELECT s.key FROM subnodos s
          LEFT JOIN subnodos p ON p.key = s.parent_key
          WHERE s.parent_key IS NOT NULL AND p.key IS NULL`,
      )) as Array<{ key: string }>;
      expect(filas.map((f) => f.key), 'I-1: parent_key roto').toEqual([]);
    });

    it.skipIf(!!errorMontaje)('I-2: ningún subnodo tiene al padre en otro nodo', async () => {
      const filas = (await prisma.$queryRawUnsafe(
        `SELECT s.key FROM subnodos s JOIN subnodos p ON p.key = s.parent_key
          WHERE p.nodo_key <> s.nodo_key`,
      )) as Array<{ key: string }>;
      expect(filas.map((f) => f.key), 'I-2: padre en otro nodo').toEqual([]);
    });

    it.skipIf(!!errorMontaje)('I-3: la jerarquía de subnodos no tiene ciclos', async () => {
      const filas = (await prisma.$queryRawUnsafe(
        `WITH RECURSIVE up(origen, actual, path, ciclo) AS (
           SELECT key, parent_key, ARRAY[key], false FROM subnodos WHERE parent_key IS NOT NULL
           UNION ALL
           SELECT up.origen, s.parent_key, up.path || s.key, s.key = ANY(up.path)
           FROM up JOIN subnodos s ON s.key = up.actual
           WHERE s.parent_key IS NOT NULL AND NOT up.ciclo
         )
         SELECT DISTINCT origen FROM up WHERE ciclo`,
      )) as Array<{ origen: string }>;
      expect(filas.map((f) => f.origen), 'I-3: ciclos').toEqual([]);
    });

    it.skipIf(!!errorMontaje)('I-4: ningún subnodo tiene punto incompleto', async () => {
      const filas = (await prisma.$queryRawUnsafe(
        `SELECT key FROM subnodos WHERE (lat IS NULL) <> (lng IS NULL)`,
      )) as Array<{ key: string }>;
      expect(filas.map((f) => f.key), 'I-4: punto incompleto').toEqual([]);
    });

    it.skipIf(!!errorMontaje)('I-5: ningún subnodo con punto carece de procedencia', async () => {
      const filas = (await prisma.$queryRawUnsafe(
        `SELECT key FROM subnodos WHERE lat IS NOT NULL AND external_source IS NULL`,
      )) as Array<{ key: string }>;
      expect(filas.map((f) => f.key), 'I-5: punto sin procedencia').toEqual([]);
    });
  },
);
