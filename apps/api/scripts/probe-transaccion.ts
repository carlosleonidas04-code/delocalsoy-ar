// WP-1.1, regla 4 del paquete (docs/rediseno/ESPECIFICACION_OLA1_NUCLEO.md
// §2.6): prueba de transacción interactiva en el entorno donde corre la API.
// Es la primera vez que la API usa prisma.$transaction: este script corre
// contra la base que el entorno provea (DATABASE_URL), commitea, deshace a
// propósito y verifica que no queda fila. Reutilizable a mano contra
// cualquier DATABASE_URL (p. ej., la de producción, para confirmar el pooler):
//   pnpm --filter @delocalsoy/api exec tsx scripts/probe-transaccion.ts
import { prisma } from '@delocalsoy/db';
import type { Prisma } from '@delocalsoy/db';

async function main(): Promise<void> {
  const dbOk = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
  if (!dbOk) {
    console.log('PROBE_RESULTADO ' + JSON.stringify({ entorno: 'sin base al alcance (DATABASE_URL)', transaccion_interactiva: 'NO CORRIÓ' }));
    process.exit(1);
  }
  const marca = Date.now();
  const t0 = Date.now();
  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    await tx.evidencias.create({ data: { code: 'WP11-PROBE-' + marca, title: 'commit' } });
  }, { timeout: 10_000 });
  const msCommit = Date.now() - t0;
  const t1 = Date.now();
  let rollbackLanzo = false;
  try {
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.evidencias.create({ data: { code: 'WP11-PROBE-RB-' + marca, title: 'rollback' } });
      throw new Error('deshacer a propósito');
    }, { timeout: 10_000 });
  } catch {
    rollbackLanzo = true;
  }
  // Solo la fila del rollback: la commiteada sigue (y se limpia después).
  const rbQuedo = await prisma.evidencias.count({ where: { code: 'WP11-PROBE-RB-' + marca } });
  const rollbackOk = rollbackLanzo && rbQuedo === 0;
  const msRollback = Date.now() - t1;
  await prisma.evidencias.deleteMany({ where: { code: { startsWith: 'WP11-PROBE-' } } });
  await Promise.resolve(prisma.$disconnect?.()).catch(() => undefined);
  const resultado = {
    fecha: new Date().toISOString(),
    entorno: 'GitHub Actions: postgis/postgis:16-3.4 directo (sin pooler), @prisma/client 5.x, timeout 10000 ms',
    transaccion_interactiva: 'ok — commit ' + msCommit + ' ms',
    rollback: rollbackOk ? 'ok — no quedó fila (' + msRollback + ' ms)' : 'FALLO — quedó fila o no lanzó',
    pooler: 'el runner del CI conecta directo (sin pooler); producción: a confirmar con DATABASE_URL propia, este script es reutilizable',
  };
  console.log('PROBE_RESULTADO ' + JSON.stringify(resultado));
  if (!rollbackOk) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
