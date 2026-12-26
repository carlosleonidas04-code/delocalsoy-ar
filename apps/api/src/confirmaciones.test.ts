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
const { traeCoordenadas, traeUbicacion } = await import('./lib/confirmaciones.js');
const { ConfirmacionesDeReporteSchema, ReporteDetalleSchema, ReporteSeguidoSchema } = await import('@delocalsoy/contracts');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = 'wp34a-' + randomUUID();
const DIA = 86_400_000;
let server: any;
let base = '';
let nodoId = '';
const idsDeCuentas: string[] = [];

const cuenta = async (rol: 'ciudadano' | 'visitante' | 'moderador' = 'ciudadano') => {
  const u = await prisma.usuarios.create({ data: { email: `${randomUUID()}@example.test`, password_hash: 'x', rol } });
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

describe('la ubicación escrita en la nota', () => {
  it('se reconoce, y no confunde otros números', () => {
    for (const t of ['-31.5375, -68.5364', '-31,5375 -68,5364', '31°32′15″S', 'google.com/maps/@-31', 'https://maps.app.goo.gl/x',
      'lat -31.53751 lng -68.53642', '-31.53751\n-68.53642', '(-31.53751) (-68.53642)', "31° 32' 15\" S", '31.5375° S', '31° 32.25′']) expect(traeCoordenadas(t), t).toBe(true);
    for (const t of ['Mide 1,5 por 2,5 metros.', 'Faltan 3 de 12.', 'Pasé el 12/12, a las 20.30.', 'Costó 12.500, 13.200 o más.',
      'El 3° 4 días seguidos sin luz.', 'Piso 2° 4.', 'Hacía 38° en la vereda.', 'El 2° semáforo no anda.', 'Entre el 3° o 4° poste.', 'Piso 3° E.']) expect(traeCoordenadas(t), t).toBe(false);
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
    for (const nota of ['-31.5375, -68.5364', 'Está en https://maps.app.goo.gl/abc']) {
      expect((await contar(id, token, { respuesta: 'se_arreglo', nota })).body.codigo).toBe('ubicacion_en_la_nota');
    }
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

  it('lo destraba otra persona que dice que cambió; quien lo trabó no puede, y quien modera tampoco', async () => {
    const [vecina, otra, mod] = [await cuenta(), await cuenta(), await cuenta('moderador')];
    const id = await reporte('in_progress', 40);
    // Lo que se dijo antes no destraba lo que se dice después.
    await contar(id, (await cuenta()).token, { respuesta: 'cambio_parcial' });
    await contar(id, vecina.token, { respuesta: 'sigue_igual' });
    expect((await contar(id, vecina.token, { respuesta: 'cambio_parcial' })).body.codigo).toBe('ya_respondiste');
    expect((await cerrar(id, mod.token)).body.codigo).toBe('observado');

    await contar(id, otra.token, { respuesta: 'cambio_parcial' });
    expect((await detalle(id)).observado).toBe(false);
    // Otro «sigue igual» lo vuelve a trabar.
    await contar(id, (await cuenta()).token, { respuesta: 'sigue_igual' });
    expect((await cerrar(id, mod.token)).status).toBe(409);
    await contar(id, (await cuenta()).token, { respuesta: 'cambio_parcial' });
    expect((await cerrar(id, mod.token)).status).toBe(200);
  });

  it('quien modera puede contestar como vecino, pero si lo destrabó no lo cierra: lo cierra otra cuenta', async () => {
    const [vecina, mod, otroMod] = [await cuenta(), await cuenta('moderador'), await cuenta('moderador')];
    const id = await reporte('in_progress', 40);
    await contar(id, vecina.token, { respuesta: 'sigue_igual' });
    await contar(id, mod.token, { respuesta: 'cambio_parcial' });
    expect((await detalle(id)).observado).toBe(false);
    const r = await cerrar(id, mod.token);
    expect([r.status, r.body.codigo]).toEqual([409, 'lo_destrabaste']);
    expect((await detalle(id)).estado).toBe('in_progress');
    expect((await cerrar(id, otroMod.token)).status).toBe(200);

    // Si además lo dijo un vecino, no fue solo su respuesta. Y sin nada que destrabar, contestar no le impide cerrar.
    for (const respuestas of [[vecina, 'sigue_igual', mod, 'cambio_parcial', await cuenta(), 'cambio_parcial'], [mod, 'cambio_parcial']] as const) {
      const otro = await reporte('in_progress', 40);
      for (let i = 0; i < respuestas.length; i += 2) {
        await contar(otro, (respuestas[i] as { token: string }).token, { respuesta: respuestas[i + 1] });
      }
      expect((await cerrar(otro, mod.token)).status).toBe(200);
    }
  });

  it('uno resuelto que alguien dice que sigue igual queda observado hasta que otra persona dice que se arregló', async () => {
    const id = await reporte('resolved', 20);
    await contar(id, (await cuenta()).token, { respuesta: 'sigue_igual' });
    expect((await detalle(id)).observado).toBe(true);
    await contar(id, (await cuenta()).token, { respuesta: 'se_arreglo' });
    expect((await detalle(id)).observado).toBe(false);
  });

  it('pasarlo a «en gestión» no lo destraba, y otra persona puede contestar enseguida', async () => {
    const mod = await cuenta('moderador');
    const id = await reporte('evaluating', 40);
    await contar(id, (await cuenta()).token, { respuesta: 'sigue_igual' });
    const paso = await pedir(`/api/reportes/${id}/estado`, mod.token, { estado: 'in_progress', justificacion: 'Se pidió la reparación.' }, 'PATCH');
    expect(paso.status).toBe(200);
    expect(await detalle(id)).toMatchObject({ estado: 'in_progress', observado: true, admite_confirmar: true });
    expect((await cerrar(id, mod.token)).body.codigo).toBe('observado');
    await contar(id, (await cuenta()).token, { respuesta: 'cambio_parcial' });
    expect((await cerrar(id, mod.token)).status).toBe(200);
  });

  it('un «sigue igual» que llega mientras se cierra no se pierde', async () => {
    const mod = await cuenta('moderador');
    const vecinas = await Promise.all(Array.from({ length: 25 }, () => cuenta()));
    for (const { token } of vecinas) {
      const id = await reporte('in_progress', 40);
      const [conto, cierre] = await Promise.all([contar(id, token, { respuesta: 'sigue_igual' }), cerrar(id, mod.token)]);
      const d = await detalle(id);
      expect(conto.status).toBe(201);
      // Entró antes: no se cerró. Entró después: se cerró y quedó observado. En los dos casos se ve.
      expect([cierre.status, d.estado, d.observado]).toEqual([cierre.status, cierre.status === 200 ? 'resolved' : 'in_progress', true]);
    }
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
