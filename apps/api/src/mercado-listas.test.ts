import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// 5.10, parte A: la escalera, los órdenes, las cantidades, el buscador y los rubros.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-mercado-listas-mas-de-32-caracteres';
process.env.TRUST_PROXY = '1';
process.env.MERCADO_MEMORIA_SEG = '0';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { hoyEnSanJuan, lasOfertas, venceEn } = await import('./lib/listasDelMercado.js');
const { escaleraDe } = await import('./lib/escalera.js');
const { enPalabras } = await import('./lib/tarjetasDelMercado.js');
const { RUBROS_HABILITADOS, rubroHabilitado, vendeComida } = await import('./lib/mercadoApertura.js');
const { redisCommand } = await import('@delocalsoy/redis');
const { SAN_JUAN_NODE_SLUGS, TAXONOMIA_DIRECTORIO_CANONICA } = await import('@delocalsoy/contracts').then((c) => ({ ...c, SAN_JUAN_NODE_SLUGS: c.ComercioNodoKeySchema.options as readonly string[] }));

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
/** Una palabra inventada: la búsqueda por ella trae solo lo de esta prueba. */
const marca = 'zorz' + Date.now().toString(36).replace(/[0-9]/g, (d) => 'abcdefghij'[Number(d)]);
const DEPTO = 'zonda';
const DISTRITO = `mdl_${marca}_distrito`;
/** Con el largo máximo: hay barrios de verdad con claves de 114 letras. */
const BARRIO = `mdl_${marca}_barrio_`.padEnd(160, 'x');
const OTRO = `mdl_${marca}_otro`;
const CASA = { lat: -31.5512, lng: -68.7391 };
let server: Server;
let base = '';
let ip = 0;
const comercios: string[] = [];
/** Los departamentos que no estaban: en GitHub la base arranca sin sembrar. Su centro queda lejos de los puntos de las pruebas, para no empatar en «Más cerca». */
let sembrados: string[] = [];

