import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { COMPLETA, conPrecio } from './titular-de-prueba.js';

// 5.13, parte B (D-MA-31 y D-MA-33): avisar que algo publicado está mal. Los
// números de cada prueba son los intentos del §11 de la especificación.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.TRUST_PROXY = '1';
process.env.JWT_SECRET = 'test-jwt-secret-avisos-mas-de-32-caracteres';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { AVISOS } = await import('@delocalsoy/contracts');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `avisado-${Date.now()}`;
const cuenta = (n: string) => `${marca}-${n}`;
const con = (n: string, rol: 'ciudadano' | 'moderador' = 'ciudadano') => signToken({ id: cuenta(n), rol });
const ANA = con('ana');
const MOD = con('mod', 'moderador');
const MOTIVO = 'Se lee el nombre completo de alguien.';
const DATO = 'datos_de_persona';
/** Una IP que no es la de quien prueba: a la local no se le cuentan los intentos. */
let ip = 0;
const otraIp = () => `203.0.113.${++ip}`;

describe.skipIf(!dbUp)('avisar que algo está mal', () => {
  let server: Server;
  let base = '';
  let n = 0;
  type R = { status: number; body: any };
  async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown, desde?: string): Promise<R> {
    const res = await fetch(base + ruta, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(token === null ? {} : { Authorization: 'Bearer ' + token }),
        ...(desde === undefined ? {} : { 'X-Forwarded-For': desde }),
      },
      ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  }
  const persona = async (): Promise<string> => {
    const nombre = `vecina-${++n}`;
    await prisma.usuarios.create({ data: { id: cuenta(nombre), email: `${cuenta(nombre)}@example.test`, password_hash: 'x' } });
    return con(nombre);
  };
  const nuevoComercio = async (titular: string | null = 'ana', descripcion: string | null = 'Pan de masa madre.') =>
    (await prisma.activos.create({
      data: {
        tipo: 'local', titulo: `${marca} ${++n}`, descripcion, nodo_key: 'jachal', estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
        comercio_ficha: { create: { rubro_id: 'food_drink', atributos: {}, habilitacion: {}, titularidad: {} } },
        ...(titular === null ? {} : { titulares: { create: { usuario_id: cuenta(titular), estado: 'comprobado', metodo: 'cuit' } } }),
      },
    })).id as string;
  const oferta = async (activo_id: string, estado = 'aprobado') =>
    (await prisma.productos.create({ data: { activo_id, slug: `cosa-${++n}`, nombre: `Pan ${n}`, estado, temporada_meses: [], created_by_hash: 'x', ...COMPLETA } })).id as string;
  const avisar = (objeto_tipo: string, objeto_id: string, que_tiene: string, token: string | null, mas: object = {}, desde?: string) =>
    pedir('POST', '/api/avisos-de-contenido', token, { objeto_tipo, objeto_id, que_tiene, ...mas }, desde);
  const lista = async (token = MOD): Promise<any[]> => {
    const todo: any[] = [];
    for (let pagina = 1; ; pagina++) {
      const r = await pedir('GET', `/api/gestion/avisos-de-contenido?pagina=${pagina}`, token);
      expect(r.status, JSON.stringify(r.body)).toBe(200);
      todo.push(...r.body.data);
      if (pagina * r.body.por_pagina >= r.body.total) return todo;
    }
  };
  const caso = async (objetoId: string) => (await lista()).find((c) => c.objeto_id === objetoId);
  const decidir = async (objetoId: string, accion: string, mas: object = {}, token = MOD) => {
    const c = await caso(objetoId);
    return pedir('POST', `/api/gestion/avisos-de-contenido/${c?.id}/decision`, token, { accion, visto: c?.visto, motivo: MOTIVO, sin_relacion: true, ...mas });
  };
  const estadoDe = async (id: string) => (await prisma.productos.findUniqueOrThrow({ where: { id } })).estado;
  const descripcionDe = async (id: string) => (await prisma.activos.findUniqueOrThrow({ where: { id } })).descripcion;
  const avisosDe = async (nombre: string) =>
    ((await prisma.avisos_propios.findMany({ where: { usuario_id: cuenta(nombre) }, orderBy: { creado_en: 'asc' } })) as Array<{ clase: string }>).map((a) => a.clase);

  beforeAll(async () => {
    for (const x of ['ana', 'mod']) {
      await prisma.usuarios.create({ data: { id: cuenta(x), email: `${cuenta(x)}@example.test`, password_hash: 'x', rol: x === 'mod' ? 'moderador' : 'ciudadano' } });
    }
    server = createApp().listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(async () => {
    server?.close();
    const activos = ((await prisma.activos.findMany({ where: { titulo: { startsWith: marca } }, select: { id: true } })) as Array<{ id: string }>).map((a) => a.id);
    await prisma.productos.deleteMany({ where: { activo_id: { in: activos } } });
    await prisma.activos.deleteMany({ where: { id: { in: activos } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
  });

  it('se avisa con cuenta o sin cuenta, y repetirlo no suma ni gasta', async () => {
    const o = await oferta(await nuevoComercio());
    const V = await persona();
    expect((await avisar('oferta', o, 'falso', V)).body.data).toEqual({ recibido: true, ya_estaba: false, oculto: false });
    for (let i = 0; i < 6; i++) expect((await avisar('oferta', o, 'estafa', V)).body.data.ya_estaba).toBe(true);
    const desde = otraIp();
    expect((await avisar('oferta', o, 'falso', null, {}, desde)).status).toBe(201);
    expect((await avisar('oferta', o, 'falso', null, {}, desde)).body.data.ya_estaba).toBe(true);
    expect(await caso(o)).toMatchObject({ avisos: 2, que_tiene: ['falso'], oculto: false });
    expect(await estadoDe(o)).toBe('aprobado');
  });

  it('dos veces a la vez cuenta una', async () => {
    const o = await oferta(await nuevoComercio());
    const V = await persona();
    const r = await Promise.all([1, 2, 3].map(() => avisar('oferta', o, 'falso', V)));
    expect(r.every((x) => x.status < 300)).toBe(true);
    expect((await caso(o)).avisos).toBe(1);
    // Aunque la primera la saque de la vista. Con otra cuenta: a la vez, cada una gasta de las del día.
    const W = await persona();
    const otra = await oferta(await nuevoComercio());
    const s = await Promise.all([1, 2, 3].map(() => avisar('oferta', otra, DATO, W)));
    expect(s.map((x) => [x.body.data?.ya_estaba, x.body.data?.oculto]).sort()).toEqual([[false, true], [true, true], [true, true]]);
  });

  it('pide lo que falta y no guarda un dato de más', async () => {
    const o = await oferta(await nuevoComercio());
    const V = await persona();
    expect((await avisar('oferta', o, 'otra', V)).status).toBe(400);
    expect((await avisar('oferta', o, 'cualquiera', V)).status).toBe(400);
    expect((await avisar('oferta', o, 'falso', V, { quien: 'yo' })).status).toBe(400);
    const conDato = await avisar('oferta', o, 'falso', V, { detalle: 'llamen al 264 512 3456' });
    expect([conDato.status, conDato.body.codigo]).toEqual([400, 'texto']);
    // Con un pase que no vale no queda como de nadie.
    expect((await avisar('oferta', o, 'falso', 'vencido')).status).toBe(401);
    expect(await caso(o)).toBeUndefined();
  });

  it('solo de lo que está a la vista', async () => {
    const c = await nuevoComercio();
    const V = await persona();
    expect((await avisar('oferta', await oferta(c, 'propuesto'), 'falso', V)).status).toBe(404);
    expect((await avisar('oferta', 'no-existe', 'falso', V)).status).toBe(404);
    await prisma.activos.update({ where: { id: c }, data: { visibilidad: 'restricted' } });
    expect((await avisar('comercio', c, 'falso', V)).status).toBe(404);
  });

  it('7: hay un tope por día, y muchos avisos no sacan nada', async () => {
    const c = await nuevoComercio();
    const V = await persona();
    const ofertas = await Promise.all(Array.from({ length: 6 }, () => oferta(c)));
    const r = [];
    for (const o of ofertas) r.push((await avisar('oferta', o, 'falso', V)).status);
    expect(r).toEqual([201, 201, 201, 201, 201, 429]);
    const desde = otraIp();
    const sinCuenta = [];
    for (const o of ofertas.slice(0, 4)) sinCuenta.push((await avisar('oferta', o, DATO, null, {}, desde)).status);
    expect(sinCuenta).toEqual([201, 201, 201, 429]);
    // La que no entró no queda como avisada.
    expect((await avisar('oferta', ofertas[3], DATO, null, {}, desde)).status).toBe(429);
    // Ni juntando veinte sin cuenta, aunque digan que muestra datos.
    for (let i = 0; i < 20; i++) await avisar('oferta', ofertas[0], DATO, null, {}, otraIp());
    expect(await estadoDe(ofertas[0])).toBe('aprobado');
    expect(await caso(ofertas[0])).toMatchObject({ avisos: 22, oculto: false });
  });

  it('8: el que muestra datos la saca de la vista, con un tope por comercio y por cuenta', async () => {
    const c = await nuevoComercio();
    const V = await persona();
    const ofertas = await Promise.all([1, 2, 3].map(() => oferta(c)));
    const r = [];
    for (const o of ofertas) r.push((await avisar('oferta', o, DATO, V)).body.data.oculto);
    expect(r).toEqual([true, true, false]);
    expect(await Promise.all(ofertas.map(estadoDe))).toEqual(['pausado', 'pausado', 'aprobado']);
    expect((await pedir('GET', `/api/productos/${ofertas[0]}`, null)).status).toBe(404);
    // Otra persona tampoco la oculta mientras haya dos; en otro comercio sí, hasta tres por día.
    expect((await avisar('oferta', ofertas[2], DATO, await persona())).body.data.oculto).toBe(false);
    expect((await avisar('oferta', await oferta(await nuevoComercio()), DATO, V)).body.data.oculto).toBe(true);
    expect((await avisar('oferta', await oferta(await nuevoComercio()), DATO, V)).body.data.oculto).toBe(false);
  });

  it('a la vez, el tope por comercio se respeta', async () => {
    const c = await nuevoComercio();
    const ofertas = await Promise.all([1, 2, 3, 4].map(() => oferta(c)));
    const gente = await Promise.all(ofertas.map(() => persona()));
    await Promise.all(ofertas.map((o, i) => avisar('oferta', o, DATO, gente[i])));
    expect((await Promise.all(ofertas.map(estadoDe))).filter((e) => e === 'pausado')).toHaveLength(2);
  });

  it('9: si una persona dijo que está bien, otro aviso no la vuelve a ocultar hasta que cambie', async () => {
    const o = await oferta(await nuevoComercio());
    await avisar('oferta', o, DATO, await persona());
    expect((await decidir(o, 'dejar')).status).toBe(200);
    expect(await estadoDe(o)).toBe('aprobado');
    expect((await avisar('oferta', o, DATO, await persona())).body.data.oculto).toBe(false);
    expect((await decidir(o, 'dejar')).status).toBe(200);
    await prisma.productos.update({ where: { id: o }, data: { nombre: 'Pan de otra persona' } });
    expect((await avisar('oferta', o, DATO, await persona())).body.data.oculto).toBe(true);
  });

  it('de un comercio se oculta solo la descripción, y vuelve igual', async () => {
    const c = await nuevoComercio();
    expect((await avisar('comercio', c, DATO, await persona())).body.data.oculto).toBe(true);
    expect(await descripcionDe(c)).toBeNull();
    const publico = await pedir('GET', '/api/comercios?limit=100', null);
    expect(JSON.stringify(publico.body.data.filter((x: { id: string }) => x.id === c))).not.toContain('masa madre');
    expect(await caso(c)).toMatchObject({ objeto_tipo: 'comercio', descripcion: 'Pan de masa madre.', se_puede_corregir: false });
    expect((await decidir(c, 'corregir')).status).toBe(400);
    expect((await decidir(c, 'dejar')).status).toBe(200);
    expect(await descripcionDe(c)).toBe('Pan de masa madre.');
    await avisar('comercio', c, 'insulta', await persona());
    expect((await decidir(c, 'sacar')).status).toBe(200);
    expect(await descripcionDe(c)).toBeNull();
    // Sin descripción no hay qué ocultar.
    expect((await avisar('comercio', c, DATO, await persona())).body.data.oculto).toBe(false);
    expect((await decidir(c, 'sacar')).status).toBe(400);
  });

  it('16: quién avisó no sale en ningún lado', async () => {
    const o = await oferta(await nuevoComercio());
    const V = await persona();
    const quien = cuenta(`vecina-${n}`);
    await avisar('oferta', o, DATO, V, { detalle: 'Dice cómo se llama la hija.' });
    const c = await caso(o);
    expect(c.detalles).toEqual(['Dice cómo se llama la hija.']);
    const activo = (await prisma.productos.findUniqueOrThrow({ where: { id: o } })).activo_id;
    const todo = [
      c,
      (await pedir('GET', `/api/comercios/${activo}/ofertas`, ANA)).body,
      (await pedir('GET', '/api/me/avisos', ANA)).body,
      await prisma.events_raw.findMany({ where: { type: 'contenido.avisado' }, select: { payload: true } }),
      (await decidir(o, 'sacar')).body,
    ];
    expect(JSON.stringify(todo)).not.toContain(quien);
    const { seudonimo } = await import('./nucleo/index.js');
    expect(JSON.stringify(todo)).not.toContain(seudonimo(quien));
    // El sello no dice de qué publicación se avisó.
    expect(JSON.stringify(todo[3])).not.toContain(o);
  });

  it('se decide con motivo, a quien publicó y a quien avisó les llega, y no va al libro', async () => {
    const c = await nuevoComercio();
    const o = await oferta(c);
    const V = await persona();
    const vecina = `vecina-${n}`;
    await avisar('oferta', o, DATO, V);
    await avisar('oferta', o, 'falso', null, {}, otraIp());
    expect((await decidir(o, 'sacar', { motivo: undefined })).status).toBe(400);
    expect((await decidir(o, 'sacar', { motivo: 'mandá a juan.perez.mp' })).body.codigo).toBe('texto');
    expect((await decidir(o, 'sacar', { sin_relacion: false })).status).toBe(400);
    expect((await decidir(o, 'sacar', {}, V)).status).toBe(403);
    expect((await decidir(o, 'sacar', { visto: 'viejo' })).status).toBe(409);
    expect((await decidir(o, 'sacar')).status).toBe(200);
    expect(await estadoDe(o)).toBe('archivado');
    expect(await avisosDe(vecina)).toEqual(['aviso_contestado']);
    expect((await avisosDe('ana')).slice(-2)).toEqual(['oferta_oculta', 'oferta_fuera']);
    expect((await pedir('GET', '/api/me/avisos', V)).body.data[0]).toMatchObject({ pantalla: 'lo-que-avise', frase: AVISOS.aviso_contestado.frase });
    expect((await pedir('GET', '/api/me/avisos-de-contenido', V)).body.data).toMatchObject([{ que_tiene: DATO, accion: 'sacar', motivo: MOTIVO }]);
    expect((await pedir('GET', '/api/me/avisos-de-contenido', null)).status).toBe(401);
    expect((await pedir('GET', '/api/me/export', V)).body.data.lo_que_aviso).toMatchObject([{ que_tiene: DATO, objeto_tipo: 'oferta', objeto_id: o }]);
    const propia = (await pedir('GET', `/api/comercios/${c}/ofertas`, ANA)).body.data.find((x: { id: string }) => x.id === o);
    expect(propia.freno).toMatchObject({ causa: 'avisada', estado: 'sacada', motivo: MOTIVO });
    const sello = await prisma.events_raw.findFirst({ where: { type: 'producto.estado_cambiado', payload: { path: ['producto_id'], equals: o } } });
    expect(sello.payload).toMatchObject({ estado: 'archivado', motivo: null });
    // Ya decidida, no está en la lista ni se decide otra vez.
    expect(await caso(o)).toBeUndefined();
  });

  it('nadie cierra un motivo que no vio, y avisar otra vez de lo mismo no traba', async () => {
    const o = await oferta(await nuevoComercio());
    await avisar('oferta', o, 'repetido', await persona());
    const { visto } = await caso(o);
    await avisar('oferta', o, 'repetido', await persona());
    expect((await caso(o)).visto).toBe(visto);
    await avisar('oferta', o, 'riesgo', await persona(), { detalle: 'Le falta la protección.' });
    expect((await decidir(o, 'dejar', { visto })).status).toBe(409);
    expect((await caso(o)).que_tiene.sort()).toEqual(['repetido', 'riesgo']);
    expect((await decidir(o, 'dejar')).status).toBe(200);
  });

  it('sin cuenta, un pedido que llega con la oferta oculta no borra que ya avisó', async () => {
    const o = await oferta(await nuevoComercio());
    const desde = otraIp();
    await avisar('oferta', o, 'falso', null, {}, desde);
    await avisar('oferta', o, DATO, await persona());
    expect((await avisar('oferta', o, 'falso', null, {}, desde)).status).toBe(404);
    expect((await decidir(o, 'dejar')).status).toBe(200);
    expect((await avisar('oferta', o, 'falso', null, {}, desde)).body.data.ya_estaba).toBe(true);
  });

  it('10: quien es titular del comercio no decide', async () => {
    const c = await nuevoComercio('mod');
    const o = await oferta(c);
    await avisar('oferta', o, DATO, await persona());
    expect((await decidir(o, 'dejar')).status).toBe(403);
    expect(await estadoDe(o)).toBe('pausado');
  });

  it('para corregir: vuelve a la lista cuando cambia el texto, y sigue oculta hasta que se mire', async () => {
    const c = await nuevoComercio();
    const o = await oferta(c);
    await avisar('oferta', o, DATO, await persona());
    expect((await decidir(o, 'corregir')).status).toBe(200);
    expect(await caso(o)).toMatchObject({ estado: 'a_corregir', pedido: MOTIVO });
    const editar = (cambio: object) => pedir('PATCH', `/api/productos/${o}`, ANA, { ...cambio, justificacion: 'Lo que pidieron.' });
    expect((await editar(conPrecio(100_00))).status).toBe(200);
    expect((await caso(o)).estado).toBe('a_corregir');
    expect((await editar({ nombre: 'Pan de campo' })).status).toBe(200);
    expect(await caso(o)).toMatchObject({ estado: 'espera', nombre: 'Pan de campo', oculto: true });
    expect(await estadoDe(o)).toBe('pausado');
    expect((await decidir(o, 'dejar')).status).toBe(200);
    expect(await estadoDe(o)).toBe('aprobado');
  });

  it('una que se sigue viendo también dice qué corregir, y sin titular no se pide', async () => {
    const c = await nuevoComercio();
    const o = await oferta(c);
    await avisar('oferta', o, 'falso', await persona());
    expect((await decidir(o, 'corregir')).status).toBe(200);
    expect(await estadoDe(o)).toBe('aprobado');
    expect((await pedir('GET', `/api/comercios/${c}/ofertas`, ANA)).body.data[0]).toMatchObject({ freno: null, pedido: MOTIVO });
    const sola = await oferta(await nuevoComercio(null));
    await avisar('oferta', sola, 'falso', await persona());
    expect((await caso(sola)).se_puede_corregir).toBe(false);
    expect((await decidir(sola, 'corregir')).status).toBe(400);
  });

  it('con un aviso sin contestar, «Ofertas frenadas» no la decide', async () => {
    const o = await oferta(await nuevoComercio());
    await avisar('oferta', o, DATO, await persona());
    const publicadas = (await pedir('GET', `/api/gestion/ofertas-frenadas?ver=publicadas&q=${encodeURIComponent((await caso(o)).nombre)}`, MOD)).body.data;
    const visto = publicadas.find((p: { id: string }) => p.id === o).visto;
    for (const accion of ['volver_a_mostrar', 'sacar']) {
      const r = await pedir('POST', `/api/gestion/ofertas/${o}/decision`, MOD, { accion, visto, motivo: MOTIVO, sin_relacion: true });
      expect([r.status, r.body.codigo]).toEqual([409, 'tiene_aviso']);
    }
  });

  it('primero lo que hay que mirar, y de eso lo que puede hacer daño', async () => {
    const c = await nuevoComercio();
    const [comun, grave, pedida] = await Promise.all([oferta(c), oferta(c), oferta(c)]);
    await avisar('oferta', pedida, 'estafa', await persona());
    await decidir(pedida, 'corregir');
    await avisar('oferta', comun, 'repetido', await persona());
    await avisar('oferta', grave, 'riesgo', await persona());
    const orden = (await lista()).map((x) => x.objeto_id).filter((id) => [comun, grave, pedida].includes(id));
    expect(orden).toEqual([grave, comun, pedida]);
    expect((await pedir('GET', '/api/gestion/avisos-de-contenido', ANA)).status).toBe(403);
  });
});
