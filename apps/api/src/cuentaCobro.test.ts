import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// 5.7, parte B (D-MA-3): la cuenta para cobrar, con las 24 horas y el freno; y
// 5.19, parte A (D-MA-38): los avisos de adentro.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-cuentas-mas-de-32-caracteres';
process.env.SEGUNDO_PASO_KEY = Buffer.alloc(32, 7).toString('base64');
process.env.TRUST_PROXY = '1';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { cbuValido, CuentaCobroSchema, AVISOS } = await import('@delocalsoy/contracts');
const { cuentaVisible } = await import('./lib/titular.js');
const { cifrar, codigoDe, intervaloDe } = await import('./lib/segundoPaso.js');
const { redisCommand } = await import('@delocalsoy/redis');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `cta-${Date.now()}`;
const cuenta = (nombre: string) => `${marca}-${nombre}`;
const pase = (nombre: string, rol: 'ciudadano' | 'moderador' = 'ciudadano') => signToken({ id: cuenta(nombre), rol });
const ANA = pase('ana');
const BETO = pase('beto');
const MOD = pase('mod', 'moderador');
const CLAVE = Buffer.alloc(20, 3);
const CBU = '2850590940090418135201';
const HORA = 3_600_000;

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

/** Un código que sirve: cada uno vale una vez, así que se vuelve a dejar disponible. */
async function codigo(nombre: string): Promise<string> {
  await prisma.segundo_paso.update({ where: { usuario_id: cuenta(nombre) }, data: { ultimo_intervalo: 0 } });
  for (const clave of ['segundo-paso:', 'cuenta-cobro:']) await redisCommand(['DEL', 'rl:auth:' + clave + cuenta(nombre)]).catch(() => null);
  return codigoDe(CLAVE, intervaloDe(Date.now()));
}

const DATOS = { nombre_legal: 'Ana Quiroga Zeballos', cuit: '27281234566', domicilio: 'Barrio Los Tamarindos, casa 14', correo_atencion: 'ana@example.test' };
const VISTO = { ok_cuit: true, ok_comercio: true, ok_persona: true, persona_como: 'visita' };

async function comercio(titular = 'ana'): Promise<string> {
  const fila = await prisma.activos.create({
    data: {
      tipo: 'local', titulo: `${marca} panadería`, nodo_key: 'jachal', estado: 'aprobado', created_by_hash: 'x',
      comercio_ficha: { create: { rubro_id: 'food_drink', atributos: {}, habilitacion: {}, titularidad: { estado: 'verificada' } } },
      titulares: { create: { usuario_id: cuenta(titular), estado: 'comprobado', metodo: 'cuit', ...DATOS, ...VISTO, comprobado_en: new Date() } },
    },
  });
  comercios.push(fila.id);
  return fila.id;
}
const ruta = (id: string) => `/api/comercios/${id}/cuenta-cobro`;
const cargar = async (id: string, valor: string, cambios: object = {}, quien = 'ana') =>
  pedir('PUT', ruta(id), pase(quien), { tipo: 'alias', valor, es_del_titular: true, codigo: await codigo(quien), ...cambios });
const viva = (id: string) =>
  prisma.comercio_cuentas_cobro.findFirstOrThrow({ where: { activo_id: id, estado: { in: ['por_comprobar', 'comprobada'] } }, orderBy: { creada_en: 'desc' } });
