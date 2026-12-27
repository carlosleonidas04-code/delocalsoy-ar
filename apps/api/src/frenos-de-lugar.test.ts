import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// 5.13, parte C (D-MA-32): frenar los pedidos de un lugar. El 12 es el intento
// del §11 de la especificación. Ningún lugar abrió todavía: acá se abre uno.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-frenos-mas-de-32-caracteres-si';
process.env.SEGUNDO_PASO_KEY = 'llave-de-prueba-de-segundo-paso-de-32-caracteres';
vi.mock('./lib/mercadoApertura.js', async (original) => ({
  ...(await original<typeof import('./lib/mercadoApertura.js')>()),
  lugarAbierto: (nodo: string) => nodo === 'zonda',
}));

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { faltaParaPublicar, faltaParaRecibirPedidos } = await import('./lib/titular.js');
const { cuandoSeMira } = await import('./lib/frenosDeLugar.js');
const { cifrar, codigoDe, intervaloDe } = await import('./lib/segundoPaso.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `lugar-${Date.now()}`;
const cuenta = (n: string) => `${marca}-${n}`;
const CLAVE = Buffer.from('12345678901234567890');
const ADM = signToken({ id: cuenta('adm'), rol: 'admin' });
const ANA = signToken({ id: cuenta('ana'), rol: 'ciudadano' });
const MOD = signToken({ id: cuenta('mod'), rol: 'moderador' });
const DISTRITO = `sj_zonda_${Date.now()}`;
const BARRIO = `${DISTRITO}_b`;
const APARTE = `${DISTRITO}_otro`;
const RUTA = '/api/gestion/frenos';

describe('«Mañana a las 8»', () => {
  it('es la hora de San Juan, también de noche, cuando en UTC ya es otro día', () => {
    expect(cuandoSeMira('manana', new Date('2026-12-28T01:30:00Z')).toISOString()).toBe('2026-12-28T11:00:00.000Z');
    expect(cuandoSeMira('manana', new Date('2026-12-31T15:00:00Z')).toISOString()).toBe('2027-01-01T11:00:00.000Z');
    expect(cuandoSeMira('cuatro_horas', new Date('2026-12-31T15:00:00Z')).toISOString()).toBe('2026-12-31T19:00:00.000Z');
  });
});

describe.skipIf(!dbUp)('frenar los pedidos de un lugar', () => {
  let server: Server;
  let base = '';
  const comercio: Record<string, string> = {};
  type R = { status: number; body: any };
  async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown): Promise<R> {
    const res = await fetch(base + ruta, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
      ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
    });
    return { status: res.status, body: await res.json().catch(() => null) };
  }
  /** Cada código sirve una sola vez: acá se olvida cuál se usó. */
  const codigo = async (): Promise<string> => {
    await prisma.segundo_paso.updateMany({ where: { usuario_id: cuenta('adm') }, data: { ultimo_intervalo: 0 } });
    return codigoDe(CLAVE, intervaloDe(Date.now()));
  };
  const frenar = async (alcance: string, clave: string, mas: object = {}, token = ADM) =>
    pedir('POST', RUTA, token, { alcance, clave, causa: 'falla', revisar: 'una_hora', codigo: await codigo(), ...mas });
  const frenado = async (alcance: string, clave: string, mas: object = {}): Promise<{ id: string; avisados: number }> => {
    const r = await frenar(alcance, clave, mas);
    expect(r.status, JSON.stringify(r.body)).toBe(201);
    return r.body.data;
  };
  const sacar = async (id: string, mas: object = {}, token = ADM) => pedir('DELETE', `${RUTA}/${id}`, token, { probado: true, codigo: await codigo(), ...mas });
  const afuera = async (lugar: string) => (await pedir('GET', `/api/mercado/frenos?lugar=${lugar}`, null)).body.data as Array<{ clave: string }>;
  const recibe = async (cual: string) => !(await faltaParaRecibirPedidos(prisma, comercio[cual])).includes('lugar_frenado');
  const avisos = async (n: string) =>
    ((await prisma.avisos_propios.findMany({ where: { usuario_id: cuenta(n) }, orderBy: { creado_en: 'asc' } })) as Array<{ clase: string }>).map((a) => a.clase);

  beforeAll(async () => {
    for (const [n, rol] of [['adm', 'admin'], ['mod', 'moderador'], ['ana', 'ciudadano'], ['beto', 'ciudadano'], ['lola', 'ciudadano']]) {
      await prisma.usuarios.create({
        data: { id: cuenta(n), email: `${cuenta(n)}@example.test`, password_hash: 'x', rol, segundo_paso: { create: { clave_cifrada: cifrar(CLAVE, cuenta(n)), activo_en: new Date() } } },
      });
    }
    const lugar = (key: string, label: string, type: string, parent_key: string | null) =>
      prisma.subnodos.create({ data: { nodo_key: 'zonda', key, label, type, parent_key, assignment_status: 'provisional' } });
    await lugar(DISTRITO, 'Distrito de prueba', 'district', null);
    await lugar(BARRIO, 'Barrio de prueba', 'barrio', DISTRITO);
    await lugar(APARTE, 'Otro lugar', 'locality', null);
    for (const [cual, titular, nodo_key, subnodo_key] of [['barrio', 'ana', 'zonda', BARRIO], ['aparte', 'beto', 'zonda', APARTE], ['cerrado', 'lola', 'ullum', null]] as const) {
      comercio[cual] = (await prisma.activos.create({
        data: {
          tipo: 'local', titulo: `${marca} ${cual}`, nodo_key, subnodo_key, estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
          comercio_ficha: { create: { rubro_id: 'retail.books', atributos: {}, habilitacion: {}, titularidad: {} } },
          titulares: { create: { usuario_id: cuenta(titular), estado: 'comprobado', metodo: 'cuit' } },
        },
      })).id;
    }
    server = createApp().listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  const limpiar = () => prisma.frenos_pedidos.deleteMany({ where: { puesto_por: cuenta('adm') } });
  beforeEach(async () => {
    await limpiar();
    await prisma.avisos_propios.deleteMany({ where: { usuario_id: { startsWith: marca } } });
  });
  afterAll(async () => {
    server?.close();
    await limpiar();
    await prisma.activos.deleteMany({ where: { titulo: { startsWith: marca } } });
    await prisma.subnodos.deleteMany({ where: { key: { in: [BARRIO, APARTE] } } });
    await prisma.subnodos.deleteMany({ where: { key: DISTRITO } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
  });

  it('corta los pedidos del lugar y de lo que tiene adentro, no publicar, y se dice por qué', async () => {
    const { id, avisados } = await frenado('lugar', DISTRITO);
    expect(avisados).toBe(1);
    expect(await Promise.all(['barrio', 'aparte'].map(recibe))).toEqual([false, true]);
    expect(await faltaParaPublicar(comercio.barrio)).not.toContain('lugar_frenado');
    const [f] = await afuera(BARRIO);
    expect(f).toMatchObject({ alcance: 'lugar', lugar: 'Distrito de prueba', causa: 'falla', motivo: null });
    expect(Object.keys(f).sort()).toEqual(['alcance', 'causa', 'clave', 'desde', 'lugar', 'motivo', 'revisar_en']);
    expect(await afuera(APARTE)).toEqual([]);
    const mio = (await pedir('GET', '/api/me/comercios', ANA)).body.data[0];
    expect(mio.falta_para_recibir_pedidos).toContain('lugar_frenado');
    expect(mio.frenos_de_lugar).toHaveLength(1);
    expect(await avisos('ana')).toEqual(['lugar_frenado']);
    expect((await prisma.events_raw.findFirst({ where: { type: 'mercado.freno_lugar' }, orderBy: { occurred_at: 'desc' } }))?.payload).toEqual({ alcance: 'lugar', clave: DISTRITO, causa: 'falla', accion: 'puesto' });

    expect((await sacar(id)).body.data.avisados).toBe(1);
    expect(await recibe('barrio')).toBe(true);
    expect(await avisos('ana')).toEqual(['lugar_frenado', 'lugar_sin_freno']);
    expect(await afuera(BARRIO)).toEqual([]);
  });

  it('el del departamento y el general alcanzan a todos; a quien ya estaba frenado no se le avisa de nuevo', async () => {
    const chico = await frenado('lugar', DISTRITO);
    const grande = await frenado('departamento', 'zonda');
    expect(grande.avisados).toBe(1);
    expect(await avisos('beto')).toEqual(['lugar_frenado']);
    expect(await afuera(BARRIO)).toHaveLength(2);
    // Sacar el chico no le devuelve los pedidos a nadie.
    expect((await sacar(chico.id)).body.data.avisados).toBe(0);
    expect(await recibe('barrio')).toBe(false);
    expect((await sacar(grande.id)).body.data.avisados).toBe(2);
    await frenado('todo', 'todo');
    expect(await Promise.all(['barrio', 'aparte'].map(recibe))).toEqual([false, false]);
    expect((await afuera('capital')).map((f) => f.clave)).toEqual(['todo']);
    // Donde todavía no se compra no se le avisa a nadie.
    expect(await avisos('lola')).toEqual([]);
  });

  it('al sacar uno dice cuál sigue: el que alcanza a todo el lugar, o el de una parte de adentro', async () => {
    const siguen = async (id: string) => {
      const { encima, adentro } = (await sacar(id)).body.data.siguen as Record<string, Array<{ clave: string }>>;
      return [encima.map((f) => f.clave), adentro.map((f) => f.clave)];
    };
    const todo = await frenado('todo', 'todo');
    const depto = await frenado('departamento', 'zonda');
    const barrio = await frenado('lugar', BARRIO);
    // Al otro lugar le vuelven los pedidos, y el barrio sigue frenado.
    expect(await siguen(todo.id)).toEqual([[], [BARRIO, 'zonda']]);
    expect(await siguen(depto.id)).toEqual([[], [BARRIO]]);
    const distrito = await frenado('lugar', DISTRITO);
    expect(await siguen(barrio.id)).toEqual([[DISTRITO], []]);
    const otraVez = await frenado('lugar', BARRIO);
    const otroDepto = await frenado('departamento', 'zonda');
    expect(await siguen(distrito.id)).toEqual([['zonda'], [BARRIO]]);
    expect(await siguen(otroDepto.id)).toEqual([[], [BARRIO]]);
    expect(await siguen(otraVez.id)).toEqual([[], []]);
    // El de un lugar vecino no tiene nada que ver.
    await frenado('lugar', APARTE);
    expect(await siguen((await frenado('lugar', DISTRITO)).id)).toEqual([[], []]);
  });

  it('12: sin código, con uno usado o con rol de moderación no se pone ni se saca', async () => {
    const pedido = { alcance: 'lugar', clave: DISTRITO, causa: 'falla', revisar: 'una_hora' };
    expect((await pedir('POST', RUTA, ADM, pedido)).status).toBe(403);
    expect((await frenar('lugar', DISTRITO, {}, MOD)).status).toBe(403);
    expect((await frenar('lugar', DISTRITO, {}, ANA)).status).toBe(403);
    expect((await pedir('POST', RUTA, null, pedido)).status).toBe(401);
    expect(await prisma.frenos_pedidos.count({ where: { clave: DISTRITO } })).toBe(0);

    const usado = await codigo();
    const puesto = await pedir('POST', RUTA, ADM, { ...pedido, codigo: usado });
    expect(puesto.status).toBe(201);
    const { id } = puesto.body.data;
    expect((await pedir('DELETE', `${RUTA}/${id}`, ADM, { probado: true, codigo: usado })).body.codigo).toBe('codigo');
    expect((await pedir('DELETE', `${RUTA}/${id}`, ADM, { probado: true })).status).toBe(403);
    expect((await sacar(id, {}, MOD)).status).toBe(403);
    expect((await sacar(id, { probado: false })).status).toBe(400);
    expect((await pedir('GET', `${RUTA}?lugar=${DISTRITO}`, MOD)).status).toBe(403);
    expect(await recibe('barrio')).toBe(false);
  });

  it('dos a la vez: queda uno; y sacado ya no se toca', async () => {
    // Con el mismo código entra un solo pedido: acá se prueba el freno, no el código.
    const poner = () => prisma.frenos_pedidos.create({ data: { alcance: 'lugar', clave: APARTE, causa: 'falla', revisar_en: new Date(), puesto_por: cuenta('adm') } });
    const [uno, otro] = await Promise.allSettled([poner(), poner()]);
    expect([uno.status, otro.status].sort()).toEqual(['fulfilled', 'rejected']);
    expect((await frenar('lugar', APARTE)).status).toBe(409);
    const { id } = (await prisma.frenos_pedidos.findFirstOrThrow({ where: { clave: APARTE } })) as { id: string };
    expect((await sacar(id)).status).toBe(200);
    expect((await sacar(id)).status).toBe(409);
    expect((await pedir('PATCH', `${RUTA}/${id}`, ADM, { revisar: 'manana' })).status).toBe(409);
  });

  it('la lista: dónde se puede, cuántos venden, los puestos y los sacados, sin quién', async () => {
    const { id } = await frenado('lugar', DISTRITO, { causa: 'otro', motivo: 'Hay un corte de luz en toda la zona.' });
    await sacar((await frenado('lugar', APARTE)).id);
    const r = await pedir('GET', `${RUTA}?lugar=${BARRIO}`, ADM);
    expect(r.body.data.donde).toEqual([
      { alcance: 'lugar', clave: BARRIO, lugar: 'Barrio de prueba', comercios: 1 },
      { alcance: 'departamento', clave: 'zonda', lugar: 'Zonda', comercios: 2 },
      { alcance: 'todo', clave: 'todo', lugar: '', comercios: 2 },
    ]);
    expect(r.body.data.puestos.find((f: { id: string }) => f.id === id)).toMatchObject({ comercios: 1, motivo: 'Hay un corte de luz en toda la zona.' });
    expect(r.body.data.sacados.some((f: { clave: string }) => f.clave === APARTE)).toBe(true);
    expect(JSON.stringify(r.body)).not.toContain(cuenta('adm'));
    expect((await pedir('GET', `${RUTA}?lugar=no_existe`, ADM)).status).toBe(404);
    const antes = (await prisma.frenos_pedidos.findUniqueOrThrow({ where: { id } })) as { revisar_en: Date };
    const p = await pedir('PATCH', `${RUTA}/${id}`, ADM, { revisar: 'cuatro_horas' });
    expect(new Date(p.body.data.revisar_en).getTime()).toBeGreaterThan(antes.revisar_en.getTime());
  });

  it('el motivo se publica: no lleva datos ni enlaces, y va solo con «otro»', async () => {
    const texto = await frenar('lugar', DISTRITO, { causa: 'otro', motivo: 'Llamá al 264 4123456 y preguntá.' });
    expect(texto).toMatchObject({ status: 400, body: { codigo: 'texto' } });
    expect((await frenar('lugar', DISTRITO, { causa: 'otro' })).status).toBe(400);
    expect((await frenar('lugar', DISTRITO, { motivo: 'Una falla de la plataforma.' })).status).toBe(400);
    expect((await frenar('lugar', 'sj_no_existe')).status).toBe(404);
    expect((await frenar('todo', 'zonda')).status).toBe(400);
    expect((await pedir('GET', '/api/mercado/frenos?lugar=no_existe', null)).status).toBe(404);
  });
});
