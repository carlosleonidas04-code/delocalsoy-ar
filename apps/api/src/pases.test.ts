import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// 5.7, parte E (D-MA-32): pasar un comercio a otra persona.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-pases-mas-de-32-caracteres';
process.env.TITULARES_KEY = 'clave-de-prueba-de-titulares-con-mas-de-32';
process.env.SEGUNDO_PASO_KEY = Buffer.alloc(32, 7).toString('base64');
process.env.TRUST_PROXY = '1';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { CodigoDePaseSchema } = await import('@delocalsoy/contracts');
const { cuentaVisible, esTitular, faltaParaPublicar } = await import('./lib/titular.js');
const { cifrar, codigoDe, intervaloDe } = await import('./lib/segundoPaso.js');
const { redisCommand } = await import('@delocalsoy/redis');
// La limpieza de verdad, la que corre cada hora en el worker.
const { limpiarVencidos } = await import('../../worker/src/limpieza.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `pase-${Date.now()}`;
const cuenta = (nombre: string) => `${marca}-${nombre}`;
const con = (nombre: string, rol: 'ciudadano' | 'moderador' | 'visitante' = 'ciudadano') => signToken({ id: cuenta(nombre), rol });
const [ANA, BETO, CARO] = ['ana', 'beto', 'caro'].map((n) => con(n));
const MOD = con('mod', 'moderador');
const CLAVE = Buffer.alloc(20, 3);
const DE_ANA = { nombre_legal: 'Ana Quiroga Zeballos', cuit: '27281234566', domicilio: 'Barrio Los Tamarindos, casa 14', correo_atencion: 'ana@example.test' };
const DATOS = { nombre_legal: 'Roberto Godoy Pereyra', cuit: '20-28123456-1', domicilio: 'Paraje Las Chacritas, frente a la escuela', correo_atencion: 'atencion@example.test', declaracion_consentimiento: true };
const VISTO = { ok_cuit: true, ok_comercio: true, ok_persona: true, persona_como: 'visita' };

let server: Server;
let base = '';
const comercios: string[] = [];

type Respuesta = { status: number; body: any };
async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown): Promise<Respuesta> {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}
async function comercio(): Promise<string> {
  const fila = await prisma.activos.create({
    data: {
      tipo: 'local', titulo: `${marca} panadería`, nodo_key: 'jachal', estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
      comercio_ficha: { create: { rubro_id: 'food_drink', atributos: {}, habilitacion: { estado: 'verificada' }, titularidad: { estado: 'verificada' } } },
      titulares: { create: { usuario_id: cuenta('ana'), estado: 'comprobado', metodo: 'cuit', ...DE_ANA, ...VISTO, comprobado_en: new Date() } },
    },
  });
  comercios.push(fila.id);
  return fila.id;
}
const ruta = (id: string) => `/api/comercios/${id}/pasar`;
/** Cada código de la aplicación vale una vez: se vuelve a dejar disponible. */
async function deLaAplicacion(nombre = 'ana'): Promise<string> {
  await prisma.segundo_paso.update({ where: { usuario_id: cuenta(nombre) }, data: { ultimo_intervalo: 0 } });
  return codigoDe(CLAVE, intervaloDe(Date.now()));
}
const crear = async (id: string, token = ANA) => pedir('POST', ruta(id), token, { codigo: await deLaAplicacion() });
async function pase(id: string): Promise<string> {
  const r = await crear(id);
  expect(r.status, JSON.stringify(r.body)).toBe(201);
  return r.body.data.pase;
}
const ver = (codigo: string, token = BETO) => pedir('POST', '/api/comercios/reclamos/ver-codigo', token, { codigo });
const recibir = (codigo: string, token = BETO, cambios: object = {}) => pedir('POST', '/api/comercios/reclamos/con-codigo', token, { ...DATOS, codigo, ...cambios });
async function decidir(id: string, nombre: string, cuerpo: object): Promise<Respuesta> {
  const f = await prisma.comercio_titulares.findFirstOrThrow({ where: { activo_id: id, usuario_id: cuenta(nombre) }, orderBy: { creado_en: 'desc' } });
  return pedir('POST', `/api/gestion/titulares/${f.id}/decision`, MOD, { entro: (f.por_revisar_desde as Date).toISOString(), sin_relacion: true, ...cuerpo });
}
const avisosDe = async (nombre: string, id: string): Promise<string[]> =>
  (await prisma.avisos_propios.findMany({ where: { usuario_id: cuenta(nombre), objeto_id: id }, orderBy: [{ creado_en: 'asc' }, { id: 'asc' }] })).map((a: { clase: string }) => a.clase);