async function decidir(id: string, accion: string, cambios: object = {}, token = MOD): Promise<Respuesta> {
  const c = await viva(id);
  const t = await prisma.comercio_titulares.findUniqueOrThrow({ where: { id: c.titular_id } });
  const entro = new Date(Math.max(c.creada_en.getTime(), t.comprobado_en?.getTime() ?? 0));
  return pedir('POST', `/api/gestion/cuentas-cobro/${c.id}/decision`, token, { accion, entro: entro.toISOString(), sin_relacion: true, ...cambios });
}
async function conCuenta(valor: string): Promise<string> {
  const id = await comercio();
  expect((await cargar(id, valor)).status).toBe(201);
  expect((await decidir(id, 'coincide')).status).toBe(200);
  return id;
}
const seVe = async (id: string) => (await cuentaVisible(id))?.valor ?? null;
/** Como si el cambio se hubiera pedido hace `ms`: corre las dos fechas de la nueva. */
async function correr(id: string, ms: number): Promise<void> {
  const c = await viva(id);
  await prisma.comercio_cuentas_cobro.update({ where: { id: c.id }, data: { visible_desde: new Date((c.visible_desde as Date).getTime() - ms) } });
}
const avisosDe = async (nombre: string, id: string): Promise<string[]> =>
  (await prisma.avisos_propios.findMany({ where: { usuario_id: cuenta(nombre), objeto_id: id }, orderBy: [{ creado_en: 'asc' }, { id: 'asc' }] })).map((a: { clase: string }) => a.clase);

describe('el CBU, el alias y el enlace', () => {
  const con = (cambios: object) => CuentaCobroSchema.safeParse({ tipo: 'alias', valor: 'pan.de.ana', es_del_titular: true, codigo: '123456', ...cambios }).success;
  it('se controlan antes de guardarlos', () => {
    expect(cbuValido(CBU)).toBe(true);
    // Cada cifra cuenta: cambiar cualquiera lo invalida.
    for (let i = 0; i < 22; i += 1) {
      const mal = CBU.slice(0, i) + String((Number(CBU[i]) + 1) % 10) + CBU.slice(i + 1);
      expect(cbuValido(mal), String(i)).toBe(false);
    }
    expect(cbuValido('0'.repeat(22))).toBe(false);
    expect(con({})).toBe(true);
    expect(con({ valor: 'Pan.De.ANA' })).toBe(true);
    expect(con({ tipo: 'cbu', valor: '28505909 40090418135201' })).toBe(true);
    for (const mal of [
      { valor: 'corto' }, { valor: 'con_guion_bajo' }, { valor: 'a'.repeat(21) }, { tipo: 'cbu' }, { es_del_titular: false }, { codigo: undefined }, { otra: 1 },
      // Todavía no hay ningún medio con enlace.
      { enlace_pago: 'https://link.mercadopago.com.ar/ana' }, { enlace_pago: 'javascript:alert(1)' },
    ]) expect(con(mal), JSON.stringify(mal)).toBe(false);
  });
});

