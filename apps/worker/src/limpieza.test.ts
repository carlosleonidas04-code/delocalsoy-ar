import { afterAll, describe, expect, it } from 'vitest';

// 5.7 (D-MA-23): lo vencido se borra, lo demás no, y correrla dos veces da igual.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
const { prisma } = await import('@delocalsoy/db');
const { limpiarVencidos } = await import('./limpieza.js');
const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `limpieza-${Date.now()}`;
const DIA = 86_400_000;

describe.skipIf(!dbUp)('el borrado de datos vencidos', () => {
  afterAll(async () => {
    await prisma.activos.deleteMany({ where: { titulo: marca } });
    await prisma.accesos_a_datos.deleteMany({ where: { usuario_id: marca } });
  });

  it('borra lo que venció y deja lo demás', async () => {
    const ahora = new Date();
    const comercio = async (estado: string, borrar_en: Date | null) =>
      (await prisma.activos.create({
        data: {
          tipo: 'local', titulo: marca, nodo_key: 'capital', created_by_hash: 'x',
          comercio_ficha: { create: { rubro_id: 'food_drink', atributos: {}, habilitacion: {}, titularidad: { estado: 'reclamada', metodo: 'cuit' } } },
          titulares: { create: { estado, metodo: 'cuit', cuit: '27281234566', borrar_en } },
        },
      })).id;
    const vencido = await comercio('a_corregir', new Date(ahora.getTime() - 1000));
    const enPlazo = await comercio('a_corregir', new Date(ahora.getTime() + DIA));
    const enRevision = await comercio('reclamado', null);
    const acceso = (dias: number) =>
      prisma.accesos_a_datos.create({ data: { usuario_id: marca, objeto_tipo: 'prueba', objeto_id: String(dias), campos: [], en: new Date(ahora.getTime() - dias * DIA) } });
    await acceso(366);
    await acceso(364);

    const primera = await limpiarVencidos(ahora);
    expect(primera.titulares).toBeGreaterThanOrEqual(1);
    expect(primera.accesos).toBeGreaterThanOrEqual(1);
    const quedan = async (id: string) => prisma.comercio_titulares.count({ where: { activo_id: id } });
    expect(await Promise.all([vencido, enPlazo, enRevision].map(quedan))).toEqual([0, 1, 1]);
    const estado = async (id: string) => (await prisma.comercio_ficha.findUniqueOrThrow({ where: { activo_id: id } })).titularidad;
    expect(await estado(vencido)).toEqual({ estado: 'sin_reclamo' });
    expect(await estado(enPlazo)).toMatchObject({ estado: 'reclamada' });
    expect((await prisma.accesos_a_datos.findMany({ where: { usuario_id: marca } })).map((a: { objeto_id: string }) => a.objeto_id)).toEqual(['364']);
    expect(await limpiarVencidos(ahora)).toEqual({ titulares: 0, accesos: 0 });
  });
});
