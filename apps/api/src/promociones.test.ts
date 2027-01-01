import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { ataUnSorteo } from '@delocalsoy/contracts';
import { conPrecio, listoParaPublicar, ofertaDePrueba } from './titular-de-prueba.js';

// 5.8, parte C (D-MA-2): las promociones. Los números son los intentos del §10 de la especificación.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-promociones-mas-de-32-caracteres';
process.env.RATE_LIMIT_ESCRITURAS_MAX = '1000';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { desdeCuando, precioAntes } = await import('./lib/promociones.js');

const DIA = 86_400_000;
const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `promo-${Date.now()}`;
const cuenta = (n: string) => `${marca}-${n}`;
const ANA = signToken({ id: cuenta('ana'), rol: 'ciudadano' });
const BETO = signToken({ id: cuenta('beto'), rol: 'ciudadano' });
const MOD = signToken({ id: cuenta('mod'), rol: 'moderador' });
/** Un día de San Juan, contado desde hoy. */
const dia = (mas: number) => new Date(Date.now() - 3 * 3_600_000 + mas * DIA).toISOString().slice(0, 10);

describe('el precio tachado', () => {
  const AHORA = Date.parse('2027-02-28T15:00:00.000Z');
  const hace = (dias: number) => AHORA - dias * DIA;
  it('es el más bajo de los últimos 7 días a la vista', () => {
    expect(precioAntes([{ precio: 100, desde: hace(20), hasta: null }], [], AHORA)).toBe(100);
    // 5: lo sube y al rato pone la promoción.
    expect(precioAntes([{ precio: 100, desde: hace(20), hasta: hace(1) }, { precio: 200, desde: hace(1), hasta: null }], [], AHORA)).toBe(100);
    expect(precioAntes([{ precio: 100, desde: hace(20), hasta: hace(7) }, { precio: 200, desde: hace(7), hasta: null }], [], AHORA)).toBe(200);
  });
  it('los días sin estar a la vista no cuentan, y más allá de 30 no se mira', () => {
    expect(precioAntes([{ precio: 100, desde: hace(25), hasta: hace(20) }, { precio: 200, desde: hace(3), hasta: null }], [], AHORA)).toBe(100);
    expect(precioAntes([{ precio: 100, desde: hace(60), hasta: hace(31) }, { precio: 200, desde: hace(3), hasta: null }], [], AHORA)).toBeNull();
    expect(precioAntes([], [], AHORA)).toBeNull();
  });
  it('los días con promoción tampoco: encadenarlas lo deja sin precio de antes', () => {
    const siempre = [{ precio: 100, desde: hace(90), hasta: null }];
    expect(precioAntes(siempre, [[hace(30), hace(0)]], AHORA)).toBeNull();
    expect(precioAntes(siempre, [[hace(28), hace(6)]], AHORA)).toBe(100);
    expect(precioAntes(siempre, [[hace(29), hace(5)]], AHORA)).toBeNull();
    // Todos los martes: los otros días vendió al precio de siempre.
    expect(precioAntes(siempre, [[hace(15), hace(14)], [hace(8), hace(7)], [hace(1), hace(0)]], AHORA)).toBe(100);
  });
  it('dice el primer día entero en que se puede', () => {
    expect(desdeCuando([{ precio: 100, desde: AHORA, hasta: null }], [], AHORA)).toBe('2027-03-08');
    expect(desdeCuando([{ precio: 100, desde: hace(6), hasta: null }], [], AHORA)).toBe('2027-03-02');
    expect(desdeCuando([{ precio: 100, desde: hace(6), hasta: hace(1) }], [], AHORA)).toBeNull();
  });
});

it('reconoce un sorteo sin confundirlo con otra cosa', () => {
  for (const si of ['Sorteo entre los que compran', 'participás de la RIFA', 'con premio', 'sorteamos una canasta', 'Lotería']) expect(ataUnSorteo(si), si).toBe(true);
  for (const no of ['hasta 20 kilos por día', 'vino premiado', 'premium', 'una por persona']) expect(ataUnSorteo(no), no).toBe(false);
});