const pedir = async (ruta: string, cuerpo?: unknown, desde?: string) => {
  const res = await fetch(base + ruta, {
    method: cuerpo === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': desde ?? `10.20.${Math.floor(++ip / 250)}.${ip % 250}` },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  const texto = await res.text();
  return { status: res.status, texto, body: JSON.parse(texto || 'null'), cache: res.headers.get('cache-control') };
};
const bien = async (ruta: string, cuerpo?: unknown) => {
  const r = await pedir(ruta, cuerpo);
  expect(r.status, r.texto).toBe(200);
  return r.body;
};
/** Todas las páginas. `entre`: lo que pasa mientras alguien mira. */
async function todas(ruta: string, entre?: (pagina: number) => Promise<unknown>): Promise<any[]> {
  const salio: any[] = [];
  let seguir: string | null = null;
  for (let pagina = 1; pagina < 60; pagina++) {
    const r: any = await bien(ruta + (seguir === null ? '' : '&seguir=' + seguir));
    salio.push(...r.data);
    seguir = r.siguiente;
    if (seguir === null) return salio;
    await entre?.(pagina);
  }
  throw new Error('no termina nunca');
}
const ids = (l: Array<{ id: string }>) => l.map((x) => x.id);

async function comercio(titulo: string, subnodo: string | null, cambios: { nodo?: string; rubro?: string; ficha?: object; activo?: object } = {}): Promise<string> {
  const { id } = await prisma.activos.create({
    data: {
      tipo: 'local', titulo: `${titulo} ${marca}`, nodo_key: cambios.nodo ?? DEPTO, subnodo_key: subnodo, estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
      comercio_ficha: { create: { rubro_id: cambios.rubro ?? 'retail.books', atributos: {}, habilitacion: {}, titularidad: {}, ...cambios.ficha } },
      ...cambios.activo,
    },
  });
  comercios.push(id);
  return id;
}
const oferta = (activo_id: string, nombre: string, cambios: object = {}): Promise<{ id: string; version: number; publicada_en: Date | null }> =>
  prisma.productos.create({
    data: { activo_id, slug: `m-${Math.random().toString(36).slice(2)}`, nombre: `${nombre} ${marca}`, temporada_meses: [], estado: 'aprobado', created_by_hash: 'x', precio_centavos: 100_000, hoy: 'disponible', ...cambios },
  });
const lista = (mas = '') => `/api/mercado/ofertas?lugar=${BARRIO}&hasta=san_juan&q=${marca}${mas}`;

// Uno por barrio, distrito, departamento y el resto, y otros para llegar a cinco en el distrito.
const c: Record<string, string> = {};
beforeAll(async () => {
  if (!dbUp) return;
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const estaban = (await prisma.nodos.findMany({ select: { key: true } })).map((n: { key: string }) => n.key);
  sembrados = SAN_JUAN_NODE_SLUGS.filter((key) => !estaban.includes(key));
  await prisma.nodos.createMany({ data: sembrados.map((key) => ({ key, nombre: key, subtitle: 'x', foco: 'x', centro_lat: -31.7, centro_lng: -68.9, poblacion: 0 })) });
  const lugar = { nodo_key: DEPTO, assignment_status: 'asignado' };
  await prisma.subnodos.create({ data: { ...lugar, key: DISTRITO, label: 'Distrito de prueba', type: 'district', lat: -31.55, lng: -68.73 } });
  await prisma.subnodos.create({ data: { ...lugar, key: BARRIO, label: 'Barrio de prueba', type: 'barrio', parent_key: DISTRITO, lat: -31.551, lng: -68.735 } });
  await prisma.subnodos.create({ data: { ...lugar, key: OTRO, label: 'Otro barrio', type: 'barrio', parent_key: DISTRITO } });
  c.barrio = await comercio('Librería del barrio', BARRIO, { activo: CASA });
  c.grande = await comercio('La Grande', BARRIO);
  c.vecino = await comercio('El vecino', OTRO);
  c.distrito = await comercio('Del distrito', DISTRITO);
  c.cinco = await comercio('La quinta', OTRO);
  c.depto = await comercio('Del departamento', null);
  c.lejos = await comercio('Ferretería lejana', null, { nodo: 'iglesia', rubro: 'retail.hardware' });
  c.vacio = await comercio('Sin ofertas', BARRIO);
  c.espera = await comercio('Farmacia en espera', BARRIO, { rubro: 'health_wellness.pharmacy' });
  for (const k of ['barrio', 'vecino', 'distrito', 'cinco', 'depto', 'lejos']) for (let i = 1; i <= 2; i++) await oferta(c[k], `Cosa ${k} ${i}`);
  for (let i = 1; i <= 30; i++) await oferta(c.grande, `Grande ${i}`);
});
afterAll(async () => {
  if (dbUp) {
    await prisma.activos.deleteMany({ where: { id: { in: comercios } } });
    await prisma.subnodos.deleteMany({ where: { key: { in: [BARRIO, OTRO] } } });
    await prisma.subnodos.deleteMany({ where: { key: DISTRITO } });
    await prisma.nodos.deleteMany({ where: { key: { in: sembrados } } });
    server?.close();
  }
  await prisma.$disconnect();
});

describe.skipIf(!dbUp)('la escalera', () => {
  it('va del barrio a todo San Juan, y cada escalón suma lo de los anteriores', async () => {
    const r = await bien(lista());
    expect(r.escalones.map((x: any) => [x.clave, x.tipo, x.con_ofertas, x.ofertas])).toEqual([
      [BARRIO, 'barrio', 2, 32],
      [DISTRITO, 'district', 5, 38],
      [DEPTO, 'departamento', 6, 40],
      ['san_juan', 'provincia', 7, 42],
    ]);
    expect(r.lugar).toMatchObject({ clave: BARRIO, nombre: 'Barrio de prueba' });
    const orden = (await todas(lista())).map((o) => [BARRIO, DISTRITO, DEPTO, 'san_juan'].findIndex((_, n) => n === (o.comercio.subnodo_key === BARRIO ? 0 : o.comercio.subnodo_key !== null ? 1 : o.comercio.nodo_key === DEPTO ? 2 : 3)));
    expect(orden).toEqual([...orden].sort());
    expect(orden).toHaveLength(42);
  });

  it('empieza en el más chico con 5 comercios con algo a la vista, y los filtros no lo mueven', async () => {
    const quiere = { en: DISTRITO, no_alcanzan: [BARRIO] };
    for (const mas of ['', `&q=${marca}`, '&rubro=retail.hardware', '&promocion=si']) expect((await bien(`/api/mercado/ofertas?lugar=${BARRIO}${mas}`)).empieza, mas).toEqual(quiere);
    for (const que of ['portada', 'comercios', 'rubros']) expect((await bien(`/api/mercado/${que}?lugar=${BARRIO}`)).empieza, que).toEqual(quiere);
    // Las pantallas dicen de qué lugar hablan y que ahí todavía no se compra (parte B).
    for (const que of ['portada', 'ofertas', 'comercios', 'rubros']) {
      expect(await bien(`/api/mercado/${que}?lugar=${BARRIO}`), que).toMatchObject({ lugar: { clave: BARRIO }, compras_abiertas: false });
      expect(await bien(`/api/mercado/${que}`), que).toMatchObject({ lugar: null, compras_abiertas: false });
    }
    const portada = await bien(`/api/mercado/portada?lugar=${BARRIO}&q=${marca}`);
    for (const l of portada.data) expect(portada.escalones.map((x: any) => x.clave)).toContain(l.escalon);
  });

  it('si ahí no hay nada, sigue en el escalón que sigue y lo dice', async () => {
    const r = await bien(`/api/mercado/ofertas?lugar=${BARRIO}&q=lejana+${marca}`);
    expect([r.en, r.se_amplio, ids(r.data).length]).toEqual(['san_juan', true, 2]);
    const nada = await bien(`/api/mercado/ofertas?lugar=${BARRIO}&q=${marca}&sin_cargo=si`);
    expect([nada.en, nada.se_amplio, nada.data, nada.siguiente]).toEqual([DISTRITO, false, [], null]);
  });

  it('a un comercio de Iglesia se lo encuentra desde los 19 departamentos', async () => {
    expect(SAN_JUAN_NODE_SLUGS).toHaveLength(19);
    for (const lugar of SAN_JUAN_NODE_SLUGS) {
      expect(ids((await bien(`/api/mercado/comercios?lugar=${lugar}&q=lejana+${marca}`)).data), lugar).toEqual([c.lejos]);
      expect((await bien(`/api/mercado/ofertas?lugar=${lugar}&q=lejana+${marca}`)).data, lugar).toHaveLength(2);
    }
  });

  it('un lugar que no existe da 404, y un escalón ajeno o un filtro mal escrito, 400', async () => {
    expect((await pedir('/api/mercado/portada?lugar=no_existe')).status).toBe(404);
    for (const mal of [`?lugar=${BARRIO}&hasta=iglesia`, '?promo=si', '?orden=ventas', '?q=a', '?se_hace=departamento', '?hoy_hay=no', '?seguir=cualquiera', '?q=uno&q=dos']) expect((await pedir('/api/mercado/ofertas' + mal)).status, mal).toBe(400);
  });
});

describe.skipIf(!dbUp)('el orden', () => {
  it('una oferta por comercio y vuelve a empezar: 30 ofertas no tapan a nadie', async () => {
    const quien = (await todas(lista())).map((o) => o.comercio.id);
    expect(new Set(quien.slice(0, 2))).toEqual(new Set([c.barrio, c.grande]));
    expect(new Set(quien.slice(2, 4))).toEqual(new Set([c.barrio, c.grande]));
    const nuevo = (await todas(lista('&orden=nuevo'))).map((o) => o.comercio.id);
    expect(new Set(nuevo.slice(0, 7)).size).toBe(7);
  });

  it('el sorteo es igual para todos en el mismo lugar y cambia con el día', async () => {
    expect(ids(await todas(lista()))).toEqual(ids(await todas(lista())));
    const e = (await escaleraDe(BARRIO))!;
    const del = async (dia: string) => ids((await lasOfertas(e, { q: marca }, 'lugar', dia)).filas).join();
    expect(new Set(await Promise.all(['2027-03-01', '2027-03-02', '2027-03-03'].map(del))).size).toBe(3);
  });

  it('retirar y volver a publicar no la hace nueva, en ningún orden', async () => {
    const vieja = await oferta(c.cinco, 'La de siempre');
    await oferta(c.cinco, 'Otra más nueva');
    const antes = await Promise.all(['lugar', 'nuevo', 'precio'].map(async (o) => ids(await todas(lista('&orden=' + o)))));
    await prisma.productos.update({ where: { id: vieja.id }, data: { estado: 'archivado', retirada_en: new Date() } });
    expect(antes[0]).toContain(vieja.id);
    expect(ids(await todas(lista()))).not.toContain(vieja.id);
    const vuelta = await prisma.productos.update({ where: { id: vieja.id }, data: { estado: 'aprobado', publicada_en: new Date('2030-01-01') } });
    expect(vuelta.publicada_en).toEqual(vieja.publicada_en);
    expect(await Promise.all(['lugar', 'nuevo', 'precio'].map(async (o) => ids(await todas(lista('&orden=' + o)))))).toEqual(antes);
  });

  it('la fecha empieza cuando se publica y no cuando se carga', async () => {
    const o = await oferta(c.vacio, 'Propuesta', { estado: 'propuesto', publicada_en: new Date() });
    expect(o.publicada_en).toBeNull();
    const publicada = await prisma.productos.update({ where: { id: o.id }, data: { estado: 'aprobado' } });
    expect(Date.now() - publicada.publicada_en!.getTime()).toBeLessThan(60_000);
    await prisma.productos.delete({ where: { id: o.id } });
  });

  it('ni el sello, ni la habilitación, ni la promoción, ni la vidriera, ni las fotos mueven nada', async () => {
    const mirar = () => Promise.all(['&orden=lugar', '&orden=nuevo'].map(async (o) => ids(await todas(lista(o)))));
    const antes = await mirar();
    const ultimo = await prisma.productos.findUniqueOrThrow({ where: { id: antes[0].at(-1) } });
    const titular = await prisma.comercio_titulares.create({ data: { activo_id: ultimo.activo_id, estado: 'comprobado', metodo: 'cuit', comprobado_en: new Date() } });
    await prisma.comercio_ficha.update({ where: { activo_id: ultimo.activo_id }, data: { habilitacion: { estado: 'verificada' }, titularidad: { estado: 'verificada' }, atributos: { sello_ess: true } } });
    const hoy = new Date(hoyEnSanJuan());
    await prisma.promociones.create({ data: { producto_id: ultimo.id, forma: 'precio', precio_centavos: 100, precio_antes_centavos: 100_000, desde: hoy, hasta: hoy } });
    await prisma.comercio_vidrieras.create({ data: { activo_id: ultimo.activo_id, titular_id: titular.id, destacadas: [ultimo.id], toldo: 'verde' } });
    expect(await mirar()).toEqual(antes);
    // Por precio sí: cuenta el de hoy, con la promoción.
    const precio = await todas(lista('&orden=precio'));
    expect(precio[0]).toMatchObject({ id: ultimo.id, precio_centavos: 100, precio_antes_centavos: 100_000 });
    expect(ids(await todas(lista('&promocion=si')))).toEqual([ultimo.id]);
  });

  it('lo confirmado en 15 días va antes, adentro de su escalón', async () => {
    const uno = await oferta(c.grande, 'Confirmada', { hoy_confirmado_en: new Date() });
    const r = await todas(lista());
    expect(r[0].id).toBe(uno.id);
    await prisma.productos.delete({ where: { id: uno.id } });
  });

  it('por precio: sin cargo primero, cada unidad por su lado y lo que no tiene precio al final', async () => {
    const con = (nombre: string, cambios: object) => oferta(c.depto, `surtido ${nombre}`, cambios);
    const hechas = [
      await con('gratis', { precio_centavos: null, sin_cargo: true }),
      await con('kilo barato', { unidad: 'kilo', precio_centavos: 900_000 }),
      await con('kilo caro', { unidad: 'kilo', precio_centavos: 950_000 }),
      await con('docena', { unidad: 'docena', precio_centavos: 500 }),
      await con('suelto', { unidad: 'unidad', precio_centavos: 100 }),
      await con('consultar', { precio_centavos: null }),
    ];
    expect(ids(await todas(`/api/mercado/ofertas?orden=precio&q=surtido+${marca}`))).toEqual(ids(hechas));
    await prisma.productos.deleteMany({ where: { id: { in: ids(hechas) } } });
  });
});

describe.skipIf(!dbUp)('las páginas', () => {
  it('ninguna oferta sale dos veces mientras otro publica, retira y confirma', async () => {
    for (const orden of ['lugar', 'nuevo', 'precio']) {
      const suyas = await prisma.productos.findMany({ where: { activo_id: c.grande }, orderBy: { id: 'asc' } });
      const puestas: string[] = [];
      const salio = ids(
        await todas(lista('&orden=' + orden), async (p) => {
          for (let i = 0; i < 5; i++) puestas.push((await oferta(c.grande, `Nueva ${p} ${i}`, { precio_centavos: 50, hoy_confirmado_en: new Date() })).id);
          await prisma.productos.update({ where: { id: suyas[p].id }, data: { estado: 'archivado' } });
          await prisma.productos.update({ where: { id: suyas[p + 5].id }, data: { hoy_confirmado_en: new Date() } });
        }),
      );
      expect(puestas.length, orden).toBeGreaterThan(0);
      expect(new Set(salio).size, orden).toBe(salio.length);
      expect(salio.length, orden).toBeGreaterThanOrEqual(38);
      await prisma.productos.deleteMany({ where: { id: { in: puestas } } });
      await prisma.productos.updateMany({ where: { activo_id: c.grande }, data: { estado: 'aprobado', hoy_confirmado_en: null } });
    }
  });

  it('pasada la medianoche sigue con el orden del día en que empezó, también sin la foto', async () => {
    const primera = await bien(lista());
    const entero = ids(await todas(lista()));
    const marcaDe = (m: object) => Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(primera.siguiente, 'base64url').toString()), ...m })).toString('base64url');
    expect(ids((await bien(lista('&seguir=' + marcaDe({ f: null })))).data)).toEqual(entero.slice(20, 40));
    const ayer = hoyEnSanJuan(Date.now() - 86_400_000);
    const e = (await escaleraDe(BARRIO))!;
    const deAyer = ids((await lasOfertas(e, { q: marca }, 'lugar', ayer)).filas);
    expect(ids((await bien(lista('&seguir=' + marcaDe({ f: null, d: ayer })))).data)).toEqual(deAyer.slice(20, 40));
    for (const mal of [{ d: '2026-01-01' }, { v: 'comercios' }, { e: 'iglesia' }, { o: 'precio' }, { n: -1 }]) expect((await pedir(lista('&seguir=' + marcaDe(mal)))).status, JSON.stringify(mal)).toBe(400);
  });

  it('el mismo orden se guarda una sola vez', async () => {
    const foto = async () => JSON.parse(Buffer.from((await bien(lista())).siguiente, 'base64url').toString()).f;
    const una = await foto();
    expect(una).toMatch(/^[0-9a-f]{32}$/);
    expect(await foto()).toBe(una);
    const nueva = await oferta(c.grande, 'Otra más');
    expect(await foto()).not.toBe(una);
    await prisma.productos.delete({ where: { id: nueva.id } });
  });

  it('un barrio con la clave más larga se puede elegir en todas las rutas', async () => {
    expect(BARRIO).toHaveLength(160);
    for (const ruta of [`productos?subnodo=${BARRIO}`, `comercios?subnodo=${BARRIO}`, `mercado/rubros?lugar=${BARRIO}&hasta=${BARRIO}`]) expect((await bien('/api/' + ruta)).data.length, ruta).toBeGreaterThan(0);
    for (const ruta of ['ofertas', 'portada']) {
      const primera = await bien(`/api/mercado/${ruta}?lugar=${BARRIO}&hasta=${BARRIO}&orden=nuevo&q=${marca}`);
      expect(primera.en, ruta).toBe(BARRIO);
      if (ruta === 'ofertas') expect((await bien(`/api/mercado/ofertas?lugar=${BARRIO}&hasta=${BARRIO}&orden=nuevo&q=${marca}&seguir=${primera.siguiente}`)).data).toHaveLength(12);
    }
    const pedido = { ver: 'ofertas', q: marca, lugar: BARRIO, hasta: BARRIO, lat: -31.551, lng: -68.735 };
    const primera = await bien('/api/mercado/cerca', pedido);
    expect((await bien('/api/mercado/cerca', { ...pedido, seguir: primera.siguiente })).data).toHaveLength(12);
  });

  it('un carácter nulo en la marca da 400', async () => {
    const mala = Buffer.from(JSON.stringify({ en: new Date().toISOString(), id: 'a\0b' })).toString('base64url');
    for (const ruta of ['productos', 'comercios']) expect((await pedir(`/api/${ruta}?seguir=${mala}`)).status, ruta).toBe(400);
  });

  it('lo que se retiró no sale aunque estuviera en la foto', async () => {
    const primera = await bien(lista());
    const sigue = ids(await todas(lista())).slice(20);
    await prisma.productos.update({ where: { id: sigue[0] }, data: { estado: 'archivado' } });
    const r = await bien(lista('&seguir=' + primera.siguiente));
    expect(ids(r.data)).toEqual(sigue.slice(1, 21));
    await prisma.productos.update({ where: { id: sigue[0] }, data: { estado: 'aprobado' } });
  });

  it('el catálogo y la guía de antes también siguen en otra página', async () => {
    const mas = await Promise.all(Array.from({ length: 101 }, (_, i) => oferta(c.lejos, `Tanda ${i}`)));
    const una = await bien(`/api/productos?nodo=iglesia&q=TANDA`);
    expect([una.count, typeof una.siguiente]).toEqual([100, 'string']);
    const dos = await bien(`/api/productos?nodo=iglesia&q=TANDA&seguir=${una.siguiente}`);
    expect(dos.siguiente).toBeNull();
    expect(new Set([...ids(una.data), ...ids(dos.data)]).size).toBe(100 + dos.count);
    expect([...ids(una.data), ...ids(dos.data)]).toEqual(expect.arrayContaining(ids(mas)));
    for (const ruta of ['/api/productos', '/api/comercios']) expect((await pedir(ruta + '?seguir=nada')).status, ruta).toBe(400);
    const otros = await Promise.all(Array.from({ length: 101 }, (_, i) => comercio(`Muchos ${i}`, null, { nodo: 'calingasta' })));
    const guia = await bien('/api/comercios?nodo=calingasta');
    const resto = await bien(`/api/comercios?nodo=calingasta&seguir=${guia.siguiente}`);
    expect([...ids(guia.data), ...ids(resto.data)]).toEqual(expect.arrayContaining(otros));
    expect(new Set([...ids(guia.data), ...ids(resto.data)]).size).toBe(100 + resto.count);
    await prisma.activos.deleteMany({ where: { id: { in: otros } } });
    await prisma.productos.deleteMany({ where: { id: { in: ids(mas) } } });
  });
});

