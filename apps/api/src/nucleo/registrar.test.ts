import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Prisma } from '@delocalsoy/db';

// WP-1.1 (Ola 1 — núcleo). Aceptación §2.6: pruebas contra una base efímera
// con el patrón de invariantes-territoriales.test.ts: CREATE DATABASE →
// CREATE EXTENSION postgis → db:deploy (mismas migraciones versionadas del
// job test) → pruebas → DROP DATABASE. Sin seed: las escrituras de dominio
// usan la tabla `evidencias` del esquema real (code @unique), sin depender
// de datos canónicos. Sobre una base inalcanzable o sin privilegio
// CREATE DATABASE → skip honesto FUERA del runner; DENTRO del job test del
// CI (CI=true) el skip escondería la guarda y el CI tiene que quedar rojo.

process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
const URL_ADMIN = process.env.DATABASE_URL;

const { prisma } = await import('@delocalsoy/db');
const { corregir, registrar, transicionar } = await import('./index.js');

const repoRoot = fileURLToPath(new URL('../../../../', import.meta.url));

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

const BASE_EFIMERA = 'delocalsoy_wp11_nucleo';
const urlEfimera = (): string => {
  const u = new URL(URL_ADMIN);
  u.pathname = '/' + BASE_EFIMERA;
  return u.toString();
};

let errorMontaje: string | undefined;
let sinPrivilegioCrearBase = false;
let baseLista = false;

if (dbUp) {
  let baseCreada = false;
  try {
    await prisma.$executeRawUnsafe(`DROP DATABASE IF EXISTS "${BASE_EFIMERA}" WITH (FORCE)`);
    await prisma.$executeRawUnsafe(`CREATE DATABASE "${BASE_EFIMERA}"`);
    baseCreada = true;
    // El proxy de @delocalsoy/db reconstruye el cliente al cambiar la URL
    // (fix #949): las consultas siguientes apuntan a la base efímera.
    process.env.DATABASE_URL = urlEfimera();
    await prisma.$executeRawUnsafe('CREATE EXTENSION IF NOT EXISTS postgis');
    execSync('pnpm --filter @delocalsoy/db db:deploy', { cwd: repoRoot, stdio: 'pipe', timeout: 240_000 });
    baseLista = true;
  } catch (err) {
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
    } else {
      errorMontaje = detalle.slice(0, 2000) || String(err);
    }
  }
}

afterAll(async () => {
  await Promise.resolve(prisma.$disconnect?.()).catch(() => undefined);
  process.env.DATABASE_URL = URL_ADMIN;
  if (dbUp && !errorMontaje && !sinPrivilegioCrearBase) {
    await prisma
      .$executeRawUnsafe(`DROP DATABASE IF EXISTS "${BASE_EFIMERA}" WITH (FORCE)`)
      .catch(() => undefined);
  }
});

const debeCorrer = dbUp && !errorMontaje && !sinPrivilegioCrearBase && baseLista;

describe('en CI la guarda corre o el CI queda rojo (patrón WP-0.3b)', () => {
  it('base efímera montada', () => {
    if (!process.env.CI) return;
    expect(dbUp, '¿Postgres al alcance?').toBe(true);
    expect(sinPrivilegioCrearBase, '¿privilegio CREATE DATABASE?').toBe(false);
    expect(errorMontaje ?? '', 'montaje').toBe('');
    expect(baseLista, '¿base desplegada?').toBe(true);
  });
});

