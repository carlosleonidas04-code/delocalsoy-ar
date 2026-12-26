import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// 5.7, parte A: quién es titular de un comercio, y que sus datos salgan solo por
// donde tienen que salir (ADR-095, D-MA-15; Ley 25.326).
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-titulares-mas-de-32-caracteres';
process.env.TITULARES_KEY = 'clave-de-prueba-de-titulares-con-mas-de-32';
process.env.TRUST_PROXY = '1';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { cuitValido } = await import('@delocalsoy/contracts');
const { esTitular, faltaParaPublicar, faltaParaRecibirPedidos } = await import('./lib/titular.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `tit-${Date.now()}`;
const cuenta = (nombre: string) => `${marca}-${nombre}`;
const pase = (nombre: string, rol: 'ciudadano' | 'visitante' | 'moderador' = 'ciudadano') => signToken({ id: cuenta(nombre), rol });
const ANA = pase('ana');
const BETO = pase('beto');
const MOD = pase('mod', 'moderador');
const MOTIVO = 'Se revisó y falta que coincida el nombre.';

const DATOS = {
  metodo: 'cuit',
  nombre_legal: 'Ana Quiroga Zeballos',
  cuit: '27-28123456-6',
  domicilio: 'Barrio Los Tamarindos, manzana C, casa 14',
  correo_atencion: `pedidos-${marca}@example.test`,
  declaracion_consentimiento: true,
};
const EXPEDIENTE = 'EXP 7788-Z-2026';
const VISTO = { ok_cuit: true, ok_comercio: true, ok_persona: true, persona_como: 'visita' };

let server: Server;
let base = '';
const comercios: string[] = [];

type Respuesta = { status: number; body: any; headers: Headers };
async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown, ip?: string): Promise<Respuesta> {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token === null ? {} : { Authorization: 'Bearer ' + token }),
      ...(ip === undefined ? {} : { 'X-Forwarded-For': ip }),
    },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  return { status: res.status, body: await res.json().catch(() => null), headers: res.headers };
}

async function comercio(extra: object = {}): Promise<string> {
  const fila = await prisma.activos.create({
    data: {
      tipo: 'local', titulo: `${marca} panadería`, nodo_key: 'jachal', estado: 'aprobado', created_by_hash: 'x', ...extra,
      comercio_ficha: { create: { rubro_id: 'food_drink', atributos: {}, habilitacion: { estado: 'verificada' }, titularidad: { estado: 'sin_reclamo' } } },
    },
  });
  comercios.push(fila.id);
  return fila.id;
}
const reclamar = (id: string, token: string, cambios: object = {}) => pedir('POST', `/api/comercios/${id}/reclamos`, token, { ...DATOS, ...cambios });
const fila = (id: string, nombre: string) =>
  prisma.comercio_titulares.findFirstOrThrow({ where: { activo_id: id, usuario_id: cuenta(nombre) }, orderBy: { creado_en: 'desc' } });
async function decidir(id: string, nombre: string, cuerpo: object, token = MOD): Promise<Respuesta> {
  const f = await fila(id, nombre);
  return pedir('POST', `/api/gestion/titulares/${f.id}/decision`, token, { entro: (f.por_revisar_desde ?? new Date()).toISOString(), sin_relacion: true, ...cuerpo });
}
const comprobar = (id: string, nombre: string) => decidir(id, nombre, { accion: 'comprobar', ...VISTO });
const estadoPublico = async (id: string) => (await pedir('GET', `/api/comercios/${id}`, null)).body.data.titularidad.estado;
const sellos = async (id: string): Promise<string[]> =>
  (await prisma.events_raw.findMany({ where: { payload: { path: ['comercio_id'], equals: id } }, orderBy: [{ occurred_at: 'asc' }, { id: 'asc' }] })).map(
    (e: { type: string }) => e.type.replace('comercio.', ''),
  );
