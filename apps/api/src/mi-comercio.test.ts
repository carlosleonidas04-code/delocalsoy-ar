import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// 5.8, parte D: la ficha, el teléfono, dejar de ser titular, el resumen y el
// historial. Los ataques 9, 12 a 14, 17 y 18 de la especificación.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-mi-comercio-mas-de-32-caracteres';
process.env.SEGUNDO_PASO_KEY = Buffer.alloc(32, 7).toString('base64');
process.env.TRUST_PROXY = '1';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { telefonoArgentino } = await import('@delocalsoy/contracts');
const { cifrar, codigoDe, intervaloDe } = await import('./lib/segundoPaso.js');
const { seudonimo } = await import('./nucleo/index.js');
const { decidirAviso } = await import('./lib/decidirAviso.js');
const { objetoDe } = await import('./lib/avisosDeContenido.js');
const { redisCommand } = await import('@delocalsoy/redis');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `mic-${Date.now()}`;
const cuenta = (nombre: string) => `${marca}-${nombre}`;
const pase = (nombre: string) => signToken({ id: cuenta(nombre), rol: 'ciudadano' });
const ANA = pase('ana');
const BETO = pase('beto');
const CLAVE = Buffer.alloc(20, 3);
const TEL = '2644567890';
const OTRO = '2645551234';
let server: Server;
let base = '';
let ip = 0;
const comercios: string[] = [];