const pases = async (id: string): Promise<string[]> =>
  (await prisma.events_raw.findMany({ where: { type: 'comercio.pase', payload: { path: ['comercio_id'], equals: id } }, orderBy: [{ occurred_at: 'asc' }, { id: 'asc' }] })).map((e: { payload: any }) => e.payload.accion);

describe('el código', () => {
  it('se lee como venga escrito, y sin las letras que se confunden', () => {
    for (const bien of ['PC-3N8WKQ', 'pc 3n8w kq', ' pc-3n8wkq ']) expect(CodigoDePaseSchema.parse(bien)).toBe('3N8WKQ');
    expect(CodigoDePaseSchema.parse('PC-PC8WKQ')).toBe('PC8WKQ');
    for (const mal of ['', '3N8WKQ', 'PC-', 'PC-3N8W', 'PC-3N8WKQQ', 'PC-0N8WKQ', 'PC-3N8WKO', 'EQ-3N8WKQ']) expect(CodigoDePaseSchema.safeParse(mal).success, mal).toBe(false);
  });
});

describe.skipIf(!dbUp)('pasar un comercio', () => {
  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const nombre of ['ana', 'beto', 'caro', 'mod', 'sinpaso', 'prueba']) {
      await prisma.usuarios.create({ data: { id: cuenta(nombre), email: `${cuenta(nombre)}@example.test`, password_hash: 'x', rol: nombre === 'mod' ? 'moderador' : 'ciudadano' } });
      if (nombre !== 'sinpaso') await prisma.segundo_paso.create({ data: { usuario_id: cuenta(nombre), clave_cifrada: cifrar(CLAVE, cuenta(nombre)), activo_en: new Date() } });
    }
  });
  beforeEach(async () => {
    const claves = ['ana', 'beto', 'caro', 'mod', 'sinpaso'].flatMap((n) => ['pasar:', 'pase:', 'reclamos:', 'segundo-paso:', 'escrituras:'].map((c) => 'rl:auth:' + c + cuenta(n)));
    const porIp = (await redisCommand(['KEYS', 'rl:auth:pase:*127.0.0.1*']).catch(() => [])) as string[] | null;
    await redisCommand(['DEL', ...claves, ...(porIp ?? [])]).catch(() => null);
  });
  afterAll(async () => {
    await prisma.activos.deleteMany({ where: { id: { in: comercios } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    server.closeAllConnections();
    await new Promise((listo) => server.close(listo));
  });

  it('de punta a punta: se crea, se usa, el comercio deja de vender, y al comprobarse cambia de manos', async () => {
    const id = await comercio();
    const [titular] = await prisma.comercio_titulares.findMany({ where: { activo_id: id } });
    await prisma.comercio_cuentas_cobro.create({ data: { activo_id: id, titular_id: titular.id, tipo: 'alias', valor: 'pan.de.ana', estado: 'comprobada', comprobada_en: new Date(), visible_desde: new Date(0) } });
    expect(await faltaParaPublicar(id)).toEqual([]);

    const r = await crear(id);
    expect(r.status, JSON.stringify(r.body)).toBe(201);
    const codigo: string = r.body.data.pase;
    expect(codigo).toMatch(/^PC-[2-9A-HJKMNP-Z]{6}$/);
    const dias = (Date.parse(r.body.data.vence_en) - Date.now()) / 86_400_000;
    expect(dias).toBeGreaterThan(6.99);
    expect(dias).toBeLessThanOrEqual(7);
    // Del código queda solo la huella, y no se puede volver a leer.
    const guardado = await prisma.comercio_pases.findUniqueOrThrow({ where: { activo_id: id } });
    expect(JSON.stringify(guardado)).not.toContain(codigo.slice(3));
    expect((await pedir('GET', ruta(id), ANA)).body.data).toEqual({ codigo: { vence_en: r.body.data.vence_en }, en_curso: null });
    // Crear el código no frena nada.
    const mensaje = (cual: string) => prisma.comercio_relay.create({ data: { comercio_id: id, mensaje: cual, creado_por_hash: 'x', hash: id + cual } });
    await mensaje('para la titular de antes');
    expect(await faltaParaPublicar(id)).toEqual([]);

    expect((await ver(codigo.toLowerCase())).body.data).toEqual({ comercio_id: id, comercio: `${marca} panadería`, nodo_key: 'jachal', lugar: null, segundo_paso_activo: true });
    const usado = await recibir(codigo);
    expect(usado.status, JSON.stringify(usado.body)).toBe(201);
    expect(usado.body.data).toEqual({ comercio_id: id, estado: 'reclamado' });

    expect(await faltaParaPublicar(id)).toEqual(['cambio_de_titular']);
    expect((await pedir('GET', `/api/comercios/${id}/quien-vende`, null)).body.data).toEqual({ puede_vender: false });
    expect((await pedir('GET', `/api/comercios/${id}`, null)).body.data.titularidad.estado).toBe('verificada');
    // Lo que ya estaba en marcha se termina de cobrar en la cuenta de siempre.
    expect((await cuentaVisible(id))?.valor).toBe('pan.de.ana');
    // A quien lo pasa se le dice que se usó, no quién lo recibe.
    const mio = await pedir('GET', ruta(id), ANA);
    expect(mio.body.data).toEqual({ codigo: null, en_curso: { desde: expect.any(String), a_corregir: false } });
    expect(await avisosDe('ana', id)).toEqual(['pase_usado']);
    const lista = await pedir('GET', '/api/gestion/titulares', MOD);
    const enLista = lista.body.data.find((f: { comercio_id: string }) => f.comercio_id === id);
    if (enLista !== undefined) expect(enLista).toMatchObject({ que_es: 'cambio_de_titular', con_codigo: true });

    const enEspera = (await pedir('GET', '/api/comercios/relay/mios', BETO)).body.data.find((c: { comercio_id: string }) => c.comercio_id === id);
    expect(enEspera).toMatchObject({ mensajes: [], count: 0 });

    expect((await decidir(id, 'beto', { accion: 'comprobar', ...VISTO })).status).toBe(200);
    // Los mensajes de antes no pasan; los de ahora, sí.
    await mensaje('para el titular nuevo');
    const lee = async () => (await pedir('GET', `/api/comercios/${id}/relay`, BETO)).body.data.map((m: { mensaje: string }) => m.mensaje);
    expect(await lee()).toEqual(['para el titular nuevo']);
    expect(await esTitular(cuenta('beto'), id)).toBe(true);
    expect(await esTitular(cuenta('ana'), id)).toBe(false);
    expect(await faltaParaPublicar(id)).toEqual([]);
    expect(await cuentaVisible(id)).toBeNull();
    expect(await prisma.comercio_cuentas_cobro.count({ where: { activo_id: id, valor: { not: null } } })).toBe(0);
    expect((await prisma.comercio_titulares.findUniqueOrThrow({ where: { id: titular.id } })).estado).toBe('terminado');
    expect(await avisosDe('ana', id)).toEqual(['pase_usado', 'titular_terminado']);
    // A los 3 años la limpieza borra la fila de quien lo pasó: sus mensajes siguen sin pasar.
    await prisma.comercio_titulares.update({ where: { id: titular.id }, data: { borrar_en: new Date() } });
    await limpiarVencidos();
    expect(await prisma.comercio_titulares.count({ where: { id: titular.id } })).toBe(0);
    expect(await lee()).toEqual(['para el titular nuevo']);
    expect(JSON.stringify((await pedir('GET', `/api/comercios/${id}`, null)).body)).not.toContain('mensajes_desde');
    // Con la sesión abierta de antes, quien lo pasó ya no entra a nada (§10.8).
    for (const [metodo, camino, cuerpo] of [
      ['GET', ruta(id), undefined], ['DELETE', ruta(id), undefined], ['POST', ruta(id), { codigo: '123456' }],
      ['GET', `/api/comercios/${id}/cuenta-cobro`, undefined], ['PATCH', `/api/comercios/${id}/datos-legales`, { domicilio: 'Otra calle 1234' }],
      ['GET', `/api/comercios/${id}/relay`, undefined],
    ] as const) expect([403, 404], metodo + ' ' + camino).toContain((await pedir(metodo, camino, ANA, cuerpo)).status);
    expect((await pedir('GET', '/api/me/comercios', ANA)).body.data.filter((c: { comercio_id: string }) => c.comercio_id === id)).toEqual([]);
  });

  it('crearlo es solo del titular, con el código de la aplicación', async () => {
    const id = await comercio();
    for (const token of [BETO, MOD]) {
      expect((await pedir('POST', ruta(id), token, { codigo: '123456' })).status).toBe(404);
      expect((await pedir('GET', ruta(id), token)).status).toBe(404);
      expect((await pedir('DELETE', ruta(id), token)).status).toBe(404);
    }
    const mal = await pedir('POST', ruta(id), ANA, { codigo: 'aaaaaa' });
    expect([mal.status, mal.body.codigo]).toEqual([403, 'codigo']);
    expect((await pedir('POST', ruta(id), ANA, {})).status).toBe(400);
    expect((await pedir('POST', ruta(id), null, { codigo: '123456' })).status).toBe(401);
    expect(await prisma.comercio_pases.count({ where: { activo_id: id } })).toBe(0);
  });

  it('usado, reemplazado, anulado, vencido o inventado: la respuesta es la misma', async () => {
    const id = await comercio();
    const primero = await pase(id);
    const segundo = await pase(id);
    await pedir('DELETE', ruta(id), ANA);
    const vencido = await pase(id);
    await prisma.comercio_pases.update({ where: { activo_id: id }, data: { vence_en: new Date() } });
    const respuestas = [];
    for (const codigo of [primero, segundo, vencido, 'PC-222222']) for (const usar of [ver, recibir]) respuestas.push(await usar(codigo));
    expect(respuestas.map((r) => [r.status, r.body.codigo])).toEqual(respuestas.map(() => [409, 'pase']));
    expect(new Set(respuestas.map((r) => r.body.error)).size).toBe(1);
    expect((await pedir('GET', ruta(id), ANA)).body.data.codigo).toBeNull();
    expect(await prisma.comercio_titulares.count({ where: { activo_id: id } })).toBe(1);

    const bueno = await pase(id);
    // Dos personas a la vez: lo usa una sola.
    const juntos = await Promise.all([recibir(bueno, BETO), recibir(bueno, CARO)]);
    expect(juntos.map((r) => r.status).sort()).toEqual([201, 409]);
    expect((await recibir(bueno, CARO)).body.codigo).toBe('pase');
    expect(await prisma.comercio_titulares.count({ where: { activo_id: id, con_codigo: true } })).toBe(1);
  });

  it('un dato mal escrito, sin segundo paso o con otro reclamo abierto: no se gasta el código', async () => {
    const id = await comercio();
    const codigo = await pase(id);
    for (const cambios of [{ cuit: '20281234562' }, { domicilio: 'corto' }, { correo_atencion: 'x' }, { declaracion_consentimiento: false }, { metodo: 'cuit' }]) {
      const r = await recibir(codigo, BETO, cambios);
      expect(r.status, JSON.stringify(cambios)).toBe(400);
    }
    expect((await ver(codigo, con('sinpaso'))).body.data.segundo_paso_activo).toBe(false);
    expect((await recibir(codigo, con('sinpaso'))).body.codigo).toBe('segundo_paso');
    expect((await recibir(codigo, ANA)).body.codigo).toBe('ya_titular');
    expect((await recibir(codigo, con('visita', 'visitante'))).status).toBe(403);
    await prisma.comercio_titulares.create({ data: { activo_id: id, usuario_id: cuenta('caro'), metodo: 'cuit', por_revisar_desde: new Date() } });
    expect((await ver(codigo, CARO)).body.codigo).toBe('ya_reclamado');
    // Un reclamo sin código no frena al comercio.
    expect(await faltaParaPublicar(id)).toEqual([]);
    expect((await recibir(codigo)).status).toBe(201);
  });

  it('si no se comprueba, quien lo recibe se arrepiente o quien es titular lo corta, vuelve a vender', async () => {
    const id = await comercio();
    const motivo = 'No coincide el nombre con el CUIT.';
    const cortes: Array<() => Promise<Respuesta>> = [
      () => decidir(id, 'beto', { accion: 'no_comprobar', motivo }),
      () => pedir('DELETE', `/api/comercios/${id}/reclamos/mio`, BETO),
      () => pedir('DELETE', ruta(id), ANA),
    ];
    for (const cortar of cortes) {
      expect((await recibir(await pase(id))).status).toBe(201);
      expect(await faltaParaPublicar(id)).toEqual(['cambio_de_titular']);
      // En marcha, no se crea otro.
      expect((await crear(id)).body.codigo).toBe('en_curso');
      expect((await cortar()).status).toBe(200);
      expect(await faltaParaPublicar(id)).toEqual([]);
      expect(await esTitular(cuenta('ana'), id)).toBe(true);
    }
    expect(await avisosDe('ana', id)).toEqual(['pase_usado', 'pase_sin_terminar', 'pase_usado', 'pase_sin_terminar', 'pase_usado', 'pase_sin_terminar']);
    expect(await avisosDe('beto', id)).toEqual(['titular_no_comprobado', 'titular_no_comprobado']);
    expect(await pases(id)).toEqual(['creado', 'creado', 'creado', 'cortado']);
    expect((await pedir('DELETE', ruta(id), ANA)).status).toBe(409);
  });

  it('con algo para corregir sigue sin vender, y quien es titular lo sabe', async () => {
    const id = await comercio();
    await recibir(await pase(id));
    expect((await decidir(id, 'beto', { accion: 'pedir_correccion', motivo: 'El CUIT no es de esa persona.' })).status).toBe(200);
    expect(await faltaParaPublicar(id)).toEqual(['cambio_de_titular']);
    expect((await pedir('GET', ruta(id), ANA)).body.data.en_curso.a_corregir).toBe(true);
  });

  it('si se comprueba a otra persona, el código de quien era titular deja de servir', async () => {
    const id = await comercio();
    const codigo = await pase(id);
    await prisma.comercio_titulares.create({ data: { activo_id: id, usuario_id: cuenta('caro'), metodo: 'cuit', ...DE_ANA, por_revisar_desde: new Date() } });
    expect((await decidir(id, 'caro', { accion: 'comprobar', ...VISTO })).status).toBe(200);
    expect(await prisma.comercio_pases.count({ where: { activo_id: id } })).toBe(0);
    expect((await ver(codigo)).body.codigo).toBe('pase');
  });

  it('ningún sello, registro ni copia lleva el código; la copia propia dice que hay uno', async () => {
    const id = await comercio();
    const codigo = await pase(id);
    const copia = await pedir('GET', '/api/me/export', ANA);
    expect(copia.body.data.codigos_para_pasar).toEqual([{ activo_id: id, creado_en: expect.any(String), vence_en: expect.any(String) }]);
    await recibir(codigo);
    const eventos = await prisma.events_raw.findMany({ where: { payload: { path: ['comercio_id'], equals: id } } });
    const todo = JSON.stringify([eventos, copia.body]);
    for (const dato of [codigo.slice(3), 'Godoy', '20281234561', 'Chacritas', 'con_codigo":true', 'huella']) expect(todo).not.toContain(dato);
  });

  it('probar códigos al azar tiene límite', async () => {
    const estados: number[] = [];
    for (let i = 0; i < 21; i += 1) estados.push((await ver('PC-222222', con('prueba'))).status);
    expect(estados.slice(0, 20)).toEqual(Array(20).fill(409));
    expect(estados[20]).toBe(429);
  });
});