// Los límites se prueban aparte: acá cada comercio lo reclama una cuenta con el contador en cero.
const { redisCommand } = await import('@delocalsoy/redis');
const contadorEnCero = () => Promise.all(['ana', 'beto', 'mod'].map((n) => redisCommand(['DEL', 'rl:auth:reclamos:' + cuenta(n), 'rl:auth:escrituras:' + cuenta(n)]).catch(() => null)));

describe('el CUIT', () => {
  it('se controla con su dígito verificador', () => {
    expect(cuitValido('27281234566')).toBe(true);
    for (const mal of ['27281234565', '2728123456', '272812345660', 'abcdefghijk']) expect(cuitValido(mal)).toBe(false);
  });
});

describe.skipIf(!dbUp)('titulares de comercios', () => {
  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const nombre of ['ana', 'beto', 'mod', 'sinpaso', 'muchas']) {
      await prisma.usuarios.create({ data: { id: cuenta(nombre), email: `${cuenta(nombre)}@example.test`, password_hash: 'x', rol: nombre === 'mod' ? 'moderador' : 'ciudadano' } });
      if (nombre !== 'sinpaso') await prisma.segundo_paso.create({ data: { usuario_id: cuenta(nombre), clave_cifrada: 'x', activo_en: new Date() } });
    }
  });
  afterAll(async () => {
    await prisma.activos.deleteMany({ where: { id: { in: comercios } } });
    await prisma.accesos_a_datos.deleteMany({ where: { usuario_id: { startsWith: marca } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    server.closeAllConnections();
    await new Promise((listo) => server.close(listo));
  });

  it('un comercio se puede cargar en cualquiera de los 19 departamentos (5.1)', async () => {
    const alta = (nodo_key: string) => pedir('POST', '/api/comercios', ANA, { nodo_key, titulo: `${marca} ${nodo_key}`, rubro_id: 'food_drink', tipo: 'local' });
    for (const nodo of ['jachal', 'pocito', 'valle_fertil']) {
      const r = await alta(nodo);
      expect(r.status, nodo + JSON.stringify(r.body)).toBe(201);
      comercios.push(r.body.data.activo.id);
      expect((await pedir('GET', `/api/comercios?nodo=${nodo}`, null)).status).toBe(200);
    }
    expect((await alta('mendoza')).status).toBe(404);
    expect((await pedir('GET', '/api/comercios?nodo=mendoza', null)).status).toBe(400);
  });

  it('de punta a punta: reclamar, comprobar y ver quién vende', async () => {
    await contadorEnCero();
    const id = await comercio();
    const r = await reclamar(id, ANA, { metodo: 'expediente', expediente: EXPEDIENTE, correo_atencion: `${cuenta('ana')}@example.test` });
    expect(r.status, JSON.stringify(r.body)).toBe(201);
    expect(r.body.data).toMatchObject({ estado: 'reclamado', correo_igual_al_de_la_cuenta: true });
    expect(await estadoPublico(id)).toBe('reclamada');
    expect((await pedir('GET', `/api/comercios/${id}/quien-vende`, null)).body.data).toEqual({ puede_vender: false });
    expect(await esTitular(cuenta('ana'), id)).toBe(false);
    expect(await faltaParaPublicar(id)).toEqual(['titular']);

    const f = await fila(id, 'ana');
    expect(f.cuit).toBe('27281234566');
    expect(f.expediente_huella).toMatch(/^[0-9a-f]{64}$/);
    const comparar = (expediente: string) => pedir('POST', `/api/gestion/titulares/${f.id}/comparar`, MOD, { expediente });
    expect((await comparar('exp7788-z-2026')).body.data).toEqual({ igual: true });
    for (let i = 0; i < 4; i += 1) expect((await comparar('EXP 1111')).body.data).toEqual({ igual: false });
    expect((await comparar(EXPEDIENTE)).status).toBe(429);

    const d = await comprobar(id, 'ana');
    expect(d.status, JSON.stringify(d.body)).toBe(200);
    expect(await estadoPublico(id)).toBe('verificada');
    expect(await esTitular(cuenta('ana'), id)).toBe(true);
    expect(await faltaParaPublicar(id)).toEqual([]);
    expect(await faltaParaRecibirPedidos(prisma, id)).toEqual(['lugar_sin_abrir']);

    const quien = await pedir('GET', `/api/comercios/${id}/quien-vende`, null);
    expect(quien.body.data).toMatchObject({ puede_vender: true, nombre_legal: DATOS.nombre_legal, cuit: '27281234566', domicilio: DATOS.domicilio });
    expect(quien.headers.get('x-robots-tag')).toBe('noindex');
    expect(quien.headers.get('cache-control')).toBe('no-store');
    expect(await sellos(id)).toEqual(['titularidad_reclamada', 'titularidad_verificada']);
  });

  it('un reclamo incompleto o mal escrito no entra', async () => {
    await contadorEnCero();
    const id = await comercio();
    const malos: object[] = [
      { cuit: '27-28123456-9' }, { cuit: undefined }, { nombre_legal: undefined }, { domicilio: 'corto' }, { correo_atencion: 'no-es' },
      { declaracion_consentimiento: false }, { metodo: 'expediente' }, { expediente: EXPEDIENTE }, { otra_cosa: 1 },
      { data_fiscal_url: 'https://arca.gob.ar.example.test/x' }, { data_fiscal_url: 'http://qr.afip.gob.ar/x' }, { data_fiscal_url: 'https://a@qr.afip.gob.ar/x' },
    ];
    for (const mal of malos) expect((await reclamar(id, ANA, mal)).status, JSON.stringify(mal)).toBe(400);
    expect((await reclamar(id, pase('ana', 'visitante'))).status).toBe(403);
    expect((await reclamar('no-existe', ANA)).status).toBe(404);
    expect((await reclamar(await comercio({ visibilidad: 'restricted' }), ANA)).status).toBe(404);
    expect((await reclamar(id, ANA, { data_fiscal_url: 'https://qr.afip.gob.ar/?qr=abc' })).status).toBe(201);
    expect((await reclamar(id, ANA)).status).toBe(409);
  });

  it('sin la llave no se reclama con expediente, y con CUIT sí', async () => {
    await contadorEnCero();
    const id = await comercio();
    const llave = process.env.TITULARES_KEY;
    delete process.env.TITULARES_KEY;
    try {
      expect((await reclamar(id, ANA, { metodo: 'expediente', expediente: EXPEDIENTE })).status).toBe(503);
      expect((await reclamar(id, ANA)).status).toBe(201);
    } finally {
      process.env.TITULARES_KEY = llave;
    }
  });

  it('para comprobar hace falta todo, y la respuesta dice qué falta', async () => {
    await contadorEnCero();
    const id = await comercio();
    await reclamar(id, pase('sinpaso'));
    const nada = await decidir(id, 'sinpaso', { accion: 'comprobar' });
    expect(nada.status).toBe(409);
    expect(nada.body.falta).toEqual(['ok_cuit', 'ok_comercio', 'ok_persona', 'persona_como', 'segundo_paso']);
    expect((await decidir(id, 'sinpaso', { accion: 'comprobar', ...VISTO, ok_persona: false })).body.falta).toEqual(['ok_persona', 'segundo_paso']);
    expect((await fila(id, 'sinpaso')).estado).toBe('reclamado');
    expect(await sellos(id)).toEqual(['titularidad_reclamada']);
  });

  it('dos personas: entran los dos, se comprueba uno y nadie se entera de quién es el otro', async () => {
    await contadorEnCero();
    const id = await comercio();
    expect((await reclamar(id, ANA)).status).toBe(201);
    expect((await reclamar(id, BETO, { cuit: '20-12345678-6', nombre_legal: 'Roberto Funes' })).status).toBe(201);
    const lista = await todaLaLista();
    expect(lista.filter((f) => f.comercio_id === id).map((f) => f.que_es)).toEqual(['dos_personas', 'dos_personas']);
    expect((await comprobar(id, 'beto')).status).toBe(200);
    const deAna = (await pedir('GET', '/api/me/comercios', ANA)).body.data.find((c: any) => c.comercio_id === id);
    expect(deAna).toMatchObject({ estado: 'no_comprobado', falta_para_publicar: null });
    expect(JSON.stringify(deAna)).not.toMatch(/Funes|20123456786|beto/);
    expect(await sellos(id)).toEqual(['titularidad_reclamada', 'titularidad_reclamada', 'titularidad_verificada']);
  });

  it('dos decisiones a la vez dejan un solo titular y un solo sello', async () => {
    for (let n = 0; n < 4; n += 1) {
      await contadorEnCero();
      const id = await comercio();
      await reclamar(id, ANA);
      await reclamar(id, BETO);
      const r = await Promise.all([comprobar(id, 'ana'), comprobar(id, 'beto')]);
      expect(r.map((x) => x.status).sort()).toEqual([200, 409]);
      expect(await prisma.comercio_titulares.count({ where: { activo_id: id, estado: 'comprobado' } })).toBe(1);
      expect((await sellos(id)).filter((s) => s !== 'titularidad_reclamada')).toEqual(['titularidad_verificada']);
    }
  });

  it('confirmar y rechazar a la vez el mismo reclamo: vale una sola', async () => {
    for (let n = 0; n < 4; n += 1) {
      await contadorEnCero();
      const id = await comercio();
      await reclamar(id, ANA);
      const r = await Promise.all([comprobar(id, 'ana'), decidir(id, 'ana', { accion: 'no_comprobar', motivo: MOTIVO })]);
      expect(r.map((x) => x.status).sort()).toEqual([200, 409]);
      expect(await sellos(id)).toEqual(['titularidad_reclamada', 'titularidad_' + (await estadoPublico(id))]);
      expect((await fila(id, 'ana')).estado).toBe(r[0].status === 200 ? 'comprobado' : 'no_comprobado');
    }
  });

  it('un reclamo ajeno no le cambia nada a quien ya vende; si se comprueba, el titular cambia', async () => {
    await contadorEnCero();
    const id = await comercio();
    await reclamar(id, ANA);
    await comprobar(id, 'ana');
    expect((await reclamar(id, BETO)).status).toBe(201);
    expect(await faltaParaPublicar(id)).toEqual([]);
    expect(await faltaParaRecibirPedidos(prisma, id)).toEqual(['lugar_sin_abrir']);
    expect(await estadoPublico(id)).toBe('verificada');
    expect((await todaLaLista()).find((f) => f.comercio_id === id).que_es).toBe('cambio_de_titular');

    expect((await comprobar(id, 'beto')).status).toBe(200);
    expect(await esTitular(cuenta('ana'), id)).toBe(false);
    expect(await esTitular(cuenta('beto'), id)).toBe(true);
    const anterior = await fila(id, 'ana');
    expect(anterior.estado).toBe('terminado');
    expect(anterior.borrar_en!.getTime() - anterior.terminado_en!.getTime()).toBeGreaterThan(3 * 365 * 86_400_000 - 1000);
    for (const [metodo, ruta, cuerpo] of [['GET', 'relay', undefined], ['GET', 'ofertas', undefined], ['PATCH', '', { local_a_la_calle: true }]] as const) {
      expect((await pedir(metodo, `/api/comercios/${id}/${ruta}`, ANA, cuerpo)).status, ruta).toBe(403);
    }
    const historial = (await pedir('GET', `/api/comercios/${id}/historial`, null)).body.data.map((e: any) => e.type);
    expect(historial).toContain('comercio.titular_cambiado');
  });

  it('pedir una corrección, corregir y volver a la lista', async () => {
    await contadorEnCero();
    const id = await comercio();
    await reclamar(id, ANA);
    const mio = `/api/comercios/${id}/reclamos/mio`;
    expect((await pedir('PATCH', mio, ANA, { domicilio: 'Calle Mendoza 455 sur' })).status).toBe(409);
    expect((await decidir(id, 'ana', { accion: 'pedir_correccion' })).status).toBe(400);
    expect((await decidir(id, 'ana', { accion: 'pedir_correccion', motivo: 'Escribile a ana@example.com por esto' })).status).toBe(400);
    expect((await decidir(id, 'ana', { accion: 'pedir_correccion', motivo: MOTIVO, ok_cuit: false, ok_comercio: true })).status).toBe(200);
    expect((await todaLaLista()).some((f) => f.comercio_id === id)).toBe(false);
    expect((await pedir('GET', '/api/me/comercios', ANA)).body.data.find((c: any) => c.comercio_id === id)).toMatchObject({ estado: 'a_corregir', motivo: MOTIVO });
    expect((await pedir('PATCH', mio, BETO, { nombre_legal: 'Ana Quiroga' })).status).toBe(404);
    const viejo = (await fila(id, 'ana')).creado_en.toISOString();
    expect((await pedir('PATCH', mio, ANA, { nombre_legal: 'Ana Quiroga' })).status).toBe(200);
    expect(await fila(id, 'ana')).toMatchObject({ estado: 'reclamado', ok_cuit: null, ok_comercio: true, motivo: null, borrar_en: null });
    // Quien miraba el de antes no decide sobre el corregido.
    expect((await decidir(id, 'ana', { accion: 'comprobar', ...VISTO, entro: viejo })).status).toBe(409);
    expect((await comprobar(id, 'ana')).status).toBe(200);
  });

  it('un reclamo de antes, sin los cuatro datos, no vuelve a la lista hasta que se completan', async () => {
    await contadorEnCero();
    const id = await comercio();
    const { id: viejo } = await prisma.comercio_titulares.create({
      data: { activo_id: id, usuario_id: cuenta('ana'), metodo: 'cuit', estado: 'a_corregir', motivo: MOTIVO },
    });
    const corregir = (cuerpo: object) => pedir('PATCH', `/api/comercios/${id}/reclamos/mio`, ANA, cuerpo);
    const { metodo: _m, declaracion_consentimiento: _d, ...completos } = DATOS;
    for (const falta of ['nombre_legal', 'cuit', 'domicilio', 'correo_atencion']) {
      expect((await corregir({ ...completos, [falta]: undefined })).status, falta).toBe(400);
    }
    expect(await prisma.comercio_titulares.findUniqueOrThrow({ where: { id: viejo } })).toMatchObject({ estado: 'a_corregir', cuit: null });
    expect((await corregir(completos)).status).toBe(200);
    expect((await todaLaLista()).filter((f) => f.comercio_id === id)).toHaveLength(1);
    expect((await comprobar(id, 'ana')).status).toBe(200);
  });

  it('desistir y comprobar a la vez: vale una sola, y el sello dice lo mismo que la ficha', async () => {
    for (let n = 0; n < 6; n += 1) {
      await contadorEnCero();
      const id = await comercio();
      await reclamar(id, ANA);
      const { id: reclamo, por_revisar_desde } = await fila(id, 'ana');
      const r = await Promise.all([
        pedir('DELETE', `/api/comercios/${id}/reclamos/mio`, ANA),
        pedir('POST', `/api/gestion/titulares/${reclamo}/decision`, MOD, { accion: 'comprobar', ...VISTO, entro: por_revisar_desde!.toISOString(), sin_relacion: true }),
      ]);
      expect(r.filter((x) => x.status === 200)).toHaveLength(1);
      expect(await sellos(id)).toEqual(['titularidad_reclamada', 'titularidad_' + (await estadoPublico(id))]);
    }
  });

  it('desistir libera el comercio, y solo desiste quien reclamó', async () => {
    await contadorEnCero();
    const id = await comercio();
    await reclamar(id, ANA);
    const mio = `/api/comercios/${id}/reclamos/mio`;
    expect((await pedir('DELETE', mio, BETO)).status).toBe(404);
    expect((await pedir('DELETE', mio, ANA)).status).toBe(200);
    expect(await estadoPublico(id)).toBe('desistida');
    expect((await reclamar(id, ANA)).status).toBe(201);
  });

  it('el titular cambia el domicilio en el momento; con otro CUIT deja de vender hasta que se comprueba', async () => {
    await contadorEnCero();
    const id = await comercio();
    await reclamar(id, ANA);
    const ruta = `/api/comercios/${id}/datos-legales`;
    expect((await pedir('PATCH', ruta, ANA, { domicilio: 'Calle Mendoza 455 sur' })).status).toBe(404);
    await comprobar(id, 'ana');
    for (const token of [BETO, MOD]) expect((await pedir('PATCH', ruta, token, { domicilio: 'Calle Mendoza 455 sur' })).status).toBe(404);
    // El mismo CUIT no es un cambio.
    expect((await pedir('PATCH', ruta, ANA, { domicilio: 'Calle Mendoza 455 sur', cuit: DATOS.cuit })).body.data).toMatchObject({ por_revisar: false });
    expect((await pedir('GET', `/api/comercios/${id}/quien-vende`, null)).body.data.domicilio).toBe('Calle Mendoza 455 sur');

    expect((await pedir('PATCH', ruta, ANA, { cuit: '20-12345678-6' })).body.data).toMatchObject({ por_revisar: true });
    expect(await faltaParaPublicar(id)).toEqual(['datos_legales']);
    expect((await pedir('GET', `/api/comercios/${id}/quien-vende`, null)).body.data).toEqual({ puede_vender: false });
    expect(await esTitular(cuenta('ana'), id)).toBe(true);
    expect((await todaLaLista()).find((f) => f.comercio_id === id).que_es).toBe('cambio_de_datos');
    expect((await decidir(id, 'ana', { accion: 'no_comprobar', motivo: MOTIVO })).status).toBe(409);
    expect((await comprobar(id, 'ana')).status).toBe(200);
    expect(await faltaParaPublicar(id)).toEqual([]);
  });

  it('quien modera puede comprobar su propio comercio, diciéndolo y con motivo', async () => {
    await contadorEnCero();
    const id = await comercio();
    expect((await reclamar(id, MOD)).status).toBe(201);
    expect((await todaLaLista()).find((f) => f.comercio_id === id).propio).toBe(true);
    const propio = (cuerpo: object) => decidir(id, 'mod', { accion: 'comprobar', ...VISTO, ...cuerpo });
    expect((await propio({})).status).toBe(400);
    expect((await propio({ sin_relacion: undefined, propio: true })).status).toBe(400);
    expect((await propio({ sin_relacion: undefined, propio: true, motivo: 'Es mi comercio y lo digo acá.' })).status).toBe(200);
    const sello = await prisma.events_raw.findFirstOrThrow({ where: { type: 'comercio.titularidad_verificada', payload: { path: ['comercio_id'], equals: id } } });
    expect(sello.payload).toMatchObject({ propio: true });

    const ajeno = await comercio();
    await reclamar(ajeno, ANA);
    expect((await decidir(ajeno, 'ana', { accion: 'comprobar', ...VISTO, sin_relacion: undefined, propio: true, motivo: MOTIVO })).status).toBe(400);
  });

  it('un titular al que le piden corregir no vende hasta que se revisa, aunque las tres marcas estén bien', async () => {
    await contadorEnCero();
    const id = await comercio();
    await reclamar(id, ANA);
    await comprobar(id, 'ana');
    const ruta = `/api/comercios/${id}/datos-legales`;
    await pedir('PATCH', ruta, ANA, { nombre_legal: 'Ana Quiroga' });
    const { ok_cuit, ok_comercio, ok_persona } = VISTO;
    expect((await decidir(id, 'ana', { accion: 'pedir_correccion', motivo: MOTIVO, ok_cuit, ok_comercio, ok_persona })).status).toBe(200);
    const vende = async () => (await pedir('GET', `/api/comercios/${id}/quien-vende`, null)).body.data.puede_vender;
    const enLista = async () => (await todaLaLista()).some((f) => f.comercio_id === id);
    expect([await vende(), await faltaParaPublicar(id), await enLista()]).toEqual([false, ['datos_legales'], false]);
    expect((await pedir('GET', '/api/me/comercios', ANA)).body.data.find((c: any) => c.comercio_id === id)).toMatchObject({
      estado: 'comprobado', correccion_pedida: true, motivo: MOTIVO,
    });
    // Dos cambios seguidos: el segundo tampoco lo deja vender sin revisar.
    for (const domicilio of ['Calle Mendoza 455 sur', 'Calle Mendoza 457 sur']) {
      expect((await pedir('PATCH', ruta, ANA, { domicilio })).body.data.por_revisar).toBe(true);
      expect([await vende(), await enLista()]).toEqual([false, true]);
    }
    expect((await comprobar(id, 'ana')).status).toBe(200);
    expect([await vende(), await faltaParaPublicar(id)]).toEqual([true, []]);
  });

  it('quien modera no puede decidir sobre su rival sin decir que también reclamó', async () => {
    const ultimo = async (id: string, tipo: string) =>
      (await prisma.events_raw.findFirstOrThrow({ where: { type: 'comercio.' + tipo, payload: { path: ['comercio_id'], equals: id } } })).payload;
    await contadorEnCero();
    const id = await comercio();
    await reclamar(id, ANA);
    await reclamar(id, MOD);
    expect((await todaLaLista()).filter((f) => f.comercio_id === id).map((f) => f.propio)).toEqual([true, true]);
    const no = { accion: 'no_comprobar', motivo: MOTIVO };
    expect((await decidir(id, 'ana', no)).status).toBe(400);
    // Desistir antes no borra la relación.
    await pedir('DELETE', `/api/comercios/${id}/reclamos/mio`, MOD);
    expect((await decidir(id, 'ana', no)).status).toBe(400);
    expect((await decidir(id, 'ana', { ...no, sin_relacion: undefined, propio: true })).status).toBe(200);
    expect(await ultimo(id, 'titularidad_rechazada')).toMatchObject({ propio: true });
  });

  it('«quién vende» no muestra a nadie si al comercio le falta algo para publicar', async () => {
    await contadorEnCero();
    const id = await comercio({ estado: 'propuesto' });
    await reclamar(id, ANA);
    await comprobar(id, 'ana');
    const quien = async () => (await pedir('GET', `/api/comercios/${id}/quien-vende`, null)).body.data;
    expect(await quien()).toEqual({ puede_vender: false });
    await prisma.activos.update({ where: { id }, data: { estado: 'aprobado' } });
    expect((await quien()).puede_vender).toBe(true);
    const paso = { where: { usuario_id: cuenta('ana') } };
    await prisma.segundo_paso.update({ ...paso, data: { activo_en: null } });
    try {
      expect(await quien()).toEqual({ puede_vender: false });
    } finally {
      await prisma.segundo_paso.update({ ...paso, data: { activo_en: new Date() } });
    }
  });

  it('abrir los datos queda anotado, y si no se puede anotar no salen', async () => {
    await contadorEnCero();
    const id = await comercio();
    await reclamar(id, ANA);
    const f = await fila(id, 'ana');
    const ruta = `/api/gestion/titulares/${f.id}/datos`;
    for (const [token, estado] of [[null, 401], [ANA, 403]] as const) {
      expect((await pedir('GET', ruta, token)).status).toBe(estado);
      expect((await pedir('GET', '/api/gestion/titulares', token)).status).toBe(estado);
    }
    expect((await pedir('GET', ruta, MOD)).body.data).toMatchObject({ cuit: '27281234566', domicilio: DATOS.domicilio });
    const accesos = await prisma.accesos_a_datos.findMany({ where: { objeto_id: f.id } });
    expect(accesos).toHaveLength(1);
    expect(accesos[0]).toMatchObject({ usuario_id: cuenta('mod'), objeto_tipo: 'comercio_titular' });

    // Se rechaza en la base solo la fila de esta cuenta, sin tocar otras pruebas.
    const otro = marca.replace(/-/g, '_');
    await prisma.$executeRawUnsafe(`ALTER TABLE accesos_a_datos ADD CONSTRAINT "${otro}" CHECK (usuario_id <> '${cuenta('mod2')}')`);
    try {
      const r = await pedir('GET', ruta, pase('mod2', 'moderador'));
      expect(r.status).toBe(500);
      expect(JSON.stringify(r.body)).not.toMatch(/2728|Tamarindos/);
    } finally {
      await prisma.$executeRawUnsafe(`ALTER TABLE accesos_a_datos DROP CONSTRAINT "${otro}"`);
    }
  });

  it('los datos no aparecen en ningún otro lado', async () => {
    await contadorEnCero();
    const renglones: string[] = [];
    const deAntes = { error: console.error, warn: console.warn, log: console.log };
    for (const c of ['error', 'warn', 'log'] as const) console[c] = (...a: unknown[]) => void renglones.push(a.map(String).join(' '));
    const id = await comercio();
    let publico = '';
    try {
      await reclamar(id, ANA, { metodo: 'expediente', expediente: EXPEDIENTE });
      await comprobar(id, 'ana');
      await pedir('PATCH', `/api/comercios/${id}/datos-legales`, ANA, { correo_atencion: DATOS.correo_atencion });
      const rutas = [`/api/comercios`, `/api/comercios/${id}`, `/api/comercios/${id}/historial`, '/api/activos', '/api/sellos', '/api/gestion/pendientes', '/api/gestion/titulares', '/api/gestion/comercios'];
      publico = JSON.stringify(await Promise.all(rutas.map(async (r) => (await pedir('GET', r, r.includes('gestion') ? MOD : null)).body)));
    } finally {
      Object.assign(console, deAntes);
    }
    const eventos = JSON.stringify(await prisma.events_raw.findMany({ where: { payload: { path: ['comercio_id'], equals: id } } }));
    const ficha = JSON.stringify(await prisma.comercio_ficha.findUnique({ where: { activo_id: id } }));
    const rag = JSON.stringify(await prisma.rag_index.findMany());
    const huella = (await fila(id, 'ana')).expediente_huella as string;
    for (const dato of ['27281234566', '27-28123456-6', 'Quiroga Zeballos', 'Tamarindos', DATOS.correo_atencion, '7788-Z', huella]) {
      for (const [donde, texto] of Object.entries({ publico, eventos, ficha, rag, registro: renglones.join('\n') })) {
        expect(texto.includes(dato), `${dato} en ${donde}`).toBe(false);
      }
    }
  });

  it('la cuenta se lleva sus propios reclamos', async () => {
    const datos = (await pedir('GET', '/api/me/export', ANA)).body.data.comercios_reclamados;
    expect(datos.length).toBeGreaterThan(0);
    expect(datos[0]).toMatchObject({ cuit: '27281234566' });
    expect(JSON.stringify(datos)).not.toMatch(/huella|usuario_id/);
  });

  it('hay un límite por día para reclamar, y otro por hora para mirar quién vende', async () => {
    const id = await comercio();
    for (let n = 0; n < 5; n += 1) expect((await reclamar(await comercio(), pase('muchas'))).status).toBe(201);
    expect((await reclamar(id, pase('muchas'))).status).toBe(429);
    const mirar = (ip: string) => pedir('GET', `/api/comercios/${id}/quien-vende`, null, undefined, ip);
    const ip = `10.9.${Date.now() % 250}.${Math.floor(Math.random() * 250)}`;
    for (let n = 0; n < 30; n += 1) expect((await mirar(ip)).status).toBe(200);
    expect((await mirar(ip)).status).toBe(429);
  });

  async function todaLaLista(): Promise<any[]> {
    const filas: any[] = [];
    for (let pagina = 1, vino = 1; vino > 0; pagina += 1) {
      const { data } = (await pedir('GET', '/api/gestion/titulares?pagina=' + pagina, MOD)).body;
      vino = data.length;
      filas.push(...data);
    }
    expect(JSON.stringify(filas)).not.toMatch(/2728|Quiroga|Tamarindos|usuario_id|huella/);
    return filas;
  }
});
