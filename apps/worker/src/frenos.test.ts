import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// 5.13, parte C: el freno de un lugar no se saca solo, y se recuerda.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
const { prisma } = await import('@delocalsoy/db');
const { recordarFrenos } = await import('./frenos.js');
const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `recordar-${Date.now()}`;
const MIN = 60_000;
const DIA = 86_400_000;

describe.skipIf(!dbUp)('el recordatorio del freno de un lugar', () => {
  const hora = new Date('2026-12-27T12:00:00Z');
  const en = (ms: number) => new Date(hora.getTime() + ms);
  let id = '';
  const avisos = (usuario: string) => prisma.avisos_propios.count({ where: { usuario_id: `${marca}-${usuario}`, objeto_id: id } });

  beforeAll(async () => {
    for (const [n, rol] of [['ana', 'admin'], ['mod', 'moderador']]) {
      await prisma.usuarios.create({ data: { id: `${marca}-${n}`, email: `${marca}-${n}@example.test`, password_hash: 'x', rol } });
    }
    id = (await prisma.frenos_pedidos.create({ data: { alcance: 'lugar', clave: marca, causa: 'falla', revisar_en: hora } })).id;
  });
  afterAll(async () => {
    await prisma.frenos_pedidos.deleteMany({ where: { clave: marca } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
  });

  it('avisa a la hora, a la media hora y una vez por día, solo a quien administra', async () => {
    const van: number[] = [];
    for (const ms of [-1, 0, 29 * MIN, 30 * MIN, 5 * 60 * MIN, DIA, DIA + MIN, 5 * DIA, 5 * DIA + MIN]) {
      await recordarFrenos(en(ms));
      van.push(await avisos('ana'));
    }
    expect(van).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4]);
    expect(await avisos('mod')).toBe(0);
  });

  it('no se saca solo; elegir otra hora empieza de nuevo, y sacado no avisa más', async () => {
    expect((await prisma.frenos_pedidos.findUniqueOrThrow({ where: { id } })).sacado_en).toBeNull();
    await prisma.frenos_pedidos.update({ where: { id }, data: { revisar_en: en(6 * DIA), recordatorios: 0 } });
    await recordarFrenos(en(6 * DIA - 1));
    expect(await avisos('ana')).toBe(4);
    // Dos veces a la vez: un solo aviso.
    await Promise.all([recordarFrenos(en(6 * DIA)), recordarFrenos(en(6 * DIA))]);
    expect(await avisos('ana')).toBe(5);
    await prisma.frenos_pedidos.update({ where: { id }, data: { sacado_en: en(6 * DIA) } });
    await recordarFrenos(en(9 * DIA));
    expect(await avisos('ana')).toBe(5);
  });
});
