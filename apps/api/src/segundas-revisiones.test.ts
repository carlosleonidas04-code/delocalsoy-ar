import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { COMPLETA, conPrecio } from './titular-de-prueba.js';
import type { Tx } from './nucleo/index.js';

// 5.13, parte B (D-MA-33): pedir que otra persona mire una decisión. El 10 es el
// intento del §11 de la especificación.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-revisiones-mas-de-32-caracteres';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { hashPassword, signToken } = await import('./lib/auth.js');
const { soltarComercios } = await import('./lib/titular.js');
const { borrarLoPropio } = await import('./lib/borrarCuenta.js');
const { enDiasHabiles } = await import('./lib/segundasRevisiones.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `revision-${Date.now()}`;
const cuenta = (n: string) => `${marca}-${n}`;
const con = (n: string, rol: 'ciudadano' | 'moderador' = 'ciudadano') => signToken({ id: cuenta(n), rol });
const ANA = con('ana');
const BETO = con('beto');
const MOD = con('mod', 'moderador');
const OTRO = con('otro', 'moderador');
const MOTIVO = 'No se entiende qué se vende ahí.';
const DE_NUEVO = 'Tenías razón: se entiende bien.';
const DETALLE = 'Es pan casero, lo dice el nombre.';
const DIA = 86_400_000;
const CLAVE = 'una-clave-bien-larga';

it('cinco días hábiles se cuentan de lunes a viernes, con el día de San Juan', () => {
  const hasta = (desde: string) => enDiasHabiles(new Date(desde), 5).toISOString();
  expect(hasta('2026-12-21T15:00:00.000Z')).toBe('2026-12-28T15:00:00.000Z'); // lunes
  expect(hasta('2026-12-26T15:00:00.000Z')).toBe('2027-01-01T15:00:00.000Z'); // sábado
  expect(hasta('2026-12-28T01:00:00.000Z')).toBe('2027-01-02T01:00:00.000Z'); // todavía es domingo
});

describe.skipIf(!dbUp)('pedir otra revisión', () => {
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
  const nuevoComercio = async (titular = 'ana') =>
    (await prisma.activos.create({
      data: {
        tipo: 'local', titulo: `${marca} ${++n}`, descripcion: 'Pan de masa madre.', nodo_key: 'jachal', estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
        comercio_ficha: { create: { rubro_id: 'food_drink', atributos: {}, habilitacion: {}, titularidad: {} } },
        titulares: { create: { usuario_id: cuenta(titular), estado: 'comprobado', metodo: 'cuit' } },
      },
    })).id as string;
  const oferta = async (activo_id: string, estado = 'aprobado', frenos: object[] = []) =>
    (await prisma.productos.create({
      data: { activo_id, slug: `cosa-${++n}`, nombre: `Pan ${marca} ${n}`, estado, temporada_meses: [], created_by_hash: 'x', ...COMPLETA, frenos: { create: frenos } },
    })).id as string;
  const estadoDe = async (id: string) => (await prisma.productos.findUniqueOrThrow({ where: { id } })).estado;

  /** Decide «Ofertas frenadas», con la cuenta `mod`. */
  const moderar = async (id: string, accion: string) => {
    const { nombre } = await prisma.productos.findUniqueOrThrow({ where: { id } });
    for (const ver of ['frenadas', 'publicadas']) {
      const fila = (await pedir('GET', `/api/gestion/ofertas-frenadas?ver=${ver}&q=${encodeURIComponent(nombre)}`, MOD)).body.data.find((o: { id: string }) => o.id === id);
      if (fila === undefined) continue;
      const r = await pedir('POST', `/api/gestion/ofertas/${id}/decision`, MOD, { accion, visto: fila.visto, motivo: MOTIVO, sin_relacion: true });
      expect(r.status, JSON.stringify(r.body)).toBe(200);
      return;
    }
    throw new Error('no está en ninguna lista');
  };
  /** Alguien avisa y se decide: con `mod`, salvo que se diga otra cuenta. */
  const conAviso = async (tipo: string, id: string, accion: string, que_tiene = 'falso', avisa = BETO, decide = MOD, espera = 200) => {
    expect((await pedir('POST', '/api/avisos-de-contenido', avisa, { objeto_tipo: tipo, objeto_id: id, que_tiene })).status).toBe(201);
    for (let pagina = 1; pagina < 20; pagina++) {
      const c = (await pedir('GET', `/api/gestion/avisos-de-contenido?pagina=${pagina}`, decide)).body.data.find((x: { objeto_id: string }) => x.objeto_id === id);
      if (c === undefined) continue;
      const r = await pedir('POST', `/api/gestion/avisos-de-contenido/${c.id}/decision`, decide, { accion, visto: c.visto, motivo: MOTIVO, sin_relacion: true });
      expect(r.status, JSON.stringify(r.body)).toBe(espera);
      expect(c.le_toca_a_otra).toBe(espera === 403);
      return;
    }
    throw new Error('el aviso no está en la lista');
  };
  const mias = async (comercio: string, token = ANA): Promise<any[]> => {
    const r = await pedir('GET', '/api/me/decisiones', token);
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    return r.body.data.filter((d: { comercio_id: string }) => d.comercio_id === comercio);
  };
  const pedirla = async (comercio: string, mas: object = {}, token = ANA, titular = ANA) => {
    const [d] = await mias(comercio, titular);
    return pedir('POST', '/api/me/segundas-revisiones', token, { de: d.de, decision_id: d.decision_id, decidida_en: d.decidida_en, por_que: 'no_vieron', detalle: DETALLE, ...mas });
  };
  const enLista = async (id: string, token = OTRO): Promise<any> => {
    for (let pagina = 1; ; pagina++) {
      const r = await pedir('GET', `/api/gestion/segundas-revisiones?pagina=${pagina}`, token);
      expect(r.status, JSON.stringify(r.body)).toBe(200);
      const fila = r.body.data.find((x: { id: string }) => x.id === id);
      if (fila !== undefined || pagina * r.body.por_pagina >= r.body.total) return fila;
    }
  };
  const contestar = async (id: string, resultado: string, mas: object = {}, token = OTRO) =>
    pedir('POST', `/api/gestion/segundas-revisiones/${id}/decision`, token, { resultado, visto: (await enLista(id))?.visto ?? 'x', motivo: DE_NUEVO, sin_relacion: true, ...mas });
  /** Pide y cambia la única decisión de un comercio. */
  const pedirYCambiar = async (comercio: string) => {
    const p = await pedirla(comercio);
    expect(p.status, JSON.stringify(p.body)).toBe(201);
    const r = await contestar(p.body.data.id, 'cambio');
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    return p.body.data.id as string;
  };

  beforeAll(async () => {
    for (const x of ['ana', 'beto', 'mod', 'otro']) {
      const modera = x === 'mod' || x === 'otro';
      await prisma.usuarios.create({
        data: {
          id: cuenta(x), email: `${cuenta(x)}@example.test`, password_hash: 'x', rol: modera ? 'moderador' : 'ciudadano',
          ...(modera ? { segundo_paso: { create: { clave_cifrada: 'x', activo_en: new Date() } } } : {}),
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

  it('5.8: la segunda revisión tampoco publica comida sin habilitación', async () => {
    const c = await nuevoComercio();
    const o = await oferta(c);
    await prisma.productos.update({ where: { id: o }, data: { tipo: 'comida', detalle: { para_el: null, pedir_hasta: '12:30', contiene: [] } } });
    await moderar(o, 'sacar');
    const { id } = (await pedirla(c)).body.data;
    expect(await contestar(id, 'cambio')).toMatchObject({ status: 409, body: { codigo: 'sin_habilitacion' } });
    expect(await estadoDe(o)).toBe('archivado');
    expect((await enLista(id))?.id).toBe(id);
    await prisma.comercio_ficha.update({ where: { activo_id: c }, data: { habilitacion: { estado: 'verificada' } } });
    expect((await contestar(id, 'cambio')).status).toBe(200);
    expect(await estadoDe(o)).toBe('aprobado');
  });

  it('5.8: ni al contestar de nuevo lo que alguien avisó', async () => {
    const c = await nuevoComercio();
    const o = await oferta(c);
    await prisma.productos.update({ where: { id: o }, data: { tipo: 'comida' } });
    await conAviso('oferta', o, 'sacar');
    const { id } = (await pedirla(c)).body.data;
    expect(await contestar(id, 'cambio')).toMatchObject({ status: 409, body: { codigo: 'sin_habilitacion' } });
    expect(await estadoDe(o)).toBe('archivado');
  });

  it('una oferta que se sacó: se lee el motivo, se pide una vez, y al cambiarla vuelve a verse', async () => {
    const c = await nuevoComercio();
    const o = await oferta(c);
    await moderar(o, 'sacar');
    const [d] = await mias(c);
    expect(d).toMatchObject({ de: 'oferta', objeto_tipo: 'oferta', que: 'sacada', motivo: MOTIVO, era_un_cambio: false, revision: null });
    expect(new Date(d.pedir_hasta).getTime() - new Date(d.decidida_en).getTime()).toBe(30 * DIA);
    expect(await mias(c, BETO)).toEqual([]);

    expect((await pedirla(c, {}, BETO)).status).toBe(404);
    expect((await pedirla(c, { detalle: 'corto' })).status).toBe(400);
    expect((await pedirla(c, { detalle: 'llamame al 264 512 3456' })).body.codigo).toBe('texto');
    expect((await pedirla(c, { decidida_en: new Date(0).toISOString() })).status).toBe(409);
    const p = await pedirla(c);
    expect(p.status).toBe(201);
    expect((await pedirla(c)).body.codigo).toBe('ya_pedida');
    // Mientras se mira, sigue como está.
    expect(await estadoDe(o)).toBe('archivado');
    expect((await mias(c))[0]).toMatchObject({ pedir_hasta: null, revision: { estado: 'espera', detalle: DETALLE, se_puede_retirar: true } });

    const { id } = p.body.data;
    expect(await enLista(id)).toMatchObject({ que: 'sacada', motivo_primero: MOTIVO, por_que: 'no_vieron', detalle: DETALLE, se_puede_cambiar: true, la_decidiste: false, le_toca_a_otra: false });
    expect((await contestar(id, 'cambio', { motivo: 'corto' })).status).toBe(400);
    expect((await contestar(id, 'cambio', { sin_relacion: false })).status).toBe(400);
    expect((await contestar(id, 'cambio', { visto: 'viejo' })).status).toBe(409);
    expect((await contestar(id, 'cambio', {}, ANA)).status).toBe(403);
    expect((await contestar(id, 'cambio')).status).toBe(200);
    expect(await estadoDe(o)).toBe('aprobado');
    expect((await pedir('GET', `/api/productos/${o}`, null)).status).toBe(200);
    expect((await mias(c))[0]).toMatchObject({ que: 'sacada', motivo: MOTIVO, revision: { estado: 'cambio', motivo: DE_NUEVO, se_puede_retirar: false } });
    expect((await contestar(id, 'igual')).status).toBe(409);
    const avisos = (await pedir('GET', '/api/me/avisos', ANA)).body.data as Array<{ pantalla: string; frase: string }>;
    expect(avisos.find((a) => a.frase === 'Contestaron tu segunda revisión')).toMatchObject({ pantalla: 'lo-que-se-decidio' });
    expect((await pedir('GET', '/api/me/export', ANA)).body.data.segundas_revisiones).toContainEqual(expect.objectContaining({ objeto_id: o, detalle: DETALLE, estado: 'cambio' }));
  });

  it('la que ya había retirado quien vende no vuelve a verse, aunque la decisión se cambie', async () => {
    const c = await nuevoComercio();
    const o = await oferta(c);
    expect((await pedir('POST', '/api/avisos-de-contenido', BETO, { objeto_tipo: 'oferta', objeto_id: o, que_tiene: 'falso' })).status).toBe(201);
    expect((await pedir('POST', `/api/productos/${o}/retirar`, ANA, {})).status).toBe(200);
    const aviso = (await pedir('GET', '/api/gestion/avisos-de-contenido', MOD)).body.data.find((x: { objeto_id: string }) => x.objeto_id === o);
    expect((await pedir('POST', `/api/gestion/avisos-de-contenido/${aviso.id}/decision`, MOD, { accion: 'sacar', visto: aviso.visto, motivo: MOTIVO, sin_relacion: true })).status).toBe(200);
    await pedirYCambiar(c);
    expect(await estadoDe(o)).toBe('archivado');
  });

  it('10: no la contesta quien decidió primero, salvo que sea la única persona que modera', async () => {
    const c = await nuevoComercio();
    await moderar(await oferta(c), 'pausar');
    const { id } = (await pedirla(c)).body.data;
    expect(await enLista(id, MOD)).toMatchObject({ la_decidiste: true, le_toca_a_otra: true });
    expect((await contestar(id, 'cambio', {}, MOD)).status).toBe(403);
    // La otra persona es titular del comercio: tampoco puede, y no cuenta.
    const titular = await prisma.comercio_titulares.findFirstOrThrow({ where: { activo_id: c } });
    await prisma.comercio_titulares.update({ where: { id: titular.id }, data: { usuario_id: cuenta('otro') } });
    expect((await contestar(id, 'cambio')).status).toBe(403);
    expect(await enLista(id, MOD)).toMatchObject({ la_decidiste: true, le_toca_a_otra: false });
    await prisma.comercio_titulares.update({ where: { id: titular.id }, data: { usuario_id: cuenta('ana') } });
    // Sin el segundo paso no puede moderar.
    await prisma.segundo_paso.update({ where: { usuario_id: cuenta('otro') }, data: { activo_en: null } });
    expect((await contestar(id, 'igual', {}, MOD)).status).toBe(200);
    await prisma.segundo_paso.update({ where: { usuario_id: cuenta('otro') }, data: { activo_en: new Date() } });
    expect((await mias(c))[0]).toMatchObject({ que: 'pausada', pedir_hasta: null, revision: { estado: 'igual', motivo: DE_NUEVO } });
  });

  it('quien avisó no decide ni contesta lo que avisó, si hay alguien que no es parte', async () => {
    const [c, solas] = [await nuevoComercio(), await nuevoComercio()];
    await conAviso('oferta', await oferta(c), 'sacar', 'falso', OTRO, OTRO, 403);
    // De las dos que moderan, una avisó y la otra decidió: contesta la que avisó, que no decidió.
    const o = await oferta(solas);
    await conAviso('oferta', o, 'sacar', 'falso', OTRO, MOD);
    const { id } = (await pedirla(solas)).body.data;
    expect(await enLista(id)).toMatchObject({ la_decidiste: false, le_toca_a_otra: false });
    expect((await contestar(id, 'cambio', {}, MOD)).status).toBe(403);
    // Con una tercera, no.
    const tercera = await prisma.usuarios.create({
      data: { id: cuenta('tercera'), email: `${cuenta('tercera')}@example.test`, password_hash: 'x', rol: 'moderador', segundo_paso: { create: { clave_cifrada: 'x', activo_en: new Date() } } },
    });
    expect(await enLista(id)).toMatchObject({ la_decidiste: false, le_toca_a_otra: true });
    const r = await contestar(id, 'cambio');
    expect([r.status, r.body.error]).toEqual([403, 'lo avisaste con tu cuenta: la tiene que mirar otra persona']);
    expect((await contestar(id, 'cambio', {}, con('tercera', 'moderador'))).status).toBe(200);
    expect(await estadoDe(o)).toBe('aprobado');
    await prisma.usuarios.delete({ where: { id: tercera.id } });
  });

  it('contestar mientras se borra una cuenta a la que hay que avisarle: ninguno da error', async () => {
    for (let i = 0; i < 6; i++) {
      // La que pidió la revisión, o la que avisó.
      const [vende, avisa] = [`vende${i}`, `avisa${i}`];
      for (const x of [vende, avisa]) await prisma.usuarios.create({ data: { id: cuenta(x), email: `${cuenta(x)}@example.test`, password_hash: hashPassword(CLAVE) } });
      const c = await nuevoComercio(vende);
      const o = await oferta(c);
      await conAviso('oferta', o, 'sacar', 'falso', con(avisa));
      const { id } = (await pedirla(c, {}, con(vende), con(vende))).body.data;
      const { visto } = await enLista(id);
      const seVa = i % 3 === 2 ? avisa : vende;
      const espera = (ms: number) => new Promise((listo) => setTimeout(listo, ms));
      const [contestada, borrada] = await Promise.all([
        // Borrar tarda más en llegar a la base, porque comprueba la contraseña.
        espera(i * 12).then(() => contestar(id, 'cambio', { visto })),
        pedir('POST', '/api/me/borrar', con(seVa), { password: CLAVE, entiendo: true }),
      ]);
      expect(borrada.status, JSON.stringify(borrada.body)).toBe(200);
      expect([200, 404, 409]).toContain(contestada.status);
      // Si se fue quien vendía, la oferta queda retirada, se haya contestado antes o no.
      expect(await estadoDe(o)).toBe(contestada.status === 200 && seVa === avisa ? 'aprobado' : 'archivado');
    }
  });

  it('si la cuenta ya se está borrando, espera y contesta que cambió', async () => {
    const c = await nuevoComercio('beto');
    const o = await oferta(c);
    await moderar(o, 'sacar');
    const { id } = (await pedirla(c, {}, BETO, BETO)).body.data;
    const { visto } = await enLista(id);
    let tomada = (): void => undefined;
    const ya = new Promise<void>((listo) => (tomada = listo));
    const borrar = prisma.$transaction(async (tx: Tx) => {
      await soltarComercios(tx, cuenta('beto'));
      tomada();
      await new Promise((listo) => setTimeout(listo, 200));
      await borrarLoPropio(tx, cuenta('beto'));
    });
    await ya;
    expect((await contestar(id, 'cambio', { visto })).status).toBe(409);
    await borrar;
    expect(await estadoDe(o)).toBe('archivado');
  });

  it('una que no se publicó, y una que había que cambiar', async () => {
    const espera = { causa: 'no_se_vende', palabra: 'vino', estado: 'espera' };
    for (const [accion, que] of [['no_publicar', 'no_se_publica'], ['pedir_cambio', 'a_corregir']]) {
      const c = await nuevoComercio();
      const o = await oferta(c, 'propuesto', [espera]);
      await moderar(o, accion);
      expect(await mias(c)).toMatchObject([{ que, motivo: MOTIVO }]);
      await pedirYCambiar(c);
      expect(await estadoDe(o)).toBe('aprobado');
    }
  });

  it('un cambio que no se aceptó: lo que se ve sigue igual, y al cambiar la decisión sale solo el texto', async () => {
    const c = await nuevoComercio();
    const o = await oferta(c, 'aprobado', [{ causa: 'no_se_vende', palabra: 'vino', estado: 'espera', cambio: { nombre: 'Vinagre de vino', precio_centavos: 100 } }]);
    await moderar(o, 'no_publicar');
    // Después puso otro precio, que no pasa por nadie: no se pisa.
    await prisma.productos.update({ where: { id: o }, data: conPrecio(900) });
    expect(await mias(c)).toMatchObject([{ que: 'no_se_publica', era_un_cambio: true }]);
    await pedirYCambiar(c);
    expect(await prisma.productos.findUniqueOrThrow({ where: { id: o } })).toMatchObject({ nombre: 'Vinagre de vino', precio_centavos: 900, estado: 'aprobado' });
  });

  it('lo que se decidió por un aviso: la oferta y la descripción vuelven, y a quien avisó le llega', async () => {
    const c = await nuevoComercio();
    const o = await oferta(c);
    await conAviso('oferta', o, 'sacar');
    // Una sola fila, aunque también quede en los frenos.
    expect(await mias(c)).toMatchObject([{ de: 'aviso', que: 'sacada', objeto_tipo: 'oferta' }]);
    await pedirYCambiar(c);
    expect(await estadoDe(o)).toBe('aprobado');
    expect((await pedir('GET', '/api/me/avisos-de-contenido', BETO)).body.data[0]).toMatchObject({ accion: 'dejar', motivo: DE_NUEVO });

    const otro = await nuevoComercio();
    await conAviso('comercio', otro, 'sacar');
    expect(await mias(otro)).toMatchObject([{ de: 'aviso', que: 'sacada', objeto_tipo: 'comercio' }]);
    await pedirYCambiar(otro);
    expect((await prisma.activos.findUniqueOrThrow({ where: { id: otro } })).descripcion).toBe('Pan de masa madre.');

    const tercero = await nuevoComercio();
    const visible = await oferta(tercero);
    await conAviso('oferta', visible, 'corregir');
    expect(await mias(tercero)).toMatchObject([{ de: 'aviso', que: 'a_corregir' }]);
    await pedirYCambiar(tercero);
    expect(await prisma.casos_de_contenido.findFirstOrThrow({ where: { objeto_id: visible } })).toMatchObject({ estado: 'cerrado', accion: 'dejar' });
  });

  it('si la oferta se corrigió mientras tanto, no hay nada para cambiar y se contesta igual', async () => {
    const c = await nuevoComercio();
    const o = await oferta(c, 'propuesto', [{ causa: 'no_se_vende', palabra: 'vino', estado: 'espera' }]);
    await moderar(o, 'pedir_cambio');
    const { id } = (await pedirla(c)).body.data;
    const { visto } = await enLista(id);
    expect((await pedir('PATCH', `/api/productos/${o}`, ANA, { nombre: 'Pan de campo', justificacion: 'Lo que pidieron.' })).status).toBe(200);
    expect((await contestar(id, 'cambio', { visto })).status).toBe(409);
    expect(await enLista(id)).toMatchObject({ se_puede_cambiar: false, nombre: 'Pan de campo' });
    expect((await contestar(id, 'cambio')).status).toBe(409);
    expect((await contestar(id, 'igual')).status).toBe(200);
    expect(await estadoDe(o)).toBe('propuesto');
  });

  it('retirarla la gasta, y a los 30 días ya no se pide', async () => {
    const c = await nuevoComercio();
    await moderar(await oferta(c), 'pausar');
    const { id } = (await pedirla(c)).body.data;
    expect((await pedir('DELETE', `/api/me/segundas-revisiones/${id}`, BETO)).status).toBe(404);
    expect((await pedir('DELETE', `/api/me/segundas-revisiones/${id}`, ANA)).status).toBe(200);
    expect((await pedir('DELETE', `/api/me/segundas-revisiones/${id}`, ANA)).status).toBe(409);
    expect(await enLista(id)).toBeUndefined();
    expect((await contestar(id, 'cambio')).status).toBe(409);
    expect((await pedirla(c)).body.codigo).toBe('ya_pedida');

    const viejo = await nuevoComercio();
    await oferta(viejo, 'pausado', [{ causa: 'moderacion', estado: 'pausada', motivo: MOTIVO, decidido_en: new Date(Date.now() - 31 * DIA) }]);
    expect((await mias(viejo))[0].pedir_hasta).toBeNull();
    expect((await pedirla(viejo)).status).toBe(409);
  });

  it('al borrar la cuenta se borra lo que escribió, y la decisión queda', async () => {
    const c = await nuevoComercio('beto');
    const id = await oferta(c);
    await moderar(id, 'sacar');
    const revision = (await pedirla(c, {}, BETO, BETO)).body.data.id;
    await prisma.$transaction((tx: Tx) => borrarLoPropio(tx, cuenta('beto')));
    expect(await prisma.segundas_revisiones.count({ where: { usuario_id: cuenta('beto') } })).toBe(0);
    expect((await contestar(revision, 'cambio', { visto: 'v' })).status).toBe(404);
    expect(await estadoDe(id)).toBe('archivado');
  });

  it('a la vez, se pide una sola y se contesta una sola', async () => {
    const c = await nuevoComercio();
    await moderar(await oferta(c), 'pausar');
    const [d] = await mias(c);
    const cuerpo = { de: d.de, decision_id: d.decision_id, decidida_en: d.decidida_en, por_que: 'datos_mal', detalle: DETALLE };
    const pedidas = await Promise.all([1, 2, 3].map(() => pedir('POST', '/api/me/segundas-revisiones', ANA, cuerpo)));
    expect(pedidas.map((r) => r.status).sort()).toEqual([201, 409, 409]);
    const { id } = pedidas.find((r) => r.status === 201)!.body.data;
    const { visto } = await enLista(id);
    const antes = await prisma.events_raw.count({ where: { type: { in: ['contenido.segunda_revision', 'producto.estado_cambiado'] } } });
    const r = await Promise.all(['cambio', 'igual', 'cambio'].map((resultado) => contestar(id, resultado, { visto })));
    expect(r.map((x) => x.status).sort()).toEqual([200, 409, 409]);
    expect(await prisma.events_raw.count({ where: { type: { in: ['contenido.segunda_revision', 'producto.estado_cambiado'] } } })).toBe(antes + 1);
  });

  it('quién decidió, quién pidió y los motivos no salen de donde van', async () => {
    const c = await nuevoComercio();
    await moderar(await oferta(c), 'sacar');
    const { id } = (await pedirla(c)).body.data;
    const paraModerar = JSON.stringify(await enLista(id));
    expect(paraModerar).not.toContain(cuenta('ana'));
    expect(paraModerar).not.toContain(cuenta('mod'));
    await contestar(id, 'igual');
    // El comercio pasó a otra persona: ve qué se decidió, no lo que escribió quien estaba antes.
    await prisma.comercio_titulares.updateMany({ where: { activo_id: c }, data: { usuario_id: cuenta('beto') } });
    const [d] = await mias(c, BETO);
    expect(d.revision).toMatchObject({ detalle: null, motivo: DE_NUEVO, se_puede_retirar: false });
    for (const quien of ['ana', 'mod', 'otro']) expect(JSON.stringify(d)).not.toContain(cuenta(quien));
    const sellos = JSON.stringify(await prisma.events_raw.findMany({ where: { type: 'contenido.segunda_revision' }, select: { payload: true } }));
    for (const x of [DETALLE, DE_NUEVO, MOTIVO, c, id]) expect(sellos).not.toContain(x);
    expect((await pedir('GET', '/api/me/decisiones', null)).status).toBe(401);
    expect((await pedir('GET', '/api/gestion/segundas-revisiones', ANA)).status).toBe(403);
  });
});