describe.skipIf(!dbUp)('promociones', () => {
  let server: Server;
  let base = '';
  let c = '';
  let o = '';
  type R = { status: number; body: any };
  async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown): Promise<R> {
    const res = await fetch(base + ruta, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
      ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  }
  const poner = (mas: object = {}, token = ANA, id = o) => pedir('POST', `/api/productos/${id}/promocion`, token, { forma: 'precio', precio_centavos: 80_000, desde: dia(0), hasta: dia(5), ...mas });
  const dosPorUno = (mas: object = {}) => ({ forma: 'llevas_pagas', precio_centavos: undefined, lleva: 2, paga: 1, ...mas });
  const apagar = (token = ANA) => pedir('DELETE', `/api/productos/${o}/promocion`, token);
  const cambiar = (cambio: object) => pedir('PATCH', `/api/productos/${o}`, ANA, cambio);
  const leer = async () => (await pedir('GET', `/api/productos/${o}`, null)).body?.data ?? null;
  const propia = async () => ((await pedir('GET', `/api/comercios/${c}/ofertas`, ANA)).body.data as any[]).find((x) => x.id === o);
  const filas = () => prisma.promociones.findMany({ where: { producto_id: o } });
  const sellos = () => prisma.events_raw.findMany({ where: { type: 'comercio.promocion', payload: { path: ['producto_id'], equals: o } }, orderBy: { occurred_at: 'asc' } }) as Promise<Array<{ payload: any }>>;
  /** Como si llevara esos días a la vista al precio que tiene. */
  const llevaDias = (dias: number, id = o) => prisma.oferta_precios.updateMany({ where: { producto_id: id, hasta: null }, data: { desde: new Date(Date.now() - dias * DIA) } });
  const nueva = async (mas: object = {}) => (await pedir('POST', `/api/activos/${c}/productos`, ANA, ofertaDePrueba('Pan casero', { ...conPrecio(100_000), precio_sin_impuestos_centavos: 82_645, ...mas }))).body.data.id as string;
  /** En todas las rutas públicas donde sale. */
  const enTodas = async () =>
    Promise.all([
      leer(),
      ...['/api/productos?nodo=jachal', `/api/activos/${c}/productos`].map(async (r) => ((await pedir('GET', r, null)).body.data as any[]).find((x) => x.id === o)),
      pedir('GET', `/api/comercios/${c}`, null).then((r) => r.body.data.productos.find((x: any) => x.id === o)),
    ]);

  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const u of ['ana', 'beto', 'mod']) {
      await prisma.usuarios.create({ data: { id: cuenta(u), email: `${cuenta(u)}@example.test`, password_hash: 'x', rol: u === 'mod' ? 'moderador' : 'ciudadano' } });
    }
  });
  beforeEach(async () => {
    c = (
      await prisma.activos.create({
        data: {
          tipo: 'local', titulo: marca, nodo_key: 'jachal', estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
          comercio_ficha: { create: { rubro_id: 'food_drink', atributos: {}, habilitacion: { estado: 'sin_dato' }, titularidad: {} } },
          titulares: { create: { usuario_id: cuenta('ana'), estado: 'comprobado', metodo: 'cuit' } },
        },
      })
    ).id as string;
    await listoParaPublicar(c);
    o = await nueva();
    await llevaDias(10);
  });
  afterAll(async () => {
    await prisma.activos.deleteMany({ where: { titulo: marca } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    await new Promise((listo) => server.close(listo));
  });

  it('un precio más bajo se ve igual en todas las rutas, con el tachado, y al apagarla vuelve el de siempre', async () => {
    await cambiar({ contenido_cantidad: 500, contenido_medida: 'g', cuotas: { cantidad: 2, monto_centavos: 50_000, cft_anual: 0 } });
    await llevaDias(10);
    const r = await poner({ limite: 'hasta 20 por día' });
    expect(r, JSON.stringify(r.body)).toMatchObject({ status: 201, body: { data: { precio_centavos: 80_000, precio_antes_centavos: 100_000, hasta: dia(5) } } });
    for (const vista of await enTodas()) {
      expect(vista).toMatchObject({
        precio_centavos: 80_000, precio_antes_centavos: 100_000, precio_sin_impuestos_centavos: 66_116, precio_por_medida_centavos: 160_000, cuotas: null,
        promocion: { forma: 'precio', limite: 'hasta 20 por día', desde: dia(0), hasta: dia(5) },
      });
    }
    // Quien vende ve las dos cosas: su precio y la promoción.
    expect(await propia()).toMatchObject({ precio_centavos: 100_000, promocion: { precio_centavos: 80_000 } });
    expect((await apagar()).status).toBe(200);
    for (const vista of await enTodas()) expect(vista).toMatchObject({ precio_centavos: 100_000, precio_antes_centavos: null, promocion: null, cuotas: { cantidad: 2 } });
    expect((await apagar()).body.codigo).toBe('no_hay_promocion');
    expect((await sellos()).map((s) => s.payload.accion)).toEqual(['publicada', 'apagada']);
    expect(JSON.stringify(await sellos())).not.toContain('20 por día');
  });

  it('llevar más y pagar menos no tiene tachado ni pide 7 días', async () => {
    await llevaDias(1);
    expect((await poner(dosPorUno())).status).toBe(201);
    expect(await leer()).toMatchObject({ precio_centavos: 100_000, precio_antes_centavos: null, promocion: { lleva: 2, paga: 1 } });
    await apagar();
    for (const mal of [{ lleva: 2, paga: 2 }, { lleva: 13, paga: 1 }, { lleva: 1, paga: 1 }, { paga: 0 }]) expect((await poner(dosPorUno(mal))).status, JSON.stringify(mal)).toBe(400);
  });

  it('1: con la cuenta de otra persona, 403; sin cuenta, 401', async () => {
    for (const t of [BETO, MOD]) {
      const r = await poner({}, t);
      expect([r.status, r.body.codigo]).toEqual([403, 'no_es_titular']);
      expect((await apagar(t)).status).toBe(403);
      expect((await pedir('GET', `/api/productos/${o}/precio-antes`, t)).status).toBe(403);
    }
    expect((await pedir('POST', `/api/productos/${o}/promocion`, null, {})).status).toBe(401);
    expect(await filas()).toEqual([]);
  });

  it('5: subir el precio y poner la promoción el mismo día: el tachado es el de antes', async () => {
    await cambiar({ precio_centavos: 200_000 });
    expect((await pedir('GET', `/api/productos/${o}/precio-antes`, ANA)).body.data).toEqual({ precio_antes_centavos: 100_000, puede_desde: null });
    expect((await poner({ precio_centavos: 150_000 })).body).toMatchObject({ codigo: 'precio', precio_antes_centavos: 100_000 });
    expect((await poner({ precio_centavos: 90_000 })).body.data.precio_antes_centavos).toBe(100_000);
  });

  const deAntes = async (id = o) => (await pedir('GET', `/api/productos/${id}/precio-antes`, ANA)).body.data;
  const tramos = (id = o) => prisma.oferta_precios.findMany({ where: { producto_id: id }, orderBy: { id: 'asc' } }) as Promise<Array<{ desde: Date; hasta: Date | null }>>;
  /** Corre hacia atrás todo lo de la oferta, como si hubieran pasado esos días. */
  const pasan = (dias: number, id = o) =>
    prisma.$transaction([
      // Sin los disparadores: no es un cambio de la oferta, es el tiempo que pasa.
      prisma.$executeRaw`SET LOCAL session_replication_role = replica`,
      prisma.$executeRaw`UPDATE "productos" SET "vigencia_desde" = "vigencia_desde" - ${dias} * INTERVAL '1 day', "vigencia_hasta" = "vigencia_hasta" - ${dias} * INTERVAL '1 day',
        "detalle" = CASE WHEN "detalle" ? 'para_el' THEN jsonb_set("detalle", '{para_el}', to_jsonb((("detalle" ->> 'para_el')::date - ${dias}::int)::text)) ELSE "detalle" END WHERE "id" = ${id}`,
      prisma.$executeRaw`UPDATE "oferta_precios" SET "desde" = "desde" - ${dias} * INTERVAL '1 day', "hasta" = "hasta" - ${dias} * INTERVAL '1 day' WHERE "producto_id" = ${id}`,
    ]);

  it('los días en que ya había terminado no cuentan, tampoco al ponerle otra fecha', async () => {
    const id = await nueva({ vigencia_hasta: dia(0) });
    await pasan(9, id);
    expect((await deAntes(id)).precio_antes_centavos).toBeNull();
    expect((await pedir('PATCH', `/api/productos/${id}`, ANA, { vigencia_hasta: dia(20) })).status).toBe(200);
    expect(await deAntes(id)).toMatchObject({ precio_antes_centavos: null });
    expect((await poner({}, ANA, id)).body.codigo).toBe('sin_precio_de_antes');
    // El primer rato quedó cerrado el día que terminó.
    const [viejo, nuevo] = await tramos(id);
    expect(Date.now() - viejo.hasta!.getTime()).toBeGreaterThan(7 * DIA);
    expect(Date.now() - nuevo.desde.getTime()).toBeLessThan(60_000);
  });

  it('la que se deja lista para más adelante cuenta desde que empieza', async () => {
    const id = await nueva({ vigencia_desde: dia(10) });
    expect((await tramos(id))[0].desde.toISOString()).toBe(`${dia(10)}T03:00:00.000Z`);
    await pasan(9, id);
    expect((await deAntes(id)).precio_antes_centavos).toBeNull();
    await pasan(9, id);
    expect((await deAntes(id)).precio_antes_centavos).toBe(100_000);
    // Si se adelanta antes de empezar, no queda un rato que nunca fue.
    const otra = await nueva({ vigencia_desde: dia(10) });
    await pedir('PATCH', `/api/productos/${otra}`, ANA, { vigencia_desde: dia(0) });
    expect(await tramos(otra)).toHaveLength(1);
  });

  it('si trae otra cantidad, los 7 días empiezan de nuevo', async () => {
    await cambiar({ contenido_cantidad: 1000, contenido_medida: 'g' });
    expect((await deAntes()).precio_antes_centavos).toBeNull();
    await llevaDias(8);
    expect((await deAntes()).precio_antes_centavos).toBe(100_000);
    await cambiar({ contenido_cantidad: 100 });
    expect((await poner()).body.codigo).toBe('sin_precio_de_antes');
    await cambiar({ contenido_cantidad: 1000 });
    expect((await poner()).status).toBe(201);
    await prisma.productos.update({ where: { id: o }, data: { contenido_cantidad: 100 } });
    expect((await leer()).promocion).toBeNull();
  });

  it('6: el tachado escrito a mano no se lee', async () => {
    expect((await poner({ precio_antes_centavos: 999_999 })).body.data.precio_antes_centavos).toBe(100_000);
  });

  it('7: recién publicada, o encadenada, no puede y dice desde cuándo', async () => {
    await llevaDias(6);
    expect((await poner()).body).toMatchObject({ codigo: 'sin_precio_de_antes', puede_desde: dia(2) });
    await llevaDias(90);
    await prisma.promociones.create({ data: { producto_id: o, forma: 'precio', precio_centavos: 80_000, precio_antes_centavos: 100_000, desde: new Date(dia(-28)), hasta: new Date(dia(-1)) } });
    const r = await poner();
    expect([r.status, r.body.codigo]).toEqual([400, 'sin_precio_de_antes']);
    expect(r.body.puede_desde > dia(0)).toBe(true);
  });

  it('8: en el último minuto del día sigue, y a las 0 ya no', async () => {
    const enCurso = async (ahora: string, apagada: string | null = null) =>
      ((await prisma.$queryRaw`SELECT "promocion_en_curso"('2027-02-10'::date, '2027-02-20'::date, ${apagada}::timestamp, ${ahora}::timestamptz) AS si`) as Array<{ si: boolean }>)[0].si;
    expect(await enCurso('2027-02-09T23:59:59-03:00')).toBe(false);
    expect(await enCurso('2027-02-10T00:00:00-03:00')).toBe(true);
    expect(await enCurso('2027-02-20T23:59:59-03:00')).toBe(true);
    expect(await enCurso('2027-02-21T00:00:00-03:00')).toBe(false);
    expect(await enCurso('2027-02-15T12:00:00-03:00', '2027-02-12T12:00:00')).toBe(false);
    // Dejada lista para mañana: todavía no la lee nadie más.
    await poner({ desde: dia(1) });
    for (const vista of await enTodas()) expect(vista).toMatchObject({ precio_centavos: 100_000, promocion: null });
    expect((await propia()).promocion).toMatchObject({ desde: dia(1) });
  });

  it('9: un sorteo, un teléfono o un alias en el límite no se guardan', async () => {
    for (const [limite, codigo] of [['participás de un sorteo', 'sorteo'], ['llamá al 264 4123456', 'texto'], ['pagá al alias pan.de.ana', 'texto'], ['todo sin TACC', 'texto'], ['a'.repeat(61), 'datos'], ['roto \u0000', 'datos']]) {
      expect((await poner({ limite })).body, limite).toMatchObject({ success: false, codigo });
    }
    expect(await filas()).toEqual([]);
  });

  it('las fechas: con fin, hasta 30 días y hasta 30 días antes', async () => {
    for (const mal of [{ hasta: undefined }, { hasta: dia(30) }, { desde: dia(-1) }, { desde: dia(31), hasta: dia(32) }, { desde: dia(3), hasta: dia(2) }, { hasta: '2027-02-31' }]) {
      expect((await poner(mal)).status, JSON.stringify(mal)).toBe(400);
    }
    expect((await poner({ desde: dia(30), hasta: dia(59) })).status).toBe(201);
  });

  it('una por vez: dos a la vez dejan una, y repetir la misma no suma otro sello', async () => {
    const r = await Promise.all([poner({ precio_centavos: 80_000 }), poner({ precio_centavos: 70_000 })]);
    expect(r.map((x) => x.status).sort()).toEqual([201, 409]);
    const queda = (await filas())[0].precio_centavos;
    expect((await poner({ precio_centavos: queda })).body).toMatchObject({ success: true, ya_estaba: true });
    expect([(await filas()).length, (await sellos()).length]).toEqual([1, 1]);
  });

  it('con una sin terminar no se toca el precio; lo demás sí, y retirarla la apaga', async () => {
    await poner();
    for (const mal of [{ precio_centavos: 120_000 }, { unidad: 'kilo' }, { contenido_cantidad: 100, contenido_medida: 'g' }, { precio_sin_impuestos_centavos: 1 }]) expect((await cambiar(mal)).body.codigo).toBe('con_promocion');
    expect((await cambiar({ descripcion: 'Con masa madre.', precio_centavos: 100_000 })).status).toBe(200);
    expect((await leer()).precio_centavos).toBe(80_000);
    await pedir('POST', `/api/productos/${o}/retirar`, ANA, {});
    await pedir('POST', `/api/productos/${o}/volver`, ANA, {});
    expect(await leer()).toMatchObject({ precio_centavos: 100_000, promocion: null });
  });

  it('un cambio de precio que espera revisión no deja poner una', async () => {
    await cambiar({ nombre: 'Pan sin TACC', precio_centavos: 120_000 });
    expect((await poner()).body.codigo).toBe('cambio_en_revision');
  });

  it('si el precio cambia por otro camino, o cambia el titular, la base la apaga', async () => {
    await poner();
    await prisma.productos.update({ where: { id: o }, data: { precio_centavos: 90_000, precio_sin_impuestos_centavos: 70_000 } });
    expect((await leer()).promocion).toBeNull();
    await prisma.productos.update({ where: { id: o }, data: { precio_centavos: 100_000 } });
    await poner(dosPorUno());
    expect((await leer()).promocion).not.toBeNull();
    await prisma.comercio_titulares.updateMany({ where: { activo_id: c }, data: { estado: 'terminado' } });
    expect((await leer()).promocion).toBeNull();
    expect((await filas()).every((p: any) => p.apagada_en !== null)).toBe(true);
  });

  it('sin precio, sin verse, con otra versión o con el comercio frenado, no', async () => {
    const sinPrecio = await pedir('POST', `/api/activos/${c}/productos`, ANA, ofertaDePrueba('Semitas'));
    expect((await poner({}, ANA, sinPrecio.body.data.id)).body.codigo).toBe('sin_precio');
    expect((await poner({ version: 99 })).body.codigo).toBe('cambio_concurrente');
    await prisma.frenos_pedidos.create({ data: { alcance: 'comercio', clave: c, activo_id: c, causa: 'engano', motivo: 'Motivo de prueba.' } });
    expect((await poner()).body.codigo).toBe('comercio_frenado');
    await prisma.frenos_pedidos.deleteMany({ where: { clave: c } });
    await pedir('POST', `/api/productos/${o}/retirar`, ANA, {});
    expect((await poner()).body.codigo).toBe('no_se_ve');
    expect((await poner({}, ANA, 'no-existe')).status).toBe(404);
  });
});
