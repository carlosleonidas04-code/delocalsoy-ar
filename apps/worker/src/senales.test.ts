import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';

// WP-3.3 (D-AR-4): cada sello de un reporte vuelve a calcular su fila en
// `senales`. Postgres y Redis reales: sin alguno de los dos, se saltea.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.REDIS_URL = process.env.TEST_REDIS_URL ?? 'redis://localhost:6379';

const { prisma } = await import('@delocalsoy/db');
const { pingRedis, redisCommand, xaddEventReference } = await import('@delocalsoy/redis');
const { consumeSenalesOnce, SENALES_GROUP, SENALES_STREAM } = await import('./senales.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const redisUp = (await pingRedis()) === 'ok';
const marca = 'wp33-' + randomUUID();

/** Lo que hace la API: guarda el sello y publica la referencia. */
async function sellar(type: string, reporte_id: string, hashPublicado?: string): Promise<void> {
  const sello = await prisma.events_raw.create({
    data: { type, payload: { reporte_id }, hash: marca + randomUUID(), occurred_at: new Date() },
  });
  const referencia = { event_id: sello.id, type, hash: hashPublicado ?? sello.hash, occurred_at: sello.occurred_at.toISOString() };
  // xaddEventReference abandona a los 1,5 s y devuelve null sin avisar (ADR-032).
  // Si igual había llegado, queda repetida, y repetir da lo mismo.
  for (let i = 0; i < 5; i += 1) if ((await xaddEventReference(SENALES_STREAM, referencia)) !== null) return;
  throw new Error('Redis no recibió la referencia');
}
async function vaciar(): Promise<void> {
  // El stream trae lo que dejaron otras pruebas.
  for (let i = 0; i < 500 && (await consumeSenalesOnce('t')).acked > 0; i += 1);
}
const fila = (reporte_id: string) => prisma.senales.findUnique({ where: { reporte_id } });

describe.skipIf(!dbUp || !redisUp)('las señales de los reportes (WP-3.3)', () => {
  afterAll(async () => {
    await prisma.events_raw.deleteMany({ where: { hash: { startsWith: marca } } });
    await prisma.reportes.deleteMany({ where: { hash: { startsWith: marca } } });
  });

  it('sigue al reporte desde que llega hasta que se descarta, y no deja entregas pendientes', async () => {
    const nodo = await prisma.nodos.findUniqueOrThrow({ where: { key: 'iglesia' } });
    const { id } = await prisma.reportes.create({
      data: { nodo_id: nodo.id, categoria: 'agua', lat: -30.2, lng: -69.2, is_synthetic: false, hash: marca + 'r' },
    });
    await sellar('reporte.recibido', id);
    await vaciar();
    expect(await fila(id)).toMatchObject({ estado: 'received', clave: 'iglesia', ancestros: ['iglesia'], corroboraciones: 0 });

    await prisma.reportes.update({ where: { id }, data: { estado: 'evaluating' } });
    await sellar('reporte.estado_cambiado', id);
    await sellar('reporte.corroborado', id);
    await vaciar();
    expect(await fila(id)).toMatchObject({ estado: 'evaluating', corroboraciones: 1 });

    // Una referencia que no coincide con el sello guardado no dispara nada.
    await prisma.reportes.update({ where: { id }, data: { estado: 'descartado' } });
    await sellar('reporte.estado_cambiado', id, 'otro-hash');
    await vaciar();
    expect(await fila(id)).not.toBeNull();
    await sellar('reporte.estado_cambiado', id);
    await vaciar();
    expect(await fila(id)).toBeNull();
    expect(((await redisCommand(['XPENDING', SENALES_STREAM, SENALES_GROUP])) as unknown[])[0]).toBe(0);
  }, 60000);
});
