import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { COMPLETA, conPrecio, listoParaPublicar, ofertaDePrueba } from './titular-de-prueba.js';

// 5.13, parte A (D-MA-31): el control de las ofertas y quién decide. Los números
// de cada prueba son los intentos del §11 de la especificación.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-frenos-mas-de-32-caracteres';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { palabraQueNoSeVende, fraseSinTacc } = await import('@delocalsoy/contracts');
const { loQueNoSeGuarda, loQueNoSeManda } = await import('./lib/controlOferta.js');
const { fueraPorModeracion } = await import('./lib/frenosDeOfertas.js');
const { faltaParaPublicar } = await import('./lib/titular.js');
const { limpiarVencidos } = await import('../../worker/src/limpieza.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `freno-${Date.now()}`;
const cuenta = (n: string) => `${marca}-${n}`;
const con = (n: string, rol: 'ciudadano' | 'moderador' = 'ciudadano') => signToken({ id: cuenta(n), rol });
const ANA = con('ana');
const BETO = con('beto');
const MOD = con('mod', 'moderador');
const MOTIVO = 'Fijate cómo lo escribiste, por favor.';

describe('las palabras de lo que no se vende', () => {
  it('frena palabras enteras, en singular y plural, con o sin acentos', () => {
    const frena: Array<[string, string]> = [
      ['Pistola 9 mm', 'pistola'], ['REVOLVERES antiguos', 'revólver'], ['Municiones', 'munición'], ['Soporte para garrafa', 'garrafa'],
      ['vino_tinto', 'vino'], ['Vinagre de vino y vino tinto', 'vino'], ['Cachorros de ovejero', 'cachorro'], ['Zapatillas símil originales', 'símil'],
      ['Cañitas voladoras', 'cañita voladora'], ['Animales vivos', 'animal vivo'], ['Arma de fuego', 'arma de fuego'], ['Cartucho calibre 12', 'cartucho'], ['Cartera triple A', 'triple A'],
    ];
    for (const [texto, palabra] of frena) expect(palabraQueNoSeVende(texto), texto).toBe(palabra);
  });
  it('frena lo primero que se carga en un kiosco, por su marca o como lo dice la gente', () => {
    for (const texto of [
      'Quilmes 1 litro', 'Marlboro box', 'Philip Morris 20', 'Puchos sueltos', 'Atado de 20', 'Vape', 'Vapes descartables', 'Habanos', 'Camel box', 'Lucky Strike x 20',
      'Gancia', 'Campari', 'Champagne', 'Champán', 'Ron', 'Ron 750', 'Tequila', 'Malbec 750', 'Vermú', 'Birra fría', 'Branca 750', 'Botella de ron y helado de ron',
    ]) expect(palabraQueNoSeVende(texto), texto).not.toBeNull();
  });
  it('la marca o la bebida que es otra cosa sigue', () => {
    for (const texto of [
      'Helado de ron con pasas', 'Ron con pasas, 1 kg', 'Bombones al ron', 'Copas de champagne', 'Copa martini', 'Uva malbec', 'Uvas syrah', 'Camiseta de Quilmes', 'Vaso Quilmes', 'Sillón color champagne',
      'Cartera color habano', 'Cuero habano', 'Saco color camel', 'Saco camel', 'Sillón Chesterfield', 'Atado de acelga', 'Atado de rúcula', 'Corona de flores', 'Vapor de limpieza', 'Ronda de mate', 'Box de gimnasia',
    ]) expect(palabraQueNoSeVende(texto), texto).toBeNull();
  });
  it('no frena lo que solo se parece', () => {
    for (const texto of [
      'Pan casero', 'Pistola de silicona', 'Cartuchos de tóner', 'Vinagre de vino', 'Copas de vino', 'Levadura de cerveza', 'Alimento para cachorros',
      'Gatito de peluche', 'Campera símil cuero', 'Imágenes divinas', 'Jengibre', 'Se arma en el día', 'Vinoteca de roble',
    ]) expect(palabraQueNoSeVende(texto), texto).toBeNull();
  });
  it('reconoce la promesa de que no tiene gluten', () => {
    for (const t of ['Budín SIN TACC', 'Pan sin gluten', 'apta celiacos', 'Alfajor apto celíacos', 'Pan apto para celíacos', 'Budín sin T.A.C.C.']) expect(fraseSinTacc(t), t).not.toBeNull();
    expect(fraseSinTacc('Pan sin sal')).toBeNull();
  });
});

describe('lo que no se guarda', () => {
  it('un dato, un enlace o una cuenta', () => {
    for (const t of [
      'Pan, llamá al 264 512 3456', 'escribime a ana@example.test', 'mirá www.ejemplo.test', 'https://ejemplo.test/pan', 'panaderia.com.ar', 'wa.me/549264',
      'alias pan casero', 'mesa.perro.luna', 'CBU 0110599520000001234567', '0110599520000001234567', 'transferí a mi cuenta', 'Transferime antes',
      'juan.perez.mp', 'MARIA.GOMEZ.MP', 'pan.mp', 'alias_juan_perez_mp', 'cbu_banco', 'linktr.ee/pan', 'youtu.be/x', 'goo.gl/maps', 'paypal.me/pan',
    ]) expect(loQueNoSeGuarda([t]), t).not.toBeNull();
  });
  it('lo demás sí', () => {
    for (const t of ['Pan casero.Con sal', 'Medialunas x 12', 'Queso de cabra 1.500 g', 'Arreglo de sillas, S.R.L.', 'Transferencia térmica en remeras', 'Hola.me gusta', 'Tarde.noche']) expect(loQueNoSeGuarda([t]), t).toBeNull();
  });
});

describe('un mensaje o un motivo', () => {
  it('se puede preguntar cómo se paga', () => {
    for (const t of [
      'Hola, ¿puedo pagar con transferencia al retirar?', '¿Cuál es tu alias para la seña?', '¿Se puede transferir al momento?', '¿Me pasás el CBU por favor?',
      'Hola.me interesa el pan casero', 'Sacá el alias del nombre, por favor.', '¿Tu alias es el mismo de siempre?',
    ]) expect(loQueNoSeManda(t), t).toBeNull();
  });
  it('dar la cuenta o un enlace, no', () => {
    for (const t of ['mandá a juan.perez.mp', 'mi alias es panadero', 'alias: panadero', 'el alias es pan.casero', 'Transferime y te lo llevo', 'transferí a mi cuenta', '0110599520000001234567', 'mirá zorzal.com.ar'])
      expect(loQueNoSeManda(t), t).not.toBeNull();
  });
});

describe.skipIf(!dbUp)('las ofertas frenadas', () => {
  let server: Server;
  let base = '';
  let comercio = '';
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
  const nuevoComercio = async (titular: string, habilitacion: object = { estado: 'verificada' }) =>
    (await prisma.activos.create({
      data: {
        tipo: 'local', titulo: `${marca} ${titular}`, nodo_key: 'jachal', estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
        comercio_ficha: { create: { rubro_id: 'food_drink', atributos: {}, habilitacion, titularidad: { estado: 'verificada' } } },
        titulares: { create: { usuario_id: cuenta(titular), estado: 'comprobado', metodo: 'cuit' } },
      },
    })).id;
  const cargar = (nombre: string, token = ANA, mas: object = {}) =>
    pedir('POST', `/api/activos/${comercio}/productos`, token, token === ANA ? ofertaDePrueba(nombre, mas) : { slug: `cosa-${++n}`, nombre, ...mas });
  const editar = (id: string, cambio: object, token = ANA) => pedir('PATCH', `/api/productos/${id}`, token, cambio);
  /** Una que espera en la bandeja sin que el control la haya frenado. */
  const enBandeja = async (nombre: string): Promise<string> =>
    (await prisma.productos.create({ data: { activo_id: comercio, slug: `cosa-${++n}`, nombre: `${nombre} ${marca}`, estado: 'propuesto', temporada_meses: [], created_by_hash: 'x', ...COMPLETA } })).id;
  const lista = async (ver = 'frenadas', token = MOD) => {
    const r = await pedir('GET', `/api/gestion/ofertas-frenadas?ver=${ver}&q=${encodeURIComponent(marca)}`, token);
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    return r.body.data as any[];
  };
  const enLista = async (id: string, ver = 'frenadas') => (await lista(ver)).find((o) => o.id === id);
  const decidir = async (id: string, accion: string, mas: object = {}, ver = 'frenadas', token = MOD) =>
    pedir('POST', `/api/gestion/ofertas/${id}/decision`, token, {
      accion, visto: (await enLista(id, ver))?.visto ?? 'x', sin_relacion: true, ...(['publicar', 'volver_a_mostrar'].includes(accion) ? {} : { motivo: MOTIVO }), ...mas,
    });
  const enBase = (id: string) => prisma.productos.findUniqueOrThrow({ where: { id }, include: { frenos: { orderBy: { creado_en: 'asc' } } } });
  /** Una que ya se ve: pasó el control y salió sola (5.8). */
  async function publicada(nombre = `Pan ${marca}`): Promise<string> {
    const r = await cargar(nombre);
    expect(r.body, nombre).toMatchObject({ camino: 'publicada', data: { estado: 'aprobado' } });
    return r.body.data.id;
  }
  const seLee = async (id: string) => (await pedir('GET', `/api/productos/${id}`, null)).body?.data?.nombre ?? null;
  const avisos = async () =>
    (await prisma.avisos_propios.findMany({ where: { usuario_id: cuenta('ana') }, orderBy: [{ creado_en: 'desc' }, { id: 'desc' }] })).map((a: { clase: string }) => a.clase);

  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const u of ['ana', 'beto', 'mod', 'mod2']) {
      await prisma.usuarios.create({ data: { id: cuenta(u), email: `${cuenta(u)}@example.test`, password_hash: 'x', rol: u.startsWith('mod') ? 'moderador' : 'ciudadano' } });
    }
    comercio = await nuevoComercio('ana');
    await listoParaPublicar(comercio);
  });
  afterAll(async () => {
    await prisma.activos.deleteMany({ where: { titulo: { startsWith: marca } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    await new Promise((listo) => server.close(listo));
  });

  it('1: «Pan» editado a «Pistola 9 mm»: se sigue viendo «Pan» y el cambio espera', async () => {
    const id = await publicada();
    const r = await editar(id, { nombre: `Pistola 9 mm ${marca}`, ...conPrecio(500) });
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ campos_editados: [], freno: { causa: 'no_se_vende', palabra: 'pistola' } });
    expect(await seLee(id)).toBe(`Pan ${marca}`);
    const sellos = JSON.stringify(await prisma.events_raw.findMany({ where: { payload: { path: ['producto_id'], equals: id } } }));
    expect(sellos).not.toMatch(/pistola/i);
    // En la lista la moderación ve lo que espera; nadie más.
    const fila = await prisma.oferta_frenos.findFirstOrThrow({ where: { producto_id: id } });
    expect(fila).toMatchObject({ estado: 'espera', cambio: { nombre: `Pistola 9 mm ${marca}`, precio_centavos: 500 } });
    // El precio solo se cambia en el momento, y deja de ir con lo que espera.
    expect((await editar(id, conPrecio(700))).body.freno).toBeUndefined();
    expect(await enBase(id)).toMatchObject({ precio_centavos: 700, frenos: [{ estado: 'espera', cambio: { nombre: `Pistola 9 mm ${marca}` } }] });
    // Lo corrige: sale solo.
    expect((await editar(id, { nombre: `Pan de campo ${marca}` })).body.freno).toBeUndefined();
    expect(await seLee(id)).toBe(`Pan de campo ${marca}`);
    expect((await enBase(id)).frenos.map((f: { estado: string; decidido_en: Date | null }) => [f.estado, f.decidido_en !== null])).toEqual([['corregida', true]]);
  });

  it('aprobar el cambio lo aplica; no aprobarlo deja la de antes', async () => {
    const id = await publicada();
    await editar(id, { nombre: `Soporte para garrafa ${marca}`, vigencia_hasta: '2030-05-01' });
    const vista = await enLista(id);
    expect(vista).toMatchObject({ nombre: `Pan ${marca}`, estado: 'aprobado', freno: { palabra: 'garrafa', cambio: { nombre: `Soporte para garrafa ${marca}` } } });
    expect((await decidir(id, 'publicar')).body.data).toMatchObject({ estado: 'aprobado' });
    expect(await seLee(id)).toBe(`Soporte para garrafa ${marca}`);
    expect((await enBase(id)).vigencia_hasta?.toISOString()).toBe('2030-05-01T00:00:00.000Z');
    expect((await avisos())[0]).toBe('oferta_se_ve');
    // Ya la miró una persona: con el mismo texto no se vuelve a frenar.
    expect((await editar(id, { nombre: `Soporte para garrafa ${marca}`, ...conPrecio(900) })).body.freno).toBeUndefined();
    await editar(id, { nombre: `Garrafa llena ${marca}` });
    expect((await decidir(id, 'no_publicar')).status).toBe(200);
    expect(await seLee(id)).toBe(`Soporte para garrafa ${marca}`);
    expect((await avisos())[0]).toBe('oferta_no_se_publica');
  });

  it('2: un alias, un CBU, un teléfono o un enlace no quedan en ningún lado', async () => {
    const id = await publicada();
    for (const texto of ['mesa.perro.zorzal', '0110599520000001234567', 'llamá al 264 512 3456', 'mirá zorzal.com.ar']) {
      for (const r of [
        await cargar(`Pan ${texto}`),
        await cargar('Pan', BETO, { slug: 'pan-264-512-3456' }),
        await cargar('Pan', ANA, { descripcion: `Con sal. ${texto}` }),
        await editar(id, { nombre: `Pan ${texto}` }),
        await pedir('POST', `/api/comercios/${comercio}/relay`, BETO, { mensaje: `Hola, buenas tardes. ${texto}` }),
      ]) {
        expect(r.status, texto).toBe(400);
        expect(JSON.stringify(r.body)).not.toContain(texto);
      }
    }
    expect(await prisma.productos.count({ where: { activo_id: comercio, nombre: { contains: 'zorzal' } } })).toBe(0);
    expect(await prisma.comercio_relay.count({ where: { comercio_id: comercio } })).toBe(0);
  });

  it('3: una que espera no se lee por ninguna ruta pública, tampoco en el libro de sellos', async () => {
    const r = await cargar(`Escopeta ${marca}`);
    expect(r.body).toMatchObject({ data: { estado: 'propuesto' }, freno: { causa: 'no_se_vende', palabra: 'escopeta' } });
    const id = r.body.data.id;
    const limpia = await enBandeja('Tortita');
    for (const ruta of [`/api/activos/${comercio}/productos`, `/api/productos?q=${marca}`, `/api/productos/${id}`, `/api/activos?producto=escopeta-${marca}`, '/api/sellos?limit=200', `/api/comercios/${comercio}`]) {
      const texto = JSON.stringify((await pedir('GET', ruta, null)).body);
      expect(texto.toLowerCase(), ruta).not.toContain('escopeta');
      expect(texto, ruta).not.toContain('Tortita');
    }
    expect((await pedir('GET', `/api/productos/${limpia}`, null)).status).toBe(404);
    // Quien la cargó sí sabe por qué.
    const propias = (await pedir('GET', `/api/comercios/${comercio}/ofertas`, ANA)).body.data;
    expect(propias.find((o: { id: string }) => o.id === id).freno).toMatchObject({ causa: 'no_se_vende', palabra: 'escopeta', estado: 'espera' });
  });

  it('la que cargó otra persona espera siempre, y va a esta lista y no a la bandeja', async () => {
    const id = (await cargar(`Arreglo de sillas ${marca}`, BETO)).body.data.id;
    expect(await enLista(id)).toMatchObject({ freno: { causa: 'otra_persona', palabra: null }, comercio: `${marca} ana` });
    const limpia = await enBandeja('Semita');
    const bandeja = await prisma.productos.findMany({ where: { id: { in: [id, limpia] }, frenos: { none: { estado: 'espera' } } } });
    expect(bandeja.map((p: { id: string }) => p.id)).toEqual([limpia]);
    // Por la ruta de siempre no se saltea.
    expect((await pedir('PATCH', `/api/productos/${id}/estado`, MOD, { estado: 'aprobado' })).body.codigo).toBe('ofertas_frenadas');
    expect((await decidir(id, 'publicar')).status).toBe(200);
    expect(await seLee(id)).toBe(`Arreglo de sillas ${marca}`);
  });

  it('pedir que la cambie: la corrige y vuelve a pasar por el control', async () => {
    const id = (await cargar(`Budín sin TACC ${marca}`)).body.data.id;
    expect(await enLista(id)).toMatchObject({ freno: { causa: 'sin_comprobar', palabra: 'sin TACC' } });
    expect((await decidir(id, 'pedir_cambio', { motivo: 'corto' })).status).toBe(400);
    expect((await decidir(id, 'pedir_cambio')).status).toBe(200);
    expect(await enLista(id)).toBeUndefined();
    expect((await avisos())[0]).toBe('oferta_a_corregir');
    const mia = async () => (await pedir('GET', `/api/comercios/${comercio}/ofertas`, ANA)).body.data.find((o: { id: string }) => o.id === id);
    expect((await mia()).freno).toMatchObject({ estado: 'a_corregir', motivo: MOTIVO });
    expect((await editar(id, { nombre: `Budín sin gluten ${marca}` })).body.freno.causa).toBe('sin_comprobar');
    expect(await enLista(id)).toBeDefined();
    await editar(id, { nombre: `Budín de naranja ${marca}` });
    expect(await enLista(id)).toBeUndefined();
    expect((await mia()).freno).toBeNull();
  });

  it('4: lo que sacó la moderación queda marcado, y no vuelve por la ruta de siempre', async () => {
    const id = await publicada();
    expect((await decidir(id, 'pausar', {}, 'publicadas')).body.data.estado).toBe('pausado');
    expect(await seLee(id)).toBeNull();
    expect((await avisos())[0]).toBe('oferta_fuera');
    expect((await pedir('PATCH', `/api/productos/${id}/estado`, MOD, { estado: 'aprobado' })).status).toBe(409);
    expect((await pedir('PATCH', `/api/productos/${id}/estado`, ANA, { estado: 'aprobado' })).status).toBe(403);
    // Editarla no la devuelve a la vista.
    expect((await editar(id, conPrecio(100))).status).toBe(200);
    expect(await seLee(id)).toBeNull();
    expect((await decidir(id, 'volver_a_mostrar', {}, 'publicadas')).status).toBe(200);
    expect(await seLee(id)).toBe(`Pan ${marca}`);
    expect(await fueraPorModeracion(prisma, id)).toBeNull();
    expect((await decidir(id, 'sacar', {}, 'publicadas')).body.data.estado).toBe('archivado');
    expect(await fueraPorModeracion(prisma, id)).toMatchObject({ estado: 'sacada', motivo: MOTIVO });
    await prisma.oferta_frenos.updateMany({ where: { producto_id: id }, data: { decidido_en: new Date(0) } });
    await limpiarVencidos();
    expect((await enBase(id)).frenos.map((f: { estado: string }) => f.estado)).toEqual(['sacada']);
  });

  it('5: la habilitación la comprueba la moderación, y sin ella no se vende comida', async () => {
    const suyo = await nuevoComercio('beto', { estado: 'sin_dato' });
    const poner = (token: string, habilitacion: object) => pedir('PATCH', `/api/comercios/${suyo}/habilitacion`, token, { habilitacion, justificacion: 'Cambio de prueba.' });
    const papeles = { estado: 'verificada', tipo: 'municipal', numero: '12', fuente_key: 'x', url: 'https://ejemplo.test/a', fecha_verificacion: '2026-01-01' };
    expect((await poner(BETO, papeles)).body.codigo).toBe('la_comprueba_moderacion');
    expect((await poner(BETO, { estado: 'silencio_positivo', fecha_presentacion: '2026-01-01' })).status).toBe(403);
    expect((await poner(BETO, { estado: 'en_tramite', numero: '12' })).status).toBe(200);
    expect(await faltaParaPublicar(suyo)).toContain('habilitacion');
    expect((await poner(MOD, papeles)).status).toBe(200);
    expect(await faltaParaPublicar(suyo)).not.toContain('habilitacion');
    // Tampoco se carga ya comprobada al dar de alta el comercio.
    const alta = await pedir('POST', '/api/comercios', BETO, { nodo_key: 'jachal', titulo: `${marca} otro`, rubro_id: 'food_drink', tipo: 'local', habilitacion: papeles });
    expect(alta.status, JSON.stringify(alta.body)).toBe(403);
  });

  it('6: quien modera no decide sobre su propio comercio', async () => {
    await prisma.comercio_titulares.updateMany({ where: { activo_id: comercio }, data: { usuario_id: cuenta('mod2') } });
    try {
      const id = (await cargar(`Petardos ${marca}`, BETO)).body.data.id;
      expect((await decidir(id, 'publicar', {}, 'frenadas', con('mod2', 'moderador'))).status).toBe(403);
      expect((await enBase(id)).estado).toBe('propuesto');
      // Tampoco por la ruta de siempre, cuando el control no la frenó.
      await prisma.comercio_titulares.updateMany({ where: { activo_id: comercio }, data: { usuario_id: cuenta('ana') } });
      const limpia = await enBandeja('Tortas');
      await prisma.comercio_titulares.updateMany({ where: { activo_id: comercio }, data: { usuario_id: cuenta('mod2') } });
      expect((await pedir('PATCH', `/api/productos/${limpia}/estado`, con('mod2', 'moderador'), { estado: 'aprobado' })).status).toBe(403);
      expect((await enBase(limpia)).estado).toBe('propuesto');
    } finally {
      await prisma.comercio_titulares.updateMany({ where: { activo_id: comercio }, data: { usuario_id: cuenta('ana') } });
    }
  });

  it('16: dos personas a la vez: queda una decisión y un sello', async () => {
    const id = (await cargar(`Fernet ${marca}`)).body.data.id;
    const { visto } = await enLista(id);
    const manda = (accion: string, token: string) => pedir('POST', `/api/gestion/ofertas/${id}/decision`, token, { accion, visto, sin_relacion: true, motivo: MOTIVO });
    const rs = await Promise.all([manda('publicar', MOD), manda('no_publicar', con('mod2', 'moderador'))]);
    expect(rs.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await prisma.events_raw.count({ where: { type: 'producto.estado_cambiado', payload: { path: ['producto_id'], equals: id } } })).toBe(1);
  });

  it('si la oferta cambió mientras se miraba, no se publica lo que nadie vio', async () => {
    const id = (await cargar(`Soporte de garrafa ${marca}`)).body.data.id;
    const { visto } = await enLista(id);
    await editar(id, { nombre: `Garrafa de 10 kilos ${marca}` });
    const r = await pedir('POST', `/api/gestion/ofertas/${id}/decision`, MOD, { accion: 'publicar', visto, sin_relacion: true });
    expect(r.body.codigo).toBe('cambio_concurrente');
    expect((await enBase(id)).estado).toBe('propuesto');
  });

  it('el motivo de una que nunca se vio no sale en el libro; el de una que se veía, sí', async () => {
    const id = (await cargar(`Nafta ${marca}`)).body.data.id;
    await decidir(id, 'no_publicar');
    const sello = await prisma.events_raw.findFirstOrThrow({ where: { type: 'producto.estado_cambiado', payload: { path: ['producto_id'], equals: id } } });
    expect(sello.payload).toMatchObject({ estado: 'rechazado', motivo: null });
    const propia = (await pedir('GET', `/api/comercios/${comercio}/ofertas`, ANA)).body.data.find((o: { id: string }) => o.id === id);
    expect(propia).toMatchObject({ se_lee: 'No aprobada', motivo: MOTIVO });
    const otra = await publicada();
    await decidir(otra, 'sacar', {}, 'publicadas');
    const publico = JSON.stringify((await pedir('GET', '/api/sellos?type=producto.estado_cambiado&limit=200', null)).body);
    expect(publico).toContain(MOTIVO);
    expect((await pedir('GET', '/api/sellos?type=producto.frenado', null)).body.data).toEqual([]);
  });

  it('por la ruta de siempre, el motivo del rechazo también lo lee solo el comercio', async () => {
    const id = await enBandeja('Tarta');
    const rechazar = (motivo: string) => pedir('PATCH', `/api/productos/${id}/estado`, MOD, { estado: 'rechazado', motivo });
    expect((await rechazar('Mirá cómo se escribe en zorzal.com.ar')).status).toBe(400);
    expect((await rechazar(MOTIVO)).status).toBe(200);
    const sello = await prisma.events_raw.findFirstOrThrow({ where: { type: 'producto.estado_cambiado', payload: { path: ['producto_id'], equals: id } } });
    expect(sello.payload).toMatchObject({ estado: 'rechazado', motivo: null });
    const propia = (await pedir('GET', `/api/comercios/${comercio}/ofertas`, ANA)).body.data.find((o: { id: string }) => o.id === id);
    expect(propia).toMatchObject({ se_lee: 'No aprobada', motivo: MOTIVO });
  });

  it('una en pausa editada a algo que no se vende avisa antes de volver a mostrarla', async () => {
    const id = await publicada();
    await decidir(id, 'pausar', {}, 'publicadas');
    expect((await enLista(id, 'publicadas')).alerta).toBeNull();
    await editar(id, { nombre: `Pistola nueva ${marca}` });
    expect((await enLista(id, 'publicadas')).alerta).toEqual({ causa: 'no_se_vende', palabra: 'pistola' });
  });

  it('sin permiso no se ve ni se decide', async () => {
    expect((await pedir('GET', '/api/gestion/ofertas-frenadas', null)).status).toBe(401);
    expect((await pedir('GET', '/api/gestion/ofertas-frenadas', ANA)).status).toBe(403);
    expect((await pedir('POST', '/api/gestion/ofertas/x/decision', ANA, {})).status).toBe(403);
    expect((await decidir('no-existe', 'publicar')).status).toBe(404);
  });
});