describe.skipIf(!dbUp)('las cantidades', () => {
  it('son las mismas en la portada, la lista y los rubros, en cada escalón', async () => {
    const rubros = ['retail', 'retail.books', 'retail.hardware', 'health_wellness'];
    for (const hasta of [BARRIO, DISTRITO, DEPTO, 'san_juan']) {
      const r = await bien(`/api/mercado/rubros?lugar=${BARRIO}&hasta=${hasta}`);
      const planos = r.data.flatMap((x: any) => [x, ...x.adentro]);
      for (const rubro of rubros) {
        const q = `?lugar=${BARRIO}&hasta=${hasta}&rubro=${rubro}`;
        const [portada, ofertas, guia] = await Promise.all(['portada', 'ofertas', 'comercios'].map((que) => bien(`/api/mercado/${que}${q}`)));
        const en = (x: any) => x.escalones.find((e: any) => e.clave === hasta);
        const suyo = planos.find((x: any) => x.id === rubro);
        expect([en(portada).con_ofertas, en(portada).ofertas], rubro).toEqual([suyo.con_ofertas, suyo.ofertas]);
        expect([en(ofertas).con_ofertas, en(ofertas).ofertas], rubro).toEqual([suyo.con_ofertas, suyo.ofertas]);
        expect(en(guia).comercios, rubro).toBe(suyo.comercios);
      }
    }
    const todo = await bien(lista('&hasta=' + BARRIO).replace('&hasta=san_juan', ''));
    expect(todo.escalones[0].ofertas).toBe((await todas(lista('&hasta=' + BARRIO).replace('&hasta=san_juan', ''))).length);
  });

  it('los rubros son los 11 de la ficha, en orden alfabético, con los de adentro', async () => {
    const { data } = await bien(`/api/mercado/rubros?lugar=${BARRIO}`);
    expect(data.map((r: any) => r.nombre)).toEqual([
      'Alimentación y bebidas', 'Comercio', 'Cultura, arte y recreación', 'Economía social y solidaria', 'Educación y formación', 'Espacios y alquileres',
      'Hogar y servicios técnicos', 'Instituciones y organizaciones', 'Producción y emprendimientos', 'Salud y bienestar', 'Servicios profesionales',
    ]);
    expect(data.flatMap((r: any) => r.adentro)).toHaveLength(68);
    const codigos = TAXONOMIA_DIRECTORIO_CANONICA.flatMap((r) => [r.code, ...r.subcategories.map((s) => s.code)]);
    expect(new Set(codigos).size).toBe(codigos.length);
    for (const r of TAXONOMIA_DIRECTORIO_CANONICA) for (const s of r.subcategories) expect(s.code.startsWith(r.code + '.')).toBe(true);
    // Los que ya se usaban siguen.
    expect(codigos).toEqual(expect.arrayContaining(['food_drink.grocery', 'food_drink.cafe', 'food_drink.restaurant', 'retail.books', 'professional_services.engineering', 'home_technical.electrician', 'health_wellness.physio', 'education_training.university', 'culture_leisure.theater', 'local_production.crafts', 'social_economy.coop', 'spaces_rentals.cowork', 'institutions_organizations.civic']));
  });

  it('la portada junta de a 3 locales, con hasta 3 ofertas y cuántas más tienen', async () => {
    const ruta = lista().replace('ofertas', 'portada');
    const r = await bien(ruta);
    expect(r.data).toHaveLength(3);
    expect(new Set(ids(r.data.slice(0, 2)))).toEqual(new Set([c.barrio, c.grande]));
    const grande = r.data.find((l: any) => l.id === c.grande);
    expect([grande.encontradas, grande.ofertas, grande.primeras.length]).toEqual([30, 30, 3]);
    const locales = await todas(ruta);
    expect(new Set(ids(locales)).size).toBe(7);
    expect(ids(locales)).toEqual([...new Set((await todas(lista())).map((o) => o.comercio.id))]);
    expect(r.escalones[0].en_la_guia).toBe(4);
  });

  it('un comercio de ejemplo no cuenta, y el que no tiene ofertas está en la guía', async () => {
    const ejemplo = await comercio('De ejemplo', BARRIO, { activo: { is_synthetic: true } });
    await oferta(ejemplo, 'De ejemplo');
    const guia = ids(await todas(`/api/mercado/comercios?lugar=${BARRIO}&hasta=${BARRIO}&q=${marca}`));
    expect(new Set(guia)).toEqual(new Set([c.barrio, c.grande, c.vacio, c.espera]));
    expect((await todas(lista())).some((o) => o.comercio.id === ejemplo)).toBe(false);
  });

  it('los filtros', async () => {
    const o = await oferta(c.barrio, 'Filtrada', { tipo: null, formas: ['por_encargo'], se_hace_en: BARRIO, hoy: 'a_pedido', precio_centavos: null, sin_cargo: true });
    for (const f of ['&forma=por_encargo', '&se_hace=departamento', '&se_hace=san_juan', '&sin_cargo=si']) expect(ids(await todas(lista(f))), f).toEqual([o.id]);
    expect(ids(await todas(lista('&hoy_hay=si')))).not.toContain(o.id);
    expect((await bien(lista())).escalones.map((x: any) => x.hechas_aca)).toEqual([1, 1, 1, 1]);
    for (const [se_hace_en, cuantas] of [['san_juan', 1], ['fuera', 0]] as const) {
      await prisma.productos.update({ where: { id: o.id }, data: { se_hace_en } });
      expect((await todas(lista('&se_hace=san_juan'))).length, se_hace_en).toBe(cuantas);
      expect(await todas(lista('&se_hace=departamento')), se_hace_en).toEqual([]);
    }
    await prisma.productos.delete({ where: { id: o.id } });
  });
});

