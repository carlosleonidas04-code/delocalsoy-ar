import { randomUUID } from 'node:crypto';
import { createServer, type AddressInfo } from 'node:net';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

// 7.6: qué dice GET /api/health/vigilancia en cada caso, con la base y el Redis de verdad.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
const REDIS = process.env.TEST_REDIS_URL ?? process.env.REDIS_URL ?? 'redis://localhost:6379';
process.env.REDIS_URL = REDIS;
const { prisma } = await import('@delocalsoy/db');
const { redisCommand } = await import('@delocalsoy/redis');
const { createApp } = await import('./app.js');
const { anotarError, mirarFallas } = await import('./lib/vigilancia.js');
const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `vigilancia-${randomUUID()}`;
const MINUTO = 60_000;
const latir = (fallando: string[] = []) => redisCommand(['SET', 'vigilancia:worker', JSON.stringify(fallando), 'EX', '300']);
// Cada mirada, pasado el guardado de diez segundos.
let reloj = Date.now();
const mirar = () => mirarFallas((reloj += 11_000));

const server = createApp().listen(0, '127.0.0.1');
await new Promise((listo) => server.once('listening', listo));
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/health/vigilancia`;

describe.skipIf(!dbUp)('GET /api/health/vigilancia', () => {
  beforeEach(async () => {
    reloj = Math.max(reloj, Date.now());
    await latir();
  });
  afterAll(async () => {
    await redisCommand(['DEL', 'vigilancia:worker']);
    server.close();
  });

  it('503 con el worker parado y 200 cuando vuelve; la respuesta se guarda diez segundos', async () => {
    await redisCommand(['DEL', 'vigilancia:worker']);
    const mal = await fetch(url);
    expect([mal.status, mal.headers.get('cache-control'), await mal.json()]).toEqual([503, 'no-store', { ok: false, fallas: ['procesador'] }]);
    await latir();
    expect((await fetch(url)).status).toBe(503);
  });

  it('dice qué tareas fallan', async () => {
    await latir(['correos', 'limpieza']);
    expect(await mirar()).toEqual(expect.arrayContaining(['tarea_correos', 'tarea_limpieza']));
    expect(await mirar()).not.toContain('procesador');
  });

  it('un evento sin tomar hace más de diez minutos es un atraso; uno del sistema, no', async () => {
    // Un día lejano, sin eventos de otras suites, y el módulo recién cargado, sin nada guardado.
    const dia = Date.now() - 3650 * 86_400_000;
    vi.resetModules();
    const { mirarFallas: deCero } = await import('./lib/vigilancia.js');
    let ahora = dia;
    const ver = () => deCero((ahora += 11_000));
    const guardar = (type: string, hace: number) =>
      prisma.events_raw.create({ data: { type, payload: {}, hash: randomUUID(), occurred_at: new Date(dia), ingested_at: new Date(dia - hace) } });
    await guardar('system.prueba', 20 * MINUTO);
    const nuevo = await guardar(marca, 2 * MINUTO);
    expect(await ver()).toEqual([]);
    const viejo = await guardar(marca, 20 * MINUTO);
    expect(await ver()).toEqual(['atraso']);
    // Los dos: si no, el que queda sería un atraso la próxima vez que corra.
    await prisma.event_projections.createMany({ data: [viejo, nuevo].map((e) => ({ event_id: e.id, event_type: marca, event_hash: e.hash })) });
    expect(await ver()).toEqual([]);
  });

  it('cinco errores en diez minutos avisan; cuatro, o cinco repartidos, no', async () => {
    const ahora = reloj + 60 * MINUTO;
    reloj = ahora;
    for (let n = 0; n < 4; n += 1) anotarError(ahora);
    expect(await mirar()).not.toContain('errores');
    anotarError(ahora);
    expect(await mirar()).toContain('errores');
    reloj += 10 * MINUTO;
    expect(await mirar()).not.toContain('errores');
  });

  it('un carácter que la base no admite no es un error del servidor', async () => {
    const raiz = url.replace('/api/health/vigilancia', '');
    for (const [camino, status] of [['/api/productos?q=a%00b', 400], ['/api/productos?x=1?&q=a%00b', 400], ['/api/productos?q=a?b%00c', 400], ['/api/productos/a%00b', 404], ['/api/comercios?q=a%00b', 400], ['/api/activos/a%00b', 404]] as const) {
      expect((await fetch(raiz + camino)).status, camino).toBe(status);
    }
  });

  it('con Redis caído o que no contesta dice solo eso, y olvida los errores de mientras', async () => {
    const mudo = createServer().listen(0, '127.0.0.1');
    await new Promise((listo) => mudo.once('listening', listo));
    for (let n = 0; n < 5; n += 1) anotarError(reloj);
    try {
      for (const puerto of [9, (mudo.address() as AddressInfo).port]) {
        process.env.REDIS_URL = `redis://127.0.0.1:${puerto}`;
        expect(await mirar()).toEqual(['redis']);
      }
    } finally {
      process.env.REDIS_URL = REDIS;
      mudo.close();
    }
    expect(await mirar()).not.toContain('errores');
  });

  it('con la base caída o trabada dice solo eso', async () => {
    const mudo = createServer().listen(0, '127.0.0.1');
    await new Promise((listo) => mudo.once('listening', listo));
    const buena = process.env.DATABASE_URL;
    try {
      for (const puerto of [9, (mudo.address() as AddressInfo).port]) {
        process.env.DATABASE_URL = `postgresql://nadie:nadie@127.0.0.1:${puerto}/nada`;
        vi.resetModules();
        const { mirarFallas: deCero } = await import('./lib/vigilancia.js');
        expect(await deCero()).toEqual(['base']);
      }
    } finally {
      process.env.DATABASE_URL = buena;
      mudo.close();
    }
  });
});
