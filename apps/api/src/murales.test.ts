import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

// 3.10: murales y arte del lugar, contra la base y Redis de verdad.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-murales-mas-de-32-caracteres';
process.env.SEGUNDO_PASO_KEY = Buffer.alloc(32, 7).toString('base64');
const CARPETA = mkdtempSync(join(tmpdir(), 'murales-'));
process.env.FOTOS_CARPETA = CARPETA;

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { cifrar, codigoDe, intervaloDe } = await import('./lib/segundoPaso.js');
const { borrarLoPropio, leerLoPropio } = await import('./lib/borrarCuenta.js');
const { esDeDominioPublico } = await import('@delocalsoy/contracts');
const { redisCommand } = await import('@delocalsoy/redis');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `mural-${Date.now()}`;
const cuenta = (n: string) => `${marca}-${n}`;
const GENTE = ['ana', 'beto', 'cami', 'dani', 'mod', 'mod2'] as const;
const esMod = (n: string) => n.startsWith('mod');
const con = (n: string) => signToken({ id: cuenta(n), rol: esMod(n) ? 'moderador' : 'ciudadano' });
const CLAVE = Buffer.alloc(20, 9);
type R = { status: number; body: any };

describe.skipIf(!dbUp)('murales', () => {
  let server: Server;
  let base = '';
  let jpg: Buffer;
  const pedir = async (metodo: string, camino: string, quien: string | null, cuerpo?: object): Promise<R> => {
    const res = await fetch(base + camino, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(quien === null ? {} : { Authorization: 'Bearer ' + con(quien) }) },
      ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}),
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  const bien = (r: R, estado = 200) => {
    expect(r.status, JSON.stringify(r.body)).toBe(estado);
    return r.body.data;
  };
  const subir = async (quien: string, para = 'mural'): Promise<string> => {
    const res = await fetch(`${base}/api/murales/fotos?para=${para}`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg', Authorization: 'Bearer ' + con(quien) }, body: new Uint8Array(jpg) });
    return bien({ status: res.status, body: await res.json() }, 201).id;
  };
  const foto = async (id: string, quien: string | null) => {
    const res = await fetch(`${base}/api/fotos/${id}/400`, quien === null ? {} : { headers: { Authorization: 'Bearer ' + con(quien) } });
    await res.arrayBuffer();
    return res;
  };
  const donde = { lugar: 'santa_lucia', donde: 'Calle Uno y Calle Dos', se_ve_desde_la_calle: true };
  const sumar = async (quien = 'ana', mas: object = {}) => bien(await pedir('POST', '/api/murales', quien, { ...donde, foto_id: await subir(quien), ...mas }), 201).id as string;
  const mirado = { foto_limpia: true, desde_la_calle: true, no_esta: true, sin_relacion: true };
  const revisar = async (id: string, cuerpo: object = { accion: 'publicar', ...mirado }, quien = 'mod') => {
    const { visto } = bien(await pedir('GET', `/api/gestion/murales/sugeridos/${id}`, quien));
    return pedir('POST', `/api/gestion/murales/sugeridos/${id}/decision`, quien, { visto, ...cuerpo });
  };
  const publicado = async (mas: object = {}) => {
    const id = await sumar('ana', mas);
    bien(await revisar(id));
    return id;
  };
  const LO_MIO = { pruebas: ['boceto'], nombre_artistico: 'Colectivo Zeta', muestra_foto: true, recibe_mensajes: true, lo_pinte_yo: true };
  const reclamar = async (quien: string, mural_id: string, mas: object = {}) =>
    bien(await pedir('POST', '/api/murales/reclamos', quien, { ...LO_MIO, mural_id, fotos: [await subir(quien, 'prueba_mural')], ...mas }), 201).id as string;
  const mirarReclamo = async (mural: string, cuerpo: object, tipo = 'reclamos', quien = 'mod') => {
    const { visto } = bien(await pedir('GET', `/api/gestion/murales/reclamos/${mural}`, quien));
    return pedir('POST', `/api/gestion/murales/${tipo}/${mural}/decision`, quien, { visto, sin_relacion: true, ...cuerpo });
  };
  const CONFIRMA = { accion: 'confirmar', pruebas: 'coincide', firma: 'no_tiene' };
  const conArtista = async (quien = 'beto', mas: object = {}) => {
    const mural = await publicado();
    const reclamo = await reclamar(quien, mural, mas);
    bien(await mirarReclamo(mural, CONFIRMA));
    return { mural, reclamo };
  };
  /** El código se usa una sola vez: se olvida el último para no esperar 30 segundos. */
  const codigo = async (quien: string) => {
    await prisma.segundo_paso.updateMany({ where: { usuario_id: cuenta(quien) }, data: { ultimo_intervalo: 0 } });
    return codigoDe(CLAVE, intervaloDe(Date.now()));
  };
  const cargarAlias = async (quien: string, reclamo: string, alias: string) =>
    pedir('PUT', `/api/murales/mios/${reclamo}/alias`, quien, { nombre_completo: 'Nombre De Prueba', alias, codigo: await codigo(quien) });
  const mirarCuenta = async (reclamo: string, accion = 'coincide') => {
    const { visto } = bien(await pedir('GET', `/api/gestion/murales/cuentas/${reclamo}`, 'mod'));
    return pedir('POST', `/api/gestion/murales/cuentas/${reclamo}/decision`, 'mod', { visto, accion, sin_relacion: true });
  };
  const ficha = async (id: string) => bien(await pedir('GET', '/api/murales/' + id, null));
  const avisosDe = async (quien: string) => ((await prisma.avisos_propios.findMany({ where: { usuario_id: cuenta(quien) }, orderBy: { creado_en: 'asc' } })) as Array<{ clase: string }>).map((a) => a.clase);
  const limpiar = async () => {
    const deEsta = { OR: [{ usuario_id: { startsWith: marca } }, { mural: { nodo_key: 'santa_lucia' } }] };
    await prisma.fotos.deleteMany({ where: deEsta });
    await prisma.murales.deleteMany({ where: { nodo_key: 'santa_lucia' } });
    await prisma.mural_bloqueos.deleteMany({ where: { artista_id: { startsWith: marca } } });
    await prisma.avisos_propios.deleteMany({ where: { usuario_id: { startsWith: marca } } });
    await prisma.accesos_a_datos.deleteMany({ where: { usuario_id: { startsWith: marca } } });
    for (const n of GENTE) for (const k of ['murales:', 'mural-reclamos:', 'mural-mensajes:', 'mural-avisos:', 'mural-alias:', 'fotos-mural:', 'fotos-prueba_mural:', 'escrituras:']) await redisCommand(['DEL', 'rl:auth:' + k + cuenta(n)]).catch(() => undefined);
  };

  // La base de CI viene sin departamentos: si falta este, se crea acá y se borra al final.
  let lugarPropio = false;
  beforeAll(async () => {
    if (!(await prisma.nodos.findUnique({ where: { key: 'santa_lucia' } }))) {
      await prisma.nodos.create({ data: { key: 'santa_lucia', nombre: 'Santa Lucía', subtitle: 'x', foco: 'x', centro_lat: -31.53, centro_lng: -68.49, poblacion: 0 } });
      lugarPropio = true;
    }
    jpg = await sharp({ create: { width: 600, height: 400, channels: 3, background: '#a63' } }).jpeg().toBuffer();
    await prisma.usuarios.createMany({ data: GENTE.map((n) => ({ id: cuenta(n), email: `${cuenta(n)}@example.test`, password_hash: 'x', rol: esMod(n) ? 'moderador' : 'ciudadano' })) });
    await prisma.segundo_paso.createMany({ data: ['beto', 'mod', 'mod2'].map((n) => ({ usuario_id: cuenta(n), clave_cifrada: cifrar(CLAVE, cuenta(n)), activo_en: new Date() })) });
    server = createApp().listen(0);
    await new Promise((r) => server.once('listening', r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  beforeEach(limpiar);
  afterAll(async () => {
    await limpiar();
    await prisma.segundo_paso.deleteMany({ where: { usuario_id: { startsWith: marca } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    if (lugarPropio) await prisma.nodos.delete({ where: { key: 'santa_lucia' } });
    rmSync(CARPETA, { recursive: true, force: true });
    await new Promise((r) => server.close(r));
  });

  it('el que suma un vecino no se ve hasta que lo miran, y después va sin foto', async () => {
    const id = await sumar('ana', { nombre: 'El sol', artista: 'Zeta' });
    const { id: foto_id } = await prisma.fotos.findFirstOrThrow({ where: { mural_id: id } });
    expect((await pedir('GET', '/api/murales/' + id, null)).status).toBe(404);
    expect(bien(await pedir('GET', '/api/murales?lugar=santa_lucia', null)).murales).toEqual([]);
    expect(bien(await pedir('GET', '/api/murales/sumados', 'ana'))).toMatchObject([{ id, estado: 'espera', motivo: null }]);
    expect((await foto(foto_id, null)).status).toBe(404);
    expect((await foto(foto_id, 'beto')).status).toBe(404);
    expect((await foto(foto_id, 'mod')).status).toBe(200);
    expect(bien(await pedir('GET', `/api/gestion/murales/sugeridos/${id}`, 'mod'))).toMatchObject({ artista_dicho: 'Zeta', lo_reclama: false, parecidos: [] });

    bien(await revisar(id));
    const [enLista] = bien(await pedir('GET', '/api/murales?lugar=santa_lucia', null)).murales;
    expect(enLista).toMatchObject({ id, nombre: 'El sol', artistas: [], foto_id: null });
    // Lo que dijo del artista quien lo sumó no sale: nadie lo comprobó.
    expect(JSON.stringify([enLista, await ficha(id)])).not.toMatch(/Zeta|mural-\d/);
    expect((await foto(foto_id, null)).status).toBe(404);
    expect(await avisosDe('ana')).toEqual(['mural_se_ve']);
  });

  it('sin la esquina, sin la foto, sin marcar que se ve desde la calle o con un teléfono, no se manda', async () => {
    const foto_id = await subir('ana');
    for (const mal of [{ donde: '' }, { foto_id: undefined }, { se_ve_desde_la_calle: false }, { nombre: 'Llamá al 264 512 3456' }, { artista: 'instagram.com/zeta' }, { lugar: 'no_existe' }]) {
      const r = await pedir('POST', '/api/murales', 'ana', { ...donde, foto_id, ...mal });
      expect(r.status, JSON.stringify(mal)).toBeGreaterThanOrEqual(400);
      expect(JSON.stringify(r.body)).not.toContain('3456');
    }
    // Ni con la foto de otra persona, ni dos veces la misma.
    expect((await pedir('POST', '/api/murales', 'beto', { ...donde, foto_id })).status).toBe(409);
    bien(await pedir('POST', '/api/murales', 'ana', { ...donde, foto_id }), 201);
    expect((await pedir('POST', '/api/murales', 'ana', { ...donde, foto_id })).status).toBe(409);
    expect(await prisma.murales.count({ where: { nodo_key: 'santa_lucia' } })).toBe(1);
    expect((await pedir('POST', '/api/murales', null, { ...donde, foto_id })).status).toBe(401);
  });

  it('otra foto: la anterior se borra, el motivo llega y vuelve a la lista', async () => {
    const id = await sumar();
    const vieja = await prisma.fotos.findFirstOrThrow({ where: { mural_id: id } });
    const pide = { ...mirado, accion: 'otra_foto', foto_limpia: false, motivo: 'Se ven personas que pasan.' };
    expect((await revisar(id, { ...pide, motivo: undefined })).status).toBe(400);
    expect((await revisar(id, { ...pide, accion: 'publicar' })).status).toBe(400);
    bien(await revisar(id, pide));
    expect((await prisma.fotos.findUniqueOrThrow({ where: { id: vieja.id } })).estado).toBe('borrada');
    expect(bien(await pedir('GET', '/api/murales/sumados', 'ana'))).toMatchObject([{ estado: 'otra_foto', motivo: 'Se ven personas que pasan.' }]);
    expect((await pedir('POST', `/api/murales/${id}/foto`, 'beto', { foto_id: await subir('beto') })).status).toBe(404);
    bien(await pedir('POST', `/api/murales/${id}/foto`, 'ana', { foto_id: await subir('ana') }));
    bien(await revisar(id));
  });

  it('con foto sin artista, solo si murió hace más de 70 años', async () => {
    expect([1955, 1956].map((a) => esDeDominioPublico(a, new Date('2026-06-01T00:00:00Z')))).toEqual([true, false]);
    const id = await sumar();
    const conFoto = { ...mirado, accion: 'publicar_con_foto', autor: 'Pintor de antes' };
    expect((await revisar(id, { ...conFoto, autor_murio: 1990 })).status).toBe(400);
    expect((await revisar(id, conFoto)).status).toBe(400);
    bien(await revisar(id, { ...conFoto, autor_murio: 1920 }));
    const f = await ficha(id);
    expect(f).toMatchObject({ dominio_publico: true, autor: 'Pintor de antes', artistas: [] });
    expect((await foto(f.foto_id, null)).status).toBe(200);
  });

  it('comprobado su artista, la foto se ve solo con su sí, y sacarla vale en el momento', async () => {
    const mural = await publicado();
    const reclamo = await reclamar('beto', mural);
    const f = await prisma.fotos.findFirstOrThrow({ where: { mural_id: mural } });
    // Mientras se comprueba sigue sin foto y sin artista.
    expect(await ficha(mural)).toMatchObject({ foto_id: null, artistas: [] });
    expect((await foto(f.id, 'beto')).status).toBe(404);
    bien(await mirarReclamo(mural, CONFIRMA));
    expect(await ficha(mural)).toMatchObject({ foto_id: f.id, artistas: [{ nombre: 'Colectivo Zeta', recibe_mensajes: true, recibe_aportes: false, alias: null }] });
    const publica = await foto(f.id, null);
    expect([publica.status, publica.headers.get('cache-control')]).toEqual([200, 'private, no-store']);

    bien(await pedir('PATCH', `/api/murales/mios/${reclamo}/muestra`, 'beto', { foto: false }));
    expect((await ficha(mural)).foto_id).toBeNull();
    expect((await foto(f.id, null)).status).toBe(404);
    expect((await foto(f.id, 'beto')).status).toBe(200);
    expect((await pedir('PATCH', `/api/murales/mios/${reclamo}/muestra`, 'ana', { foto: true })).status).toBe(404);
  });

  it('las pruebas las ve solo quien modera, y recién cuando quedó anotado', async () => {
    const mural = await publicado();
    const reclamo = await reclamar('beto', mural);
    const prueba = await prisma.fotos.findFirstOrThrow({ where: { reclamo_id: reclamo } });
    for (const quien of [null, 'ana', 'beto', 'mod']) expect((await foto(prueba.id, quien)).status, String(quien)).toBe(404);
    expect(bien(await pedir('GET', `/api/gestion/murales/reclamos/${mural}/pruebas/${reclamo}`, 'mod'))).toEqual({ fotos: [prueba.id] });
    expect((await foto(prueba.id, 'mod')).status).toBe(200);
    expect((await foto(prueba.id, 'mod2')).status).toBe(404);
    expect(await prisma.accesos_a_datos.count({ where: { usuario_id: cuenta('mod'), objeto_tipo: 'mural_pruebas', objeto_id: reclamo } })).toBe(1);
    // Ni puesta a mano: una prueba no es pública nunca.
    await prisma.fotos.update({ where: { id: prueba.id }, data: { estado: 'puesta', que_se_ve: 'x y z' } });
    expect((await foto(prueba.id, null)).status).toBe(404);
  });

  it('sin comparar no se confirma, y quien es parte no mira ni decide', async () => {
    const mural = await publicado();
    await reclamar('mod', mural);
    expect((await pedir('GET', `/api/gestion/murales/reclamos/${mural}`, 'mod')).status).toBe(403);
    const { visto } = bien(await pedir('GET', `/api/gestion/murales/reclamos/${mural}`, 'mod2'));
    const decidir = (quien: string, cuerpo: object) => pedir('POST', `/api/gestion/murales/reclamos/${mural}/decision`, quien, { visto, sin_relacion: true, ...CONFIRMA, ...cuerpo });
    expect((await decidir('mod', {})).status).toBe(403);
    expect((await decidir('ana', {})).status).toBe(403);
    for (const mal of [{ sin_relacion: false }, { pruebas: 'no_lo_vi' }, { firma: 'no_coincide' }, { accion: 'pedir_mas' }, { accion: 'no_es', motivo: 'Su teléfono es 264 512 3456' }]) expect((await decidir('mod2', mal)).status, JSON.stringify(mal)).toBe(400);
    const caso = (bien(await pedir('GET', '/api/gestion/murales', 'mod')) as Array<{ id: string; es_parte: boolean }>).find((c) => c.id === mural);
    expect(caso).toMatchObject({ tipo: 'reclamo', es_parte: true });
    bien(await decidir('mod2', {}));
    // La segunda decisión llega tarde.
    expect((await decidir('mod2', {})).status).toBe(404);
  });

  it('dos personas lo reclaman: se decide junto, y a ninguna se le dice de la otra', async () => {
    const mural = await publicado();
    const deBeto = await reclamar('beto', mural);
    const { visto } = bien(await pedir('GET', `/api/gestion/murales/reclamos/${mural}`, 'mod'));
    const deCami = await reclamar('cami', mural, { nombre_artistico: 'Otra Firma' });
    // Lo que se miraba ya no es lo que hay.
    expect((await pedir('POST', `/api/gestion/murales/reclamos/${mural}/decision`, 'mod', { visto, sin_relacion: true, ...CONFIRMA })).body.codigo).toBe('cambio_concurrente');
    expect((bien(await pedir('GET', '/api/gestion/murales', 'mod')) as Array<{ id: string }>).filter((c) => c.id === mural)).toMatchObject([{ tipo: 'disputa' }]);
    const motivo = 'Comparamos las pruebas que mandaron.';
    expect((await mirarReclamo(mural, { de_quien: 'una', motivo }, 'disputas')).status).toBe(400);

    bien(await mirarReclamo(mural, { de_quien: 'no_se_sabe', motivo: 'Falta una prueba con fecha.' }, 'disputas'));
    expect(bien(await pedir('GET', '/api/murales/mios', 'beto'))).toMatchObject([{ id: deBeto, estado: 'pide_mas', motivo: 'Falta una prueba con fecha.' }]);
    expect((await ficha(mural)).artistas).toEqual([]);
    bien(await pedir('POST', `/api/murales/mios/${deBeto}/pruebas`, 'beto', { fotos: [await subir('beto', 'prueba_mural')] }));

    bien(await mirarReclamo(mural, { de_quien: 'una', reclamo_id: deBeto, motivo }, 'disputas'));
    const deElla = bien(await pedir('GET', `/api/murales/mios/${deCami}`, 'cami'));
    expect(deElla).toMatchObject({ estado: 'no_comprobado', motivo, puede_pedir_otra_revision: true });
    expect(JSON.stringify(deElla)).not.toMatch(/Zeta|beto/);

    // Pide otra revisión: la mira otra persona, y quien ya está comprobado sigue hasta que se decida.
    bien(await pedir('POST', `/api/murales/mios/${deCami}/otra-revision`, 'cami', { por_que: 'Tengo el boceto con la fecha.' }));
    expect((await ficha(mural)).artistas).toHaveLength(1);
    expect((await mirarReclamo(mural, { de_quien: 'todas', motivo }, 'disputas')).status).toBe(403);
    bien(await mirarReclamo(mural, { de_quien: 'todas', motivo }, 'disputas', 'mod2'));
    expect((await ficha(mural)).artistas.map((a: { nombre: string }) => a.nombre)).toEqual(['Colectivo Zeta', 'Otra Firma']);
    expect((await pedir('POST', `/api/murales/mios/${deCami}/otra-revision`, 'cami', { por_que: 'De nuevo, por favor, mírenlo.' })).status).toBe(409);

    // Con dos, la foto necesita el sí de las dos.
    expect((await ficha(mural)).foto_id).not.toBeNull();
    bien(await pedir('PATCH', `/api/murales/mios/${deCami}/muestra`, 'cami', { foto: false }));
    expect((await ficha(mural)).foto_id).toBeNull();
    bien(await pedir('PATCH', `/api/murales/mios/${deCami}/muestra`, 'cami', { foto: true }));
    // Una se va: el mural sigue con la otra, sin la foto.
    expect(bien(await pedir('DELETE', `/api/murales/mios/${deCami}`, 'cami'))).toEqual({ sacado: false });
    expect(await ficha(mural)).toMatchObject({ foto_id: null, artistas: [{ nombre: 'Colectivo Zeta' }] });
  });

  it('uno nuevo y suyo, en el mismo paso: primero se mira el mural y después de quién es', async () => {
    const id = bien(await pedir('POST', '/api/murales/reclamos', 'beto', { ...LO_MIO, nuevo: { ...donde, foto_id: await subir('beto') }, fotos: [await subir('beto', 'prueba_mural')] }), 201).id;
    const { mural_id } = await prisma.mural_reclamos.findUniqueOrThrow({ where: { id } });
    expect((bien(await pedir('GET', '/api/gestion/murales', 'mod')) as Array<{ id: string; tipo: string }>).filter((c) => c.id === mural_id).map((c) => c.tipo)).toEqual(['sugerido']);
    bien(await revisar(mural_id, { ...mirado, accion: 'no_publicar', desde_la_calle: false, motivo: 'Está adentro de una casa.' }));
    expect(bien(await pedir('GET', '/api/murales/mios', 'beto'))).toMatchObject([{ id, mural_estado: 'no_publicado', motivo: 'Está adentro de una casa.', puede_pedir_otra_revision: true }]);
    bien(await pedir('POST', `/api/murales/mios/${id}/otra-revision`, 'beto', { por_que: 'Se ve desde la vereda de enfrente.' }));
    expect((await revisar(mural_id)).status).toBe(403);
    bien(await revisar(mural_id, undefined, 'mod2'));
    bien(await mirarReclamo(mural_id, CONFIRMA));
    expect((await ficha(mural_id)).foto_id).not.toBeNull();
  });

  it('el alias: con el código, comprobado, y a las 24 horas si cambia', async () => {
    const { mural, reclamo } = await conArtista();
    const aportes = () => pedir('PATCH', `/api/murales/mios/${reclamo}/muestra`, 'beto', { aportes: true });
    expect((await aportes()).body.codigo).toBe('falta_alias');
    const sinCodigo = await pedir('PUT', `/api/murales/mios/${reclamo}/alias`, 'beto', { nombre_completo: 'Nombre De Prueba', alias: 'sol.cordillera.ej', codigo: '000000' });
    expect([sinCodigo.status, sinCodigo.body.codigo]).toEqual([403, 'codigo']);
    bien(await cargarAlias('beto', reclamo, 'Sol.Cordillera.ej'));
    expect((await ficha(mural)).artistas[0]).toMatchObject({ recibe_aportes: false, alias: null });
    expect(bien(await pedir('GET', `/api/gestion/murales/cuentas/${reclamo}`, 'mod'))).toMatchObject({ nombre_completo: 'Nombre De Prueba', alias: 'sol.cordillera.ej' });
    bien(await mirarCuenta(reclamo));
    expect((await ficha(mural)).artistas[0]).toMatchObject({ recibe_aportes: true, alias: 'sol.cordillera.ej' });
    // Decidida la cuenta, el nombre completo ya no se guarda.
    expect((await prisma.mural_reclamos.findUniqueOrThrow({ where: { id: reclamo } })).nombre_completo).toBeNull();

    bien(await cargarAlias('beto', reclamo, 'otro.alias.ej'));
    expect(await avisosDe('beto')).toContain('mural_cuenta_cambiada');
    expect((await ficha(mural)).artistas[0].alias).toBeNull();
    bien(await mirarCuenta(reclamo));
    expect((await ficha(mural)).artistas[0].alias).toBeNull();
    await prisma.mural_reclamos.update({ where: { id: reclamo }, data: { alias_visible_desde: new Date(Date.now() - 1000) } });
    expect((await ficha(mural)).artistas[0].alias).toBe('otro.alias.ej');
    bien(await pedir('PATCH', `/api/murales/mios/${reclamo}/muestra`, 'beto', { aportes: false }));
    expect((await ficha(mural)).artistas[0].alias).toBeNull();

    bien(await cargarAlias('beto', reclamo, 'mal.escrito.ej'));
    bien(await mirarCuenta(reclamo, 'no_coincide'));
    expect(bien(await pedir('GET', `/api/murales/mios/${reclamo}`, 'beto')).alias).toMatchObject({ valor: null, estado: 'no_coincide' });
  });

  it('gracias y mensajes: los ve solo su artista, y los números no salen', async () => {
    const espera = await publicado();
    expect((await pedir('PUT', `/api/murales/${espera}/gracias`, 'ana')).status).toBe(409);
    const { mural, reclamo } = await conArtista();
    for (let i = 0; i < 2; i += 1) bien(await pedir('PUT', `/api/murales/${mural}/gracias`, 'ana'));
    expect((await pedir('PUT', `/api/murales/${mural}/gracias`, 'beto')).status).toBe(409);
    const decir = (texto: string, quien = 'ana') => pedir('POST', `/api/murales/${mural}/mensajes`, quien, { artista_id: reclamo, texto });
    for (const mal of ['Lindo', 'Escribime al 264 512 3456', 'Seguime en @alguien_ej', 'Mi correo es a@example.test', 'Mirá https://example.test/x']) expect((await decir(mal)).status, mal).toBe(400);
    bien(await decir('Paso todos los días y me alegra.'), 201);
    const mio = bien(await pedir('GET', `/api/murales/mios/${reclamo}`, 'beto'));
    expect(mio).toMatchObject({ gracias: 1, sin_contestar: 1, mensajes: [{ firma: 'alguien', texto: 'Paso todos los días y me alegra.', respuesta: null }] });
    expect(JSON.stringify(mio)).not.toContain(cuenta('ana'));
    expect(JSON.stringify(await ficha(mural))).not.toMatch(/gracias|sin_contestar|me alegra/);
    expect((await pedir('GET', `/api/murales/mios/${reclamo}`, 'cami')).status).toBe(404);

    const contestar = (texto: string, quien = 'beto') => pedir('POST', `/api/murales/mios/${reclamo}/mensajes/${mio.mensajes[0].id}/respuesta`, quien, { texto });
    expect((await contestar('Mi alias es sol.cordillera.ej')).status).toBe(400);
    expect((await contestar('Gracias', 'cami')).status).toBe(404);
    bien(await contestar('Gracias a vos.'), 201);
    expect((await contestar('Otra vez.')).status).toBe(409);
    expect(bien(await pedir('GET', `/api/murales/${mural}/conmigo`, 'ana'))).toMatchObject({ es_mio: false, ya_di_gracias: true, mensajes: [{ respuesta: 'Gracias a vos.' }] });
    expect(bien(await pedir('GET', `/api/murales/${mural}/conmigo`, 'cami')).mensajes).toEqual([]);
    expect(await avisosDe('ana')).toContain('mural_respuesta');
    // Cuántos tiene no queda en el registro público.
    expect(await prisma.events_raw.count({ where: { type: { startsWith: 'mural.' }, payload: { path: ['mural_id'], equals: mural }, NOT: { type: { in: ['mural.revisado', 'mural.artista'] } } } })).toBe(0);
  });

  it('«Avisar» en un mensaje: no escribe más, no se entera, y lo mira la moderación', async () => {
    const { mural, reclamo } = await conArtista();
    const decir = () => pedir('POST', `/api/murales/${mural}/mensajes`, 'ana', { artista_id: reclamo, texto: 'Un mensaje que molesta.' });
    bien(await decir(), 201);
    const { mensajes } = bien(await pedir('GET', `/api/murales/mios/${reclamo}`, 'beto'));
    bien(await pedir('POST', `/api/murales/mios/${reclamo}/mensajes/${mensajes[0].id}/avisar`, 'beto', { que_tiene: 'insulta' }), 201);
    // Ve lo mismo que cualquiera: su mensaje mandado y que el artista recibe. Al artista no le llega.
    const avisosAntes = (await avisosDe('beto')).length;
    expect(await decir()).toEqual(await pedir('POST', `/api/murales/${mural}/mensajes`, 'cami', { artista_id: reclamo, texto: 'Hola, me gusta mucho.' }));
    expect(bien(await pedir('GET', `/api/murales/${mural}/conmigo`, 'ana')).mensajes).toHaveLength(2);
    expect((await ficha(mural)).artistas[0].recibe_mensajes).toBe(true);
    expect(await avisosDe('beto')).toHaveLength(avisosAntes + 1);
    const despues = bien(await pedir('GET', `/api/murales/mios/${reclamo}`, 'beto'));
    expect([despues.sin_contestar, despues.mensajes.length]).toEqual([2, 2]);
    const oculto = await prisma.mural_mensajes.findFirstOrThrow({ where: { reclamo_id: reclamo, no_llega: true } });
    expect((await pedir('POST', `/api/murales/mios/${reclamo}/mensajes/${oculto.id}/respuesta`, 'beto', { texto: 'Hola.' })).status).toBe(404);
    const copia = (await prisma.$transaction((tx: any) => leerLoPropio(tx, cuenta('beto')))) as any;
    expect([copia.murales_que_pinte[0].mensajes.length, copia.bloqueos_en_mis_murales.length]).toEqual([2, 1]);
    const caso = (bien(await pedir('GET', '/api/gestion/murales', 'mod')) as Array<{ id: string; tipo: string }>).find((c) => c.tipo === 'aviso')!;
    const a = bien(await pedir('GET', `/api/gestion/murales/avisos/${caso.id}`, 'mod'));
    expect(a).toMatchObject({ mensaje: 'Un mensaje que molesta.', que_tiene: ['insulta'] });
    expect(JSON.stringify(a)).not.toContain(marca);
    bien(await pedir('POST', `/api/gestion/murales/avisos/${caso.id}/decision`, 'mod', { visto: a.visto, accion: 'sacar', motivo: 'Insulta a quien lo pintó.', sin_relacion: true }));
    expect(bien(await pedir('GET', `/api/murales/mios/${reclamo}`, 'beto')).mensajes).toMatchObject([{ texto: 'Hola, me gusta mucho.' }]);
  });

  it('avisar que algo está mal, con y sin cuenta, no saca nada hasta que alguien decide', async () => {
    const { mural, reclamo } = await conArtista();
    const avisar = (quien: string | null, cuerpo: object = { que_tiene: 'danado' }) => pedir('POST', `/api/murales/${mural}/avisos`, quien, cuerpo);
    expect((await avisar(null, { que_tiene: 'otra' })).status).toBe(400);
    expect(bien(await avisar('ana'), 201).ya_estaba).toBe(false);
    expect(bien(await avisar('ana'), 201).ya_estaba).toBe(true);
    bien(await avisar(null), 201);
    bien(await avisar('mod', { que_tiene: 'no_es_suyo', detalle: 'Lo pintó otra persona.' }), 201);
    await ficha(mural);
    const caso = (bien(await pedir('GET', '/api/gestion/murales', 'mod2')) as Array<{ id: string; tipo: string }>).find((c) => c.tipo === 'aviso')!;
    const a = bien(await pedir('GET', `/api/gestion/murales/avisos/${caso.id}`, 'mod2'));
    expect(a.que_tiene.sort()).toEqual(['danado', 'no_es_suyo']);
    const d = { visto: a.visto, accion: 'sacar', motivo: 'Ya no está: lo taparon.', sin_relacion: true };
    expect((await pedir('POST', `/api/gestion/murales/avisos/${caso.id}/decision`, 'mod', d)).status).toBe(403);
    bien(await pedir('POST', `/api/gestion/murales/avisos/${caso.id}/decision`, 'mod2', d));
    expect((await pedir('GET', '/api/murales/' + mural, null)).status).toBe(404);
    const f = await prisma.fotos.findFirstOrThrow({ where: { mural_id: mural } });
    expect((await foto(f.id, null)).status).toBe(404);
    // Su artista lee por qué y puede pedir que lo mire otra persona.
    expect(bien(await pedir('GET', `/api/murales/mios/${reclamo}`, 'beto'))).toMatchObject({ mural_estado: 'no_publicado', motivo: d.motivo, puede_pedir_otra_revision: true });
    bien(await pedir('POST', `/api/murales/mios/${reclamo}/otra-revision`, 'beto', { por_que: 'Sigue ahí, pasé hoy a verlo.' }));
    bien(await revisar(mural));
    expect((await ficha(mural)).foto_id).toBe(f.id);
  });

  it('sacarlo borra todo, y nadie lo vuelve a sumar sin su permiso', async () => {
    const { mural, reclamo } = await conArtista();
    bien(await pedir('PUT', `/api/murales/${mural}/gracias`, 'ana'));
    bien(await pedir('POST', `/api/murales/${mural}/mensajes`, 'ana', { artista_id: reclamo, texto: 'Me encanta este mural.' }), 201);
    const f = await prisma.fotos.findFirstOrThrow({ where: { mural_id: mural } });
    expect((await pedir('DELETE', `/api/murales/mios/${reclamo}`, 'ana')).status).toBe(404);
    expect(bien(await pedir('DELETE', `/api/murales/mios/${reclamo}`, 'beto'))).toEqual({ sacado: true });
    expect((await pedir('GET', '/api/murales/' + mural, null)).status).toBe(404);
    expect((await foto(f.id, 'mod')).status).toBe(404);
    expect(await prisma.fotos.count({ where: { usuario_id: cuenta('beto'), estado: { not: 'borrada' } } })).toBe(0);
    expect(await Promise.all([prisma.mural_gracias.count({ where: { mural_id: mural } }), prisma.mural_mensajes.count({ where: { usuario_id: cuenta('ana') } })])).toEqual([0, 0]);
    expect(await prisma.murales.findUniqueOrThrow({ where: { id: mural } })).toMatchObject({ estado: 'sacado', sumado_por: null, lat: null, artista_dicho: null });
    const otra = await pedir('POST', '/api/murales', 'cami', { ...donde, donde: 'esquina de Calle Dos y Uno', foto_id: await subir('cami') });
    expect([otra.status, otra.body.codigo]).toEqual([409, 'sacado']);
    // Quien lo pintó sí: lo mira una persona, que ve que ahí hubo uno sacado.
    const id = bien(await pedir('POST', '/api/murales/reclamos', 'beto', { ...LO_MIO, nuevo: { ...donde, foto_id: await subir('beto') }, fotos: [await subir('beto', 'prueba_mural')] }), 201).id;
    const { mural_id } = await prisma.mural_reclamos.findUniqueOrThrow({ where: { id } });
    expect(bien(await pedir('GET', `/api/gestion/murales/sugeridos/${mural_id}`, 'mod'))).toMatchObject({ lo_reclama: true, parecidos: [{ sacado: true }] });
    // Y puede arrepentirse antes de que lo miren.
    bien(await pedir('DELETE', `/api/murales/mios/${id}`, 'beto'));
    expect(await prisma.murales.count({ where: { id: mural_id } })).toBe(0);
  });

  it('quien borra su cuenta se lleva lo suyo, y antes lo puede bajar', async () => {
    const { mural, reclamo } = await conArtista();
    bien(await cargarAlias('beto', reclamo, 'sol.cordillera.ej'));
    bien(await pedir('POST', `/api/murales/${mural}/mensajes`, 'ana', { artista_id: reclamo, texto: 'Me encanta este mural.' }), 201);
    const copia = JSON.stringify(await prisma.$transaction((tx: any) => leerLoPropio(tx, cuenta('beto'))));
    expect(copia).toMatch(/sol\.cordillera\.ej.*Me encanta/);
    expect(copia).not.toContain(cuenta('ana'));
    await prisma.$transaction((tx: any) => borrarLoPropio(tx, cuenta('beto')));
    expect(await ficha(mural)).toMatchObject({ foto_id: null, artistas: [] });
    expect(await prisma.mural_reclamos.count({ where: { usuario_id: cuenta('beto') } })).toBe(0);
    expect(await prisma.fotos.count({ where: { usuario_id: cuenta('beto'), estado: { not: 'borrada' } } })).toBe(0);
  });

  it('las palabras las lee la moderación antes de que se vean, y puede no mostrarlas', async () => {
    const palabras = 'Ayudame con un aporte: mesa.perro en tu billetera.';
    const mural = await publicado();
    const reclamo = await reclamar('beto', mural, { palabras });
    expect(bien(await pedir('GET', `/api/gestion/murales/reclamos/${mural}`, 'mod')).reclamos[0].palabras).toBe(palabras);
    bien(await mirarReclamo(mural, { ...CONFIRMA, sin_palabras: [reclamo] }));
    expect((await ficha(mural)).artistas[0].palabras).toBeNull();
    expect(bien(await pedir('GET', `/api/murales/mios/${reclamo}`, 'beto')).sin_palabras).toBe(true);
    // Si no las saca, se ven. Y si cambian mientras se miran, hay que mirar de nuevo.
    const otro = await publicado();
    const suyo = await reclamar('beto', otro, { palabras: 'Un sol para el barrio.' });
    const { visto } = bien(await pedir('GET', `/api/gestion/murales/reclamos/${otro}`, 'mod'));
    await prisma.mural_reclamos.update({ where: { id: suyo }, data: { palabras: 'Otras palabras.' } });
    expect((await pedir('POST', `/api/gestion/murales/reclamos/${otro}/decision`, 'mod', { visto, sin_relacion: true, ...CONFIRMA })).status).toBe(409);
    bien(await mirarReclamo(otro, CONFIRMA));
    expect((await ficha(otro)).artistas[0].palabras).toBe('Otras palabras.');
  });

  it('reclamar de nuevo con otro alias también espera 24 horas, y avisa', async () => {
    const { mural, reclamo } = await conArtista();
    bien(await cargarAlias('beto', reclamo, 'sol.cordillera.ej'));
    bien(await mirarCuenta(reclamo));
    await reclamar('cami', mural);
    const { reclamos } = bien(await pedir('GET', `/api/gestion/murales/reclamos/${mural}`, 'mod'));
    const deCami = reclamos.find((r: { id: string }) => r.id !== reclamo).id;
    bien(await mirarReclamo(mural, { de_quien: 'una', reclamo_id: deCami, motivo: 'Sus pruebas tienen fecha.' }, 'disputas'));
    await reclamar('beto', mural, { cuenta: { nombre_completo: 'Nombre De Prueba', alias: 'otro.alias.ej', codigo: await codigo('beto') } });
    expect(await avisosDe('beto')).toContain('mural_cuenta_cambiada');
    bien(await mirarReclamo(mural, { de_quien: 'todas', motivo: 'Lo pintaron las dos.' }, 'disputas'));
    bien(await mirarCuenta(reclamo));
    const suyo = async () => (await ficha(mural)).artistas.find((a: { id: string }) => a.id === reclamo).alias;
    expect(await suyo()).toBeNull();
    const { alias_visible_desde } = await prisma.mural_reclamos.findUniqueOrThrow({ where: { id: reclamo } });
    expect(alias_visible_desde!.getTime()).toBeGreaterThan(Date.now() + 23 * 3_600_000);
    await prisma.mural_reclamos.update({ where: { id: reclamo }, data: { alias_visible_desde: new Date(Date.now() - 1000) } });
    expect(await suyo()).toBe('otro.alias.ej');
  });

  it('apagar los aportes con la cuenta por comprobar borra el nombre completo y el alias', async () => {
    const { reclamo } = await conArtista();
    bien(await cargarAlias('beto', reclamo, 'sol.cordillera.ej'));
    bien(await pedir('PATCH', `/api/murales/mios/${reclamo}/muestra`, 'beto', { aportes: false }));
    expect(await prisma.mural_reclamos.findUniqueOrThrow({ where: { id: reclamo } })).toMatchObject({ nombre_completo: null, alias: null, alias_estado: null });
    expect((await pedir('PATCH', `/api/murales/mios/${reclamo}/muestra`, 'beto', { aportes: true })).body.codigo).toBe('falta_alias');
    // Una ya comprobada se queda: no guarda el nombre.
    bien(await cargarAlias('beto', reclamo, 'sol.cordillera.ej'));
    bien(await mirarCuenta(reclamo));
    bien(await pedir('PATCH', `/api/murales/mios/${reclamo}/muestra`, 'beto', { aportes: false }));
    expect((await prisma.mural_reclamos.findUniqueOrThrow({ where: { id: reclamo } })).alias).toBe('sol.cordillera.ej');
  });

  it('después de otra revisión, las pruebas vuelven a tener fecha de borrado y se entera quien la pidió', async () => {
    for (const final of [undefined, { ...mirado, accion: 'no_publicar', desde_la_calle: false, motivo: 'Ya no está en la pared.' }]) {
      const { mural, reclamo } = await conArtista();
      bien(await pedir('POST', `/api/murales/${mural}/avisos`, 'ana', { que_tiene: 'danado' }), 201);
      const caso = (bien(await pedir('GET', '/api/gestion/murales', 'mod')) as Array<{ id: string; tipo: string }>).find((c) => c.tipo === 'aviso')!;
      const { visto } = bien(await pedir('GET', `/api/gestion/murales/avisos/${caso.id}`, 'mod'));
      bien(await pedir('POST', `/api/gestion/murales/avisos/${caso.id}/decision`, 'mod', { visto, accion: 'sacar', motivo: 'Ya no está: lo taparon.', sin_relacion: true }));
      bien(await pedir('POST', `/api/murales/mios/${reclamo}/otra-revision`, 'beto', { por_que: 'Sigue ahí, pasé hoy a verlo.' }));
      const pruebas = () => prisma.fotos.findMany({ where: { reclamo_id: reclamo, estado: 'en_revision' }, select: { borrar_en: true } });
      expect(await pruebas()).toEqual([{ borrar_en: null }]);
      const antes = (await avisosDe('beto')).filter((c) => c === 'mural_otra_revision').length;
      bien(await revisar(mural, final, 'mod2'));
      expect((await pruebas())[0].borrar_en!.getTime()).toBeGreaterThan(Date.now() + 89 * 86_400_000);
      expect((await avisosDe('beto')).filter((c) => c === 'mural_otra_revision')).toHaveLength(antes + 1);
    }
  });

  it('la foto que subió su artista se borra con su cuenta, y no vuelve con el sí de otra persona', async () => {
    const id = bien(await pedir('POST', '/api/murales/reclamos', 'beto', { ...LO_MIO, nuevo: { ...donde, foto_id: await subir('beto') }, fotos: [await subir('beto', 'prueba_mural')] }), 201).id;
    const { mural_id } = await prisma.mural_reclamos.findUniqueOrThrow({ where: { id } });
    bien(await revisar(mural_id));
    bien(await mirarReclamo(mural_id, CONFIRMA));
    const f = (await ficha(mural_id)).foto_id as string;
    expect((await foto(f, null)).status).toBe(200);
    await prisma.$transaction((tx: any) => borrarLoPropio(tx, cuenta('beto')));
    expect((await prisma.fotos.findUniqueOrThrow({ where: { id: f } })).estado).toBe('borrada');
    await reclamar('cami', mural_id);
    bien(await mirarReclamo(mural_id, CONFIRMA));
    expect(await ficha(mural_id)).toMatchObject({ foto_id: null, artistas: [{}] });
    expect((await foto(f, null)).status).toBe(404);
  });

  it('medio emoji o un carácter nulo no rompen nada', async () => {
    const foto_id = await subir('ana');
    expect((await pedir('POST', '/api/murales', 'ana', { ...donde, foto_id, nombre: 'Sol \ud83d' })).status).toBe(400);
    bien(await pedir('POST', '/api/murales', 'ana', { ...donde, foto_id, nombre: 'Sol 🌞' }), 201);
    for (const camino of ['/api/murales/%00', '/api/murales/mios/%00', '/api/gestion/murales/sugeridos/%00']) expect((await pedir('GET', camino, 'mod')).status, camino).toBe(404);
  });

  it('ningún sello dice quién, ni de qué mural se reclamó', async () => {
    const desde = new Date();
    const mural = await publicado();
    await reclamar('beto', mural);
    const sellos = (await prisma.events_raw.findMany({ where: { type: { startsWith: 'mural.' }, ingested_at: { gte: desde } }, orderBy: { ingested_at: 'asc' } })) as Array<{ payload: Record<string, unknown> }>;
    expect(sellos.map((s) => s.payload)).toEqual([{ nodo_key: 'santa_lucia', accion: 'sumado' }, { nodo_key: 'santa_lucia', accion: 'publicado', mural_id: mural }, { nodo_key: 'santa_lucia', accion: 'reclamado' }]);
  });
});
