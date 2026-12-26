import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// WP-3.4a, «¿Pasaste por ahí?», contra la base real: una persona, una
// respuesta; la ubicación no entra; un «sigue igual» frena el cierre.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-wp34a-con-mas-de-32-caracteres';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;
const { signToken } = await import('./lib/auth.js');
const { seudonimo } = await import('./nucleo/index.js');
const { traeUbicacion } = await import('./lib/confirmaciones.js');
const { ConfirmacionesDeReporteSchema, ReporteDetalleSchema, ReporteSeguidoSchema } = await import('@delocalsoy/contracts');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = 'wp34a-' + randomUUID();
const DIA = 86_400_000;
let server: any;
let base = '';
let nodoId = '';
const idsDeCuentas: string[] = [];

const cuenta = async (rol: 'ciudadano' | 'visitante' | 'moderador' = 'ciudadano') => {
  const u = await prisma.usuarios.create({ data: { email: `${marca}-${idsDeCuentas.length}@example.test`, password_hash: 'x', rol } });
  idsDeCuentas.push(u.id);
  return { id: u.id as string, token: signToken({ id: u.id, rol }) };
};
const reporte = async (estado: string, haceDias = 0, extra: Record<string, unknown> = {}): Promise<string> =>
  (
    await prisma.reportes.create({
      data: {
        nodo_id: nodoId, categoria: 'broken_lamp', lat: -31.55, lng: -68.73, is_synthetic: false,
        hash: marca + randomUUID(), created_at: new Date(Date.now() - haceDias * DIA), estado, ...extra,
      },
    })
  ).id;
