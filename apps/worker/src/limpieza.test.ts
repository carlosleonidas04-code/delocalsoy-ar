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
    const pase = async (activo_id: string, vence_en: Date) =>
      prisma.comercio_pases.create({
        data: { activo_id, vence_en, codigo_huella: activo_id, titular_id: (await prisma.comercio_titulares.findFirstOrThrow({ where: { activo_id } })).id },
      });
    await pase(enPlazo, ahora);
    await pase(enRevision, new Date(ahora.getTime() + 1000));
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
    expect((await prisma.comercio_pases.findMany({ where: { activo: { titulo: marca } } })).map((p: { activo_id: string }) => p.activo_id)).toEqual([enRevision]);
    expect(await limpiarVencidos(ahora)).toEqual({ titulares: 0, accesos: 0, cuentas: 0, avisos: 0, pases: 0, frenos: 0 });
  });

  it('la cuenta para cobrar de antes se borra recién cuando la nueva ya se ve, y los avisos a los 90 días', async () => {
    const ahora = new Date();
    const hace = (dias: number) => new Date(ahora.getTime() - dias * DIA);
    const usuario = await prisma.usuarios.create({ data: { email: `${marca}@example.test`, password_hash: 'x' } });
    const conCambio = async (visible_desde: Date, estado: string) => {
      const activo = await prisma.activos.create({
        data: { tipo: 'local', titulo: marca, nodo_key: 'capital', created_by_hash: 'x', titulares: { create: { estado: 'comprobado', metodo: 'cuit' } } },
        include: { titulares: true },
      });
      const cuenta = (creada_en: Date, resto: object) =>
        prisma.comercio_cuentas_cobro.create({ data: { activo_id: activo.id, titular_id: activo.titulares[0].id, tipo: 'alias', valor: 'pan.de.prueba', creada_en, ...resto } });
      await cuenta(hace(9), { estado: 'comprobada', visible_desde: hace(8) });
      await cuenta(hace(1), { estado, visible_desde });
      return activo.id;
    };
    const lista = await conCambio(ahora, 'comprobada');
    const espera = await conCambio(new Date(ahora.getTime() + 1000), 'comprobada');
    const sinVer = await conCambio(ahora, 'por_comprobar');
    for (const dias of [91, 89]) {
      await prisma.avisos_propios.create({ data: { usuario_id: usuario.id, clase: 'x', objeto_tipo: 'x', objeto_id: 'x', hecho: String(dias), creado_en: hace(dias) } });
    }
    await limpiarVencidos(ahora);
    const conDato = (id: string) => prisma.comercio_cuentas_cobro.count({ where: { activo_id: id, valor: { not: null } } });
    expect(await Promise.all([lista, espera, sinVer].map(conDato))).toEqual([1, 2, 2]);
    expect((await prisma.avisos_propios.findMany({ where: { usuario_id: usuario.id } })).map((a: { hecho: string }) => a.hecho)).toEqual(['89']);
    await prisma.usuarios.delete({ where: { id: usuario.id } });
  });
});
