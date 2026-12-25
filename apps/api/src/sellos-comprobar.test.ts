import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// WP-2.18 y ADR-096: seguir algo por su código, comprobar un sello por su
// huella y controlar el registro entero. Con la base real: el control lo
// escribe un disparador de Postgres.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'clave-de-prueba-comprobar';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { hashSello, seudonimo } = await import('./nucleo/index.js');

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

let server: any;
let base = '';
const marca = 'cmp' + Date.now().toString(36);
const persona = seudonimo('persona-' + marca);
const T0 = Date.parse('2026-12-20T12:00:00.000Z');

async function sellar(type: string, payload: Record<string, unknown>, minutos = 0) {
  const occurred_at = new Date(T0 + minutos * 60_000);
  const sello = { type, payload, hash: hashSello(type, occurred_at, { ...payload, marca }), occurred_at };
  await prisma.events_raw.create({ data: sello });
  return sello;
}
async function pedir(camino: string) {
  const res = await fetch(base + '/api/sellos/' + camino);
  const texto = await res.text();
  return { status: res.status, texto, body: JSON.parse(texto) as any };
}
const comprobar = (huella: string) => pedir('comprobar?huella=' + encodeURIComponent(huella));
const historia = (codigo: string) => pedir('historia?codigo=' + encodeURIComponent(codigo));