const pedir = async (camino: string, token: string | null = null, cuerpo?: unknown, metodo = cuerpo === undefined ? 'GET' : 'POST') => {
  const r = await fetch(base + camino, {
    method: metodo,
    headers: { 'content-type': 'application/json', ...(token === null ? {} : { authorization: `Bearer ${token}` }) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  return { status: r.status, body: (await r.json()) as any };
};
const contar = (id: string, token: string | null, cuerpo: unknown) => pedir(`/api/reportes/${id}/confirmaciones`, token, cuerpo);
const detalle = async (id: string) => ReporteDetalleSchema.parse((await pedir(`/api/reportes/${id}`)).body.data);
const cerrar = (id: string, token: string) =>
  pedir(`/api/reportes/${id}/estado`, token, { estado: 'resolved', justificacion: 'Lo comprobó la inspección.' }, 'PATCH');

describe('la ubicación en el cuerpo', () => {
  it('se reconoce con cualquier nombre y en cualquier nivel, y lo demás pasa', () => {
    for (const c of [{ lat: 1 }, { LNG: 1 }, { a: { coords: [] } }, { nota: 'x', ubicacion: null }, [{ longitude: 1 }]]) expect(traeUbicacion(c)).toBe(true);
    for (const c of [{ respuesta: 'sigue_igual', nota: 'lat' }, null, 'lat', []]) expect(traeUbicacion(c)).toBe(false);
  });
});

describe.skipIf(!dbUp)('¿Pasaste por ahí? (WP-3.4a)', () => {
  beforeAll(async () => {
    execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: fileURLToPath(new URL('../../../', import.meta.url)), stdio: 'pipe' });
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = 'http://127.0.0.1:' + server.address().port;
    nodoId = (await prisma.nodos.findUniqueOrThrow({ where: { key: 'zonda' } })).id;
  }, 60000);
  afterAll(async () => {
    const ids = (await prisma.reportes.findMany({ where: { hash: { startsWith: marca } }, select: { id: true } })).map((r: { id: string }) => r.id);
    for (const id of ids) await prisma.events_raw.deleteMany({ where: { payload: { path: ['reporte_id'], equals: id } } });
    await prisma.confirmaciones.deleteMany({ where: { objeto_id: { in: ids } } });
    await prisma.reportes.deleteMany({ where: { id: { in: ids } } });
    await prisma.usuarios.deleteMany({ where: { id: { in: idsDeCuentas } } });
    server.closeAllConnections?.();
    await new Promise((listo) => server.close(listo));
  });

  it('una persona, una respuesta: la segunda da 409, también si llegan juntas', async () => {
    const id = await reporte('resolved');
    const [a, b] = [await cuenta(), await cuenta()];
    const juntas = await Promise.all([contar(id, a.token, { respuesta: 'se_arreglo' }), contar(id, a.token, { respuesta: 'sigue_igual' })]);
    expect(juntas.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(juntas.find((r) => r.status === 409)!.body.codigo).toBe('ya_respondiste');
    expect((await contar(id, b.token, { respuesta: 'cambio_parcial', estaba_cerca: true })).status).toBe(201);
    // La cuenta de visitante solo lee (ADR-031).
    expect((await contar(id, (await cuenta('visitante')).token, { respuesta: 'sigue_igual' })).status).toBe(403);
    expect(await prisma.confirmaciones.count({ where: { objeto_id: id } })).toBe(2);
    expect((await contar(id, null, { respuesta: 'se_arreglo' })).status).toBe(401);
  });

  it('el sello dice qué se respondió, y ni quién, ni la nota, ni si estaba cerca', async () => {
    const id = await reporte('resolved');
    const { id: quien, token } = await cuenta();
    await contar(id, token, { respuesta: 'se_arreglo', estaba_cerca: true, nota: 'Quedó bien.' });
    const [sello] = await prisma.events_raw.findMany({ where: { type: 'reporte.confirmado', payload: { path: ['reporte_id'], equals: id } } });
    expect(Object.keys(sello.payload as object).sort()).toEqual(['confirmacion_id', 'nodo_key', 'reporte_id', 'respuesta']);
    expect(JSON.stringify(sello)).not.toContain(seudonimo(quien));
  });

  it('rechaza la ubicación, los datos de personas y los campos que no conoce, sin guardar nada', async () => {
    const id = await reporte('resolved');
    const { token } = await cuenta();
    expect((await contar(id, token, { respuesta: 'se_arreglo', lat: -31.5, lng: -68.5 })).body.codigo).toBe('coordenadas_no');
    expect((await contar(id, token, { respuesta: 'se_arreglo', nota: 'Llamar a vecina@correo.com' })).body.codigo).toBe('datos_personales');
    for (const mal of [{}, { respuesta: 'otra' }, { respuesta: 'se_arreglo', quien: 'x' }, { respuesta: 'se_arreglo', nota: 'a'.repeat(281) }]) {
      expect((await contar(id, token, mal)).status).toBe(400);
    }
    expect(await prisma.confirmaciones.count({ where: { objeto_id: id } })).toBe(0);
  });

  it('cuándo se puede: resuelto, o en curso y sin cambios hace 30 días; «se arregló», solo resuelto', async () => {
    const { token } = await cuenta();
    const nuevo = await reporte('in_progress', 29);
    const viejo = await reporte('in_progress', 31);
    const recibido = await reporte('received', 90);
    for (const id of [nuevo, recibido]) {
      expect((await contar(id, token, { respuesta: 'sigue_igual' })).body.codigo).toBe('no_admite');
      expect((await detalle(id)).admite_confirmar).toBe(false);
    }
    expect((await detalle(viejo)).admite_confirmar).toBe(true);
    expect((await contar(viejo, token, { respuesta: 'se_arreglo' })).body.codigo).toBe('requiere_foto');
    expect((await contar(viejo, token, { respuesta: 'cambio_parcial' })).status).toBe(201);
    for (const id of [await reporte('descartado'), await reporte('resolved', 0, { is_synthetic: true }), 'no-existe']) {
      expect((await contar(id, token, { respuesta: 'sigue_igual' })).status).toBe(404);
    }
  });

  it('un «sigue igual» lo deja observado y la API no lo cierra; uno parcial no', async () => {
    const [vecina, mod] = [await cuenta(), await cuenta('moderador')];
    const parcial = await reporte('in_progress', 40);
    await contar(parcial, vecina.token, { respuesta: 'cambio_parcial' });
    expect((await detalle(parcial)).observado).toBe(false);
    expect((await cerrar(parcial, mod.token)).status).toBe(200);

    const id = await reporte('in_progress', 40);
    await contar(id, vecina.token, { respuesta: 'sigue_igual' });
    expect((await detalle(id)).observado).toBe(true);
    const r = await cerrar(id, mod.token);
    expect([r.status, r.body.codigo]).toEqual([409, 'observado']);
    expect((await detalle(id)).estado).toBe('in_progress');
  });

  it('quien modera lo revisa en público y recién ahí se cierra; si llegó otra respuesta, tiene que mirarla', async () => {
    const [mod, vecina] = [await cuenta('moderador'), await cuenta()];
    const id = await reporte('in_progress', 40);
    const observado = async (): Promise<string | null> =>
      (await pedir(`/api/gestion/reportes/${id}/confirmaciones`, mod.token)).body.data.observado_desde;
    const revisar = (cuerpo: object, token = mod.token) => pedir(`/api/reportes/${id}/observacion/revision`, token, { justificacion: 'Fuimos y la luz prende de noche.', ...cuerpo });

    expect((await revisar({ observado_desde: new Date().toISOString() })).body.codigo).toBe('no_observado');
    await contar(id, vecina.token, { respuesta: 'sigue_igual' });
    const primera = await observado();
    await contar(id, (await cuenta()).token, { respuesta: 'sigue_igual' });
    expect((await revisar({ observado_desde: primera })).body.codigo).toBe('hay_otra');
    const segunda = await observado();
    expect((await revisar({ observado_desde: segunda }, vecina.token)).status).toBe(403);
    expect((await revisar({ observado_desde: segunda, justificacion: 'corta' })).status).toBe(400);
    expect((await revisar({ observado_desde: segunda, justificacion: 'Lo vio vecina@correo.com ayer' })).body.codigo).toBe('datos_personales');
    expect((await cerrar(id, mod.token)).status).toBe(409);

    expect((await revisar({ observado_desde: segunda })).status).toBe(201);
    const d = await detalle(id);
    expect([d.observado, d.revisiones.map((r) => r.justificacion)]).toEqual([false, ['Fuimos y la luz prende de noche.']]);
    expect(d.corroboraciones).toBe('pocas');
    expect((await cerrar(id, mod.token)).status).toBe(200);
  });

  it('uno ya resuelto que alguien dice que sigue igual vuelve a Pendientes, hasta que se revisa', async () => {
    const mod = await cuenta('moderador');
    const id = await reporte('resolved', 20);
    const enPendientes = async (): Promise<any> => {
      for (let pagina = 1; ; pagina += 1) {
        const { data } = (await pedir(`/api/gestion/pendientes?tipo=reporte&pagina=${pagina}`, mod.token)).body;
        const mio = data.find((p: { id: string }) => p.id === id);
        if (mio !== undefined || data.length === 0) return mio;
      }
    };
    expect(await enPendientes()).toBeUndefined();
    await contar(id, (await cuenta()).token, { respuesta: 'sigue_igual' });
    const { entro, estado } = await enPendientes();
    expect(estado).toBe('resolved');
    expect((await pedir(`/api/reportes/${id}/observacion/revision`, mod.token, { observado_desde: entro, justificacion: 'Fuimos y ya estaba arreglado.' })).status).toBe(201);
    expect(await enPendientes()).toBeUndefined();
  });

  it('las cifras públicas van desde 5; quien modera ve las exactas y las notas, nunca quién', async () => {
    const id = await reporte('resolved');
    const mod = await cuenta('moderador');
    for (let i = 0; i < 5; i += 1) {
      if (i === 4) expect((await detalle(id)).se_arreglo).toBe('pocas');
      await contar(id, (await cuenta()).token, { respuesta: 'se_arreglo', estaba_cerca: i === 0, ...(i === 0 ? { nota: 'Ya prende.' } : {}) });
    }
    expect((await detalle(id)).se_arreglo).toBe(5);
    expect(JSON.stringify((await pedir(`/api/reportes/${id}`)).body)).not.toContain('Ya prende');
    const { body } = await pedir(`/api/gestion/reportes/${id}/confirmaciones`, mod.token);
    const d = ConfirmacionesDeReporteSchema.parse(body.data);
    expect(d.confirmaciones).toHaveLength(5);
    expect(d.confirmaciones.at(-1)).toMatchObject({ estaba_cerca: true, nota: 'Ya prende.', es_autor: false });
    expect(JSON.stringify(body)).not.toMatch(/hash/);
    expect((await pedir(`/api/gestion/reportes/${id}/confirmaciones`, (await cuenta()).token)).status).toBe(403);
  });

  it('los que seguís: lo que reportaste, corroboraste o contaste, cada uno una vez, y lo que contaste sale en tus datos', async () => {
    const [yo, otra] = [await cuenta(), await cuenta()];
    const mio = await reporte('resolved', 3, { created_by_hash: seudonimo(yo.id) });
    const ajeno = await reporte('received', 2, { created_by_hash: seudonimo(otra.id) });
    const quitado = await reporte('received', 1, { created_by_hash: seudonimo(otra.id) });
    for (const id of [ajeno, quitado]) expect((await pedir(`/api/reportes/${id}/corroboracion`, yo.token, {})).status).toBe(201);
    await contar(mio, yo.token, { respuesta: 'sigue_igual' });
    await prisma.reportes.update({ where: { id: quitado }, data: { estado: 'descartado' } });
    const lista = (await pedir('/api/me/reportes-seguidos', yo.token)).body.data.map((r: unknown) => ReporteSeguidoSchema.parse(r));
    expect(lista.map((r: any) => [r.id, r.relacion, r.observado])).toEqual([[ajeno, ['corroboracion'], false], [mio, ['reporte', 'confirmacion'], true]]);
    expect((await pedir('/api/me/reportes-seguidos', otra.token)).body.data.map((r: any) => [r.id, r.estado])).toEqual([[quitado, 'descartado'], [ajeno, 'received']]);
    expect((await pedir('/api/me/reportes-seguidos')).status).toBe(401);
    expect((await pedir('/api/me/export', yo.token)).body.data.confirmaciones).toMatchObject([{ objeto_id: mio, respuesta: 'sigue_igual' }]);
  });
});
