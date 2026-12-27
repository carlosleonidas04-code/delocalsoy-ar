import { execSync } from 'node:child_process';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// WP-3.8: proponer un lugar y contar lo que uno sabe. Nada se ve hasta que lo
// revisa otra persona, y ninguna lectura dice quién fue.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-lugares-publicos-mas-de-32';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { elQueSeParece } = await import('./lib/lugarParecido.js');
const { seudonimo } = await import('./nucleo/index.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `Lug${Date.now()}`;
const MOTIVO = 'Se comprobó que queda ahí y que es de la comunidad.';
const cuentas = ['mod', 'otro', 'vecino'].map((c) => `${marca}-${c}`);
const mod = signToken({ id: cuentas[0], rol: 'moderador' });
const otroMod = signToken({ id: cuentas[1], rol: 'moderador' });
const vecino = signToken({ id: cuentas[2], rol: 'ciudadano' });
const LUGAR = 'sj_iglesia_angualasto';

let server: Server;
let base = '';
let feature = '';

async function pedir(metodo: string, ruta: string, cuerpo?: unknown, token: string | null = null): Promise<{ status: number; body: any }> {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}
const propuesta = (nombre: string, extra: object = {}) => ({
  lugar: LUGAR,
  nombre: `${marca} ${nombre}`,
  que_es: 'cultura',
  donde: 'Frente a la plaza',
  detalle: 'Abre para toda la comunidad.',
  abierto_a_la_comunidad: true,
  ...extra,
});
const proponer = (nombre: string, extra: object = {}, token: string | null = vecino) => pedir('POST', '/api/lugares', propuesta(nombre, extra), token);
const decidir = (id: string, estado: string, token = mod, motivo: string | undefined = MOTIVO) =>
  pedir('PATCH', `/api/activos/${id}/estado`, { estado, motivo, desde: 'propuesto' }, token);
const contar = (id: string, texto: string, de_que = 'horario', token: string | null = vecino) =>
  pedir('POST', `/api/lugares/${id}/aportes`, { de_que, texto }, token);
const revisar = (id: string, estado: string, token = mod) => pedir('PATCH', `/api/lugares/aportes/${id}/estado`, { estado, motivo: MOTIVO, desde: 'espera' }, token);
const ficha = (id: string) => pedir('GET', '/api/lugares/' + id);
const enLaBandeja = async (id: string, token = mod): Promise<any> => {
  for (let pagina = 1; ; pagina += 1) {
    const { data, total } = (await pedir('GET', `/api/gestion/pendientes?tipo=recurso,aporte&pagina=${pagina}`, undefined, token)).body;
    const fila = data.find((p: any) => p.id === id);
    if (fila !== undefined || pagina * 10 >= total) return fila;
  }
};
const publicar = async (nombre: string, extra: object = {}): Promise<string> => {
  const { id } = (await proponer(nombre, extra)).body.data;
  expect((await decidir(id, 'aprobado')).status).toBe(200);
  return id;
};
const listado = (tipo: string, lugar = LUGAR, pagina = 1) => pedir('GET', `/api/lugares?lugar=${lugar}&tipo=${encodeURIComponent(tipo)}&pagina=${pagina}`);

describe('un nombre parecido', () => {
  const hay = ['Biblioteca Popular Franklin', 'Plaza de Mayo', 'Club Árbol Verde'].map((nombre) => ({ nombre }));
  it.each([
    ['biblioteca franklin', 'Biblioteca Popular Franklin'],
    ['Club arbol verde', 'Club Árbol Verde'],
    ['La Plaza de Mayo', 'Plaza de Mayo'],
    ['Plaza', null],
    ['Plaza Laprida', null],
    ['de la', null],
  ])('«%s»', (nombre, esperado) => expect(elQueSeParece(nombre, hay)?.nombre ?? null).toBe(esperado));
});

describe.skipIf(!dbUp)('un lugar público', () => {
  beforeAll(async () => {
    execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: fileURLToPath(new URL('../../../', import.meta.url)), stdio: 'pipe' });
    server = createApp().listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    for (const id of cuentas) await prisma.usuarios.create({ data: { id, email: `${id}@example.test`, password_hash: 'x', rol: 'moderador' } });
    const nodo = await prisma.nodos.findUniqueOrThrow({ where: { key: 'iglesia' }, include: { capas: true } });
    const capa =
      nodo.capas[0] ??
      (await prisma.capas.create({ data: { nodo_id: nodo.id, key: marca, nombre: 'Espacios de prueba', dominio: 'public_space', geometria: 'Point' } }));
    feature = (
      await prisma.features.create({
        data: { nodo_id: nodo.id, capa_id: capa.id, titulo: `${marca} paseo`, tipo: 'asset', estado: 'verified', fuente_label: 'Municipio', observado_at: new Date('2026-11-30T12:00:00Z'), lat: -30, lng: -69, is_synthetic: false },
      })
    ).id;
  });
  afterAll(async () => {
    await prisma.features.deleteMany({ where: { id: feature } });
    await prisma.capas.deleteMany({ where: { key: marca } });
    await prisma.activos.deleteMany({ where: { titulo: { startsWith: marca } } });
    await prisma.usuarios.deleteMany({ where: { id: { in: cuentas } } });
    await new Promise((listo) => server.close(listo));
  });

  it('una propuesta no se ve en ningún lado hasta que otra persona la aprueba', async () => {
    const r = await proponer('biblioteca');
    expect(r.status).toBe(201);
    const { id } = r.body.data;
    expect((await ficha(id)).status).toBe(404);
    expect((await listado('publico:cultura')).body.data.lugares.map((l: any) => l.id)).not.toContain(id);
    expect((await pedir('GET', `/api/lugares/parecidos?lugar=${LUGAR}&nombre=${marca} biblioteca`)).body.data).toBeNull();
    expect(await enLaBandeja(id)).toMatchObject({ tipo: 'recurso', titulo: `${marca} biblioteca`, tambien: 'cultura|Frente a la plaza' });
    expect(JSON.stringify(await enLaBandeja(id))).not.toContain(seudonimo(cuentas[2]));

    expect((await decidir(id, 'aprobado')).status).toBe(200);
    const { data } = (await ficha(id)).body;
    expect(data).toMatchObject({
      nombre: `${marca} biblioteca`, tipo: 'Bibliotecas y cultura', donde: 'Frente a la plaza', detalle: 'Abre para toda la comunidad.', protegido: false, aportes: [],
      lugar: { clave: LUGAR }, fuente: { nombre: 'Vecinos, con revisión' },
    });
    expect(JSON.stringify(data)).not.toContain(seudonimo(cuentas[2]));
    expect((await listado('publico:cultura')).body.data.lugares).toContainEqual(expect.objectContaining({ id, abre: 'lugar' }));
    expect((await pedir('GET', `/api/lugares/parecidos?lugar=iglesia&nombre=${marca} biblioteca`)).body.data).toMatchObject({ id });
    // Está también en lo que muestra «Qué hay» del departamento que lo contiene.
    const hay = (await pedir('GET', '/api/territorio/iglesia')).body.data.hay;
    expect(hay.dato.por_tipo.find((t: any) => t.tipo === 'publico:cultura')).toMatchObject({ nombre: 'Bibliotecas y cultura' });
  });

  it('quien la propuso no la decide ni la ve en la bandeja, y lee el motivo', async () => {
    const { id } = (await proponer('club', { que_es: 'deporte' }, mod)).body.data;
    expect(await enLaBandeja(id)).toBeUndefined();
    expect((await decidir(id, 'aprobado')).status).toBe(403);
    expect((await decidir(id, 'rechazado', otroMod, 'corto')).status).toBe(400);
    expect((await decidir(id, 'rechazado', otroMod)).status).toBe(200);
    const mios = (await pedir('GET', '/api/lugares/mios', undefined, mod)).body.data;
    expect(mios).toEqual([expect.objectContaining({ id, estado: 'rechazado', motivo: MOTIVO, que_es: 'deporte' })]);
    expect((await pedir('GET', '/api/lugares/mios', undefined, otroMod)).body.data).toEqual([]);
    expect((await pedir('GET', '/api/lugares/mios')).status).toBe(401);
    expect((await ficha(id)).status).toBe(404);
  });

  it('mandar lo mismo dos veces no lo guarda dos veces', async () => {
    const primera = await proponer('repetida');
    const segunda = await proponer('repetida');
    expect(segunda.status).toBe(200);
    expect(segunda.body.data).toEqual({ id: primera.body.data.id, duplicada: true });
    expect(await prisma.activos.count({ where: { titulo: `${marca} repetida` } })).toBe(1);
  });

  it('lo que ya se decidió se puede volver a mandar, y alguien lo mira de nuevo', async () => {
    const { id } = (await proponer('otra vez')).body.data;
    expect((await decidir(id, 'rechazado')).status).toBe(200);
    const nueva = (await proponer('otra vez')).body.data;
    expect(nueva).toMatchObject({ duplicada: false });
    expect(nueva.id).not.toBe(id);
    expect(await enLaBandeja(nueva.id)).toMatchObject({ estado: 'propuesto' });
    expect((await proponer('otra vez')).body.data).toEqual({ id: nueva.id, duplicada: true });

    // Un horario que cambió y vuelve a ser el de antes se puede contar de nuevo.
    const lugar = await publicar('con horario');
    for (const horario of ['De 8 a 12', 'De 9 a 13', 'De 8 a 12']) {
      const r = await contar(lugar, horario);
      expect(r.body.data).toMatchObject({ duplicado: false });
      expect((await revisar(r.body.data.aporte_id, 'publicado')).status).toBe(200);
    }
    expect((await ficha(lugar)).body.data.aportes.map((a: any) => a.texto)).toEqual(['De 8 a 12', 'De 9 a 13', 'De 8 a 12']);
  });

  it('la lectura pública de activos tampoco lo muestra hasta que se aprueba', async () => {
    const { id } = (await proponer('sin revisar', { detalle: 'Detalle sin revisar' })).body.data;
    // El filtro por mes usa otra consulta: con operativa cargada entraría.
    await prisma.activos_operativa.create({ data: { activo_id: id, temporada_meses: [3] } });
    const seLee = async () => {
      const rutas = ['', '&estado=propuesto', '&estado=rechazado', '&estado=aprobado', '&mes=3'];
      const leidas = await Promise.all(rutas.map((r) => pedir('GET', `/api/activos?subnodo=${LUGAR}${r}`)));
      return leidas.map((l) => {
        expect(l.status).toBe(200);
        return l.body.data.some((a: any) => a.id === id);
      });
    };
    expect(await seLee()).toEqual([false, false, false, false, false]);
    expect((await decidir(id, 'rechazado')).status).toBe(200);
    expect(await seLee()).toEqual([false, false, false, false, false]);
    const alFinal = { estado: 'aprobado', motivo: MOTIVO, desde: 'rechazado' };
    expect((await pedir('PATCH', `/api/activos/${id}/estado`, alFinal, mod)).status).toBe(200);
    expect(await seLee()).toEqual([true, false, false, true, true]);
  });

  it('a quien modera se le avisa si del lugar se muestra solo la zona', async () => {
    const id = await publicar('protegido');
    await prisma.activos.update({ where: { id }, data: { visibilidad: 'generalized' } });
    const { aporte_id } = (await contar(id, 'De 8 a 12')).body.data;
    expect(await enLaBandeja(aporte_id)).toMatchObject({ tambien: 'horario|zona' });
  });

  it('no acepta datos de personas, ni sin la casilla, ni sin sesión, ni un lugar que no existe', async () => {
    expect((await proponer('a', { donde: 'Llamar al 264 512 3456' })).status).toBe(400);
    expect((await proponer('a', { detalle: 'Escribir a ana@example.test' })).status).toBe(400);
    expect((await proponer('a', { abierto_a_la_comunidad: false })).status).toBe(400);
    expect((await proponer('a', { donde: ' ' })).status).toBe(400);
    expect((await proponer('a', {}, null)).status).toBe(401);
    expect((await proponer('a', { lugar: 'no_existe' })).status).toBe(404);
  });

  it('lo que cuenta un vecino se ve recién revisado, y no lo revisa quien lo contó', async () => {
    const id = await publicar('escuela', { que_es: 'educacion' });
    const horario = 'Lunes a viernes de 8 a 12:30 y de 16 a 20';
    const r = await contar(id, horario);
    expect(r.status).toBe(201);
    const { aporte_id } = r.body.data;
    expect((await contar(id, horario)).body.data).toEqual({ aporte_id, duplicado: true });
    expect((await ficha(id)).body.data.aportes).toEqual([]);
    expect(await enLaBandeja(aporte_id)).toMatchObject({ tipo: 'aporte', titulo: `${marca} escuela`, texto: horario, tambien: 'horario' });
    // El sello no trae lo que contó: el registro es público.
    const sello = await prisma.events_raw.findFirstOrThrow({ where: { type: 'lugar.contado', payload: { path: ['aporte_id'], equals: aporte_id } } });
    expect(JSON.stringify(sello.payload)).not.toContain('viernes');
    expect(sello.payload).not.toHaveProperty('created_by_hash');

    expect((await revisar(aporte_id, 'publicado', vecino)).status).toBe(403);
    expect((await revisar(aporte_id, 'publicado')).status).toBe(200);
    expect((await revisar(aporte_id, 'no_publicado', otroMod)).status).toBe(409);
    const { aportes } = (await ficha(id)).body.data;
    expect(aportes).toEqual([{ de_que: 'horario', texto: horario, en: expect.any(String) }]);

    const propio = (await contar(id, 'Tiene una rampa en la entrada', 'entrada', mod)).body.data.aporte_id;
    expect(await enLaBandeja(propio)).toBeUndefined();
    expect((await revisar(propio, 'publicado')).status).toBe(403);
    expect((await revisar(propio, 'no_publicado', otroMod)).status).toBe(200);
    expect((await ficha(id)).body.data.aportes).toHaveLength(1);
    expect((await contar(id, 'Preguntar por el 264 512 3456')).status).toBe(400);
    expect((await contar(id, 'Está abierto', 'horario', null)).status).toBe(401);
  });

  it('también vale para un elemento de una capa del mapa', async () => {
    const { data } = (await ficha(feature)).body;
    expect(data).toMatchObject({ nombre: `${marca} paseo`, donde: null, detalle: null, fuente: { nombre: 'Municipio', fecha_corte: '2026-11-30' }, lugar: { clave: 'iglesia' } });
    const { aporte_id } = (await contar(feature, 'Se entra sin escalones', 'entrada')).body.data;
    expect(await enLaBandeja(aporte_id)).toMatchObject({ nodo_key: 'iglesia', titulo: `${marca} paseo` });
    expect((await revisar(aporte_id, 'publicado')).status).toBe(200);
    expect((await ficha(feature)).body.data.aportes).toHaveLength(1);
  });

  it('en reserva no tiene ficha ni pendientes; con «solo la zona» no dice dónde queda', async () => {
    const id = await publicar('templo', { que_es: 'otro' });
    const { aporte_id } = (await contar(id, 'Abre los domingos')).body.data;
    await prisma.activos.update({ where: { id }, data: { visibilidad: 'generalized' } });
    expect((await ficha(id)).body.data).toMatchObject({ protegido: true, donde: null });
    await prisma.activos.update({ where: { id }, data: { visibilidad: 'restricted' } });
    expect((await ficha(id)).status).toBe(404);
    expect((await contar(id, 'Otra cosa')).status).toBe(404);
    expect(await enLaBandeja(aporte_id)).toBeUndefined();
  });

  it('un comercio y una cooperativa no son lugares de la comunidad: no abren esta ficha', async () => {
    const coop = await prisma.activos.create({
      data: { tipo: 'prestador', titulo: `${marca} cooperativa`, estado: 'aprobado', nodo_key: 'iglesia', created_by_hash: 'x' },
    });
    expect((await ficha(coop.id)).status).toBe(404);
    expect((await listado('prestador', 'iglesia')).body.data.lugares.find((l: any) => l.id === coop.id)).toMatchObject({ abre: null });
  });

  it('la lista va por orden alfabético y de a 20', async () => {
    await prisma.activos.createMany({
      data: Array.from({ length: 21 }, (_, i) => ({
        tipo: 'experiencia', titulo: `${marca} paseo ${String(i).padStart(2, '0')}`, estado: 'aprobado', nodo_key: 'iglesia', subnodo_key: LUGAR, created_by_hash: 'x',
      })),
    });
    const una = (await listado('experiencia')).body.data;
    expect(una.lugares).toHaveLength(20);
    expect(una.lugares.map((l: any) => l.nombre)).toEqual([...una.lugares.map((l: any) => l.nombre)].sort());
    expect((await listado('experiencia', LUGAR, una.paginas)).body.data.lugares.length).toBeGreaterThan(0);
    expect((await listado('experiencia', 'no_existe')).status).toBe(404);
    expect((await pedir('GET', '/api/lugares')).status).toBe(400);
  });
});
