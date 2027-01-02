import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// 9.4: las cinco medidas del panel de adopción y quién las puede ver.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-adopcion-mas-de-32-caracteres';

const { createApp } = await import('./app.js');
const { prisma, Prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { medirAdopcion } = await import('./lib/adopcion.js');
type Panel = Awaited<ReturnType<typeof medirAdopcion>>;

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);

interface Mundo {
  usuarios?: string[];
  reportes?: [id: string, cuando: string, ejemplo?: boolean][];
  respuestas?: [quien: string, cuando: string][];
  cambios?: [reporte: string, estado: string, cuando: string][];
}

/** Mide sobre tablas temporales vacías, para que no cuenten lo de otras pruebas. */
async function medir(ahora: string, mundo: Mundo): Promise<Panel> {
  let panel: Panel | undefined;
  await prisma
    .$transaction(async (tx: any) => {
      for (const t of ['usuarios', 'reportes', 'confirmaciones', 'events_raw']) {
        const columnas = { usuarios: 'id, created_at', reportes: 'id, created_at, is_synthetic', confirmaciones: 'objeto_tipo, confirmante_hash, creado_en', events_raw: 'type, payload, occurred_at' }[t];
        await tx.$executeRawUnsafe(`CREATE TEMP TABLE ${t} ON COMMIT DROP AS SELECT ${columnas} FROM public.${t} WITH NO DATA`);
      }
      for (const [i, c] of (mundo.usuarios ?? []).entries()) await tx.$executeRaw`INSERT INTO usuarios VALUES (${'u' + i}, ${c}::text::timestamp)`;
      for (const [id, c, ejemplo] of mundo.reportes ?? []) await tx.$executeRaw`INSERT INTO reportes VALUES (${id}, ${c}::text::timestamp, ${ejemplo ?? false})`;
      for (const [q, c] of mundo.respuestas ?? []) await tx.$executeRaw`INSERT INTO confirmaciones VALUES ('reporte', ${q}, ${c}::text::timestamp)`;
      for (const [r, estado_nuevo, c] of mundo.cambios ?? [])
        await tx.$executeRaw`INSERT INTO events_raw VALUES ('reporte.estado_cambiado', ${JSON.stringify({ reporte_id: r, estado_nuevo })}::text::jsonb, ${c}::text::timestamp)`;
      panel = await medirAdopcion(tx, new Date(ahora));
    });
  return panel!;
}
const serie = (m: { serie: { valor: unknown }[] }): unknown[] => m.serie.map((s) => s.valor);

describe.skipIf(!dbUp)('el panel de adopción', () => {
  let server: Server;
  let base = '';
  beforeAll(() => {
    server = createApp().listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(async () => {
    server.close();
    await prisma.$disconnect();
  });

  it('sin entrar no se ve, un vecino tampoco, y quien modera sí', async () => {
    const pedir = (rol?: 'ciudadano' | 'moderador') =>
      fetch(base + '/api/gestion/adopcion', { headers: rol ? { Authorization: 'Bearer ' + signToken({ id: 'adopcion-' + rol, rol }) } : {} });
    expect((await pedir()).status).toBe(401);
    expect((await pedir('ciudadano')).status).toBe(403);
    const r = await pedir('moderador');
    expect(r.status).toBe(200);
    const { data } = (await r.json()) as { data: Panel };
    // Números y nada más: ni identificadores ni lugares.
    expect(Object.keys(data).sort()).toEqual(['inicio', 'medidas', 'semanas']);
    for (const m of Object.values(data.medidas)) {
      expect(Object.keys(m).sort()).toEqual(['hoy', 'serie', 'total']);
      expect(m.serie).toHaveLength(data.semanas);
    }
  });

  it('sin un reporte real no hay dato, aunque haya cuentas y ejemplos', async () => {
    const p = await medir('2027-03-10T12:00:00Z', { usuarios: ['2027-03-01 12:00'], reportes: [['ej', '2027-03-01 12:00', true]] });
    expect([p.inicio, p.semanas]).toEqual([null, 0]);
    for (const m of Object.values(p.medidas)) expect(m).toEqual({ hoy: null, total: null, serie: [] });
  });

  it('cuenta cada medida en su semana y no repite', async () => {
    const p = await medir('2027-03-10T15:00:00Z', {
      usuarios: ['2027-02-01 12:00', '2027-03-02 12:00', '2027-03-10 12:00'],
      reportes: [['a', '2027-03-01 15:00'], ['b', '2027-03-08 15:00'], ['c', '2027-03-10 14:00'], ['ej', '2027-02-01 12:00', true]],
      respuestas: [['ana', '2027-03-02 12:00'], ['ana', '2027-03-09 12:00'], ['beto', '2027-03-10 12:00']],
      cambios: [
        ['a', 'evaluating', '2027-03-02 12:00'],
        ['a', 'in_progress', '2027-03-09 12:00'],
        ['a', 'resolved', '2027-03-10 12:00'],
        ['b', 'descartado', '2027-03-09 12:00'],
        ['ej', 'resolved', '2027-03-02 12:00'],
      ],
    });
    expect([p.inicio, p.semanas]).toEqual(['2027-03-01', 2]);
    const { cuentas, reportes, corroboradores, avanzaron, resueltos } = p.medidas;
    expect([cuentas.hoy, cuentas.total, serie(cuentas)]).toEqual([1, 3, [2, 3]]);
    expect([reportes.hoy, reportes.total, serie(reportes)]).toEqual([1, 3, [1, 2]]);
    expect([corroboradores.hoy, corroboradores.total, serie(corroboradores)]).toEqual(['menos_de_5', 'menos_de_5', ['menos_de_5', 'menos_de_5']]);
    expect([avanzaron.hoy, avanzaron.total, serie(avanzaron)]).toEqual([0, 1, [1, 0]]);
    expect([resueltos.hoy, resueltos.total, serie(resueltos)]).toEqual([1, 1, [0, 1]]);
  });

  it('con menos de cinco vecinos no dice cuántos, aunque hayan respondido mucho', async () => {
    const reportes: Mundo['reportes'] = [['a', '2027-03-01 15:00']];
    const dia1 = '2027-03-01 15:00';
    const cinco = ['a', 'b', 'c', 'd', 'e'].map((q): [string, string] => [q, '2027-03-09 15:00']);
    const una = await medir('2027-03-09T18:00:00Z', { reportes, respuestas: Array(6).fill(['ana', dia1]) });
    expect(una.medidas.corroboradores).toEqual({ hoy: 0, total: 'menos_de_5', serie: [{ semana: 1, valor: 'menos_de_5' }, { semana: 2, valor: 0 }] });
    const varias = await medir('2027-03-09T18:00:00Z', { reportes, respuestas: [['a', dia1], ...cinco] });
    expect(varias.medidas.corroboradores).toEqual({ hoy: 5, total: 5, serie: [{ semana: 1, valor: 'menos_de_5' }, { semana: 2, valor: 5 }] });
  });

  it('el día es el de San Juan: a las 22 sigue siendo hoy', async () => {
    // 2-mar 01:00 UTC es 1-mar a las 22 en San Juan; la semana 2 empieza el 8 a las 0.
    const mundo: Mundo = { reportes: [['a', '2027-03-02 01:00']] };
    expect(await medir('2027-03-02T02:00:00Z', mundo)).toMatchObject({ inicio: '2027-03-01', semanas: 1, medidas: { reportes: { hoy: 1 } } });
    expect((await medir('2027-03-08T02:59:00Z', mundo)).semanas).toBe(1);
    expect((await medir('2027-03-08T03:00:00Z', mundo)).semanas).toBe(2);
  });
});