describe.skipIf(!dbUp)('buscar', () => {
  it('sin acentos ni mayúsculas, en singular o plural, y por la descripción, el rubro o el comercio', async () => {
    const o = await oferta(c.lejos, 'Señalador BORDÓ', { descripcion: 'Con flecos de algodón' });
    for (const q of ['senalador', 'SEÑALADORES', 'bordo', 'flecos algodon', 'ferreteria señalador', 'ferretero bordó', 'lejana flecos', 'de la ferretería bordo']) {
      expect(ids(await todas(`/api/mercado/ofertas?q=${encodeURIComponent(q + ' ' + marca)}`)), q).toEqual([o.id]);
    }
    await prisma.productos.delete({ where: { id: o.id } });
  });

  it('si no hay nada, prueba con palabras parecidas y lo dice', async () => {
    const o = await oferta(c.lejos, 'Martillo bolita');
    const r = await bien(`/api/mercado/ofertas?q=martiyo+${marca}`);
    expect([r.parecidas, ids(r.data)]).toEqual([true, [o.id]]);
    expect((await bien(`/api/mercado/ofertas?q=martillo+${marca}`)).parecidas).toBe(false);
    for (const q of ['de la', '%%%', "'; drop table productos --", '|| & !']) {
      const nada = await pedir(`/api/mercado/ofertas?q=${encodeURIComponent(q)}`);
      expect([nada.status, nada.body.data?.length ?? 0], q).toEqual([200, 0]);
    }
    await prisma.productos.delete({ where: { id: o.id } });
  });

  it('60 por minuto desde la misma conexión, y las páginas que siguen aparte, hasta 180', async () => {
    const IP = '10.99.1.1';
    for (const que of ['buscar-en-el-mercado', 'seguir-buscando']) await redisCommand(['DEL', `rl:auth:${que}:${IP}`]).catch(() => null);
    const primera = await pedir(lista(), undefined, IP);
    const r = await Promise.all(Array.from({ length: 59 }, () => pedir('/api/mercado/comercios?q=zz', undefined, IP)));
    expect(new Set(r.map((x) => x.status))).toEqual(new Set([200]));
    expect((await pedir('/api/mercado/portada?q=zz', undefined, IP)).status).toBe(429);
    expect((await pedir('/api/mercado/cerca', { ver: 'ofertas', q: 'zz', lat: -31.5, lng: -68.5 }, IP)).status).toBe(429);
    expect((await pedir(lista('&seguir=' + primera.body.siguiente), undefined, IP)).status).toBe(200);
    expect((await pedir('/api/mercado/portada', undefined, IP)).status).toBe(200);
    // Con una marca inventada tampoco se busca sin límite.
    const inventada = (m: object) => Buffer.from(JSON.stringify({ d: hoyEnSanJuan(), e: 'san_juan', ...m })).toString('base64url');
    const deCerca = inventada({ v: 'cerca-ofertas', m: 1, s: 'a', i: 'a' });
    const deLista = `/api/mercado/ofertas?q=zz&seguir=${inventada({ v: 'ofertas', o: 'lugar', n: 1, f: null })}`;
    await redisCommand(['SET', 'rl:auth:seguir-buscando:' + IP, '179', 'EX', '60']);
    expect((await pedir(deLista, undefined, IP)).status).toBe(200);
    expect((await pedir(deLista, undefined, IP)).status).toBe(429);
    expect((await pedir('/api/mercado/cerca', { ver: 'ofertas', q: 'zz', lat: -31.5, lng: -68.5, seguir: deCerca }, IP)).status).toBe(429);
  });

  it('escribir en la base no le sube la versión a una oferta que no cambió', async () => {
    const o = await oferta(c.vacio, 'Con versión', { descripcion: 'Una' });
    const hoy = await prisma.productos.update({ where: { id: o.id }, data: { hoy: 'no_hay' } });
    const cambio = await prisma.productos.update({ where: { id: o.id }, data: { descripcion: 'Otra' } });
    expect([o.version, hoy.version, cambio.version]).toEqual([1, 1, 2]);
    await prisma.productos.delete({ where: { id: o.id } });
  });
});