describe.skipIf(!debeCorrer)('registrar/corregir/transicionar (WP-1.1) contra base efímera', () => {
  beforeEach(async () => {
    await prisma.evidencias.deleteMany({ where: { code: { startsWith: 'WP11-' } } });
    await prisma.events_raw.deleteMany({
      where: { OR: [{ type: { startsWith: 'wp11.' } }, { type: 'evidencia.corregido' }, { hash: { startsWith: 'wp11-' } }] },
    });
  });

  it('alta creada: fila del dominio y sello en la misma transacción', async () => {
    const r = await registrar({
      escribir: (tx) => tx.evidencias.create({ data: { code: 'WP11-A', title: 'prueba núcleo' } }),
      sello: (fila) => ({ tipo: 'wp11.prueba', payload: { code: 'WP11-A', id: fila.id } }),
    });
    expect(r.estado).toBe('creado');
    if (r.estado !== 'creado') return;
    const fila = await prisma.evidencias.findUnique({ where: { code: 'WP11-A' } });
    expect(fila?.title).toBe('prueba núcleo');
    const sello = await prisma.events_raw.findFirst({ where: { type: 'wp11.prueba' } });
    expect(sello?.id).toBe(r.eventoId);
    expect(sello?.occurred_at).toBeInstanceOf(Date);
  });

  it('duplicado por P2002 en el dominio: no deja nada escrito (la ruta responde 409, como hoy)', async () => {
    const alta = () =>
      registrar({
        escribir: (tx) => tx.evidencias.create({ data: { code: 'WP11-B', title: 'duplicado' } }),
        sello: () => ({ tipo: 'wp11.dominio', payload: { code: 'WP11-B' } }),
      });
    expect((await alta()).estado).toBe('creado');
    expect(await alta()).toEqual({ estado: 'duplicado' });
    // Solo quedó el sello del primer alta: el segundo se deshace entero.
    expect(await prisma.events_raw.count({ where: { type: 'wp11.dominio' } })).toBe(1);
  });

  it('duplicado por P2002 en el sello (hash explícito ya existente)', async () => {
    const { hashContenido } = await import('./hash.js');
    const hashFijo = hashContenido('wp11-hash-fijo');
    const primera = await registrar({
      escribir: (tx) => tx.evidencias.create({ data: { code: 'WP11-C1', title: 'primera' } }),
      sello: () => ({ tipo: 'wp11.fijo', payload: { n: 1 }, hash: hashFijo }),
    });
    expect(primera.estado).toBe('creado');
    const segunda = await registrar({
      escribir: (tx) => tx.evidencias.create({ data: { code: 'WP11-C2', title: 'segunda' } }),
      sello: () => ({ tipo: 'wp11.fijo', payload: { n: 2 }, hash: hashFijo }),
    });
    expect(segunda).toEqual({ estado: 'duplicado' });
    // La fila del dominio del segundo alta también se deshace.
    expect(await prisma.evidencias.count({ where: { code: { startsWith: 'WP11-C' } } })).toBe(1);
  });

  it('sellos iguales en el mismo milisegundo: se guardan todos, a la vez o de a uno', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-27T12:00:00.000Z') });
    try {
      const alta = (n: number) =>
        registrar({
          escribir: (tx) => tx.evidencias.create({ data: { code: 'WP11-I' + n, title: 'igual' } }),
          sello: () => ({ tipo: 'wp11.igual', payload: { accion: 'borrada' } }),
        });
      const estados = [...(await Promise.all([1, 2, 3, 4, 5].map(alta))), await alta(6)].map((r) => r.estado);
      expect(estados).toEqual(Array(6).fill('creado'));
    } finally {
      vi.useRealTimers();
    }
    const sellos = await prisma.events_raw.findMany({ where: { type: 'wp11.igual' }, orderBy: { occurred_at: 'asc' } });
    expect(sellos.map((e: { occurred_at: Date }) => e.occurred_at.getMilliseconds())).toEqual([0, 1, 2, 3, 4, 5]);
    // La huella sigue siendo la de su fecha y su contenido: se puede comprobar.
    const { hashSello } = await import('./hash.js');
    for (const e of sellos) expect(e.hash).toBe(hashSello(e.type, e.occurred_at, e.payload));
  });

  it('sello que falla: la transacción se deshace y no queda fila del dominio', async () => {
    await expect(
      registrar({
        escribir: (tx) => tx.evidencias.create({ data: { code: 'WP11-D', title: 'no debe quedar' } }),
        // Caso armado: un sello con tipo inválido revienta dentro de la
        // transacción y TODO se deshace (hoy eso lo hace la ruta a mano).
        sello: () => ({ tipo: null as unknown as string, payload: {} }),
      }),
    ).rejects.toThrow();
    expect(await prisma.evidencias.count({ where: { code: 'WP11-D' } })).toBe(0);
  });

  it('Redis caído: la publicación falla abierta y la respuesta sale igual', async () => {
    const redisVivo = process.env.REDIS_URL;
    process.env.REDIS_URL = 'redis://127.0.0.1:9'; // puerto descarte: conexión rehusada
    try {
      const r = await registrar({
        escribir: (tx) => tx.evidencias.create({ data: { code: 'WP11-E', title: 'sin redis' } }),
        sello: () => ({ tipo: 'wp11.sin-redis', payload: { code: 'WP11-E' } }),
      });
      expect(r.estado).toBe('creado');
      expect(await prisma.evidencias.count({ where: { code: 'WP11-E' } })).toBe(1);
    } finally {
      process.env.REDIS_URL = redisVivo;
    }
  });

  it('PII en modo aviso: no bloquea y el payload nunca va a la salida', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const r = await registrar({
        escribir: (tx) => tx.evidencias.create({ data: { code: 'WP11-F', title: 'aviso pii' } }),
        sello: () => ({
          tipo: 'wp11.pii',
          payload: { nota: 'mi documento es 20.123.456 y escribo desde a@b.com' },
        }),
      });
      expect(r.estado).toBe('creado');
      const salida = warn.mock.calls.map((c) => c.join(' ')).join('\n');
      expect(salida).toContain('wp11.pii'); // el tipo de sello se anuncia
      expect(salida).toContain('DNI'); // la categoría detectada se anuncia
      expect(salida).not.toContain('20.123.456'); // JAMÁS el payload
      expect(salida).not.toContain('a@b.com');
    } finally {
      warn.mockRestore();
    }
  });

  it('corregir: cambia el dato y sella valor anterior, nuevo y motivo', async () => {
    await prisma.evidencias.create({ data: { code: 'WP11-G', title: 'título viejo' } });
    const r = await corregir({
      entidad: 'evidencia',
      id: 'WP11-G',
      campo: 'title',
      valorAnterior: 'título viejo',
      valorNuevo: 'título nuevo',
      motivo: 'corrección de prueba (ADR-038)',
      actualizar: (tx) =>
        tx.evidencias.update({ where: { code: 'WP11-G' }, data: { title: 'título nuevo' } }),
    });
    expect(r.estado).toBe('hecho');
    expect(await prisma.evidencias.findUnique({ where: { code: 'WP11-G' } })).toMatchObject({
      title: 'título nuevo',
    });
    const sello = await prisma.events_raw.findFirst({ where: { type: 'evidencia.corregido' } });
    expect(sello?.payload).toMatchObject({
      id: 'WP11-G',
      campo: 'title',
      valor_anterior: 'título viejo',
      valor_nuevo: 'título nuevo',
      motivo: 'corrección de prueba (ADR-038)',
    });
  });

  it('transicionar: la matriz válida actualiza y sella; la inválida no toca nada', async () => {
    await prisma.evidencias.create({ data: { code: 'WP11-H', title: 'estados', status: 'pendiente' } });
    const MATRIZ: Readonly<Record<string, readonly string[]>> = { pendiente: ['ok'], ok: [] };
    const invalida = await transicionar({
      matriz: MATRIZ,
      desde: 'pendiente',
      hacia: 'fallido',
      actualizar: (tx) =>
        tx.evidencias.update({ where: { code: 'WP11-H' }, data: { status: 'fallido' } }),
      sello: () => ({ tipo: 'wp11.transicion-invalida', payload: {} }),
    });
    expect(invalida).toEqual({ estado: 'transicion_invalida' });
    expect(await prisma.evidencias.findUnique({ where: { code: 'WP11-H' } })).toMatchObject({
      status: 'pendiente',
    });
    expect(await prisma.events_raw.count({ where: { type: 'wp11.transicion-invalida' } })).toBe(0);

    const valida = await transicionar({
      matriz: MATRIZ,
      desde: 'pendiente',
      hacia: 'ok',
      actualizar: (tx) =>
        tx.evidencias.update({ where: { code: 'WP11-H' }, data: { status: 'ok' } }),
      sello: (fila) => ({ tipo: 'wp11.transicion', payload: { code: 'WP11-H', status: fila.status } }),
    });
    expect(valida.estado).toBe('hecho');
    expect(await prisma.evidencias.findUnique({ where: { code: 'WP11-H' } })).toMatchObject({
      status: 'ok',
    });
    expect(await prisma.events_raw.count({ where: { type: 'wp11.transicion' } })).toBe(1);
  });

  it('WP-1.1b: la fila ya no está en el estado de origen → conflicto, sin sello', async () => {
    await prisma.evidencias.create({ data: { code: 'WP11-I', title: 'conflicto', status: 'ok' } });
    const MATRIZ: Readonly<Record<string, readonly string[]>> = { pendiente: ['ok'], ok: [] };
    const r = await transicionar({
      matriz: MATRIZ,
      desde: 'pendiente',
      hacia: 'ok',
      actualizar: async (tx) => {
        // Patrón WP-1.1b: actualización condicional. updateMany con el
        // estado de origen en el where; count 0 → null → conflicto.
        const res = await tx.evidencias.updateMany({
          where: { code: 'WP11-I', status: 'pendiente' },
          data: { status: 'ok' },
        });
        if (res.count === 0) return null;
        return tx.evidencias.findUnique({ where: { code: 'WP11-I' } });
      },
      sello: (fila) => ({ tipo: 'wp11.conflicto', payload: { code: fila.code, status: fila.status } }),
    });
    expect(r).toEqual({ estado: 'conflicto' });
    expect(await prisma.evidencias.findUnique({ where: { code: 'WP11-I' } })).toMatchObject({
      status: 'ok',
    });
    expect(await prisma.events_raw.count({ where: { type: 'wp11.conflicto' } })).toBe(0);
  });

  it('WP-1.1b: carrera real, dos transiciones simultáneas de la misma fila → una gana y la otra conflicto', async () => {
    await prisma.evidencias.create({ data: { code: 'WP11-J', title: 'carrera', status: 'pendiente' } });
    const MATRIZ: Readonly<Record<string, readonly string[]>> = { pendiente: ['ok'], ok: [] };
    const una = () =>
      transicionar({
        matriz: MATRIZ,
        desde: 'pendiente',
        hacia: 'ok',
        actualizar: async (tx) => {
          const res = await tx.evidencias.updateMany({
            where: { code: 'WP11-J', status: 'pendiente' },
            data: { status: 'ok' },
          });
          if (res.count === 0) return null;
          return tx.evidencias.findUnique({ where: { code: 'WP11-J' } });
        },
        sello: (fila) => ({ tipo: 'wp11.carrera', payload: { code: fila.code, status: fila.status } }),
      });
    const [r1, r2] = await Promise.all([una(), una()]);
    expect([r1.estado, r2.estado].sort()).toEqual(['conflicto', 'hecho']);
    expect(await prisma.evidencias.findUnique({ where: { code: 'WP11-J' } })).toMatchObject({
      status: 'ok',
    });
    expect(await prisma.events_raw.count({ where: { type: 'wp11.carrera' } })).toBe(1);
  });

  it('transacción interactiva: commit y rollback verificados en el entorno del CI', async () => {
    const t0 = Date.now();
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.evidencias.create({ data: { code: 'WP11-PROBE', title: 'commit' } });
    }, { timeout: 10_000 });
    const msCommit = Date.now() - t0;
    await expect(
      prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        await tx.evidencias.create({ data: { code: 'WP11-PROBE-RB', title: 'rollback' } });
        throw new Error('deshacer a propósito');
      }, { timeout: 10_000 }),
    ).rejects.toThrow('deshacer a propósito');
    expect(await prisma.evidencias.count({ where: { code: 'WP11-PROBE-RB' } })).toBe(0);
    console.log(
      `[wp11] transacción interactiva: commit ${msCommit} ms, rollback verificado, timeout 10000 ms`,
    );
    expect(msCommit).toBeLessThan(30_000);
  });
});