type Respuesta = { status: number; body: any; cache: string | null; texto: string };
async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown): Promise<Respuesta> {
  const res = await fetch(base + ruta, {
    method: metodo,
    // Cada pedido desde otra conexión: acá no se prueba el límite por conexión.
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.9.${Math.floor(++ip / 250)}.${ip % 250}`, ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  const texto = await res.text();
  return { status: res.status, body: JSON.parse(texto || 'null'), cache: res.headers.get('cache-control'), texto };
}
async function codigo(nombre = 'ana'): Promise<string> {
  await prisma.segundo_paso.update({ where: { usuario_id: cuenta(nombre) }, data: { ultimo_intervalo: 0 } });
  for (const clave of ['segundo-paso:', 'contacto:', 'dejar-comercio:', 'escrituras:']) await redisCommand(['DEL', 'rl:auth:' + clave + cuenta(nombre)]).catch(() => null);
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
  return { id: fila.id, titular: fila.titulares[0]?.id };
}
const contacto = (id: string) => `/api/comercios/${id}/contacto`;
const ficha = (id: string, cuerpo: object, quien = ANA) => pedir('PATCH', `/api/comercios/${id}`, quien, cuerpo);
const cargar = async (id: string, cuerpo: object) => pedir('PUT', contacto(id), ANA, { codigo: await codigo(), ...cuerpo });
const whatsapp = async (id: string) => (await pedir('GET', `/api/comercios/${id}/quien-vende`, null)).body.data.whatsapp;
const sellosDe = (desde: Date, type?: string) => prisma.events_raw.findMany({ where: { occurred_at: { gte: desde }, ...(type === undefined ? {} : { type }) }, orderBy: { occurred_at: 'asc' } });
const oferta = (activo_id: string, titular: string, cambios: object = {}) =>
  prisma.productos.create({
    data: {
      activo_id, slug: `of-${Math.random().toString(36).slice(2)}`, nombre: 'Manta de lana', temporada_meses: [], estado: 'aprobado', created_by_hash: seudonimo(cuenta('ana')), tipo: 'producto', unidad: 'unidad', condicion: 'nuevo',
      precio_centavos: 900_000, precio_sin_impuestos_centavos: 743_800, arrepentimiento: 'tiene', formas: ['en_el_local'], hoy: 'disponible', hoy_confirmado_en: new Date(), a_cargo_de: titular, ...cambios,
    },
  });

it('un teléfono argentino, escrito como cada uno lo escribe', () => {
  for (const t of ['2644567890', '264 456-7890', '0264 4567890', '0264 15 456-7890', '264 15 4567890', '+54 9 264 456 7890', '54 264 4567890', '(0264) 4567890', '00542644567890']) expect(telefonoArgentino(t), t).toBe(TEL);
  expect(telefonoArgentino('02646 15 456789')).toBe('2646456789');
  expect(telefonoArgentino('011 15 4567 8901')).toBe('1145678901');
  for (const t of ['', '456-7890', '4567890123', '264456789', 'llamame al 2644567890', '264 45678901', '+1 202 555 0123', '264 456 7890 interno 2']) expect(telefonoArgentino(t), t).toBeNull();
});

describe.skipIf(!dbUp)('mi comercio', () => {
  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const nombre of ['ana', 'beto', 'seva', 'mira']) {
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

  it('el teléfono no se pone ni se cambia sin el código (ataque 12)', async () => {
    const { id } = await comercio();
    const sin = await pedir('PUT', contacto(id), ANA, { telefono: TEL, mostrar_whatsapp: true });
    expect([sin.status, sin.body.codigo]).toEqual([403, 'codigo']);
    await codigo();
    expect((await pedir('PUT', contacto(id), ANA, { telefono: TEL, codigo: '000000' })).status).toBe(403);
    expect((await pedir('PUT', contacto(id), BETO, { telefono: TEL, codigo: await codigo('beto') })).status).toBe(404);
    expect((await pedir('GET', contacto(id), BETO)).status).toBe(404);
    expect((await pedir('PUT', contacto(id), null, { telefono: TEL })).status).toBe(401);
    expect(await prisma.comercio_contacto.count({ where: { activo_id: id } })).toBe(0);
    const puesto = await cargar(id, { telefono: '0264 15 456-7890' });
    expect([puesto.status, puesto.body.data, puesto.cache]).toEqual([200, { telefono: TEL, mostrar_whatsapp: false }, 'no-store']);
    // Prenderlo también lo pide, y el número de antes sigue si alguien quiere poner otro.
    expect((await pedir('PUT', contacto(id), ANA, { mostrar_whatsapp: true })).status).toBe(403);
    expect((await pedir('PUT', contacto(id), ANA, { telefono: OTRO })).status).toBe(403);
    expect((await pedir('GET', contacto(id), ANA)).body.data).toEqual({ telefono: TEL, mostrar_whatsapp: false });
  });

  it('se ve solo en «Datos de quien vende» y deja de verse al apagarlo, sin código (ataques 13 y 14)', async () => {
    const desde = new Date();
    const { id, titular } = await comercio();
    const o = await oferta(id, titular);
    expect(await whatsapp(id)).toBeNull();
    await cargar(id, { telefono: TEL });
    expect(await whatsapp(id)).toBeNull();
    expect((await cargar(id, { mostrar_whatsapp: true })).status).toBe(200);
    const vende = await pedir('GET', `/api/comercios/${id}/quien-vende`, null);
    expect([vende.body.data.whatsapp, vende.cache]).toEqual([TEL, 'no-store']);
    await cargar(id, { telefono: OTRO });
    expect(await whatsapp(id)).toBe(OTRO);
    for (const ruta of [`/api/comercios/${id}`, '/api/comercios?nodo=jachal', `/api/comercios/${id}/historial`, '/api/productos?nodo=jachal', `/api/productos/${o.id}`, `/api/activos/${id}/productos`, '/api/activos?nodo=jachal', '/api/sellos?limit=200', '/api/sellos/tipos']) {
      const r = await pedir('GET', ruta, null);
      expect(r.status, ruta).toBe(200);
      for (const numero of [TEL, OTRO]) expect(r.texto, ruta).not.toContain(numero);
    }
    expect((await pedir('GET', '/api/sellos?type=comercio.contacto', null)).body.data).toEqual([]);
    const sellos = await sellosDe(desde, 'comercio.contacto');
    expect(sellos.map((s: { payload: unknown }) => s.payload)).toEqual([{ accion: 'telefono' }, { accion: 'whatsapp_si' }, { accion: 'telefono' }]);
    // El aviso llega por cada cambio de número, y no lo dice.
    const avisos = await prisma.avisos_propios.findMany({ where: { usuario_id: cuenta('ana'), objeto_id: id } });
    expect(avisos.map((a: { clase: string }) => a.clase)).toEqual(['telefono_cambiado', 'telefono_cambiado']);
    expect(JSON.stringify(avisos)).not.toContain(OTRO);
    // Con el comercio frenado no se manda a nadie a hablarle por afuera.
    const freno = await prisma.frenos_pedidos.create({ data: { alcance: 'comercio', clave: id, activo_id: id, causa: 'estafa', motivo: 'prueba', puesto_por: cuenta('beto') } as never }).catch(() => null);
    if (freno !== null) {
      expect(await whatsapp(id)).toBeNull();
      await prisma.frenos_pedidos.delete({ where: { id: freno.id } });
    }
    expect((await pedir('PUT', contacto(id), ANA, { mostrar_whatsapp: false })).status).toBe(200);
    expect(await whatsapp(id)).toBeNull();
  });

  it('sacar el teléfono apaga el WhatsApp; sin teléfono no se prende, y con envíos no se saca', async () => {
    const { id } = await comercio();
    expect((await cargar(id, { mostrar_whatsapp: true })).body.codigo).toBe('falta_telefono');
    const sin = await ficha(id, { atributos: { delivery: true } });
    expect([sin.status, sin.body.codigo]).toEqual([409, 'falta_telefono']);
    await cargar(id, { telefono: TEL, mostrar_whatsapp: true });
    expect((await ficha(id, { atributos: { delivery: true, pagos: ['transferencia'] } })).status).toBe(200);
    expect((await cargar(id, { telefono: null })).body.codigo).toBe('hace_envios');
    expect((await ficha(id, { atributos: { delivery: false, pagos: ['transferencia'] } })).status).toBe(200);
    expect((await pedir('PUT', contacto(id), ANA, { telefono: null })).status).toBe(403);
    expect((await cargar(id, { telefono: null })).body.data).toEqual({ telefono: null, mostrar_whatsapp: false });
    expect(await prisma.comercio_contacto.count({ where: { activo_id: id } })).toBe(0);
    for (const mal of [{}, { telefono: '456' }, { telefono: TEL, otra: 1 }, { mostrar_whatsapp: 'si' }]) {
      const r = await pedir('PUT', contacto(id), ANA, mal);
      expect(r.status, JSON.stringify(mal)).toBe(400);
    }
  });

  it('la ficha se guarda en el momento y pasa el control (ataques 9 y 17)', async () => {
    const desde = new Date();
    const { id } = await comercio();
    const r = await ficha(id, { descripcion: 'Lanas, hilos y botones.', horario: 'Lunes a sábado, 8 a 13 y 17 a 21', atributos: { venta_directa: true, pagos: ['qr', 'efectivo'], accesibilidad: 'no_tiene' } });
    expect(r.status).toBe(200);
    expect(r.body.data.campos).toEqual(['descripcion', 'horario', 'venta_directa', 'pagos', 'accesibilidad']);
    const publica = (await pedir('GET', `/api/comercios/${id}`, null)).body.data;
    expect([publica.descripcion, publica.operativa.horario, publica.atributos.accesibilidad]).toEqual(['Lanas, hilos y botones.', 'Lunes a sábado, 8 a 13 y 17 a 21', 'no_tiene']);
    for (const [texto, que] of [
      ['Pedidos al 264 456-7890', 'dato'], ['Seguinos en www.ejemplo.com', 'enlace'], ['Mi alias es lanas.de.ana', 'cuenta'], ['Vendemos armas de fuego', 'mirar'],
    ]) {
      for (const campo of que === 'mirar' ? ['descripcion'] : ['descripcion', 'horario']) {
        const no = await ficha(id, { [campo]: texto });
        expect([no.status, no.body.codigo], campo + ' ' + texto).toEqual([400, campo === 'horario' ? 'texto_horario' : 'texto']);
        expect(no.texto).not.toContain(texto);
      }
    }
    expect((await ficha(id, { descripcion: 'El que compra entra en el sorteo' })).body.codigo).toBe('sorteo');
    // Lo que cuenta el comercio nunca queda como comprobado.
    expect((await ficha(id, { atributos: { accesibilidad: 'verificada' } })).status).toBe(400);
    expect((await ficha(id, { descripcion: 'otra' }, BETO)).status).toBe(403);
    expect((await ficha(id, { descripcion: null, horario: '' })).body.data.campos).toEqual(['descripcion', 'horario']);
    const sellos = JSON.stringify((await sellosDe(desde, 'comercio.atributos_editados')).filter((s: { payload: any }) => s.payload.comercio_id === id));
    expect(sellos).not.toContain(seudonimo(cuenta('ana')));
    expect(sellos).not.toContain('botones');
  });

  it('una descripción que oculta o sacó la moderación no vuelve por acá', async () => {
    const { id } = await comercio({ descripcion: null });
    const caso = await prisma.casos_de_contenido.create({ data: { objeto_tipo: 'comercio', objeto_id: id, activo_id: id, estado: 'espera', oculto: true, guardado: 'Vive en la casa de al lado' } });
    expect((await ficha(id, { descripcion: 'Otra cosa' })).body.codigo).toBe('en_revision');
    expect((await ficha(id, { horario: 'De 8 a 12' })).status).toBe(200);
    await prisma.casos_de_contenido.update({ where: { id: caso.id }, data: { estado: 'cerrado', oculto: false, accion: 'sacar' } });
    expect((await ficha(id, { descripcion: 'Vive en la casa de al lado' })).status).toBe(403);
    expect((await ficha(id, { descripcion: 'Arreglamos ropa' })).status).toBe(200);
  });

  it('dejar de ser titular borra, apaga y retira; con la sesión abierta ya no se escribe (ataque 18)', async () => {
    const { id, titular } = await comercio();
    const visible = await oferta(id, titular);
    const espera = await oferta(id, titular, { estado: 'propuesto', frenos: { create: { causa: 'no_se_vende' } } });
    const pausada = await oferta(id, titular, { estado: 'pausado', frenos: { create: { causa: 'avisada', estado: 'pausada' } } });
    const caso = await prisma.casos_de_contenido.create({ data: { objeto_tipo: 'oferta', objeto_id: pausada.id, activo_id: id, estado: 'espera', oculto: true } });
    const rechazada = await oferta(id, titular, { estado: 'rechazado' });
    const promo = await prisma.promociones.create({ data: { producto_id: visible.id, forma: 'llevas_pagas', lleva: 3, paga: 2, desde: new Date(Date.now() - 2 * 86_400_000), hasta: new Date(Date.now() + 5 * 86_400_000) } });
    await prisma.comercio_cuentas_cobro.create({ data: { activo_id: id, titular_id: titular, tipo: 'alias', valor: 'lanas.de.ana', estado: 'comprobada', comprobada_en: new Date(), visible_desde: new Date() } });
    await cargar(id, { telefono: TEL, mostrar_whatsapp: true });
    const ruta = `/api/comercios/${id}/dejar`;
    expect((await pedir('POST', ruta, ANA, {})).status).toBe(400);
    await codigo();
    expect((await pedir('POST', ruta, ANA, { codigo: '000000' })).status).toBe(403);
    expect((await pedir('POST', ruta, BETO, { codigo: await codigo('beto') })).status).toBe(404);
    expect((await pedir('POST', ruta, ANA, { codigo: await codigo() })).status).toBe(200);

    expect((await prisma.comercio_titulares.findUniqueOrThrow({ where: { id: titular } })).estado).toBe('terminado');
    expect(await prisma.comercio_contacto.count({ where: { activo_id: id } })).toBe(0);
    expect(await prisma.comercio_cuentas_cobro.count({ where: { activo_id: id, valor: { not: null } } })).toBe(0);
    expect((await prisma.promociones.findUniqueOrThrow({ where: { id: promo.id } })).apagada_en).not.toBeNull();
    const queda = async (o: { id: string }) => prisma.productos.findUniqueOrThrow({ where: { id: o.id } });
    for (const o of [visible, espera, pausada]) expect([(await queda(o)).estado, (await queda(o)).retirada_en === null]).toEqual(['archivado', false]);
    // La moderación decide después que estaba bien: igual no vuelve a salir sola.
    await prisma.$transaction(async (tx: any) => {
      const fila = await tx.casos_de_contenido.findUniqueOrThrow({ where: { id: caso.id } });
      await decidirAviso(tx, fila, (await objetoDe(tx, 'oferta', pausada.id))!, 'dejar', 'Estaba bien', cuenta('beto'));
    });
    expect((await queda(pausada)).estado).toBe('archivado');
    expect(await prisma.oferta_frenos.count({ where: { producto_id: pausada.id, estado: 'aprobada' } })).toBe(1);
    expect([(await queda(rechazada)).estado, (await queda(rechazada)).retirada_en]).toEqual(['rechazado', null]);
    expect(await prisma.oferta_frenos.count({ where: { producto_id: espera.id, estado: 'espera' } })).toBe(0);

    expect((await ficha(id, { horario: 'De 8 a 12' })).status).toBe(403);
    expect((await pedir('PATCH', `/api/productos/${visible.id}`, ANA, { precio_centavos: 100_000 })).status).toBe(403);
    expect((await pedir('POST', `/api/productos/${visible.id}/volver`, ANA, {})).status).toBe(403);
    expect((await cargar(id, { telefono: TEL })).status).toBe(404);
    expect((await pedir('GET', `/api/me/comercios/${id}/resumen`, ANA)).status).toBe(404);
    expect((await pedir('POST', ruta, ANA, { codigo: await codigo() })).status).toBe(404);
    // El comercio sigue en la guía, sin titular.
    expect((await pedir('GET', `/api/comercios/${id}`, null)).body.data.titularidad).toEqual({ estado: 'sin_reclamo' });
    expect((await pedir('GET', `/api/comercios/${id}/historial`, null)).body.data.at(-1).type).toBe('comercio.titular_dejado');
  });

  it('lo que la moderación había sacado o rechazado no vuelve a verse sin titular, aunque otra persona cambie la decisión', async () => {
    const MIRA = signToken({ id: cuenta('mira'), rol: 'moderador' });
    const frenada = (estado: string) => ({ create: { causa: 'moderacion', estado, motivo: 'No se entiende qué es.', decidido_por: cuenta('beto'), decidido_en: new Date() } });
    const cambia = async (id: string, antesDeContestar: () => Promise<unknown>) => {
      const d = (await pedir('GET', '/api/me/decisiones', ANA)).body.data.find((x: any) => x.comercio_id === id);
      const pedida = await pedir('POST', '/api/me/segundas-revisiones', ANA, { de: d.de, decision_id: d.decision_id, decidida_en: d.decidida_en, por_que: 'no_vieron', detalle: 'Se entiende por el nombre.' });
      expect(pedida.status, pedida.texto).toBe(201);
      await antesDeContestar();
      const revision = await prisma.segundas_revisiones.findFirstOrThrow({ where: { activo_id: id } });
      for (let pagina = 1; ; pagina++) {
        const fila = (await pedir('GET', `/api/gestion/segundas-revisiones?pagina=${pagina}`, MIRA)).body.data.find((x: any) => x.id === revision.id);
        if (fila === undefined) continue;
        return pedir('POST', `/api/gestion/segundas-revisiones/${revision.id}/decision`, MIRA, { resultado: 'cambio', visto: fila.visto, motivo: 'Tenía razón: se entiende.', sin_relacion: true });
      }
    };
    const dejar = async (id: string) => expect((await pedir('POST', `/api/comercios/${id}/dejar`, ANA, { codigo: await codigo() })).status).toBe(200);
    for (const [estado, freno] of [['archivado', 'sacada'], ['rechazado', 'no_se_publica']]) {
      const { id, titular } = await comercio();
      const o = await oferta(id, titular, { estado, frenos: frenada(freno) });
      const r = await cambia(id, () => dejar(id));
      expect(r.status, r.texto).toBe(200);
      expect((await prisma.productos.findUniqueOrThrow({ where: { id: o.id } })).estado).toBe(estado);
      expect((await pedir('GET', `/api/productos/${o.id}`, null)).status).toBe(404);
      // Con el titular en su lugar, la misma respuesta sí la muestra.
      const otro = await comercio();
      const suya = await oferta(otro.id, otro.titular, { estado, frenos: frenada(freno) });
      expect((await cambia(otro.id, async () => null)).status).toBe(200);
      expect((await pedir('GET', `/api/productos/${suya.id}`, null)).status).toBe(200);
    }
    // La que sacó un aviso de la gente.
    const { id, titular } = await comercio();
    const o = await oferta(id, titular, { estado: 'archivado', frenos: { create: { causa: 'avisada', estado: 'sacada', decidido_en: new Date() } } });
    const caso = await prisma.casos_de_contenido.create({ data: { objeto_tipo: 'oferta', objeto_id: o.id, activo_id: id, estado: 'cerrado', accion: 'sacar', decidido_en: new Date() } });
    await dejar(id);
    await prisma.$transaction(async (tx: any) => decidirAviso(tx, caso as any, (await objetoDe(tx, 'oferta', o.id))!, 'dejar', 'Estaba bien', cuenta('mira')));
    expect((await prisma.productos.findUniqueOrThrow({ where: { id: o.id } })).estado).toBe('archivado');
  });

  it('dejar el comercio a la vez que la moderación publica: no queda nada a la vista, y lo de un vecino sale como siempre', async () => {
    const MIRA = signToken({ id: cuenta('mira'), rol: 'moderador' });
    const publicar = async (ofertaId: string) => {
      const { nombre } = await prisma.productos.findUniqueOrThrow({ where: { id: ofertaId } });
      const { visto } = (await pedir('GET', `/api/gestion/ofertas-frenadas?ver=frenadas&q=${encodeURIComponent(nombre)}`, MIRA)).body.data.find((x: any) => x.id === ofertaId);
      return () => pedir('POST', `/api/gestion/ofertas/${ofertaId}/decision`, MIRA, { accion: 'publicar', visto, sin_relacion: true });
    };
    const { dejarDeSerTitular, turnoDelComercio } = await import('./lib/titular.js');
    const { turnoDeLosAvisos } = await import('./lib/avisosDeContenido.js');
    const suyo = await comercio();
    const esperaba = await oferta(suyo.id, suyo.titular, { nombre: `Manta ${marca}`, estado: 'propuesto', frenos: { create: { causa: 'otra_persona' } } });
    const decide = await publicar(esperaba.id);
    // Publicar llega con el otro pedido a medio guardar: tiene que esperarlo y enterarse de que cambió.
    let publico: Promise<Respuesta> | undefined;
    await prisma.$transaction(async (tx: any) => {
      await turnoDelComercio(tx, suyo.id);
      await turnoDeLosAvisos(tx, suyo.id);
      await dejarDeSerTitular(tx, await tx.comercio_titulares.findUniqueOrThrow({ where: { id: suyo.titular } }));
      publico = decide();
      await new Promise((listo) => setTimeout(listo, 400));
    });
    expect((await publico!).status).toBe(409);
    expect((await prisma.productos.findUniqueOrThrow({ where: { id: esperaba.id } })).estado).toBe('archivado');
    // Después de que lo dejaron, y donde nunca hubo titular.
    const { id } = await comercio();
    expect((await pedir('POST', `/api/comercios/${id}/dejar`, ANA, { codigo: await codigo() })).status).toBe(200);
    const nunca = await comercio({ titulares: undefined });
    for (const activo of [id, nunca.id]) {
      const o = await oferta(activo, null as never, { nombre: `Vecina ${marca} ${activo}`, estado: 'propuesto', a_cargo_de: null, frenos: { create: { causa: 'otra_persona' } } });
      expect((await (await publicar(o.id))()).status).toBe(200);
      expect((await pedir('GET', `/api/productos/${o.id}`, null)).status).toBe(200);
    }
  });

  it('borrar la cuenta también retira las ofertas y borra el teléfono', async () => {
    const { soltarComercios } = await import('./lib/titular.js');
    const { id, titular } = await comercio();
    await prisma.comercio_titulares.update({ where: { id: titular }, data: { usuario_id: cuenta('seva') } });
    const o = await oferta(id, titular);
    await prisma.comercio_contacto.create({ data: { activo_id: id, titular_id: titular, telefono: TEL } });
    await prisma.$transaction((tx: never) => soltarComercios(tx, cuenta('seva')));
    expect(await prisma.comercio_contacto.count({ where: { activo_id: id } })).toBe(0);
    expect((await prisma.productos.findUniqueOrThrow({ where: { id: o.id } })).estado).toBe('archivado');
  });

  it('el resumen cuenta lo mismo que cada pestaña, sin nombres', async () => {
    const { id, titular } = await comercio();
    const a = await oferta(id, titular);
    await oferta(id, titular, { hoy_confirmado_en: new Date(Date.now() - 20 * 86_400_000) });
    await oferta(id, titular, { estado: 'propuesto', frenos: { create: { causa: 'no_se_vende' } } });
    await oferta(id, titular, { estado: 'archivado', retirada_en: new Date() });
    const hasta = new Date(Date.now() + 5 * 86_400_000);
    await prisma.promociones.create({ data: { producto_id: a.id, forma: 'llevas_pagas', lleva: 3, paga: 2, desde: new Date(), hasta } });
    await prisma.comercio_relay.create({ data: { comercio_id: id, mensaje: '¿Abren los domingos?', creado_por_hash: seudonimo(cuenta('beto')), hash: id } as never });
    await cargar(id, { telefono: TEL });
    const r = await pedir('GET', `/api/me/comercios/${id}/resumen`, ANA);
    expect([r.status, r.cache]).toEqual([200, 'no-store']);
    expect(r.body.data).toMatchObject({
      comercio_id: id, mensajes: { cuantos: 1 }, sin_confirmar: 1, cuenta_cobro: 'sin_cuenta', telefono: true, muestra_whatsapp: false,
      ofertas: { a_la_vista: 2, en_revision: 1, a_corregir: 0, terminadas: 0, no_se_ven: 0, retiradas: 1 },
      promociones: { cuantas: 1, termina_la_ultima: hasta.toISOString().slice(0, 10) },
    });
    for (const no of [TEL, 'domingos', seudonimo(cuenta('beto'))]) expect(r.texto).not.toContain(no);
    expect((await pedir('GET', `/api/me/comercios/${id}/resumen`, BETO)).status).toBe(404);
  });

  it('el historial dice qué cambió y no quién, y nombra solo lo que hoy se ve', async () => {
    const { id, titular } = await comercio();
    await ficha(id, { horario: 'De 8 a 12' });
    const [sigue, seVa] = [await oferta(id, titular, { nombre: 'Poncho de llama' }), await oferta(id, titular, { nombre: 'Gorro tejido' })];
    const sello = (type: string, payload: object) => prisma.events_raw.create({ data: { type, payload, hash: `${marca}-${Math.random()}`, occurred_at: new Date() } });
    for (const o of [sigue, seVa]) await sello('producto.publicado', { producto_id: o.id, activo_id: id });
    await sello('producto.estado_cambiado', { producto_id: seVa.id, activo_id: id, estado: 'pausado', motivo: null, moderador_hash: 'f'.repeat(32) });
    await sello('comercio.habilitacion_actualizada', { comercio_id: id, estado_anterior: 'sin_dato', estado_nuevo: 'en_tramite', justificacion: 'presenté el trámite', actualizado_por_hash: seudonimo(cuenta('ana')) });
    expect((await pedir('POST', `/api/productos/${seVa.id}/retirar`, ANA, {})).status).toBe(200);
    const r = await pedir('GET', `/api/comercios/${id}/historial`, null);
    expect(r.body.data.map((e: any) => [e.type, e.oferta ?? e.campos ?? null])).toEqual([
      ['comercio.atributos_editados', ['horario']],
      ['producto.publicado', 'Poncho de llama'],
      ['producto.publicado', null],
      ['comercio.habilitacion_actualizada', null],
      ['producto.estado_cambiado', null],
    ]);
    expect(r.texto).not.toContain('Gorro');
    expect(r.texto).not.toMatch(/_hash|[0-9a-f]{32}/);
  });

  it('dos cambios a la vez: dejarlo y publicar no dejan una oferta sin nadie que responda', async () => {
    const { id, titular } = await comercio();
    const o = await oferta(id, titular, { estado: 'archivado', retirada_en: new Date() });
    const c = await codigo();
    const [dejo] = await Promise.all([pedir('POST', `/api/comercios/${id}/dejar`, ANA, { codigo: c }), pedir('POST', `/api/productos/${o.id}/volver`, ANA, {})]);
    expect(dejo.status, dejo.texto).toBe(200);
    expect((await prisma.productos.findUniqueOrThrow({ where: { id: o.id } })).estado).toBe('archivado');
    expect((await prisma.comercio_titulares.findUniqueOrThrow({ where: { id: titular } })).estado).toBe('terminado');
  });
});