describe.skipIf(!dbUp)('lo que no se ve', () => {
  it('una oferta en revisión, pausada, terminada o de un rubro en espera no sale por ninguna ruta', async () => {
    const ayer = new Date(Date.now() - 3 * 86_400_000);
    const ocultas = [
      await oferta(c.barrio, 'Oculta', { estado: 'propuesto' }),
      await oferta(c.barrio, 'Oculta', { estado: 'archivado' }),
      await oferta(c.barrio, 'Oculta', { estado: 'rechazado' }),
      await oferta(c.espera, 'Oculta'),
      await oferta(await comercio('Sin aprobar', BARRIO, { activo: { estado: 'propuesto' } }), 'Oculta'),
      await oferta(await comercio('Reservado', BARRIO, { activo: { visibilidad: 'restricted' } }), 'Oculta'),
    ];
    const terminada = await oferta(c.barrio, 'Oculta', { vigencia_hasta: ayer });
    const buscada = `q=oculta+${marca}`;
    for (const ruta of [`/api/mercado/ofertas?${buscada}`, `/api/mercado/portada?${buscada}`]) expect((await bien(ruta)).data, ruta).toEqual([]);
    expect((await bien('/api/mercado/cerca', { ver: 'ofertas', q: `oculta ${marca}`, lat: -31.5, lng: -68.5 })).data).toEqual([]);
    expect((await bien(`/api/productos?q=oculta`)).data.filter((o: any) => o.nombre.includes(marca))).toEqual([]);
    const noExiste = (await pedir('/api/productos/no-existe')).texto;
    for (const o of ocultas) {
      const r = await pedir(`/api/productos/${o.id}`);
      expect([r.status, r.texto]).toEqual([404, noExiste]);
    }
    expect((await bien(`/api/comercios/${c.espera}`)).data.productos).toEqual([]);
    expect((await bien(`/api/activos/${c.espera}/productos`)).data).toEqual([]);
    await prisma.productos.deleteMany({ where: { id: { in: [...ids(ocultas), terminada.id] } } });
  });

  it('las listas dan solo los campos nombrados: ni punto, ni CUIT, ni teléfono, ni quién lo cargó', async () => {
    for (const ruta of ['ofertas', 'portada', 'comercios']) {
      const r = await pedir(`/api/mercado/${ruta}?lugar=${BARRIO}&q=${marca}`);
      expect(r.texto, ruta).not.toMatch(/"(lat|lng|geom|cuit|telefono|created_by_hash|titularidad|hash|descripcion|publicada_en|reclamado_por_hash)"/);
      expect(r.cache).toBe('no-store');
    }
    const [o] = (await bien(lista())).data;
    expect(Object.keys(o).sort()).toEqual(['comercio', 'contenido_cantidad', 'contenido_medida', 'falta_para_empezar', 'formas', 'hoy', 'hoy_confirmado', 'id', 'nombre', 'precio_antes_centavos', 'precio_centavos', 'precio_por_medida', 'precio_por_medida_centavos', 'precio_sin_impuestos_centavos', 'promocion', 'se_hace_en', 'se_puede_pedir', 'sin_cargo', 'tipo', 'unidad']);
  });
});

