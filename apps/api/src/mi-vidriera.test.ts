import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// 5.8, parte E: la vidriera. Hasta 3 ofertas a la vista, el toldo y una frase de 7 días.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-mi-vidriera-mas-de-32-caracteres';
process.env.SEGUNDO_PASO_KEY = Buffer.alloc(32, 7).toString('base64');
process.env.TRUST_PROXY = '1';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { cifrar, codigoDe, intervaloDe } = await import('./lib/segundoPaso.js');
const { seudonimo } = await import('./nucleo/index.js');
const { redisCommand } = await import('@delocalsoy/redis');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `miv-${Date.now()}`;
const cuenta = (nombre: string) => `${marca}-${nombre}`;
const pase = (nombre: string) => signToken({ id: cuenta(nombre), rol: 'ciudadano' });
const ANA = pase('ana');
const BETO = pase('beto');
const SEVA = pase('seva');
const CLAVE = Buffer.alloc(20, 3);
let server: Server;
let base = '';
let ip = 0;
const comercios: string[] = [];

type Respuesta = { status: number; body: any; cache: string | null; texto: string };
async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown): Promise<Respuesta> {
  const res = await fetch(base + ruta, {
    method: metodo,
    // Cada pedido desde otra conexión: acá no se prueba el límite por conexión.
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.10.${Math.floor(++ip / 250)}.${ip % 250}`, ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  const texto = await res.text();
  return { status: res.status, body: JSON.parse(texto || 'null'), cache: res.headers.get('cache-control'), texto };
}
async function codigo(nombre = 'ana'): Promise<string> {
  await prisma.segundo_paso.update({ where: { usuario_id: cuenta(nombre) }, data: { ultimo_intervalo: 0 } });
  for (const clave of ['segundo-paso:', 'dejar-comercio:']) await redisCommand(['DEL', 'rl:auth:' + clave + cuenta(nombre)]).catch(() => null);
  return codigoDe(CLAVE, intervaloDe(Date.now()));
}
async function comercio(cambios: object = {}): Promise<{ id: string; titular: string }> {
  const fila = await prisma.activos.create({
    data: {
      tipo: 'local', titulo: `${marca} mercería`, nodo_key: 'jachal', estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
      comercio_ficha: { create: { rubro_id: 'local_production.crafts', atributos: {}, habilitacion: {}, titularidad: { estado: 'verificada' } } },
      titulares: {
        create: {
          usuario_id: cuenta('ana'), estado: 'comprobado', metodo: 'cuit', comprobado_en: new Date(), ok_cuit: true, ok_comercio: true, ok_persona: true, persona_como: 'visita',
          nombre_legal: 'Ana Quiroga Zeballos', cuit: '27281234566', domicilio: 'Barrio Los Tamarindos, casa 14', correo_atencion: 'ana@example.test',
        },
      },
      ...cambios,
    },
    include: { titulares: true },
  });
  comercios.push(fila.id);
  return { id: fila.id, titular: fila.titulares[0].id };
}
const camino = (id: string) => `/api/comercios/${id}/vidriera`;
const BASE = { destacadas: [] as string[], toldo: 'verde', frase: null as string | null };
const poner = (id: string, cambio: object = {}, quien: string | null = ANA) => pedir('PUT', camino(id), quien, { ...BASE, ...cambio });
const publica = async (id: string) => (await pedir('GET', `/api/comercios/${id}`, null)).body.data.vidriera;
const enLaLista = async (id: string) => (await pedir('GET', '/api/comercios?nodo=jachal', null)).body.data.find((c: { id: string }) => c.id === id).vidriera;
const sellosDe = (desde: Date, type?: string) => prisma.events_raw.findMany({ where: { occurred_at: { gte: desde }, ...(type === undefined ? {} : { type }) }, orderBy: { occurred_at: 'asc' } });
const oferta = (activo_id: string, titular: string, cambios: object = {}) =>
  prisma.productos.create({
    data: {
      activo_id, slug: `of-${Math.random().toString(36).slice(2)}`, nombre: 'Manta de lana', temporada_meses: [], estado: 'aprobado', created_by_hash: seudonimo(cuenta('ana')), tipo: 'producto', unidad: 'unidad', condicion: 'nuevo',
      precio_centavos: 900_000, precio_sin_impuestos_centavos: 743_800, arrepentimiento: 'tiene', formas: ['en_el_local'], hoy: 'disponible', hoy_confirmado_en: new Date(), a_cargo_de: titular, ...cambios,
    },
  });

const MODERA = signToken({ id: cuenta('mode'), rol: 'moderador' });
const avisarDe = (id: string, quien: string) => pedir('POST', '/api/avisos-de-contenido', quien, { objeto_tipo: 'comercio', objeto_id: id, que_tiene: 'datos_de_persona' });
/** Lo que se le oculta a la gente con un aviso nuevo. El tope por cuenta y por día no es lo que se prueba acá. */
const seOculta = async (id: string): Promise<boolean> => {
  await prisma.avisos_de_contenido.updateMany({ where: { usuario_id: cuenta('beto') }, data: { usuario_id: null } });
  for (const clave of ['avisos-de-contenido:', 'vidriera:']) for (const q of ['ana', 'beto']) await redisCommand(['DEL', 'rl:auth:' + clave + cuenta(q)]).catch(() => null);
  const r = await avisarDe(id, BETO); expect(r.status, r.texto).toBe(201); return r.body.data.oculto;
};
const buscar = async (lista: string, es: (x: any) => boolean) => {
  const { total } = (await pedir('GET', lista, MODERA)).body;
  for (let p = 1; p <= Math.ceil(total / 10); p++) {
    const c = (await pedir('GET', `${lista}?pagina=${p}`, MODERA)).body.data.find(es);
    if (c !== undefined) return c;
  }
};
const casoDe = (id: string) => buscar('/api/gestion/avisos-de-contenido', (x) => x.objeto_id === id);
const decidir = (c: { id: string; visto: string }, accion: string) => pedir('POST', `/api/gestion/avisos-de-contenido/${c.id}/decision`, MODERA, { accion, visto: c.visto, motivo: 'Lo miramos y quedó decidido así.', sin_relacion: true });
const vencerLaFrase = (id: string) => prisma.comercio_vidrieras.update({ where: { activo_id: id }, data: { frase_hasta: new Date(Date.now() - 1000) } });
const laDescripcion = async (id: string) => (await prisma.activos.findUniqueOrThrow({ where: { id } })).descripcion;

describe.skipIf(!dbUp)('mi vidriera', () => {
  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const nombre of ['ana', 'beto', 'seva', 'mode']) {
      await prisma.usuarios.create({ data: { id: cuenta(nombre), email: `${cuenta(nombre)}@example.test`, password_hash: 'x', rol: 'ciudadano' } });
      await prisma.segundo_paso.create({ data: { usuario_id: cuenta(nombre), clave_cifrada: cifrar(CLAVE, cuenta(nombre)), activo_en: new Date() } });
    }
  });
  afterAll(async () => {
    await prisma.activos.deleteMany({ where: { id: { in: comercios } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    server.closeAllConnections();
    await new Promise((listo) => server.close(listo));
  });

  it('se ve al guardarla, en la ficha y en la lista, y solo la cambia su titular', async () => {
    const desde = new Date();
    const { id, titular } = await comercio();
    const [a, b] = [await oferta(id, titular), await oferta(id, titular, { nombre: 'Almohadón' })];
    expect(await publica(id)).toBeNull();
    expect((await pedir('GET', camino(id), ANA)).body.data).toMatchObject({ destacadas: [], toldo: 'amarillo', frase: null, para_elegir: [{ id: b.id }, { id: a.id }] });
    for (const [quien, estado] of [[BETO, 404], [null, 401]] as const) {
      expect((await poner(id, {}, quien)).status).toBe(estado);
      expect((await pedir('GET', camino(id), quien)).status).toBe(estado);
    }
    const r = await poner(id, { destacadas: [a.id, b.id], frase: '  Esta semana hay ponchos ' });
    expect([r.status, r.cache, r.body.data.frase]).toEqual([200, 'no-store', 'Esta semana hay ponchos']);
    const esperada = { toldo: 'verde', frase: 'Esta semana hay ponchos', destacadas: [{ id: a.id, nombre: 'Manta de lana', tipo: 'producto', precio_centavos: 900_000, unidad: 'unidad', sin_cargo: false, promocion: null, precio_antes_centavos: null }, { id: b.id, nombre: 'Almohadón', tipo: 'producto', precio_centavos: 900_000, unidad: 'unidad', sin_cargo: false, promocion: null, precio_antes_centavos: null }] };
    expect(await publica(id)).toEqual(esperada);
    expect(await enLaLista(id)).toEqual(esperada);
    // Guardar lo mismo no suma nada al historial, y el sello no dice qué escribió.
    await poner(id, { destacadas: [a.id, b.id], frase: 'Esta semana hay ponchos' });
    const sellos = (await sellosDe(desde, 'comercio.vidriera')).filter((s: { payload: unknown }) => (s.payload as { comercio_id: string }).comercio_id === id);
    expect(sellos.map((s: { payload: unknown }) => s.payload)).toEqual([{ comercio_id: id }]);
    expect((await pedir('GET', `/api/comercios/${id}/historial`, null)).body.data).toMatchObject([{ type: 'comercio.vidriera' }]);
  });

  it('no mueve al comercio en la lista', async () => {
    const primero = await comercio();
    const segundo = await comercio();
    const orden = async () => (await pedir('GET', '/api/comercios?nodo=jachal', null)).body.data.map((c: { id: string }) => c.id).filter((c: string) => [primero.id, segundo.id].includes(c));
    const antes = await orden();
    await poner(primero.id, { frase: 'Hay mantas' });
    expect(await orden()).toEqual(antes);
  });

  it('entran tres, de las propias y que se vean; la que se retira o termina sale sola', async () => {
    const { id, titular } = await comercio();
    const otro = await comercio();
    const ids: string[] = [];
    for (let i = 0; i < 4; i++) ids.push((await oferta(id, titular, { nombre: `Manta ${i}` })).id);
    expect((await poner(id, { destacadas: ids })).status).toBe(400);
    expect((await poner(id, { destacadas: [ids[0], ids[0]] })).status).toBe(400);
    const ajena = await oferta(otro.id, otro.titular);
    const pausada = await oferta(id, titular, { estado: 'pausado' });
    for (const mala of [ajena.id, pausada.id, 'no-existe']) {
      const r = await poner(id, { destacadas: [mala] });
      expect([r.status, r.body.codigo]).toEqual([409, 'no_se_ve']);
    }
    await poner(id, { destacadas: ids.slice(0, 3) });
    await prisma.productos.update({ where: { id: ids[0] }, data: { estado: 'archivado', retirada_en: new Date() } });
    await prisma.productos.update({ where: { id: ids[1] }, data: { vigencia_desde: new Date('2026-01-01'), vigencia_hasta: new Date('2026-01-31') } });
    expect((await publica(id)).destacadas.map((o: { id: string }) => o.id)).toEqual([ids[2]]);
    expect((await pedir('GET', camino(id), ANA)).body.data.destacadas).toEqual([ids[2]]);
  });

  it('la frase pasa el control y no se repite lo escrito', async () => {
    const { id } = await comercio();
    for (const [frase, codigo] of [['Llamame al 264 456-7890', 'texto'], ['Escribí a ana@example.test', 'texto'], ['Mirá www.mitienda.com.ar', 'texto'], ['Transferí a mi alias ponchos.lana', 'texto'], ['Pan sin TACC', 'texto'], ['Comprá y entrás en el sorteo', 'sorteo']]) {
      const r = await poner(id, { frase });
      expect([r.status, r.body.codigo], frase).toEqual([400, codigo]);
      expect(r.texto).not.toContain(frase);
    }
    expect((await poner(id, { frase: 'a'.repeat(81) })).status).toBe(400);
    expect((await poner(id, { toldo: 'rojo' })).status).toBe(400);
    expect(await publica(id)).toBeNull();
  });

  it('la frase se saca sola a los 7 días, y cambiar el toldo no le suma días', async () => {
    const { id } = await comercio();
    await poner(id, { frase: 'Hay facturas de membrillo' });
    const vence = (await prisma.comercio_vidrieras.findUniqueOrThrow({ where: { activo_id: id } })).frase_hasta!;
    expect(Math.round((vence.getTime() - Date.now()) / 86_400_000)).toBe(7);
    await poner(id, { frase: 'Hay facturas de membrillo', toldo: 'ladrillo' });
    expect((await prisma.comercio_vidrieras.findUniqueOrThrow({ where: { activo_id: id } })).frase_hasta).toEqual(vence);
    await prisma.comercio_vidrieras.update({ where: { activo_id: id }, data: { frase_hasta: new Date(Date.now() - 1000) } });
    expect(await publica(id)).toMatchObject({ toldo: 'ladrillo', frase: null });
    expect((await pedir('GET', camino(id), ANA)).body.data).toMatchObject({ frase: null, frase_hasta: null });
  });

  it('un aviso por datos de una persona la oculta, y la moderación la saca o la devuelve', async () => {
    const { id } = await comercio({ descripcion: 'Tejidos de Jáchal' });
    await poner(id, { frase: 'Preguntá por Juan de la esquina' });
    const avisar = (quien: string) => avisarDe(id, quien);
    expect((await avisar(BETO)).body.data.oculto).toBe(true);
    expect(await publica(id)).toMatchObject({ toldo: 'verde', frase: null });
    expect(await enLaLista(id)).toMatchObject({ frase: null });
    // Otro aviso no pierde la descripción guardada, y mientras tanto la frase no se cambia.
    await avisar(SEVA);
    expect((await prisma.casos_de_contenido.findFirstOrThrow({ where: { objeto_id: id } })).guardado).toBe('Tejidos de Jáchal');
    const espera = await poner(id, { frase: 'Otra' });
    expect([espera.status, espera.body.codigo]).toEqual([409, 'en_revision']);
    expect((await poner(id, { frase: 'Preguntá por Juan de la esquina', toldo: 'celeste' })).status).toBe(200);

    const caso = () => casoDe(id);
    const visto = await caso();
    expect([visto.descripcion, visto.frase, visto.categoria]).toEqual(['Tejidos de Jáchal', 'Preguntá por Juan de la esquina', null]);
    expect((await decidir(visto, 'dejar')).status).toBe(200);
    expect(await publica(id)).toMatchObject({ frase: 'Preguntá por Juan de la esquina' });
    // Ya la miró una persona: el mismo texto no se oculta otra vez, pero se puede sacar.
    expect((await avisar(BETO)).body.data.oculto).toBe(false);
    expect((await decidir(await caso(), 'sacar')).status).toBe(200);
    expect(await publica(id)).toMatchObject({ frase: null });
    const deNuevo = await poner(id, { frase: 'Preguntá por Juan de la esquina' });
    expect([deNuevo.status, deNuevo.body.codigo]).toEqual([403, 'la_saco_moderacion']);
    expect((await poner(id, { frase: 'Hay mantas' })).status).toBe(200);
  });

  it('de una frase que se sacó, el titular lee por qué, pide otra revisión y quien la contesta la ve', async () => {
    for (const descripcion of [null, 'Tejidos de Jáchal']) {
      const { id } = await comercio({ descripcion });
      await poner(id, { frase: 'Preguntá por Juan' });
      expect(await seOculta(id)).toBe(true);
      expect((await decidir(await casoDe(id), 'sacar')).status).toBe(200);
      const mia = async () => (await pedir('GET', '/api/me/decisiones', ANA)).body.data.find((d: { comercio_id: string }) => d.comercio_id === id);
      const d = await mia();
      expect(d).toMatchObject({ que: 'sacada', motivo: 'Lo miramos y quedó decidido así.' });
      const pedida = await pedir('POST', '/api/me/segundas-revisiones', ANA, { de: d.de, decision_id: d.decision_id, decidida_en: d.decidida_en, por_que: 'no_vieron', detalle: 'Juan es el nombre del local.' });
      expect(pedida.status).toBe(201);
      const r = await buscar('/api/gestion/segundas-revisiones', (x) => x.id === pedida.body.data.id);
      expect(r).toMatchObject({ descripcion, frase: 'Preguntá por Juan', se_puede_cambiar: true });
      const contestada = await pedir('POST', `/api/gestion/segundas-revisiones/${r.id}/decision`, MODERA, { resultado: 'cambio', visto: r.visto, motivo: 'Es el nombre del local.', sin_relacion: true });
      expect([contestada.status, contestada.body.error]).toEqual([200, undefined]);
      expect(await laDescripcion(id)).toBe(descripcion);
      // No vuelve sola, pero la puede escribir, y ya la miró una persona.
      expect(await publica(id)).toMatchObject({ frase: null });
      expect((await poner(id, { frase: 'Preguntá por Juan' })).status).toBe(200);
      expect(await seOculta(id)).toBe(false);
    }
  });

  it('si la frase se vence mientras la miran, el caso la sigue mostrando y no se puede volver a poner', async () => {
    const { id } = await comercio({ descripcion: 'Tejidos de Jáchal' });
    await poner(id, { frase: 'Preguntá por Juan' });
    await seOculta(id);
    await vencerLaFrase(id);
    const c = await casoDe(id);
    expect([c.descripcion, c.frase]).toEqual(['Tejidos de Jáchal', 'Preguntá por Juan']);
    await decidir(c, 'sacar');
    expect((await poner(id, { frase: 'Preguntá por Juan' })).body.codigo).toBe('la_saco_moderacion');
  });

  it('lo que una persona ya miró no se oculta otra vez porque cambie la frase', async () => {
    const { id } = await comercio({ descripcion: 'Tejidos de Jáchal' });
    await seOculta(id);
    await decidir(await casoDe(id), 'dejar');
    // Una frase nueva: se oculta sola, y la descripción sigue.
    await poner(id, { frase: 'Hay mantas' });
    expect(await seOculta(id)).toBe(true);
    expect([await laDescripcion(id), (await publica(id)).frase]).toEqual(['Tejidos de Jáchal', null]);
    expect((await pedir('GET', camino(id), ANA)).body.data).toMatchObject({ en_revision: true, frase_oculta: true });
    await decidir(await casoDe(id), 'dejar');
    expect((await publica(id)).frase).toBe('Hay mantas');
    expect(await seOculta(id)).toBe(false);
    await decidir(await casoDe(id), 'dejar');
    // Vencida no cuenta como un cambio.
    await vencerLaFrase(id);
    expect(await seOculta(id)).toBe(false);
    await decidir(await casoDe(id), 'dejar');
    // Y una descripción nueva se oculta sin llevarse la frase que ya se miró.
    await poner(id, { frase: 'Hay mantas' });
    await prisma.activos.update({ where: { id }, data: { descripcion: 'Preguntá por Juan' } });
    expect(await seOculta(id)).toBe(true);
    expect([await laDescripcion(id), (await publica(id)).frase]).toEqual([null, 'Hay mantas']);
  });

  it('un carácter que la base no guarda es un pedido inválido, y uno invisible no es una frase', async () => {
    const { id } = await comercio();
    for (const frase of ['Hay pan\0', 'Hay pan \uD83C']) expect((await poner(id, { frase })).status).toBe(400);
    expect((await poner(id, { frase: '\u200B' })).body.data.frase).toBeNull();
  });

  it('con el comercio frenado no entra un texto nuevo, pero se puede sacar el que está', async () => {
    const { id } = await comercio({ descripcion: 'Tejidos de Jáchal' });
    await poner(id, { frase: 'Hay mantas' });
    await prisma.frenos_pedidos.create({ data: { alcance: 'comercio', clave: id, activo_id: id, causa: 'engano', motivo: 'Lo estamos mirando.' } });
    const ficha = (descripcion: string) => pedir('PATCH', `/api/comercios/${id}`, ANA, { descripcion });
    for (const r of [await poner(id, { frase: 'Hay ponchos' }), await ficha('Otra cosa')]) expect([r.status, r.body.codigo]).toEqual([409, 'comercio_frenado']);
    expect((await poner(id, { frase: 'Hay mantas', toldo: 'celeste' })).status).toBe(200);
    expect((await poner(id, { frase: null })).status).toBe(200);
    expect((await ficha('')).status).toBe(200);
  });

  it('al dejar el comercio se borra', async () => {
    const { id } = await comercio();
    await poner(id, { frase: 'Hay mantas' });
    expect((await pedir('GET', '/api/me/export', ANA)).texto).toContain('Hay mantas');
    expect((await pedir('POST', `/api/comercios/${id}/dejar`, ANA, { codigo: await codigo() })).status).toBe(200);
    expect(await publica(id)).toBeNull();
    expect(await prisma.comercio_vidrieras.count({ where: { activo_id: id } })).toBe(0);
  });
});