describe.skipIf(!dbUp)('Comprobar un registro (WP-2.18)', () => {
  let nodoId = '';
  const crearReporte = (sufijo: string, estado: string) =>
    prisma.reportes.create({
      data: {
        id: marca + sufijo,
        nodo_id: nodoId,
        categoria: 'prueba_' + marca,
        descripcion: 'texto que no va en la historia',
        estado,
        lat: -31.5,
        lng: -68.5,
        created_by_hash: persona,
        hash: marca + sufijo,
      },
    });

  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    base = 'http://127.0.0.1:' + server.address().port;
    const nodo = await prisma.nodos.create({
      data: { key: marca, nombre: marca, subtitle: '', foco: '', centro_lat: -31.5, centro_lng: -68.5, poblacion: 0 },
    });
    nodoId = nodo.id;
    await prisma.categorias.create({ data: { nodo_id: nodoId, code: 'prueba_' + marca, label: 'Vereda rota' } });
  });

  afterAll(async () => {
    await prisma.reportes.deleteMany({ where: { id: { startsWith: marca } } });
    await prisma.categorias.deleteMany({ where: { code: 'prueba_' + marca } });
    await prisma.oportunidades.deleteMany({ where: { id: { startsWith: marca } } });
    await prisma.nodos.deleteMany({ where: { key: marca } });
    await new Promise((resolve) => server.close(resolve));
  });

  it('una huella pública coincide; si alguien cambia el contenido en la base, deja de coincidir', async () => {
    const s = await sellar('test.comprobar.publico', { b: 1, aa: 2, marca });
    const bien = await comprobar(s.hash);
    expect(bien.status).toBe(200);
    expect(bien.body.data).toEqual({
      type: 'test.comprobar.publico',
      occurred_at: s.occurred_at.toISOString(),
      control: 'coincide',
    });

    await prisma.events_raw.update({ where: { hash: s.hash }, data: { payload: { b: 9, aa: 2, marca } } });
    expect((await comprobar(s.hash)).body.data.control).toBe('no_coincide');
    await prisma.events_raw.update({ where: { hash: s.hash }, data: { payload: s.payload } });
    expect((await comprobar(s.hash)).body.data.control).toBe('coincide');

    await prisma.events_raw.update({ where: { hash: s.hash }, data: { occurred_at: new Date(T0 + 1) } });
    expect((await comprobar(s.hash)).body.data.control).toBe('no_coincide');
    await prisma.events_raw.update({ where: { hash: s.hash }, data: { occurred_at: s.occurred_at } });
  });

  it('un sello de antes del control lo dice, en vez de afirmar que está igual', async () => {
    const s = await sellar('test.comprobar.viejo', { marca });
    await prisma.$executeRaw`UPDATE events_raw SET control = NULL WHERE hash = ${s.hash}`;
    expect((await comprobar(s.hash)).body.data.control).toBe('sin_control');
  });

  it('la huella de un sello con datos de una persona responde lo mismo que una que no existe', async () => {
    const conPersona = await sellar('test.comprobar.persona', { marca, moderador_hash: persona });
    const soloConteo = await sellar('residencia.declarada', { marca, zona: 'x' });
    const nada = await comprobar('0'.repeat(64));
    expect(nada.status).toBe(404);
    for (const s of [conPersona, soloConteo]) {
      const r = await comprobar(s.hash);
      expect([r.status, r.texto]).toEqual([nada.status, nada.texto]);
    }
  });

  it('una huella incompleta es un pedido inválido', async () => {
    expect((await comprobar('')).status).toBe(400);
    expect((await comprobar('5be1')).status).toBe(400);
  });

  it('la historia de un reporte va en orden, junta las confirmaciones y no dice quién', async () => {
    const r = await crearReporte('a', 'evaluating');
    await sellar('reporte.recibido', { reporte_id: r.id, created_by_hash: persona }, 1);
    for (const i of [2, 3, 4]) {
      await sellar('reporte.corroborado', { reporte_id: r.id, reportante_hash: seudonimo('v' + i) }, i);
    }
    await sellar(
      'reporte.estado_cambiado',
      { reporte_id: r.id, estado_anterior: 'received', estado_nuevo: 'evaluating', justificacion: 'Hay fotos.', moderador_hash: persona },
      5,
    );
    const h = await historia(r.id);
    expect(h.status).toBe(200);
    const a = (m: number) => new Date(T0 + m * 60_000).toISOString();
    expect(h.body.data).toEqual({
      codigo: r.id,
      clase: 'reporte',
      titulo: 'Vereda rota',
      pasos: [
        { type: 'reporte.recibido', occurred_at: a(1) },
        { type: 'reporte.corroborado', occurred_at: a(4), cuantos: 3 },
        { type: 'reporte.estado_cambiado', occurred_at: a(5), estado: 'evaluating', motivo: 'Hay fotos.' },
      ],
    });
    expect(h.texto).not.toMatch(/_hash|[0-9a-f]{32}|no va en la historia/);
  });

  it('lo que no es público responde igual que un código que no existe', async () => {
    const descartado = await crearReporte('b', 'descartado');
    const ficha = await prisma.oportunidades.create({
      data: {
        id: marca + 'c',
        tipo: 'productiva',
        titulo: 'sin revisar',
        descripcion: 'sin revisar',
        estado: 'under_review',
        nodo_key: 'capital',
        evidencia: {},
        actores: [],
        tags: [],
        created_by_hash: persona,
        hash: marca + 'c',
      },
    });
    const nada = await historia('no-existe-' + marca);
    expect(nada.status).toBe(404);
    for (const id of [descartado.id, ficha.id]) {
      const r = await historia(id);
      expect([r.status, r.texto]).toEqual([nada.status, nada.texto]);
    }
    await prisma.oportunidades.update({ where: { id: ficha.id }, data: { estado: 'validated' } });
    expect((await historia(ficha.id)).body.data).toMatchObject({ clase: 'oportunidad', titulo: 'sin revisar', pasos: [] });
    expect((await historia('con espacios')).status).toBe(400);
  });

  it('el control del registro cuenta todo y no lo vuelve a recorrer en cada pedido', async () => {
    const uno = await pedir('control');
    expect(uno.status).toBe(200);
    const { guardados, controlados, no_coinciden } = uno.body.data;
    expect(guardados).toBe(await prisma.events_raw.count());
    expect(controlados).toBeLessThan(guardados);
    expect(no_coinciden).toBe(0);
    expect((await pedir('control')).body.data.controlado_en).toBe(uno.body.data.controlado_en);
  });

  it('el libro no publica el control: se calcula con los datos que se ocultan', async () => {
    const res = await fetch(base + '/api/sellos?type=test.comprobar.persona');
    expect(await res.text()).not.toContain('control');
  });
});