describe('los rubros abiertos', () => {
  it('existen en la lista de rubros, y lo que espera sigue cerrado', () => {
    const codigos = TAXONOMIA_DIRECTORIO_CANONICA.flatMap((r) => [r.code, ...r.subcategories.map((s) => s.code)]);
    expect(RUBROS_HABILITADOS.filter((r) => !r.startsWith('cat-') && !codigos.includes(r))).toEqual([]);
    for (const r of ['food_drink.kiosk', 'health_wellness.hairdresser', 'local_production.custom_furniture']) expect(rubroHabilitado(r), r).toBe(true);
    for (const r of ['food_drink.wine', 'health_wellness.beauty', 'health_wellness.pharmacy', 'retail.pets_feed', 'retail.spare_parts', 'home_technical.electrician', 'home_technical.gas_plumbing', 'home_technical.hvac']) expect(rubroHabilitado(r), r).toBe(false);
    // Un kiosco vende comida: pide la habilitación comprobada.
    expect(vendeComida('food_drink.kiosk')).toBe(true);
  });
});

describe.skipIf(!dbUp)('más cerca', () => {
  const cerca = (lat: number, lng: number, mas: object = {}) => bien('/api/mercado/cerca', { ver: 'comercios', q: marca, lat, lng, ...mas });

  it('desde tres esquinas no se encuentra la casa de quien vende sin local', async () => {
    for (const [dy, dx] of [[0.004, 0], [-0.004, 0.003], [0, -0.005]]) {
      const r = await pedir('/api/mercado/cerca', { ver: 'comercios', q: marca, lat: CASA.lat + dy, lng: CASA.lng + dx });
      expect(r.body.data.find((x: any) => x.id === c.barrio).distancia).toBeNull();
      expect(r.texto).not.toContain(String(CASA.lat));
    }
    // El orden tampoco lo dice: está donde su barrio, igual que otro que no cargó ningún punto.
    await prisma.activos.update({ where: { id: c.barrio }, data: { lat: -30.1, lng: -69.9 } });
    const lejos = ids((await cerca(-31.55, -68.735)).data);
    await prisma.activos.update({ where: { id: c.barrio }, data: CASA });
    expect(ids((await cerca(-31.55, -68.735)).data)).toEqual(lejos);
  });

  it('con local a la calle dice cuadras hasta 10 y después kilómetros', async () => {
    const ficha = { titularidad: { estado: 'verificada', reclamado_por_hash: 'h1' }, local_a_la_calle_por: 'h1' };
    const local = await comercio('A la calle', null, { ficha, activo: { lat: -31.5, lng: -68.5 } });
    await oferta(local, 'A la calle');
    const de = async (lat: number) => (await cerca(lat, -68.5)).data.find((x: any) => x.id === local);
    expect((await de(-31.502)).distancia).toEqual({ cuadras: 2 });
    expect((await de(-31.53)).distancia).toEqual({ km: 3 });
    const r = await bien('/api/mercado/cerca', { ver: 'ofertas', q: marca, lat: -31.501, lng: -68.5 });
    expect(r.data[0]).toMatchObject({ comercio: { id: local }, distancia: { cuadras: 1 } });
    expect([r.en, enPalabras(0), enPalabras(1049), enPalabras(1051)]).toEqual(['san_juan', { cuadras: 1 }, { cuadras: 10 }, { km: 1 }]);
    await prisma.activos.delete({ where: { id: local } });
  });

  it('pasa todas las páginas sin repetir mientras otro publica y retira', async () => {
    const pedido = { ver: 'ofertas', q: marca, lat: -31.55, lng: -68.735 };
    const total = (await bien('/api/mercado/cerca', pedido)).escalones.at(-1).ofertas;
    const salio: string[] = [];
    const puestas: string[] = [];
    let seguir: string | null | undefined;
    while (seguir !== null) {
      const r: any = await bien('/api/mercado/cerca', { ...pedido, ...(seguir === undefined ? {} : { seguir }) });
      salio.push(...ids(r.data));
      seguir = r.siguiente;
      if (seguir === null) break;
      for (let i = 0; i < 4; i++) puestas.push((await oferta(c.grande, 'Nueva cerca')).id);
      await prisma.productos.update({ where: { id: salio.at(-1) }, data: { estado: 'archivado' } });
    }
    expect(new Set(salio).size).toBe(salio.length);
    expect(salio.filter((id) => !puestas.includes(id)).length).toBe(total);
    await prisma.productos.deleteMany({ where: { id: { in: puestas } } });
    await prisma.productos.updateMany({ where: { id: { in: salio } }, data: { estado: 'aprobado' } });
  });

  it('la ubicación no queda en los registros, ni en la base, ni en Redis, ni vuelve en un error', async () => {
    const LAT = -31.48273;
    const dicho: string[] = [];
    const espias = (['log', 'error', 'warn', 'info'] as const).map((m) => vi.spyOn(console, m).mockImplementation((...a) => void dicho.push(a.join(' '))));
    const desde = new Date();
    const fotos = async () => ((await redisCommand(['KEYS', 'mercado:*']).catch(() => [])) as string[]).length;
    const antes = await fotos();
    const r = await pedir('/api/mercado/cerca', { ver: 'ofertas', q: marca, lat: LAT, lng: -68.52719 });
    const mal = await pedir('/api/mercado/cerca', { ver: 'ofertas', lat: LAT, lng: 'x-68.52719' });
    for (const e of espias) e.mockRestore();
    expect([r.status, mal.status]).toEqual([200, 400]);
    expect(dicho.length).toBeGreaterThan(0);
    for (const t of [...dicho, mal.texto, r.texto]) expect(t).not.toMatch(/31\.48|68\.52/);
    expect(await fotos()).toBe(antes);
    expect(await prisma.events_raw.count({ where: { occurred_at: { gte: desde } } })).toBe(0);
  });

  it('por la dirección no se puede mandar la ubicación', async () => {
    expect((await pedir('/api/mercado/ofertas?lat=-31.5&lng=-68.5')).status).toBe(400);
  });
});

describe('la memoria', () => {
  it('dura un minuto y nunca pasa de la medianoche de San Juan', () => {
    const t = Date.parse('2027-03-10T15:00:00Z');
    expect(venceEn(t, 60)).toBe(t + 60_000);
    const casi = Date.parse('2027-03-11T02:59:30Z');
    expect(new Date(venceEn(casi, 60)).toISOString()).toBe('2027-03-11T03:00:00.000Z');
    expect(hoyEnSanJuan(casi)).toBe('2027-03-10');
  });
});