describe.skipIf(!dbUp)('la cuenta para cobrar', () => {
  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const nombre of ['ana', 'beto', 'mod', 'sinpaso', 'roba']) {
      await prisma.usuarios.create({ data: { id: cuenta(nombre), email: `${cuenta(nombre)}@example.test`, password_hash: 'x', rol: nombre === 'mod' ? 'moderador' : 'ciudadano' } });
      if (nombre !== 'sinpaso') await prisma.segundo_paso.create({ data: { usuario_id: cuenta(nombre), clave_cifrada: cifrar(CLAVE, cuenta(nombre)), activo_en: new Date() } });
    }
  });
  afterAll(async () => {
    await prisma.activos.deleteMany({ where: { id: { in: comercios } } });
    await prisma.accesos_a_datos.deleteMany({ where: { usuario_id: { startsWith: marca } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    server.closeAllConnections();
    await new Promise((listo) => server.close(listo));
  });

  it('la primera se ve cuando se comprueba, sin esperar 24 horas', async () => {
    const id = await comercio();
    expect((await pedir('GET', ruta(id), ANA)).body.data).toEqual({ cuenta: null, cambio: null, se_muestra: false, ultima: null });
    const r = await cargar(id, 'Pan.De.Ana');
    expect(r.status, JSON.stringify(r.body)).toBe(201);
    expect(r.body.data).toEqual({ estado: 'por_comprobar', visible_desde: null });
    expect(await seVe(id)).toBeNull();
    expect((await decidir(id, 'coincide')).status).toBe(200);
    expect(await cuentaVisible(id)).toEqual({ tipo: 'alias', valor: 'pan.de.ana', a_nombre_de: DATOS.nombre_legal, enlace_pago: null });
    expect((await pedir('GET', ruta(id), ANA)).body.data).toMatchObject({ cuenta: { valor: 'pan.de.ana', estado: 'comprobada' }, cambio: null, se_muestra: true });
    expect(await avisosDe('ana', id)).toEqual(['cuenta_coincide']);
  });

  it('un cambio no se ve a las 23:59 y sí a las 24:00, comprobado; mientras tanto no se ve ninguna', async () => {
    const id = await conCuenta('pan.vieja');
    const r = await cargar(id, 'pan.nueva');
    const falta = Date.parse(r.body.data.visible_desde) - Date.now();
    expect(falta).toBeGreaterThan(24 * HORA - 10_000);
    expect(falta).toBeLessThanOrEqual(24 * HORA);
    expect(await seVe(id)).toBeNull();
    expect((await decidir(id, 'coincide')).status).toBe(200);
    expect(await seVe(id)).toBeNull();

    const desde = ((await viva(id)).visible_desde as Date).getTime();
    const reloj = vi.spyOn(Date, 'now');
    try {
      reloj.mockReturnValue(desde - 60_000);
      expect(await seVe(id)).toBeNull();
      reloj.mockReturnValue(desde);
      expect(await seVe(id)).toBe('pan.nueva');
    } finally {
      reloj.mockRestore();
    }
    expect(await avisosDe('ana', id)).toEqual(['cuenta_coincide', 'cuenta_cambiada', 'cuenta_coincide']);
  });

  it('reemplazar la primera antes de que se compruebe también avisa', async () => {
    const id = await comercio();
    await cargar(id, 'pan.de.ana');
    expect(await avisosDe('ana', id)).toEqual([]);
    expect((await cargar(id, 'pan.otra')).body.data.visible_desde).toBeNull();
    expect(await avisosDe('ana', id)).toEqual(['cuenta_cambiada']);
    expect(await prisma.comercio_cuentas_cobro.count({ where: { activo_id: id, valor: { not: null } } })).toBe(1);
  });

  it('pasadas las 24 horas sin comprobar, tampoco se ve', async () => {
    const id = await conCuenta('pan.vieja');
    await cargar(id, 'pan.nueva');
    await correr(id, 25 * HORA);
    expect(await seVe(id)).toBeNull();
  });

  it('una sin comprobar no reemplaza a la de antes aunque pasen las 24 horas', async () => {
    const id = await conCuenta('pan.vieja');
    await cargar(id, 'pan.ladron');
    await correr(id, 30 * HORA);
    expect((await pedir('GET', ruta(id), ANA)).body.data).toMatchObject({ cuenta: { valor: 'pan.vieja' }, cambio: { valor: 'pan.ladron' } });
    await cargar(id, 'pan.tercera');
    const vivas = await prisma.comercio_cuentas_cobro.findMany({ where: { activo_id: id, valor: { not: null } }, orderBy: { creada_en: 'asc' } });
    expect(vivas.map((c: { valor: string }) => c.valor)).toEqual(['pan.vieja', 'pan.tercera']);
    await correr(id, 30 * HORA);
    expect((await pedir('POST', ruta(id) + '/frenar', ANA, { no_fui_yo: false })).status).toBe(200);
    expect(await seVe(id)).toBe('pan.vieja');
  });

  it('si el titular cambió de nombre después de abrir los datos, esa comparación no vale', async () => {
    const id = await comercio();
    await cargar(id, 'pan.de.ana');
    const c = await viva(id);
    const datos = () => pedir('GET', `/api/gestion/cuentas-cobro/${c.id}/datos`, MOD);
    const coincide = (entro: string) => pedir('POST', `/api/gestion/cuentas-cobro/${c.id}/decision`, MOD, { accion: 'coincide', entro, sin_relacion: true });
    const abierto = (await datos()).body.data.entro;
    await pedir('PATCH', `/api/comercios/${id}/datos-legales`, ANA, { nombre_legal: 'Otra Persona' });
    const t = await prisma.comercio_titulares.findFirstOrThrow({ where: { activo_id: id } });
    await pedir('POST', `/api/gestion/titulares/${t.id}/decision`, MOD, { accion: 'comprobar', entro: (t.por_revisar_desde as Date).toISOString(), sin_relacion: true, ...VISTO });
    expect((await coincide(abierto)).status).toBe(409);
    expect(await seVe(id)).toBeNull();
    expect((await coincide((await datos()).body.data.entro)).status).toBe(200);
  });

  it('frenar deja la de antes y cierra las sesiones; arrepentirse no las cierra', async () => {
    const id = await comercio('roba');
    // Con el número de sesión, como el pase que da la entrada.
    const ROBA = signToken({ id: cuenta('roba'), rol: 'ciudadano', ses: 1 });
    await cargar(id, 'pan.vieja', {}, 'roba');
    await decidir(id, 'coincide');
    await cargar(id, 'pan.ladron', {}, 'roba');
    expect((await pedir('GET', ruta(id), ROBA)).body.data).toMatchObject({ cuenta: { valor: 'pan.vieja' }, cambio: { valor: 'pan.ladron' }, se_muestra: false });
    expect((await pedir('POST', ruta(id) + '/frenar', ROBA, { no_fui_yo: false })).body.data).toEqual({ frenada: true, sesiones_cerradas: false });
    expect(await seVe(id)).toBe('pan.vieja');
    expect((await pedir('POST', ruta(id) + '/frenar', ROBA, { no_fui_yo: true })).status).toBe(409);

    await cargar(id, 'pan.ladron', {}, 'roba');
    await prisma.sesiones.create({ data: { usuario_id: cuenta('roba'), huella: marca, rol: 'ciudadano', session_epoch: 1, creada_en: new Date(), vence_en: new Date(Date.now() + HORA) } });
    expect((await pedir('POST', ruta(id) + '/frenar', ROBA, { no_fui_yo: true })).body.data.sesiones_cerradas).toBe(true);
    expect(await seVe(id)).toBe('pan.vieja');
    expect(await prisma.sesiones.count({ where: { usuario_id: cuenta('roba') } })).toBe(0);
    expect((await pedir('GET', ruta(id), ROBA)).status).toBe(401);
    expect(await prisma.comercio_cuentas_cobro.count({ where: { activo_id: id, estado: 'frenada', valor: null } })).toBe(2);
  });

  it('una que no coincide no se ve, se borra y vuelve la de antes', async () => {
    const id = await conCuenta('pan.vieja');
    await cargar(id, 'pan.ajena');
    expect((await decidir(id, 'no_coincide')).status).toBe(200);
    expect(await seVe(id)).toBe('pan.vieja');
    expect((await pedir('GET', ruta(id), ANA)).body.data).toMatchObject({ cambio: null, ultima: 'no_coincide' });
    expect(await avisosDe('ana', id)).toContain('cuenta_no_coincide');
  });

  it('quitarla y cargar otra no saltea las 24 horas', async () => {
    const id = await conCuenta('pan.vieja');
    expect((await pedir('DELETE', ruta(id), ANA, { codigo: await codigo('ana') })).status).toBe(200);
    expect(await seVe(id)).toBeNull();
    expect((await pedir('DELETE', ruta(id), ANA, { codigo: await codigo('ana') })).status).toBe(409);
    expect((await cargar(id, 'pan.otra')).body.data.visible_desde).not.toBeNull();
    await decidir(id, 'coincide');
    expect(await seVe(id)).toBeNull();
    expect(await avisosDe('ana', id)).toEqual(['cuenta_coincide', 'cuenta_cambiada', 'cuenta_cambiada', 'cuenta_coincide']);
  });

  it('dos cambios seguidos: vale el último, con sus propias 24 horas', async () => {
    const id = await conCuenta('pan.vieja');
    await cargar(id, 'pan.uno');
    await correr(id, 23 * HORA);
    await cargar(id, 'pan.dos');
    await correr(id, 2 * HORA);
    await decidir(id, 'coincide');
    expect(await seVe(id)).toBeNull();
    expect(await prisma.comercio_cuentas_cobro.count({ where: { activo_id: id, valor: { not: null } } })).toBe(2);
    await pedir('POST', ruta(id) + '/frenar', ANA, { no_fui_yo: false });
    expect(await seVe(id)).toBe('pan.vieja');
  });

  it('dos pedidos a la vez dejan un solo cambio', async () => {
    const id = await conCuenta('pan.vieja');
    const uno = await codigo('ana');
    const cuerpo = (valor: string) => ({ tipo: 'alias', valor, es_del_titular: true, codigo: uno });
    const r = await Promise.all(['pan.uno', 'pan.dos'].map((v) => pedir('PUT', ruta(id), ANA, cuerpo(v))));
    // El mismo código no sirve dos veces.
    expect(r.map((x) => x.status).sort()).toEqual([201, 403]);
    const c = await viva(id);
    const decision = { accion: 'coincide', entro: c.creada_en.toISOString(), sin_relacion: true };
    const d = await Promise.all([1, 2].map(() => pedir('POST', `/api/gestion/cuentas-cobro/${c.id}/decision`, MOD, decision)));
    expect(d.map((x) => x.status).sort()).toEqual([200, 409]);
  });

  it('sin el código, o con uno malo, no cambia nada', async () => {
    const id = await comercio();
    const bueno = await codigo('ana');
    const malo = bueno === '000000' ? '111111' : '000000';
    expect((await cargar(id, 'pan.de.ana', { codigo: malo })).status).toBe(403);
    expect((await cargar(id, 'pan.de.ana', { codigo: undefined })).status).toBe(400);
    const sin = await comercio('sinpaso');
    const r = await pedir('PUT', ruta(sin), pase('sinpaso'), { tipo: 'alias', valor: 'pan.sin.paso', es_del_titular: true, codigo: '123456' });
    expect([r.status, r.body.codigo]).toEqual([409, 'segundo_paso']);
    expect(await prisma.comercio_cuentas_cobro.count({ where: { activo_id: { in: [id, sin] } } })).toBe(0);
  });

  it('para otra cuenta es como si no existiera, y no gasta su código', async () => {
    const id = await conCuenta('pan.de.ana');
    const c = await codigo('beto');
    const ajeno = [
      pedir('GET', ruta(id), BETO),
      pedir('PUT', ruta(id), BETO, { tipo: 'alias', valor: 'pan.de.beto', es_del_titular: true, codigo: c }),
      pedir('POST', ruta(id) + '/frenar', BETO, { no_fui_yo: true }),
      pedir('DELETE', ruta(id), BETO, { codigo: c }),
    ];
    for (const r of await Promise.all(ajeno)) expect([r.status, r.body.error]).toEqual([404, 'comercio no encontrado']);
    expect((await pedir('GET', ruta(id), null)).status).toBe(401);
    expect((await prisma.segundo_paso.findUniqueOrThrow({ where: { usuario_id: cuenta('beto') } })).ultimo_intervalo).toBe(0);
    expect((await pedir('GET', '/api/gestion/cuentas-cobro', ANA)).status).toBe(403);
  });

  it('con otro nombre o CUIT se comprueba de nuevo, y no se decide mientras falte el titular', async () => {
    const id = await conCuenta('pan.de.ana');
    expect((await pedir('PATCH', `/api/comercios/${id}/datos-legales`, ANA, { domicilio: 'Otra calle 1234, Jáchal' })).status).toBe(200);
    expect(await seVe(id)).toBe('pan.de.ana');
    expect((await pedir('PATCH', `/api/comercios/${id}/datos-legales`, ANA, { nombre_legal: 'Ana Zeballos' })).status).toBe(200);
    expect(await seVe(id)).toBeNull();
    expect((await decidir(id, 'coincide')).status).toBe(409);
    const t = await prisma.comercio_titulares.findFirstOrThrow({ where: { activo_id: id } });
    const r = await pedir('POST', `/api/gestion/titulares/${t.id}/decision`, MOD, { accion: 'comprobar', entro: (t.por_revisar_desde as Date).toISOString(), sin_relacion: true, ...VISTO });
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(await seVe(id)).toBeNull();
    expect((await decidir(id, 'coincide')).status).toBe(200);
    // La cuenta es la misma: no espera 24 horas.
    expect((await cuentaVisible(id))?.a_nombre_de).toBe('Ana Zeballos');
  });

  it('si cambia el titular, la cuenta se borra y cada persona recibe su aviso', async () => {
    const id = await conCuenta('pan.de.ana');
    await cargar(id, 'pan.nueva');
    const t = await prisma.comercio_titulares.create({ data: { activo_id: id, usuario_id: cuenta('beto'), estado: 'reclamado', metodo: 'cuit', ...DATOS, por_revisar_desde: new Date() } });
    const r = await pedir('POST', `/api/gestion/titulares/${t.id}/decision`, MOD, { accion: 'comprobar', entro: (t.por_revisar_desde as Date).toISOString(), sin_relacion: true, ...VISTO, motivo: 'El comercio cambió de manos.' });
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(await seVe(id)).toBeNull();
    expect(await prisma.comercio_cuentas_cobro.count({ where: { activo_id: id, valor: { not: null } } })).toBe(0);
    expect((await pedir('GET', ruta(id), ANA)).status).toBe(404);
    expect((await pedir('GET', ruta(id), BETO)).body.data.cuenta).toBeNull();
    expect(await avisosDe('beto', id)).toEqual(['titular_comprobado']);
    expect(await avisosDe('ana', id)).toContain('titular_terminado');
    // A quien ya no es titular, el aviso le llega sin el nombre ni el enlace.
    const lista = (await pedir('GET', '/api/me/avisos', ANA)).body.data;
    expect(lista[0]).toMatchObject({ clase: 'titular_terminado', sobre: null, pantalla: null, objeto_id: null });
    expect((await pedir('GET', '/api/me/avisos', BETO)).body.data[0]).toMatchObject({ sobre: `${marca} panadería`, pantalla: 'mi-comercio', objeto_id: id });
  });

  it('moderación: la lista no trae datos, abrirlos queda anotado y lo propio se dice', async () => {
    const id = await comercio();
    await cargar(id, CBU, { tipo: 'cbu' });
    const c = await viva(id);
    let pagina = 1;
    let mia: object | undefined;
    for (;;) {
      const r = await pedir('GET', `/api/gestion/cuentas-cobro?pagina=${pagina}`, MOD);
      expect(JSON.stringify(r.body)).not.toMatch(new RegExp([CBU, DATOS.cuit, 'Quiroga', cuenta('ana')].join('|')));
      mia = r.body.data.find((f: { cuenta_id: string }) => f.cuenta_id === c.id);
      if (mia !== undefined || r.body.data.length === 0) break;
      pagina += 1;
    }
    expect(mia).toMatchObject({ comercio_id: id, propio: false });
    const datos = await pedir('GET', `/api/gestion/cuentas-cobro/${c.id}/datos`, MOD);
    expect(datos.body.data).toMatchObject({ nombre_legal: DATOS.nombre_legal, cuit: DATOS.cuit, valor: CBU });
    expect(await prisma.accesos_a_datos.count({ where: { objeto_id: c.id, usuario_id: cuenta('mod') } })).toBe(1);

    expect((await decidir(id, 'coincide', { entro: new Date(0).toISOString() })).status).toBe(409);
    expect((await decidir(id, 'coincide', { sin_relacion: undefined, propio: true, motivo: 'Es mi propio comercio.' })).status).toBe(400);
    await prisma.comercio_titulares.create({ data: { activo_id: id, usuario_id: cuenta('mod'), estado: 'desistido', metodo: 'cuit' } });
    expect((await decidir(id, 'coincide')).status).toBe(400);
    expect((await decidir(id, 'coincide', { sin_relacion: undefined, propio: true })).status).toBe(400);
    expect((await decidir(id, 'coincide', { sin_relacion: undefined, propio: true, motivo: 'Es mi propio comercio.' })).status).toBe(200);
  });

  it('el alias y el CBU no salen por ningún otro lado', async () => {
    const errores = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const id = await conCuenta('alias.secreto.ana');
    await cargar(id, CBU, { tipo: 'cbu' });
    await cargar(id, CBU.replace(/1$/, '2'), { tipo: 'cbu' });
    const registro = JSON.stringify(errores.mock.calls);
    errores.mockRestore();
    const sellos = await prisma.events_raw.findMany({ where: { payload: { path: ['comercio_id'], equals: id } } });
    expect(sellos.map((s: { payload: { accion: string } }) => s.payload.accion).sort()).toEqual(['cambiada', 'cargada', 'comprobada']);
    const publico = await Promise.all(
      [`/api/comercios/${id}`, `/api/comercios/${id}/historial`, '/api/comercios?nodo=jachal', `/api/comercios/${id}/quien-vende`, '/api/sellos?type=comercio.cuenta_cobro', '/api/sellos?limit=200'].map((r) => pedir('GET', r, null)),
    );
    const avisos = await prisma.avisos_propios.findMany({ where: { objeto_id: id } });
    for (const texto of [JSON.stringify(sellos), JSON.stringify(publico), JSON.stringify(avisos), registro]) {
      expect(texto).not.toContain('alias.secreto');
      expect(texto).not.toContain(CBU.slice(0, 12));
    }
    expect(publico[4].body.data ?? []).toEqual([]);
    // Una mal escrita tampoco vuelve en el error.
    const mal = await pedir('PUT', ruta(id), ANA, { tipo: 'cbu', valor: '1234567890123456789012', es_del_titular: true, codigo: '123456' });
    expect(mal.status).toBe(400);
    expect(JSON.stringify(mal.body)).not.toContain('1234567890');
    // Quien es dueño de la cuenta la tiene en su copia de datos.
    const copia = (await pedir('GET', '/api/me/export', ANA)).body.data;
    expect(copia.cuentas_para_cobrar.some((c: { valor: string | null }) => c.valor === CBU)).toBe(true);
    expect(copia.avisos.length).toBeGreaterThan(0);
  });
});

describe.skipIf(!dbUp)('los avisos de adentro', () => {
  const aviso = (nombre: string, hecho: string, creado_en = new Date(), clase = 'cuenta_coincide') =>
    prisma.avisos_propios.create({ data: { usuario_id: cuenta(nombre), clase, objeto_tipo: 'comercio', objeto_id: 'no-existe', hecho, creado_en } });

  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const n of ['lee', 'otra']) await prisma.usuarios.create({ data: { id: cuenta(n), email: `${cuenta(n)}@example.test`, password_hash: 'x' } });
  });
  afterAll(async () => {
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    server.closeAllConnections();
    await new Promise((listo) => server.close(listo));
  });

  it('un reintento no avisa dos veces, y sin el hecho no hay aviso', async () => {
    const { avisar } = await import('./lib/avisar.js');
    const a = { para: [cuenta('otra'), cuenta('otra'), null], clase: 'cuenta_coincide' as const, objeto: { tipo: 'comercio' as const, id: 'x' } };
    for (let i = 0; i < 2; i += 1) await prisma.$transaction((tx: any) => avisar(tx, { ...a, hecho: 'uno' }));
    const falla = prisma.$transaction(async (tx: any) => {
      await avisar(tx, { ...a, hecho: 'dos' });
      throw new Error('no se guardó');
    });
    await expect(falla).rejects.toThrow('no se guardó');
    expect(await prisma.avisos_propios.count({ where: { usuario_id: cuenta('otra') } })).toBe(1);
  });

  it('se leen de a 30, lo más nuevo primero, sin los de más de 90 días', async () => {
    const LEE = pase('lee');
    const ahora = Date.now();
    for (let i = 0; i < 32; i += 1) await aviso('lee', `h${i}`, new Date(ahora - i * 1000));
    await aviso('lee', 'viejo', new Date(ahora - 91 * 24 * HORA));
    const una = (await pedir('GET', '/api/me/avisos?grupo=mercado', LEE)).body;
    expect([una.data.length, una.hay_mas, una.nuevos]).toEqual([30, true, 32]);
    expect(una.data[0]).toMatchObject({ frase: AVISOS.cuenta_coincide.frase, te_toca: false, visto: false, sobre: null });
    const dos = (await pedir('GET', `/api/me/avisos?antes=${una.data[29].id}`, LEE)).body;
    expect([dos.data.length, dos.hay_mas]).toEqual([2, false]);
    expect((await pedir('GET', '/api/me/avisos?grupo=nada', LEE)).status).toBe(400);

    // Uno que entra después de lo que se ve no queda visto.
    const { id } = await aviso('lee', 'nuevo', new Date(ahora + 1000));
    expect((await pedir('POST', '/api/me/avisos/vistos', LEE, { hasta: una.data[0].creado_en })).body.data).toEqual({ vistos: 32 });
    expect((await pedir('GET', '/api/me/avisos/nuevos', LEE)).body.data).toEqual({ nuevos: 1 });
    const OTRA = pase('otra');
    expect((await pedir('POST', `/api/me/avisos/${id}/visto`, OTRA)).status).toBe(404);
    expect((await pedir('GET', `/api/me/avisos?antes=${id}`, OTRA)).status).toBe(404);
    expect((await pedir('POST', `/api/me/avisos/${id}/visto`, LEE)).status).toBe(200);
    expect((await pedir('GET', '/api/me/avisos/nuevos', LEE)).body.data).toEqual({ nuevos: 0 });
  });

  it('lo que hace perder un plazo no se apaga', async () => {
    const LEE = pase('lee');
    const r = '/api/me/avisos/preferencias';
    expect((await pedir('GET', r, LEE)).body.data).toEqual([{ grupo: 'mercado', nombre: 'Mis pedidos y mi comercio', prendido: true, se_apaga: false }, { grupo: 'avisados', nombre: 'Lo que avisé que está mal', prendido: true, se_apaga: true }, { grupo: 'murales', nombre: 'Murales', prendido: true, se_apaga: true }]);
    expect((await pedir('PUT', r, LEE, { grupo: 'mercado', prendido: false })).status).toBe(400);
    expect((await pedir('PUT', r, LEE, { grupo: 'mercado', prendido: true })).status).toBe(200);
    for (const a of Object.values(AVISOS)) if (a.te_toca) expect(a.se_apaga).toBe(false);
  });

  it('el catálogo cabe en la pantalla y no promete datos', () => {
    for (const a of Object.values(AVISOS)) {
      expect(a.frase.length).toBeLessThanOrEqual(80);
      expect(a.frase).not.toMatch(/[{}$]/);
    }
  });
});
