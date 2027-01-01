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
    expect(await limpiarVencidos(ahora)).toEqual({ titulares: 0, accesos: 0, cuentas: 0, avisos: 0, pases: 0, frenos: 0, quienes_avisaron: 0, descripciones: 0, casos: 0, revisiones: 0, frenos_de_comercios: 0, reclamos_de_murales: 0, avisos_de_murales: 0, murales: 0, correos: 0, recuperaciones: 0 });
  });

  it('de los murales, a los 90 días: lo que no se comprobó, lo que no se publicó y los avisos decididos', async () => {
    const ahora = new Date();
    const hace = (dias: number) => new Date(ahora.getTime() - dias * DIA);
    const usuario = await prisma.usuarios.create({ data: { email: `murales-${marca}@example.test`, password_hash: 'x' } });
    const mural = (estado: string, dias: number) => prisma.murales.create({ data: { nodo_key: 'capital', donde: marca, estado, movido_en: hace(dias) } });
    const filas = [];
    for (const [estado, reclamo, dias] of [['publicado', 'no_comprobado', 91], ['publicado', 'pide_mas', 91], ['publicado', 'no_comprobado', 89], ['publicado', 'comprobado', 400], ['no_publicado', 'espera', 91], ['no_publicado', 'espera', 89], ['sacado', null, 400]] as const) {
      const { id } = await mural(estado, dias);
      if (reclamo !== null) await prisma.mural_reclamos.create({ data: { mural_id: id, usuario_id: usuario.id, nombre_artistico: 'x', estado: reclamo, movido_en: hace(dias) } });
      await prisma.mural_avisos.create({ data: { mural_id: id, que_tiene: 'danado', estado: 'decidido', accion: 'dejar', decidido_en: hace(dias) } });
      filas.push(id);
    }
    await limpiarVencidos(ahora);
    const quedan = (id: string) => Promise.all([prisma.murales.count({ where: { id } }), prisma.mural_reclamos.count({ where: { mural_id: id } }), prisma.mural_avisos.count({ where: { mural_id: id } })]);
    expect(await Promise.all(filas.map(quedan))).toEqual([[1, 0, 0], [1, 0, 0], [1, 1, 1], [1, 1, 0], [0, 0, 0], [1, 1, 1], [1, 0, 0]]);
    await prisma.murales.deleteMany({ where: { donde: marca } });
    await prisma.usuarios.delete({ where: { id: usuario.id } });
  });

  it('de un aviso contestado se borra quién avisó a los 90 días, la descripción a los 45 y el caso a los 3 años', async () => {
    const ahora = new Date();
    const usuario = await prisma.usuarios.create({ data: { email: `avisos-${marca}@example.test`, password_hash: 'x' } });
    const activo = await prisma.activos.create({ data: { tipo: 'local', titulo: marca, nodo_key: 'capital', created_by_hash: 'x' } });
    const caso = (dias: number, estado = 'cerrado') =>
      prisma.casos_de_contenido.create({
        data: {
          objeto_tipo: 'comercio', objeto_id: String(dias), activo_id: activo.id, estado, guardado: 'Pan', frase: 'Hay pan',
          decidido_en: new Date(ahora.getTime() - dias * DIA),
          avisos: { create: { que_tiene: 'falso', usuario_id: usuario.id } },
        },
      });
    for (const dias of [44, 46, 89, 91, 3 * 365 + 1]) await caso(dias);
    await caso(100, 'a_corregir');
    await caso(101, 'espera');
    const sacado = await prisma.activos.create({ data: { tipo: 'local', titulo: marca, nodo_key: 'capital', created_by_hash: 'x', visibilidad: 'restricted' } });
    const revision = (decision_id: string, dias: number, estado: string, activo_id = activo.id, contestar_hasta = ahora) =>
      prisma.segundas_revisiones.create({
        data: {
          decision_tipo: 'aviso', decision_id, decidida_en: ahora, que_se_decidio: 'sacada', objeto_tipo: 'comercio', objeto_id: activo.id, activo_id,
          por_que: 'datos_mal', detalle: 'x', contestar_hasta, estado, contestada_en: estado === 'espera' ? null : new Date(ahora.getTime() - dias * DIA),
        },
      });
    await revision((await caso(47)).id, 0, 'espera');
    // Con el comercio sacado nadie la contesta: ni la descripción ni el pedido se guardan para siempre.
    await revision((await caso(48)).id, 0, 'espera', sacado.id);
    await revision('olvidada', 0, 'espera', activo.id, new Date(ahora.getTime() - (3 * 365 + 1) * DIA));
    await revision('otra', 3 * 365 - 1, 'igual');
    await revision('vieja', 3 * 365 + 1, 'retirada');
    await limpiarVencidos(ahora);
    const quedan = (await prisma.casos_de_contenido.findMany({ where: { activo_id: activo.id }, include: { avisos: true } })) as Array<{ objeto_id: string; guardado: string | null; frase: string | null; avisos: Array<{ usuario_id: string | null }> }>;
    for (const c of quedan) expect(c.frase !== null).toBe(c.guardado !== null);
    expect(Object.fromEntries(quedan.map((c) => [c.objeto_id, [c.guardado !== null, c.avisos[0].usuario_id !== null]]))).toEqual({
      44: [true, true], 46: [false, true], 47: [true, true], 48: [false, true], 89: [false, true], 91: [false, false], 100: [true, false], 101: [true, true],
    });
    const revisiones = (await prisma.segundas_revisiones.findMany({ where: { activo_id: activo.id } })) as Array<{ estado: string }>;
    expect(revisiones.map((r) => r.estado).sort()).toEqual(['espera', 'igual']);
    await prisma.usuarios.delete({ where: { id: usuario.id } });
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
