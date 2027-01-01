import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { conPrecio, listoParaPublicar, ofertaDePrueba } from './titular-de-prueba.js';

// 5.8, parte A (D-MA-1): publicar, cambiar, retirar y decir cómo está hoy. Los
// números son los intentos del §10 de la especificación. Las promociones, el
// teléfono y dejar de ser titular son de las partes C y D.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-ofertas-mas-de-32-caracteres';
process.env.RATE_LIMIT_ESCRITURAS_MAX = '1000';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { seudonimo } = await import('./nucleo/index.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `instante-${Date.now()}`;
const cuenta = (n: string) => `${marca}-${n}`;
const ANA = signToken({ id: cuenta('ana'), rol: 'ciudadano' });
const BETO = signToken({ id: cuenta('beto'), rol: 'ciudadano' });
const MOD = signToken({ id: cuenta('mod'), rol: 'moderador' });
/** Un día de San Juan, contado desde hoy. */
const dia = (mas: number) => new Date(Date.now() - 3 * 3_600_000 + mas * 86_400_000).toISOString().slice(0, 10);

describe.skipIf(!dbUp)('publicar al instante', () => {
  let server: Server;
  let base = '';
  let c = '';
  type R = { status: number; body: any };
  async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown): Promise<R> {
    const res = await fetch(base + ruta, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
      ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  }
  const nuevoComercio = async (titular = 'ana', listo = true) => {
    const { id } = await prisma.activos.create({
      data: {
        tipo: 'local', titulo: `${marca} ${titular}`, nodo_key: 'jachal', estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
        comercio_ficha: { create: { rubro_id: 'food_drink', atributos: {}, habilitacion: { estado: 'sin_dato' }, titularidad: {} } },
        titulares: { create: { usuario_id: cuenta(titular), estado: 'comprobado', metodo: 'cuit' } },
      },
    });
    if (listo) await listoParaPublicar(id);
    return id as string;
  };
  const publicar = (oferta: object, token = ANA, comercio = c) => pedir('POST', `/api/activos/${comercio}/productos`, token, oferta);
  const nueva = async (mas: object = {}, comercio = c): Promise<any> => {
    const r = await publicar(ofertaDePrueba('Pan casero', mas), ANA, comercio);
    expect(r, JSON.stringify(r.body)).toMatchObject({ status: 201, body: { camino: 'publicada' } });
    return r.body.data;
  };
  const cambiar = (id: string, cambio: object, token = ANA) => pedir('PATCH', `/api/productos/${id}`, token, cambio);
  const leer = async (id: string) => (await pedir('GET', `/api/productos/${id}`, null)).body?.data ?? null;
  const propias = async (comercio = c) => (await pedir('GET', `/api/comercios/${comercio}/ofertas`, ANA)).body.data as any[];
  const sellosDe = (id: string) => prisma.events_raw.findMany({ where: { payload: { path: ['producto_id'], equals: id } }, orderBy: { occurred_at: 'asc' } }) as Promise<Array<{ type: string; payload: any }>>;
  /** Dónde se lee sin cuenta. */
  const enLasListas = async (id: string, comercio = c) =>
    Promise.all(
      ['/api/productos?nodo=jachal', `/api/activos/${comercio}/productos`].map(async (r) => ((await pedir('GET', r, null)).body.data as any[]).find((o) => o.id === id)).concat(
        pedir('GET', `/api/comercios/${comercio}`, null).then((r) => r.body.data.productos.find((o: any) => o.id === id)),
      ),
    );

  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const u of ['ana', 'beto', 'mod']) {
      await prisma.usuarios.create({ data: { id: cuenta(u), email: `${cuenta(u)}@example.test`, password_hash: 'x', rol: u === 'mod' ? 'moderador' : 'ciudadano' } });
    }
    c = await nuevoComercio();
  });
  afterAll(async () => {
    await prisma.activos.deleteMany({ where: { titulo: { startsWith: marca } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    await new Promise((listo) => server.close(listo));
  });

  it('sale en el momento y se lee igual por todas las rutas', async () => {
    const o = await nueva({ ...conPrecio(250_000), contenido_cantidad: 500, contenido_medida: 'g', descripcion: 'Con masa madre.', hoy: 'disponible' });
    const vista = await leer(o.id);
    expect(vista).toMatchObject({
      nombre: 'Pan casero', precio_centavos: 250_000, precio_por_medida_centavos: 500_000, precio_por_medida: 'kilo', descripcion: 'Con masa madre.',
      hoy: 'disponible', hoy_confirmado: true, se_puede_pedir: true, estado_vigencia: 'sin_vigencia', comercio: { id: c, nodo_key: 'jachal' },
    });
    for (const enLista of await enLasListas(o.id)) expect(enLista).toEqual(vista);
    // Ni quién la cargó ni quién es su titular.
    expect(Object.keys(vista).filter((k) => /hash|a_cargo|clave|version/.test(k))).toEqual([]);
  });

  it('un precio por medida que no entra en un entero no deja sin leer a las demás', async () => {
    const otra = await nueva({ ...conPrecio(1000), contenido_cantidad: 1, contenido_medida: 'kg' });
    for (const trae of [{ contenido_cantidad: 5, contenido_medida: 'cm' }, { contenido_cantidad: 60, contenido_medida: 'g' }, { contenido_cantidad: 1e-320, contenido_medida: 'kg' }]) {
      const cara = await nueva({ ...conPrecio(1_500_000_000), ...trae });
      for (const enLista of await enLasListas(cara.id)) expect(enLista).toMatchObject({ precio_centavos: 1_500_000_000, precio_por_medida_centavos: null, precio_por_medida: null });
      expect((await leer(otra.id)).precio_por_medida_centavos).toBe(1000);
      expect((await pedir('GET', '/api/productos', null)).status).toBe(200);
    }
  });

  it('«dónde se hace» es el lugar del comercio o afuera: no entra un teléfono ni un alias', async () => {
    for (const se_hace_en of ['2645551234', 'llamame_al_2645551234', 'alias_ana_perez_mp', 'capital']) {
      expect((await publicar(ofertaDePrueba('Queso', { se_hace_en }))).status, se_hace_en).toBe(400);
    }
    for (const se_hace_en of ['jachal', 'san_juan', 'fuera']) await nueva({ se_hace_en });
    const o = await nueva({ se_hace_en: 'jachal' });
    expect((await cambiar(o.id, { se_hace_en: '2645551234' })).status).toBe(400);
    expect((await leer(o.id)).se_hace_en).toBe('jachal');
  });

  it('una fecha sola se mira con la que ya estaba, y un carácter nulo es un dato malo', async () => {
    const o = await nueva({ vigencia_desde: dia(5) });
    expect((await cambiar(o.id, { vigencia_hasta: dia(4) })).status).toBe(400);
    expect((await cambiar(o.id, { nombre: 'Pan\u0000casero' })).status).toBe(400);
    expect((await cambiar(o.id, { nombre: 'Pan \ud83c casero' })).status).toBe(400);
    expect((await cambiar(o.id, { nombre: 'Pan \ud83c\udf5e casero \\u0000' })).status).toBe(200);
  });

  it('quien modera: los toques de «hoy» no le voltean la decisión, y no publica comida sin habilitación', async () => {
    const otro = await nuevoComercio();
    const comida = { tipo: 'comida', detalle: { para_el: null, pedir_hasta: '12:30', contiene: [] } };
    const o = await nueva({}, otro);
    expect((await cambiar(o.id, { ...comida, nombre: 'Guiso de pistola' })).body.camino).toBe('espera');
    const { habilitacion } = await prisma.comercio_ficha.findUniqueOrThrow({ where: { activo_id: otro } });
    await prisma.comercio_ficha.update({ where: { activo_id: otro }, data: { habilitacion: { estado: 'sin_dato' } } });
    const fila = async () => (await pedir('GET', '/api/gestion/ofertas-frenadas?ver=frenadas', MOD)).body.data.find((f: any) => f.id === o.id);
    const { visto, ...leida } = await fila();
    expect(leida).toMatchObject({ formas: ['en_el_local'], freno: { cambio: { tipo: 'comida' } } });
    const decidir = () => pedir('POST', `/api/gestion/ofertas/${o.id}/decision`, MOD, { accion: 'publicar', visto, sin_relacion: true });
    expect(await decidir()).toMatchObject({ status: 409, body: { codigo: 'sin_habilitacion' } });
    expect((await leer(o.id)).tipo).toBe('producto');
    await prisma.comercio_ficha.update({ where: { activo_id: otro }, data: { habilitacion } });
    await pedir('PUT', `/api/productos/${o.id}/hoy`, ANA, { hoy: 'no_hay' });
    expect((await decidir()).status).toBe(200);
    expect(await leer(o.id)).toMatchObject({ tipo: 'comida', hoy: 'no_hay' });
  });

  it('volver a mostrar una en pausa, o aprobar por la ruta de antes, tampoco publica comida sin habilitación', async () => {
    const otro = await nuevoComercio();
    const o = await nueva({ tipo: 'comida', detalle: { para_el: null, pedir_hasta: '12:30', contiene: [] } }, otro);
    const decidir = async (accion: string) => {
      const { visto } = (await pedir('GET', `/api/gestion/ofertas-frenadas?ver=publicadas&q=${encodeURIComponent(o.nombre)}`, MOD)).body.data.find((f: any) => f.id === o.id);
      return pedir('POST', `/api/gestion/ofertas/${o.id}/decision`, MOD, { accion, visto, motivo: 'Lo estoy averiguando.', sin_relacion: true });
    };
    const estado = async () => (await prisma.productos.findUniqueOrThrow({ where: { id: o.id } })).estado;
    expect((await decidir('pausar')).status).toBe(200);
    await prisma.comercio_ficha.update({ where: { activo_id: otro }, data: { habilitacion: { estado: 'sin_dato' } } });
    expect(await decidir('volver_a_mostrar')).toMatchObject({ status: 409, body: { codigo: 'sin_habilitacion' } });
    expect(await estado()).toBe('pausado');
    await prisma.oferta_frenos.deleteMany({ where: { producto_id: o.id } });
    await prisma.productos.update({ where: { id: o.id }, data: { estado: 'propuesto' } });
    expect(await pedir('PATCH', `/api/productos/${o.id}/estado`, MOD, { estado: 'aprobado' })).toMatchObject({ status: 409, body: { codigo: 'sin_habilitacion' } });
    expect(await estado()).toBe('propuesto');
  });

  it('1: en el comercio de otra persona, 403 sin decir de quién es', async () => {
    const o = await nueva();
    for (const r of [
      await cambiar(o.id, { nombre: 'Mío' }, BETO),
      await pedir('PUT', `/api/productos/${o.id}/hoy`, BETO, { hoy: 'no_hay' }),
      await pedir('POST', `/api/productos/${o.id}/retirar`, BETO, {}),
      await pedir('POST', `/api/productos/${o.id}/volver`, BETO, {}),
    ]) {
      expect(r.status).toBe(403);
      expect(JSON.stringify(r.body)).not.toContain(marca);
    }
    expect((await pedir('POST', `/api/productos/${o.id}/retirar`, null, {})).status).toBe(401);
    expect((await pedir('POST', '/api/productos/no-existe/retirar', ANA, {})).status).toBe(404);
    expect((await leer(o.id)).nombre).toBe('Pan casero');
  });

  it('2: quien no es titular no publica, mande lo que mande', async () => {
    const r = await publicar({ slug: 'pan-de-beto', nombre: 'Pan de Beto', estado: 'aprobado', a_cargo_de: 'x', tipo: 'producto' }, BETO);
    expect(r.body).toMatchObject({ data: { estado: 'propuesto', tipo: null, a_cargo_de: null }, freno: { causa: 'otra_persona' } });
    expect(await leer(r.body.data.id)).toBeNull();
    expect((await publicar({ ...ofertaDePrueba('Pan'), estado: 'aprobado' })).status).toBe(400);
  });

  it('3: si al comercio le falta algo, 409 con qué, y no se guarda nada', async () => {
    const otro = await nuevoComercio('ana', false);
    const r = await publicar(ofertaDePrueba('Pan casero'), ANA, otro);
    expect(r).toMatchObject({ status: 409, body: { codigo: 'falta_para_publicar' } });
    expect(r.body.falta).toEqual(expect.arrayContaining(['datos_legales', 'habilitacion']));
    await listoParaPublicar(otro);
    await prisma.comercio_ficha.update({ where: { activo_id: otro }, data: { rubro_id: 'retail' } });
    expect((await publicar(ofertaDePrueba('Pan casero'), ANA, otro)).body.falta).toEqual(['rubro_en_espera']);
    // Comida sin habilitación, desde un rubro que no la pide.
    await prisma.comercio_ficha.update({ where: { activo_id: otro }, data: { rubro_id: 'retail.books', habilitacion: { estado: 'sin_dato' } } });
    const comida = { tipo: 'comida', detalle: { para_el: null, pedir_hasta: '12:30', contiene: [] } };
    expect((await publicar(ofertaDePrueba('Guiso', comida), ANA, otro)).body.falta).toEqual(['habilitacion']);
    expect(await prisma.productos.count({ where: { activo_id: otro } })).toBe(0);
    const libro = await nueva({}, otro);
    expect((await cambiar(libro.id, comida)).body.falta).toEqual(['habilitacion']);
  });

  it('4: la moderación no le escribe el precio a un comercio', async () => {
    const o = await nueva(conPrecio(1000));
    expect((await cambiar(o.id, { precio_centavos: 1, justificacion: 'Corrección de prueba.' }, MOD)).status).toBe(403);
    expect((await leer(o.id)).precio_centavos).toBe(1000);
  });

  it('10: la misma alta dos veces deja una oferta y un sello', async () => {
    const o = ofertaDePrueba('Tortitas');
    const rs = await Promise.all([publicar(o), publicar(o), publicar(o)]);
    expect(rs.map((r) => r.status).sort()).toEqual([200, 200, 201]);
    const ids = new Set(rs.map((r) => r.body.data.id));
    expect(ids.size).toBe(1);
    expect((await publicar(o)).body).toMatchObject({ ya_estaba: true, camino: 'publicada' });
    expect((await sellosDe([...ids][0])).map((s) => s.type)).toEqual(['producto.publicado']);
  });

  it('11: dos teléfonos a la vez: queda un precio y el otro lo ve', async () => {
    const o = await nueva(conPrecio(1000));
    const rs = await Promise.all([2000, 3000].map((p) => cambiar(o.id, { ...conPrecio(p), version: o.version })));
    expect(rs.map((r) => r.status).sort()).toEqual([200, 409]);
    const [quedo, no] = [...rs].sort((a, b) => a.status - b.status);
    expect(no.body).toMatchObject({ codigo: 'cambio_concurrente', data: { precio_centavos: quedo.body.data.precio_centavos, version: quedo.body.data.version } });
    // Decir cómo está hoy no le voltea el formulario a quien la edita.
    await pedir('PUT', `/api/productos/${o.id}/hoy`, ANA, { hoy: 'a_pedido' });
    expect((await cambiar(o.id, { nombre: 'Pan de campo', version: quedo.body.data.version })).status).toBe(200);
  });

  it('15: lo que sacó la moderación no vuelve por acá; lo que retiró el titular, sí', async () => {
    const o = await nueva();
    const retirar = () => pedir('POST', `/api/productos/${o.id}/retirar`, ANA, {});
    const volver = () => pedir('POST', `/api/productos/${o.id}/volver`, ANA, {});
    expect((await retirar()).body.data.estado).toBe('archivado');
    expect(await leer(o.id)).toBeNull();
    expect((await retirar()).status).toBe(409);
    expect((await propias()).find((p) => p.id === o.id)).toMatchObject({ se_lee: 'Retirada', retirada: true });
    expect((await volver()).body).toMatchObject({ camino: 'publicada' });
    expect((await volver()).body.codigo).toBe('ya_esta');
    await prisma.$transaction([
      prisma.oferta_frenos.create({ data: { producto_id: o.id, causa: 'moderacion', estado: 'sacada', motivo: 'No se puede.', decidido_en: new Date() } }),
      prisma.productos.update({ where: { id: o.id }, data: { estado: 'archivado' } }),
    ]);
    expect(await volver()).toMatchObject({ status: 403, body: { codigo: 'la_saco_moderacion' } });
    await cambiar(o.id, { nombre: 'Otro pan' });
    expect(await leer(o.id)).toBeNull();
  });

  it('volver pasa por el control, y retirada no la publica quien modera', async () => {
    const o = await nueva();
    await pedir('POST', `/api/productos/${o.id}/retirar`, ANA, {});
    // Retirada no se mira: se guarda, y se mira al volver.
    expect((await cambiar(o.id, { nombre: 'Pistola 9 mm' })).body).toMatchObject({ camino: 'guardada' });
    expect((await pedir('POST', `/api/productos/${o.id}/volver`, ANA, {})).body).toMatchObject({ camino: 'espera', freno: { palabra: 'pistola' } });
    expect(await leer(o.id)).toBeNull();
    // La corrige: sale en el momento.
    expect((await cambiar(o.id, { nombre: 'Pan de salvado' })).body).toMatchObject({ camino: 'publicada' });
    expect((await leer(o.id)).nombre).toBe('Pan de salvado');
  });

  it('16: con precio falta el precio sin impuestos, o no puede ser mayor', async () => {
    const casos: Array<[object, string]> = [
      [{ precio_centavos: 1000, unidad: 'kilo' }, 'precio_sin_impuestos_centavos'],
      [{ precio_centavos: 1000, unidad: 'kilo', precio_sin_impuestos_centavos: 1001 }, 'precio_sin_impuestos_centavos'],
      [{ ...conPrecio(1000), unidad: null }, 'unidad'],
      [{ formas: [] }, 'formas'],
      [{ arrepentimiento: undefined }, 'arrepentimiento'],
      [{ condicion: undefined }, 'condicion'],
      [{ tipo: undefined }, 'tipo'],
      [{ ...conPrecio(1000), sin_cargo: true }, 'sin_cargo'],
    ];
    for (const [mas, campo] of casos) {
      const r = await publicar(ofertaDePrueba('Queso', mas));
      expect(r, campo).toMatchObject({ status: 400, body: { codigo: 'oferta_incompleta' } });
      expect(r.body.falta.map((f: { campo: string }) => f.campo), campo).toContain(campo);
    }
    const o = await nueva(conPrecio(1000));
    expect((await cambiar(o.id, { precio_centavos: 500 })).body.codigo).toBe('oferta_incompleta');
  });

  it('17: los sellos no dicen quién, qué ni cuánto', async () => {
    const o = await nueva({ ...conPrecio(123_456), descripcion: 'Zorzal de madera.' });
    await cambiar(o.id, { nombre: 'Zorzal tallado', justificacion: 'Una explicación zorzal.' });
    await pedir('PUT', `/api/productos/${o.id}/hoy`, ANA, { hoy: 'no_hay' });
    await pedir('POST', `/api/productos/${o.id}/retirar`, ANA, {});
    await pedir('POST', `/api/productos/${o.id}/volver`, ANA, {});
    const sellos = await sellosDe(o.id);
    expect(sellos.map((s) => s.type)).toEqual(['producto.publicado', 'producto.atributos_editados', 'producto.estado_cambiado', 'producto.estado_cambiado']);
    const texto = JSON.stringify(sellos);
    expect(texto).not.toMatch(/zorzal|123456|_hash/i);
    expect(texto).not.toContain(seudonimo(cuenta('ana')));
    expect((await pedir('GET', '/api/sellos?type=producto.hoy', null)).body.data).toEqual([]);
  });

  it('8: «hasta hoy» vale todo el día de San Juan, y después se lee solo por su enlace', async () => {
    const o = await nueva({ vigencia_hasta: dia(0) });
    expect((await leer(o.id)).estado_vigencia).toBe('vigente');
    for (const enLista of await enLasListas(o.id)) expect(enLista).toBeDefined();
    const [{ antes, despues }] = await prisma.$queryRaw<Array<{ antes: boolean; despues: boolean }>>`
      SELECT "oferta_termina_en"('2027-01-20'::timestamp, NULL) > '2027-01-20 23:59:59-03'::timestamptz AS antes,
             "oferta_termina_en"('2027-01-20'::timestamp, NULL) <= '2027-01-21 00:00:00-03'::timestamptz AS despues`;
    expect({ antes, despues }).toEqual({ antes: true, despues: true });
    await cambiar(o.id, { vigencia_hasta: dia(-1) });
    expect(await leer(o.id)).toMatchObject({ estado_vigencia: 'vencida', se_puede_pedir: false });
    for (const enLista of await enLasListas(o.id)) expect(enLista).toBeUndefined();
    expect((await propias()).find((p) => p.id === o.id).se_lee).toMatch(/^Terminó el \d\d\/\d\d · no sale en las listas$/);
    expect((await publicar(ofertaDePrueba('Vieja', { vigencia_hasta: dia(-1) }))).body.codigo).toBe('ya_termino');
  });

  it('la comida para hoy sale de las listas pasada la hora, y vuelve con otra fecha', async () => {
    const comida = (para_el: string) => ({ tipo: 'comida', detalle: { para_el, pedir_hasta: '12:30', contiene: ['gluten'] } });
    const o = await nueva(comida(dia(1)));
    expect(o).toMatchObject({ condicion: 'se_consume', arrepentimiento: 'no_tiene', sin_arrepentimiento_por: 'se_echa_a_perder' });
    await cambiar(o.id, comida(dia(-1)));
    expect(await leer(o.id)).toMatchObject({ estado_vigencia: 'vencida' });
    expect((await pedir('PUT', `/api/productos/${o.id}/hoy`, ANA, { hoy: 'disponible' })).body.codigo).toBe('ya_termino');
    // Con el comercio frenado no vuelve: sería publicar.
    const freno = await prisma.frenos_pedidos.create({ data: { alcance: 'comercio', clave: c, activo_id: c, causa: 'engano', motivo: 'Motivo de prueba.' } });
    expect((await cambiar(o.id, comida(dia(1)))).body.codigo).toBe('comercio_frenado');
    await prisma.frenos_pedidos.delete({ where: { id: freno.id } });
    expect((await cambiar(o.id, comida(dia(1)))).body.camino).toBe('publicada');
    for (const enLista of await enLasListas(o.id)) expect(enLista).toBeDefined();
  });

  it('a los 15 días sin confirmar lo dice, y un toque la confirma', async () => {
    const o = await nueva({ ...conPrecio(100), hoy: 'disponible' });
    await prisma.productos.update({ where: { id: o.id }, data: { hoy_confirmado_en: new Date(Date.now() - 16 * 86_400_000) } });
    expect(await leer(o.id)).toMatchObject({ hoy: 'disponible', hoy_confirmado: false });
    await pedir('PUT', `/api/productos/${o.id}/hoy`, ANA, { hoy: 'no_hay' });
    expect(await leer(o.id)).toMatchObject({ hoy: 'no_hay', hoy_confirmado: true, se_puede_pedir: false });
  });

  it('un texto de la descripción también se mira, y el cambio espera entero', async () => {
    const o = await nueva(conPrecio(1000));
    const r = await cambiar(o.id, { descripcion: 'Viene con una pistola.', ...conPrecio(5000), hoy: 'no_hay' });
    expect(r.body).toMatchObject({ camino: 'espera', campos_editados: [], freno: { palabra: 'pistola' } });
    expect(await leer(o.id)).toMatchObject({ descripcion: null, precio_centavos: 1000, hoy: 'no_hay' });
    // Con otro precio ahora, lo que espera sigue cerrando: se puede aprobar.
    await cambiar(o.id, { precio_centavos: 900, precio_sin_impuestos_centavos: 900 });
    const { freno } = (await propias()).find((p) => p.id === o.id);
    expect(freno.cambio).toEqual({ descripcion: 'Viene con una pistola.', unidad: 'unidad' });
    const [fila] = (await pedir('GET', `/api/gestion/ofertas-frenadas?ver=frenadas`, MOD)).body.data.filter((f: any) => f.id === o.id);
    expect((await pedir('POST', `/api/gestion/ofertas/${o.id}/decision`, MOD, { accion: 'publicar', visto: fila.visto, sin_relacion: true })).status).toBe(200);
    expect(await leer(o.id)).toMatchObject({ descripcion: 'Viene con una pistola.', precio_centavos: 900, hoy: 'no_hay' });
  });

  it('la que cargó otra persona la completa el titular, y recién ahí se puede pedir', async () => {
    const id = (await publicar({ slug: 'semita', nombre: 'Semita' }, BETO)).body.data.id;
    const mia = (await propias()).find((p) => p.id === id);
    expect(mia.falta.map((f: any) => f.campo)).toEqual(expect.arrayContaining(['tipo', 'formas', 'arrepentimiento']));
    expect((await cambiar(id, { nombre: 'Semita con grasa' })).body.codigo).toBe('oferta_incompleta');
    const { clave_alta: _c, ...todo } = ofertaDePrueba('Semita con grasa', conPrecio(500));
    expect((await cambiar(id, todo)).body).toMatchObject({ camino: 'publicada' });
    expect((await leer(id)).se_puede_pedir).toBe(true);
  });

  it('si cambia el titular se sigue viendo, y no se pide hasta que la revisa', async () => {
    const otro = await nuevoComercio();
    const o = await nueva(conPrecio(700), otro);
    await prisma.comercio_titulares.updateMany({ where: { activo_id: otro }, data: { estado: 'terminado' } });
    await prisma.comercio_titulares.create({ data: { activo_id: otro, usuario_id: cuenta('beto'), estado: 'comprobado', metodo: 'cuit' } });
    await listoParaPublicar(otro);
    expect(await leer(o.id)).toMatchObject({ precio_centavos: 700, se_puede_pedir: false });
    // 18, en parte: quien dejó de serlo ya no escribe.
    expect((await cambiar(o.id, conPrecio(1))).status).toBe(403);
    expect((await pedir('POST', `/api/productos/${o.id}/retirar`, ANA, {})).status).toBe(403);
    expect((await cambiar(o.id, conPrecio(700), BETO)).status).toBe(200);
    expect((await leer(o.id)).se_puede_pedir).toBe(true);
  });

  it('guarda a cuánto estuvo a la vista, y cuándo', async () => {
    const o = await nueva(conPrecio(1000));
    await cambiar(o.id, conPrecio(1500));
    await pedir('POST', `/api/productos/${o.id}/retirar`, ANA, {});
    await cambiar(o.id, conPrecio(9999));
    await pedir('POST', `/api/productos/${o.id}/volver`, ANA, {});
    const filas = await prisma.oferta_precios.findMany({ where: { producto_id: o.id }, orderBy: { id: 'asc' } });
    expect(filas.map((f: any) => [f.precio_centavos, f.hasta !== null])).toEqual([[1000, true], [1500, true], [9999, false]]);
  });

  it('con 200 a la vista no entra otra, ni cargándola ni volviendo', async () => {
    const lleno = await nuevoComercio();
    const o = await nueva({}, lleno);
    await prisma.productos.createMany({
      data: Array.from({ length: 199 }, (_, i) => ({ activo_id: lleno, slug: 'x' + i, nombre: 'Pan', estado: 'aprobado', temporada_meses: [], created_by_hash: 'x' })),
    });
    expect((await publicar(ofertaDePrueba('Una más'), ANA, lleno)).body.codigo).toBe('muchas_ofertas');
    expect((await cambiar(o.id, { nombre: 'Pan nuevo' })).status).toBe(200);
    await pedir('POST', `/api/productos/${o.id}/retirar`, ANA, {});
    await nueva({}, lleno);
    expect((await pedir('POST', `/api/productos/${o.id}/volver`, ANA, {})).body.codigo).toBe('muchas_ofertas');
  });

  it('50 altas por día y por comercio', async () => {
    const otro = await nuevoComercio();
    const estados: number[] = [];
    for (let i = 0; i < 51; i++) estados.push((await publicar(ofertaDePrueba(`Pan ${i}`), ANA, otro)).status);
    expect(estados.filter((e) => e === 201)).toHaveLength(50);
    expect(estados[50]).toBe(429);
  });
});
