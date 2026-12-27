import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// WP-3.7, parte B: un testimonio se ve recién revisado, la ubicación en reserva
// no sale por ninguna lectura, y cada cambio de una ficha dice por qué.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-patrimonio-portal-mas-de-32';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { hoyEnSanJuan } = await import('./lib/territorio.js');
const { hashContenido } = await import('./nucleo/index.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `pat-${Date.now()}`;
const MOTIVO = 'Se revisó con la norma a la vista.';
const LAT = -30.1234567;
const LNG = -69.7654321;
const cuentas = ['mod', 'admin', 'vecino'].map((c) => `${marca}-${c}`);
const mod = signToken({ id: cuentas[0], rol: 'moderador' });
const admin = signToken({ id: cuentas[1], rol: 'admin' });
const vecino = signToken({ id: cuentas[2], rol: 'ciudadano' });

let server: Server;
let base = '';
let lugar = '';

async function pedir(metodo: string, ruta: string, cuerpo?: unknown, token: string | null = null): Promise<{ status: number; body: any }> {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}
const cuidar = (cambio: object, token = mod) => pedir('PATCH', '/api/patrimonio/' + lugar, { motivo: MOTIVO, ...cambio }, token);
const ficha = async () => (await pedir('GET', '/api/patrimonio/' + lugar)).body.data;
const enLaLista = async () => (await pedir('GET', '/api/patrimonio')).body.data.find((f: any) => f.activo_id === lugar);
const testimonio = {
  fecha_observacion: '2026-10-19',
  checklist: { grietas: true, cornisas: false, techos: false, maderos: true, muros: false },
};
const contar = (nota: string, token = vecino, extra: object = {}) =>
  pedir('POST', `/api/patrimonio/${lugar}/observaciones`, { ...testimonio, nota, ...extra }, token);
const revisar = (id: string, estado: string, token = mod, extra: object = {}) =>
  pedir('PATCH', `/api/patrimonio/observaciones/${id}/estado`, { estado, motivo: MOTIVO, ...extra }, token);
const publicados = async (): Promise<any[]> => (await pedir('GET', `/api/patrimonio/${lugar}/observaciones`)).body.data;

describe.skipIf(!dbUp)('patrimonio por pantallas', () => {
  beforeAll(async () => {
    server = createApp().listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const id of cuentas) await prisma.usuarios.create({ data: { id, email: `${id}@example.test`, password_hash: 'x', rol: 'moderador' } });
    lugar = (
      await prisma.activos.create({
        data: {
          tipo: 'patrimonio', titulo: `${marca} molino`, estado: 'aprobado', nodo_key: 'iglesia', subnodo_key: 'sj_iglesia_angualasto',
          lat: LAT, lng: LNG, created_by_hash: 'autor-secreto', hash: marca,
          patrimonio: { create: { proteccion_nivel: 'sin_declaratoria', proteccion_norma: '', reglas_acceso: [], acceso_lat: LAT, acceso_lng: LNG } },
        },
      })
    ).id;
    await prisma.$executeRaw`UPDATE activos SET geom = ST_SetSRID(ST_MakePoint(${LNG}, ${LAT}), 4326) WHERE id = ${lugar}`;
  });
  afterAll(async () => {
    await prisma.activos.deleteMany({ where: { id: lugar } });
    await prisma.avisos.deleteMany({ where: { titulo: { startsWith: marca } } });
    await prisma.usuarios.deleteMany({ where: { id: { in: cuentas } } });
    await new Promise((listo) => server.close(listo));
  });

  it('un testimonio espera la revisión: no se lee, y está en la bandeja sin decir de quién es', async () => {
    const alta = await contar('El techo de caña está entero.');
    expect(alta.status).toBe(201);
    const id = alta.body.data.observacion_id as string;
    expect(await publicados()).toEqual([]);

    const bandeja = await pedir('GET', '/api/gestion/pendientes?tipo=testimonio', undefined, mod);
    const fila = bandeja.body.data.find((f: any) => f.id === id);
    expect(fila).toMatchObject({ titulo: `${marca} molino`, texto: 'El techo de caña está entero.', estado: 'espera', tambien: 'vio grietas, maderas · el 19/10/2026', prueba: null, prueba_enlace: null });
    expect(JSON.stringify(bandeja.body)).not.toMatch(/_hash|secreto/);

    expect((await revisar(id, 'publicado', vecino)).status).toBe(403);
    expect((await revisar(id, 'publicado', mod, { motivo: 'corto' })).status).toBe(400);
    expect((await revisar(id, 'publicado', mod, { motivo: 'Lo contó juan@example.test ayer.' })).status).toBe(400);
    expect((await revisar(id, 'publicado', mod, { desde: 'espera' })).status).toBe(200);
    expect(await publicados()).toMatchObject([{ nota: 'El techo de caña está entero.', checklist: testimonio.checklist }]);
    // Ya decidido, no se vuelve a decidir.
    expect((await revisar(id, 'no_publicado')).status).toBe(409);

    const sello = await prisma.events_raw.findFirst({ where: { type: 'patrimonio.testimonio_revisado', payload: { path: ['observacion_id'], equals: id } } });
    expect(sello!.payload).toEqual({ activo_id: lugar, observacion_id: id, estado: 'publicado', motivo: MOTIVO });
  });

  it('lo que no se publica no se lee nunca, y dos revisiones a la vez dejan una sola', async () => {
    const id = (await contar('Otra cosa que no va.')).body.data.observacion_id;
    const dos = await Promise.all([revisar(id, 'no_publicado', mod), revisar(id, 'no_publicado', admin)]);
    expect(dos.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await publicados()).map((t) => t.nota)).not.toContain('Otra cosa que no va.');
  });

  it('nadie revisa lo que escribió, ni lo ve en su bandeja', async () => {
    const id = (await contar('Lo escribió quien modera.', mod)).body.data.observacion_id;
    expect((await revisar(id, 'publicado', mod)).status).toBe(403);
    const ids = async (token: string) => (await pedir('GET', '/api/gestion/pendientes?tipo=testimonio', undefined, token)).body.data.map((f: any) => f.id);
    expect(await ids(mod)).not.toContain(id);
    expect(await ids(admin)).toContain(id);
  });

  it('un día que no llegó o que no existe no vale; hoy sí', async () => {
    for (const fecha_observacion of ['2999-01-01', '2026-02-31']) expect((await contar('Muros.', vecino, { fecha_observacion })).status).toBe(400);
    expect((await contar('Hoy lo vi.', vecino, { fecha_observacion: hoyEnSanJuan(new Date()) })).status).toBe(201);
  });

  it('la ubicación: el punto, solo la zona o nada, en todas las lecturas', async () => {
    const recuadro = `?bbox=${LNG - 0.001},${LAT - 0.001},${LNG + 0.001},${LAT + 0.001}`;
    const lecturas = async () => {
      const respuestas = await Promise.all(
        ['/api/patrimonio', `/api/patrimonio/${lugar}`, '/api/activos?nodo=iglesia', '/api/activos' + recuadro, '/api/activos?nodo=iglesia&bbox=-70,-31,-69,-29'].map((r) => pedir('GET', r)),
      );
      return JSON.stringify(respuestas.map((r) => r.body));
    };
    expect(await ficha()).toMatchObject({ lat: LAT, lng: LNG, acceso_lat: LAT, lugar: 'Angualasto' });

    expect((await cuidar({ visibilidad: 'generalized' })).status).toBe(200);
    const conZona = await ficha();
    expect(conZona).toMatchObject({ nodo_key: 'iglesia', subnodo_key: 'sj_iglesia_angualasto', lugar: 'Angualasto', acceso_lat: null, acceso_lng: null });
    expect(await lecturas()).not.toMatch(/30\.1234|69\.7654/);
    // Achicando el recuadro tampoco se la encuentra.
    expect((await pedir('GET', '/api/activos' + recuadro)).body.data).toEqual([]);

    expect((await cuidar({ visibilidad: 'restricted' })).status).toBe(200);
    expect(await ficha()).toMatchObject({ titulo: `${marca} molino`, nodo_key: null, subnodo_key: null, lugar: null, acceso_lat: null });
    expect(await enLaLista()).toMatchObject({ nodo_key: null, subnodo_key: null, lugar: null, proteccion_nivel: 'sin_declaratoria' });
    expect(await lecturas()).not.toMatch(/30\.1234|69\.7654/);
  });

  it('en reserva, el libro de sellos tampoco dice el departamento, ni al filtrar ni al comprobar la huella', async () => {
    const hash = hashContenido(marca);
    await prisma.events_raw.create({
      data: { type: 'activo.propuesto', hash, occurred_at: new Date(), payload: { activo_id: lugar, nodo_key: 'iglesia', subnodo_key: 'sj_iglesia_angualasto', tipo: 'patrimonio' } },
    });
    const sellos = async (filtro = '') =>
      (await pedir('GET', '/api/sellos?type=activo.propuesto&limit=200' + filtro)).body.data.filter((x: any) => x.payload.activo_id === lugar);
    const comprobar = async () => (await pedir('GET', '/api/sellos/comprobar?huella=' + hash)).status;

    expect((await cuidar({ visibilidad: 'generalized' })).status).toBe(200);
    expect(await sellos('&nodo=iglesia')).toHaveLength(1);
    expect(await comprobar()).toBe(200);

    expect((await cuidar({ visibilidad: 'restricted' })).status).toBe(200);
    const [sello] = await sellos();
    expect(sello).toMatchObject({ hash: null, campos_ocultos: ['nodo_key', 'subnodo_key'] });
    expect(JSON.stringify(sello)).not.toContain('iglesia');
    expect(await sellos('&nodo=iglesia')).toEqual([]);
    expect(await comprobar()).toBe(404);
  });

  it('cada cambio pide un motivo, queda en el historial y dice qué cambió, no quién', async () => {
    expect((await pedir('PATCH', '/api/patrimonio/' + lugar, { proteccion_nivel: 'municipal' }, mod)).status).toBe(400);
    expect((await cuidar({ proteccion_nivel: 'municipal', motivo: 'corto' })).status).toBe(400);
    expect((await cuidar({ proteccion_nivel: 'municipal', motivo: 'Llamar al 264 512 3456 por dudas.' })).status).toBe(400);
    expect((await cuidar({ proteccion_nivel: 'municipal', proteccion_norma: 'Ordenanza 12', conservacion_estado: 'Informe técnico 3' })).status).toBe(200);
    const con = await ficha();
    expect(con.cambios[0]).toMatchObject({ que: ['proteccion', 'norma', 'conservacion'], motivo: MOTIVO });
    expect(Object.keys(con.cambios[0]).sort()).toEqual(['creado_en', 'motivo', 'que']);

    // Lo que no se manda queda como estaba, y lo vacío se quita.
    expect((await cuidar({ conservacion_estado: '' })).status).toBe(200);
    expect(await ficha()).toMatchObject({ proteccion_nivel: 'municipal', proteccion_norma: 'Ordenanza 12', conservacion_estado: null });
    expect((await cuidar({ proteccion_nivel: 'municipal' })).status).toBe(400);
  });

  it('la nota interna se guarda y no vuelve por ninguna lectura', async () => {
    expect((await cuidar({ sensible_nota: 'Hay que pedir la llave antes.' })).status).toBe(200);
    const f = await ficha();
    expect(JSON.stringify(f)).not.toContain('la llave');
    expect(f.cambios[0].que).toEqual([]);
    expect((await prisma.activos_patrimonio.findUnique({ where: { activo_id: lugar } }))!.sensible_nota).toBe('Hay que pedir la llave antes.');
  });

  const aviso = {
    nodo_key: 'san_juan', titulo: `${marca} viento fuerte`, cuerpo: 'Se esperan ráfagas durante la tarde del sábado.', tipo: 'riesgo_climatico',
    fuente_key: 'defensa_civil', fuente_nombre: 'Protección Civil de San Juan', fecha_corte: '2026-12-20', certeza: 'verificado', caduca_en: '2999-01-01',
  };
  const publicar = (cambio: object, token = admin) => pedir('POST', '/api/comunicacion/avisos', { ...aviso, ...cambio }, token);

  it('un aviso para todo San Juan se ve en cada departamento, y dice quién lo da como se escribe', async () => {
    expect((await publicar({}, mod)).status).toBe(403);
    const r = await publicar({});
    expect(r.status).toBe(201);
    expect(r.body.data.fuente).toMatchObject({ fuente_key: 'defensa_civil', fuente_nombre: 'Protección Civil de San Juan' });
    for (const nodo of ['caucete', 'iglesia']) {
      expect((await pedir('GET', '/api/comunicacion/avisos?nodo=' + nodo)).body.data.map((a: any) => a.id)).toContain(r.body.data.id);
    }
  });

  it('un desmentido puede no vencer; el vencimiento no va antes que la fuente, y no entran datos de personas', async () => {
    expect((await publicar({ titulo: `${marca} es falso`, tipo: 'desmentido', certeza: 'rumor_descartado', caduca_en: undefined })).status).toBe(201);
    expect((await publicar({ titulo: `${marca} sin fecha`, caduca_en: undefined })).status).toBe(400);
    expect((await publicar({ titulo: `${marca} al revés`, caduca_en: '2026-12-19' })).status).toBe(400);
    // Una fecha mal puesta no se podría borrar.
    for (const mal of [{ fecha_corte: '2998-01-01' }, { fecha_corte: '2026-11-31' }, { caduca_en: '2026-12-21' }, { caduca_en: '2998-02-31' }]) {
      expect((await publicar({ titulo: `${marca} mal`, ...mal })).status, JSON.stringify(mal)).toBe(400);
    }
    expect((await publicar({ titulo: `${marca} teléfono`, cuerpo: 'Llamen al 264 512 3456 si ven algo raro.' })).status).toBe(400);
  });
});
