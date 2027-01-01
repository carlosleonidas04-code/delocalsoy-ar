import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { COMPLETA, conPrecio, listoParaPublicar, ofertaDePrueba } from './titular-de-prueba.js';

// 5.13, parte C (D-MA-32): frenar un comercio y sacar el freno. El 15 es el
// intento del §11 de la especificación.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-frenos-mas-de-32-caracteres-si';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { faltaParaPublicar, faltaParaRecibirPedidos } = await import('./lib/titular.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `freno-${Date.now()}`;
const cuenta = (n: string) => `${marca}-${n}`;
const con = (n: string, rol: 'ciudadano' | 'moderador' = 'ciudadano') => signToken({ id: cuenta(n), rol });
const ANA = con('ana');
const BETO = con('beto');
const MOD = con('mod', 'moderador');
const OTRO = con('otro', 'moderador');
const MOTIVO = 'Varias personas avisaron que no entrega.';
const YA_ESTA = 'Se comprobó que los pedidos se entregaron.';
const DIA = 86_400_000;

describe.skipIf(!dbUp)('frenar un comercio', () => {
  let server: Server;
  let base = '';
  let n = 0;
  type R = { status: number; body: any };
  async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown): Promise<R> {
    const res = await fetch(base + ruta, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
      ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  }
  const nuevoComercio = async (titular = 'ana', datos: object = {}) =>
    (await prisma.activos.create({
      data: {
        tipo: 'local', titulo: `${marca} ${++n}`, descripcion: 'Pan de masa madre.', nodo_key: 'jachal', estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
        comercio_ficha: { create: { rubro_id: 'retail.books', atributos: {}, habilitacion: {}, titularidad: {} } },
        titulares: { create: { usuario_id: cuenta(titular), estado: 'comprobado', metodo: 'cuit' } },
        ...datos,
      },
    })).id as string;
  const frenar = (id: string, token = MOD, mas: object = {}) =>
    pedir('POST', `/api/gestion/comercios/${id}/freno`, token, { causa: 'engano', motivo: MOTIVO, sin_relacion: true, ...mas });
  const sacar = (id: string, freno_id: string, token = MOD) =>
    pedir('DELETE', `/api/gestion/comercios/${id}/freno`, token, { freno_id, motivo: YA_ESTA, sin_relacion: true });
  const frenado = async (id: string, token = MOD): Promise<string> => {
    const r = await frenar(id, token);
    expect(r.status, JSON.stringify(r.body)).toBe(201);
    return r.body.data.id;
  };
  const buscar = async (ruta: string, cual: (x: any) => boolean, token = MOD): Promise<any> => {
    for (let pagina = 1; ; pagina++) {
      const r = await pedir('GET', `${ruta}?pagina=${pagina}`, token);
      expect(r.status, JSON.stringify(r.body)).toBe(200);
      const fila = r.body.data.find(cual);
      if (fila !== undefined || pagina * r.body.por_pagina >= r.body.total) return fila;
    }
  };
  const enLista = (id: string, token = MOD) => buscar('/api/gestion/comercios-frenados', (x) => x.comercio_id === id, token);
  const mias = async (comercio: string, token = ANA): Promise<any[]> =>
    (await pedir('GET', '/api/me/decisiones', token)).body.data.filter((d: { comercio_id: string }) => d.comercio_id === comercio);
  const pedirla = async (comercio: string) => {
    const [d] = await mias(comercio);
    return pedir('POST', '/api/me/segundas-revisiones', ANA, { de: d.de, decision_id: d.decision_id, decidida_en: d.decidida_en, por_que: 'no_vieron', detalle: 'Los entregué todos, tengo los recibos.' });
  };
  const avisos = async (comercio: string) =>
    ((await prisma.avisos_propios.findMany({ where: { objeto_id: comercio }, orderBy: { creado_en: 'asc' } })) as Array<{ clase: string; usuario_id: string }>).map((a) => [a.clase, a.usuario_id]);

  beforeAll(async () => {
    for (const x of ['ana', 'beto', 'mod', 'otro']) {
      const modera = x === 'mod' || x === 'otro';
      await prisma.usuarios.create({
        data: {
          id: cuenta(x), email: `${cuenta(x)}@example.test`, password_hash: 'x', rol: modera ? 'moderador' : 'ciudadano',
          segundo_paso: { create: { clave_cifrada: 'x', activo_en: new Date() } },
        },
      });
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

  it('frenado no publica ni recibe pedidos; lo que ya se ve, sigue; al sacarlo, vuelve', async () => {
    const c = await nuevoComercio();
    await prisma.productos.create({ data: { activo_id: c, slug: 'libro', nombre: 'Libro usado', estado: 'aprobado', temporada_meses: [], created_by_hash: 'x' } });
    const cargar = (token: string, slug: string) =>
      pedir('POST', `/api/activos/${c}/productos`, token, token === ANA ? ofertaDePrueba('Cuaderno rayado') : { slug, nombre: 'Cuaderno rayado' });
    await listoParaPublicar(c);
    expect(await faltaParaPublicar(c)).not.toContain('comercio_frenado');

    const freno = await frenado(c);
    expect(await faltaParaPublicar(c)).toContain('comercio_frenado');
    expect(await faltaParaRecibirPedidos(prisma, c)).toContain('comercio_frenado');
    expect((await cargar(ANA, 'uno')).body.codigo).toBe('comercio_frenado');
    // A otra persona no se le dice: la suya espera, como siempre.
    expect((await cargar(BETO, 'dos')).status).toBe(201);
    expect((await pedir('GET', `/api/activos/${c}/productos`, null)).body.data.map((p: { nombre: string }) => p.nombre)).toEqual(['Libro usado']);
    expect(await enLista(c)).toMatchObject({ id: freno, causa: 'engano', motivo: MOTIVO, pidio_revision: false, es_tuyo: false });

    expect((await sacar(c, 'otro-freno')).status).toBe(409);
    expect((await sacar(c, freno)).status).toBe(200);
    expect((await sacar(c, freno)).status).toBe(409);
    expect(await faltaParaPublicar(c)).not.toContain('comercio_frenado');
    expect((await cargar(ANA, 'tres')).status).toBe(201);
    expect(await enLista(c)).toBeUndefined();
    expect(await avisos(c)).toEqual([['comercio_frenado', cuenta('ana')], ['comercio_sin_freno', cuenta('ana')]]);

    const [d] = await mias(c);
    expect(d).toMatchObject({ de: 'freno', que: 'frenado', motivo: MOTIVO, pedir_hasta: null, revision: null, sacado: { motivo: YA_ESTA } });
    await prisma.frenos_pedidos.update({ where: { id: freno }, data: { sacado_en: new Date(Date.now() - 91 * DIA) } });
    expect(await mias(c)).toEqual([]);
  });

  it('quién puede: ni quien vende, ni quien modera sobre lo suyo; y con un motivo sin datos', async () => {
    const c = await nuevoComercio();
    const deMod = await nuevoComercio('mod');
    expect((await frenar(c, ANA)).status).toBe(403);
    expect((await pedir('POST', `/api/gestion/comercios/${c}/freno`, null, {})).status).toBe(401);
    expect((await pedir('GET', '/api/gestion/comercios-frenados', ANA)).status).toBe(403);
    expect((await frenar(deMod)).status).toBe(403);
    const freno = await frenado(deMod, OTRO);
    expect((await sacar(deMod, freno, MOD)).status).toBe(403);
    expect((await enLista(deMod)).es_tuyo).toBe(true);
    expect((await frenar(c, MOD, { motivo: 'Corto' })).status).toBe(400);
    expect((await frenar(c, MOD, { motivo: 'Llamar al 2644123456 para saber más' })).body.codigo).toBe('texto');
    expect((await frenar(c, MOD, { sin_relacion: false })).status).toBe(400);
    expect((await frenar(await nuevoComercio('ana', { visibilidad: 'restricted' }))).status).toBe(404);
    expect((await frenar('no-existe')).status).toBe(404);
    expect(await prisma.frenos_pedidos.count({ where: { activo_id: c } })).toBe(0);
  });

  it('a la vez, queda un freno puesto y se saca una vez', async () => {
    const c = await nuevoComercio();
    const puestos = await Promise.all([1, 2, 3, 4].map((i) => frenar(c, i % 2 ? MOD : OTRO)));
    expect(puestos.map((r) => r.status).sort()).toEqual([201, 409, 409, 409]);
    const { id } = puestos.find((r) => r.status === 201)!.body.data;
    const sacados = await Promise.all([1, 2, 3].map(() => sacar(c, id)));
    expect(sacados.map((r) => r.status).sort()).toEqual([200, 409, 409]);
    expect(await avisos(c)).toHaveLength(2);
    // Se puede volver a frenar: es otra decisión.
    expect(await frenado(c)).not.toBe(id);
  });

  it('15: ni el motivo ni el comercio salen en el libro, el historial, la ficha o los datos de quien vende', async () => {
    const c = await nuevoComercio('ana', {
      titulares: {
        create: {
          usuario_id: cuenta('ana'), estado: 'comprobado', metodo: 'cuit', nombre_legal: 'Ana Prueba', cuit: '20-12345678-6', domicilio: 'Calle Falsa 1',
          correo_atencion: 'ana@example.test', ok_cuit: true, ok_comercio: true, ok_persona: true, comprobado_en: new Date(),
        },
      },
    });
    const quienVende = () => pedir('GET', `/api/comercios/${c}/quien-vende`, null);
    const antes = (await quienVende()).body;
    expect(antes.data.puede_vender).toBe(true);
    const freno = await frenado(c);
    // Quien ya compró tiene que saber a quién reclamarle.
    expect((await quienVende()).body).toEqual(antes);
    const sellos = await prisma.events_raw.findMany({ where: { type: 'comercio.freno' }, select: { payload: true } });
    for (const s of sellos as Array<{ payload: object }>) expect(Object.keys(s.payload)).toEqual(['accion']);
    for (const ruta of [`/api/comercios/${c}`, `/api/comercios/${c}/historial`, `/api/activos/${c}`, '/api/comercios?limit=200', '/api/sellos?limit=100', '/api/events?limit=100']) {
      const texto = JSON.stringify((await pedir('GET', ruta, null)).body);
      for (const x of [MOTIVO, freno, 'comercio_frenado']) expect(texto, ruta).not.toContain(x);
    }
  });

  it('se puede pedir otra revisión: la contesta otra persona, y al cambiarla se saca', async () => {
    const c = await nuevoComercio();
    await frenado(c);
    const [d] = await mias(c);
    expect(d).toMatchObject({ de: 'freno', objeto_tipo: 'comercio', que: 'frenado', sacado: null });
    expect(d.pedir_hasta).not.toBeNull();
    const { id } = (await pedirla(c)).body.data;
    expect((await enLista(c)).pidio_revision).toBe(true);
    const fila = await buscar('/api/gestion/segundas-revisiones', (x) => x.id === id, OTRO);
    expect(fila).toMatchObject({ de: 'freno', que: 'frenado', descripcion: null, se_puede_cambiar: true, le_toca_a_otra: false });
    const contestar = (token: string) =>
      pedir('POST', `/api/gestion/segundas-revisiones/${id}/decision`, token, { resultado: 'cambio', visto: fila.visto, motivo: YA_ESTA, sin_relacion: true });
    expect((await contestar(MOD)).status).toBe(403);
    expect((await contestar(OTRO)).status).toBe(200);
    expect(await faltaParaPublicar(c)).not.toContain('comercio_frenado');
    expect((await mias(c))[0]).toMatchObject({ sacado: { motivo: YA_ESTA }, revision: { estado: 'cambio', motivo: YA_ESTA } });
    expect((await avisos(c)).map(([clase]) => clase).sort()).toEqual(['comercio_frenado', 'comercio_sin_freno', 'revision_contestada']);
  });

  it('dejarlo igual no lo saca, y sacarlo desde la lista contesta la que esperaba', async () => {
    const c = await nuevoComercio();
    await frenado(c);
    const { id } = (await pedirla(c)).body.data;
    const { visto } = await buscar('/api/gestion/segundas-revisiones', (x) => x.id === id, OTRO);
    expect((await pedir('POST', `/api/gestion/segundas-revisiones/${id}/decision`, OTRO, { resultado: 'igual', visto, motivo: MOTIVO, sin_relacion: true })).status).toBe(200);
    expect(await faltaParaPublicar(c)).toContain('comercio_frenado');

    const otro = await nuevoComercio();
    const freno = await frenado(otro);
    const pedida = (await pedirla(otro)).body.data.id;
    expect((await sacar(otro, freno)).status).toBe(200);
    expect(await prisma.segundas_revisiones.findUnique({ where: { id: pedida } })).toMatchObject({ estado: 'cambio', motivo: YA_ESTA });
    expect(await buscar('/api/gestion/segundas-revisiones', (x) => x.id === pedida, OTRO)).toBeUndefined();
  });

  it('si cambia de titular o quien lo frenó borra su cuenta, sigue frenado', async () => {
    const c = await nuevoComercio();
    const freno = await frenado(c);
    await prisma.comercio_titulares.updateMany({ where: { activo_id: c }, data: { usuario_id: cuenta('beto') } });
    await prisma.frenos_pedidos.update({ where: { id: freno }, data: { puesto_por: null } });
    expect(await faltaParaPublicar(c)).toContain('comercio_frenado');
    expect((await mias(c, BETO))[0]).toMatchObject({ que: 'frenado', motivo: MOTIVO });
    expect(await mias(c, ANA)).toEqual([]);
  });

  it('con el freno, cambiarle el nombre a una oferta que se ve espera; el precio sale en el momento', async () => {
    const c = await nuevoComercio();
    const { id } = await prisma.productos.create({ data: { activo_id: c, slug: 'pan', nombre: 'Pan casero', estado: 'aprobado', temporada_meses: [], created_by_hash: 'x', ...COMPLETA } });
    const editar = (mas: object) => pedir('PATCH', `/api/productos/${id}`, ANA, { justificacion: 'Cambió lo que ofrezco.', ...mas });
    await frenado(c);
    expect((await editar({ nombre: 'Bicicleta usada' })).body.freno).toEqual({ causa: 'comercio_frenado', palabra: null });
    expect((await prisma.productos.findUniqueOrThrow({ where: { id } })).nombre).toBe('Pan casero');
    expect((await editar(conPrecio(90_000))).body.freno).toBeUndefined();
    expect((await prisma.productos.findUniqueOrThrow({ where: { id } })).precio_centavos).toBe(90_000);
  });

  it('a quien modera se le dice en la bandeja que el comercio está frenado', async () => {
    const c = await nuevoComercio();
    const { id } = await prisma.productos.create({ data: { activo_id: c, slug: 'taza', nombre: 'Taza', estado: 'propuesto', temporada_meses: [], created_by_hash: 'x' } });
    const enBandeja = () => buscar('/api/gestion/pendientes', (x) => x.id === id);
    expect((await enBandeja()).comercio_frenado).toBe(false);
    await frenado(c);
    expect((await enBandeja()).comercio_frenado).toBe(true);
  });

  it('quien dejó de ser titular lee lo que pidió, sin que se le diga cómo está hoy', async () => {
    const c = await nuevoComercio();
    await frenado(c);
    expect((await mias(c))[0].ya_no).toBe(false);
    expect((await pedirla(c)).status).toBe(201);
    await prisma.comercio_titulares.updateMany({ where: { activo_id: c }, data: { estado: 'terminado' } });
    expect((await mias(c))[0]).toMatchObject({ que: 'frenado', ya_no: true, sacado: null });
  });
});
