import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// M0-S2 (#483, ADR-044) y WP-3.9: referentes del lugar. Quien propone no
// ratifica, el acta no se guarda, la cuenta se une con un código de una vez y
// ninguna lectura dice qué cuenta es ni quién confirmó.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-referentes-mas-de-32-letras';
process.env.SEGUNDO_PASO_KEY = Buffer.alloc(32, 7).toString('base64');

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { hashPassword, signToken } = await import('./lib/auth.js');
const { cifrar, codigoDe, intervaloDe } = await import('./lib/segundoPaso.js');
const { seudonimo } = await import('./nucleo/index.js');
const { borrarLoPropio, leerLoPropio } = await import('./lib/borrarCuenta.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `ref${Date.now()}`;
const cuenta = (nombre: string) => `${marca}-${nombre}`;
const con = (nombre: string, rol: 'ciudadano' | 'admin' | 'moderador' | 'visitante') => signToken({ id: cuenta(nombre), rol });
const PROPONE = con('propone', 'admin');
const RATIFICA = con('ratifica', 'admin');
const MOD = con('mod', 'moderador');
const [ANA, BETO, CARO] = ['ana', 'beto', 'caro'].map((n) => con(n, 'ciudadano'));
const CLAVE = Buffer.alloc(20, 3);
const ACTA = `Acta ${marca} de la asamblea`;
const PORQUE = 'Lleva seis años en el taller y la conocen las cooperativas.';
const CENTRO = 'sj_capital_centro';

let server: Server;
let base = '';
let otroBarrio = '';

async function pedir(metodo: string, ruta: string, cuerpo?: unknown, token: string | null = null): Promise<{ status: number; body: any }> {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}
/** Cada código de la aplicación vale una vez: se vuelve a dejar disponible. */
async function deLaAplicacion(nombre: string): Promise<string> {
  await prisma.segundo_paso.update({ where: { usuario_id: cuenta(nombre) }, data: { ultimo_intervalo: 0 } });
  return codigoDe(CLAVE, intervaloDe(Date.now()));
}
const propuesta = (alias: string, cambios: object = {}) => ({
  nodo_key: 'capital', subnodo_key: CENTRO, alias: `${marca}_${alias}`, ambito: 'habitat', porque: PORQUE, esta_de_acuerdo: true, no_es_familia: true, ...cambios,
});
const proponer = (alias: string, cambios: object = {}, token: string | null = PROPONE) => pedir('POST', '/api/referentes', propuesta(alias, cambios), token);
const ratificar = async (id: string, token = RATIFICA, nombre = 'ratifica') =>
  pedir('POST', `/api/referentes/${id}/ratificar`, { acta: ACTA, codigo: await deLaAplicacion(nombre) }, token);
async function ratificado(alias: string, cambios: object = {}): Promise<string> {
  const { id } = (await proponer(alias, cambios)).body.data;
  const r = await ratificar(id);
  expect(r.status, JSON.stringify(r.body)).toBe(200);
  return id;
}
async function codigoPara(id: string): Promise<string> {
  const r = await pedir('POST', `/api/referentes/${id}/codigo`, { codigo: await deLaAplicacion('ratifica') }, RATIFICA);
  expect(r.status, JSON.stringify(r.body)).toBe(201);
  return r.body.data.codigo;
}
const unir = (codigo: string, token: string | null) => pedir('POST', '/api/referentes/unir', { codigo }, token);
async function conCuenta(alias: string, token: string, cambios: object = {}): Promise<string> {
  const id = await ratificado(alias, cambios);
  expect((await unir(await codigoPara(id), token)).status).toBe(200);
  return id;
}
const enGestion = async (id: string, token = RATIFICA) =>
  (await pedir('GET', '/api/referentes/gestion', undefined, token)).body.data.find((r: any) => r.id === id);
const mio = async (token: string) => (await pedir('GET', '/api/referentes/mio', undefined, token)).body.data;
const organizacion = async (nombre: string, extra: object = {}): Promise<string> =>
  (
    await prisma.actores_sociales.create({
      data: { tipo: 'organizacion', nombre_publico: `${marca} ${nombre}`, nodo_key: 'capital', subnodo_key: CENTRO, descripcion: 'Organiza fútbol infantil.', created_by_hash: 'x', hash: `${marca} ${nombre}`, ...extra },
    })
  ).id;
const contestar = (id: string, respuesta: string, token: string) => pedir('PUT', `/api/referentes/mio/organizaciones/${id}`, { respuesta }, token);
const corregir = (id: string, token: string) => pedir('DELETE', `/api/referentes/mio/organizaciones/${id}`, undefined, token);
const verificacion = async (id: string) => (await pedir('GET', `/api/actores-sociales/${id}`)).body.data.verificacion;
const sellos = (tipo: string, campo: string, valor: string) =>
  prisma.events_raw.findMany({ where: { type: tipo, payload: { path: [campo], equals: valor } }, orderBy: { occurred_at: 'asc' } });

describe.skipIf(!dbUp)('referentes del lugar', () => {
  beforeAll(async () => {
    execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: fileURLToPath(new URL('../../../', import.meta.url)), stdio: 'pipe' });
    server = createApp().listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const roles = { propone: 'admin', ratifica: 'admin', mod: 'moderador', ana: 'ciudadano', beto: 'ciudadano', caro: 'ciudadano' };
    for (const [nombre, rol] of Object.entries(roles)) {
      const id = cuenta(nombre);
      await prisma.usuarios.create({ data: { id, email: `${id}@example.test`, password_hash: 'x', rol } });
      if (rol === 'admin') await prisma.segundo_paso.create({ data: { usuario_id: id, clave_cifrada: cifrar(CLAVE, id), activo_en: new Date(), repuestos: [] } });
    }
    otroBarrio = (await prisma.subnodos.findFirstOrThrow({ where: { nodo_key: 'capital', key: { not: CENTRO }, parent_key: { not: CENTRO } } })).key;
  }, 60_000);
  afterAll(async () => {
    await prisma.referentes.deleteMany({ where: { alias: { startsWith: marca } } });
    await prisma.actores_sociales.deleteMany({ where: { hash: { startsWith: marca } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    server?.close();
  });

  describe('proponer y ratificar', () => {
    it('propone solo la administración, y lo propuesto no se ve afuera', async () => {
      expect((await proponer('a', {}, null)).status).toBe(401);
      expect((await proponer('a', {}, MOD)).status).toBe(403);
      const r = await proponer('taller');
      expect(r.status).toBe(201);
      const { id } = r.body.data;
      expect(JSON.stringify(r.body)).not.toContain('seis años');
      for (const q of ['', '?estado=propuesto', '?nodo=capital']) {
        expect((await pedir('GET', `/api/referentes${q}`)).body.data.some((x: any) => x.id === id)).toBe(false);
      }
      expect((await pedir('GET', '/api/referentes/gestion', undefined, MOD)).status).toBe(403);
      expect(await enGestion(id)).toMatchObject({ porque: PORQUE, es_propio: false, con_cuenta: false, estado: 'propuesto', lugar: { clave: CENTRO } });
      expect(await enGestion(id, PROPONE)).toMatchObject({ es_propio: true });
    });

    it.each([
      ['con espacios en el alias', { alias: 'Ana Quiroga' }],
      ['sin preguntarle', { esta_de_acuerdo: false }],
      ['de la familia', { no_es_familia: false }],
      ['sin contar por qué', { porque: 'corto' }],
      ['con un teléfono', { porque: 'Se la ubica en el 264 512 3456 a la tarde.' }],
      ['con un correo de alias', { alias: 'ana@example.test' }],
      ['con un lugar de otro departamento', { subnodo_key: 'sj_iglesia_angualasto' }],
      ['con un lugar que no existe', { subnodo_key: 'no_existe' }],
    ])('no propone %s', async (_que, cambios) => expect((await proponer('mal', cambios)).status).toBe(400));

    it('no hay dos con el mismo alias, tampoco a la vez ni con otras mayúsculas', async () => {
      const juntas = await Promise.all([proponer('doble'), proponer('doble', {}, RATIFICA), proponer('DOBLE')]);
      expect(juntas.map((r) => r.status).sort()).toEqual([201, 409, 409]);
    });

    it('quien propone no ratifica; con el acta y el código, sí, una sola vez', async () => {
      const { id } = (await proponer('radio', { ambito: 'comunicacion' })).body.data;
      expect((await ratificar(id, PROPONE, 'propone')).status).toBe(403);
      expect((await pedir('POST', `/api/referentes/${id}/no-ratificar`, { motivo: 'Falta que la conozcan en el barrio.' }, PROPONE)).status).toBe(403);
      expect((await pedir('POST', `/api/referentes/${id}/ratificar`, { acta: ACTA }, RATIFICA)).status).toBe(400);
      expect((await pedir('POST', `/api/referentes/${id}/ratificar`, { acta: ACTA, codigo: '000000' }, RATIFICA)).status).toBe(403);
      const r = await ratificar(id);
      expect(r.status).toBe(200);
      expect((await ratificar(id)).status).toBe(409);
      expect((await pedir('GET', '/api/referentes?ambito=comunicacion')).body.data).toContainEqual(expect.objectContaining({ id, estado: 'ratificado' }));
      const fila = await prisma.referentes.findUniqueOrThrow({ where: { id } });
      const [sello] = await sellos('referente.ratificado', 'referente_id', id);
      expect(fila.mandato_hash).toHaveLength(32);
      expect(JSON.stringify([fila, sello, r.body])).not.toContain(ACTA);
    });

    it('no ratificar pide un motivo, que lee solo quien propuso, y se puede volver a proponer', async () => {
      const { id } = (await proponer('feria')).body.data;
      const mandar = (motivo: string) => pedir('POST', `/api/referentes/${id}/no-ratificar`, { motivo }, RATIFICA);
      expect((await mandar('corto')).status).toBe(400);
      expect((await mandar('Falta que la conozcan en el barrio.')).status).toBe(200);
      expect(await enGestion(id, PROPONE)).toMatchObject({ estado: 'no_ratificado', motivo: 'Falta que la conozcan en el barrio.' });
      expect(await enGestion(id)).toBeUndefined();
      expect(JSON.stringify(await sellos('referente.no_ratificado', 'referente_id', id))).not.toContain('conozcan');
      expect((await proponer('feria')).status).toBe(201);
    });
  });

  describe('unir la cuenta', () => {
    it('el código sirve una vez, y no lo usa quien propuso ni una cuenta de visitante', async () => {
      const id = await ratificado('biblio');
      expect(await mio(ANA)).toBeNull();
      const codigo = await codigoPara(id);
      expect(codigo).toMatch(/^RF-[2-9A-Z]{5}-[2-9A-Z]{5}$/);
      expect(await enGestion(id)).toMatchObject({ con_cuenta: false, codigo_vence_en: expect.any(String) });
      expect(JSON.stringify(await prisma.referentes.findUnique({ where: { id } }))).not.toContain(codigo.slice(3, 8));
      expect((await unir(codigo, null)).status).toBe(401);
      expect((await unir(codigo, PROPONE)).status).toBe(403);
      expect((await unir(codigo, con('visita', 'visitante'))).status).toBe(403);
      expect((await unir('RF-22222-22222', ANA)).status).toBe(404);
      expect((await unir('cualquiera', ANA)).status).toBe(400);
      const juntas = await Promise.all([unir(codigo.toLowerCase().replace(/-/g, ' '), ANA), unir(codigo, BETO)]);
      expect(juntas.map((r) => r.status).sort()).toEqual([200, 404]);
      expect(await enGestion(id)).toMatchObject({ con_cuenta: true, codigo_vence_en: null });
      const gano = juntas[0].status === 200 ? 'ana' : 'beto';
      expect(await mio(gano === 'ana' ? ANA : BETO)).toMatchObject({ referente: { alias: `${marca}_biblio`, lugar: { clave: CENTRO } } });
      // Ni el registro ni la gestión dicen qué cuenta es.
      const visto = JSON.stringify([await sellos('referente.cuenta', 'referente_id', id), await enGestion(id), (await pedir('GET', '/api/referentes')).body]);
      expect(visto).not.toContain(cuenta(gano));
      expect(visto).not.toContain(seudonimo(cuenta(gano)));
      // Otro código le saca la confirmación a la cuenta de antes.
      await codigoPara(id);
      expect(await mio(gano === 'ana' ? ANA : BETO)).toBeNull();
    });

    it('un código vencido no sirve, y sin ratificar no hay código', async () => {
      const id = await ratificado('vencido');
      const codigo = await codigoPara(id);
      await prisma.referentes.update({ where: { id }, data: { codigo_vence_en: new Date(Date.now() - 1000) } });
      expect((await unir(codigo, CARO)).status).toBe(404);
      expect(await enGestion(id)).toMatchObject({ codigo_vence_en: null });
      const { id: sin } = (await proponer('sin_ratificar')).body.data;
      expect((await pedir('POST', `/api/referentes/${sin}/codigo`, { codigo: await deLaAplicacion('ratifica') }, RATIFICA)).status).toBe(404);
    });
  });

  describe('confirmar organizaciones', () => {
    it('ve las de su lugar, menos las que cargó', async () => {
      await conCuenta('huerta', CARO);
      const club = await organizacion('club');
      const deTodaCapital = await organizacion('de capital', { subnodo_key: null });
      const lejos = await organizacion('de otro barrio', { subnodo_key: otroBarrio });
      const propia = await organizacion('propia', { created_by_hash: seudonimo(cuenta('caro')) });
      const persona = await organizacion('persona', { tipo: 'persona', nombre_publico: null });
      const { por_contestar, esperan } = await mio(CARO);
      const ids = por_contestar.map((o: any) => o.id);
      expect(ids).toEqual(expect.arrayContaining([club, deTodaCapital]));
      for (const id of [lejos, propia, persona]) expect(ids).not.toContain(id);
      expect(esperan).toBeGreaterThanOrEqual(2);
      expect(por_contestar.find((o: any) => o.id === club)).toMatchObject({ nombre: `${marca} club`, dice: 'Organiza fútbol infantil.', lugar: { clave: CENTRO } });

      expect((await contestar(lejos, 'confirma', CARO)).status).toBe(404);
      expect((await contestar(persona, 'confirma', CARO)).status).toBe(404);
      expect((await contestar(propia, 'confirma', CARO)).status).toBe(403);
      expect((await contestar(club, 'confirma', MOD)).status).toBe(403);
      expect((await contestar(club, 'otra', CARO)).status).toBe(400);
      expect(await verificacion(club)).toBe('declarado');
    });

    it('confirmar se publica sin decir quién, y corregir lo deshace', async () => {
      const id = await organizacion('unión');
      expect((await contestar(id, 'confirma', CARO)).status).toBe(200);
      expect(await verificacion(id)).toBe('validado_por_referente');
      expect((await contestar(id, 'confirma', CARO)).status).toBe(200); // un reintento no lo anota dos veces
      const antes = await mio(CARO);
      expect(antes.por_contestar.some((o: any) => o.id === id)).toBe(false);
      expect(antes.contestadas[0]).toMatchObject({ id, respuesta: 'confirma' });
      expect((await corregir(id, CARO)).status).toBe(200);
      expect(await verificacion(id)).toBe('declarado');
      expect((await mio(CARO)).por_contestar.some((o: any) => o.id === id)).toBe(true);
      const anotado = await sellos('social.actor_confirmado', 'actor_id', id);
      expect(anotado.map((s: any) => s.payload)).toEqual([
        { actor_id: id, accion: 'confirma', confirmada: true },
        { actor_id: id, accion: 'deja_de_confirmar', confirmada: false },
      ]);
    });

    it('no conocerla no se publica, y con dos que confirman alcanza que quede uno', async () => {
      const id = await organizacion('cooperativa', { tipo: 'cooperativa' });
      expect((await contestar(id, 'no_la_conoce', CARO)).status).toBe(200);
      expect(await verificacion(id)).toBe('declarado');
      expect(await sellos('social.actor_confirmado', 'actor_id', id)).toEqual([]);
      expect((await mio(CARO)).contestadas).toContainEqual(expect.objectContaining({ id, respuesta: 'no_la_conoce' }));

      const otra = (await mio(ANA)) === null ? ANA : BETO;
      await conCuenta('salita', otra, { subnodo_key: undefined, ambito: 'salud' });
      const suyo = await mio(otra);
      expect(suyo.por_contestar.some((o: any) => o.id === id)).toBe(true);
      expect(JSON.stringify(suyo)).not.toContain('no_la_conoce');
      const juntas = await Promise.all([contestar(id, 'confirma', otra), contestar(id, 'confirma', CARO)]);
      expect(juntas.map((r) => r.status)).toEqual([200, 200]);
      expect((await contestar(id, 'de_cerca', CARO)).status).toBe(200);
      expect(await verificacion(id)).toBe('validado_por_referente');
      expect((await corregir(id, otra)).status).toBe(200);
      expect(await verificacion(id)).toBe('declarado');
    });

    it('al borrar la cuenta, el alias queda y nadie confirma con él', async () => {
      const id = await ratificado('se_va');
      const quien = cuenta('se-va');
      await prisma.usuarios.create({ data: { id: quien, email: `${quien}@example.test`, password_hash: 'x', rol: 'ciudadano' } });
      expect((await unir(await codigoPara(id), signToken({ id: quien, rol: 'ciudadano' }))).status).toBe(200);
      await prisma.usuarios.delete({ where: { id: quien } });
      expect(await enGestion(id)).toMatchObject({ estado: 'ratificado', con_cuenta: false });
    });

    it('lo que dijo en privado se va con su cuenta o con un código nuevo; lo confirmado queda', async () => {
      const id = await ratificado('privado');
      const quien = cuenta('priva');
      const TOKEN = signToken({ id: quien, rol: 'ciudadano' });
      await prisma.usuarios.create({ data: { id: quien, email: `${quien}@example.test`, password_hash: 'x', rol: 'ciudadano' } });
      expect((await unir(await codigoPara(id), TOKEN)).status).toBe(200);
      const [conocida, otra] = [await organizacion('conocida'), await organizacion('no conocida')];
      await contestar(conocida, 'confirma', TOKEN);
      await contestar(otra, 'de_cerca', TOKEN);
      expect((await prisma.$transaction((tx: any) => leerLoPropio(tx, quien))).referente).toMatchObject([{ respuestas: expect.arrayContaining([expect.objectContaining({ actor_id: otra, respuesta: 'de_cerca' })]) }]);
      const quedan = async () => (await prisma.referente_respuestas.findMany({ where: { referente_id: id } })).map((r: any) => r.actor_id);

      const codigo = await codigoPara(id);
      expect(await quedan()).toEqual([conocida]);
      expect((await unir(codigo, TOKEN)).status).toBe(200);
      await contestar(otra, 'no_la_conoce', TOKEN);
      await prisma.$transaction((tx: any) => borrarLoPropio(tx, quien));
      expect(await quedan()).toEqual([conocida]);
    });

    it('unir y borrar la cuenta a la vez no se rompe', async () => {
      for (let i = 0; i < 8; i++) {
        const id = await ratificado(`carrera${i}`);
        const codigo = await codigoPara(id);
        const quien = cuenta(`carrera${i}`);
        await prisma.usuarios.create({ data: { id: quien, email: `${quien}@example.test`, password_hash: hashPassword('clave-larga-9'), rol: 'ciudadano' } });
        const TOKEN = signToken({ id: quien, rol: 'ciudadano' });
        const [unida, borrada] = await Promise.all([unir(codigo, TOKEN), pedir('POST', '/api/me/borrar', { password: 'clave-larga-9', entiendo: true }, TOKEN)]);
        expect([200, 401]).toContain(unida.status);
        expect(borrada.status).toBe(200);
        expect(await enGestion(id)).toMatchObject({ con_cuenta: false });
      }
    });
  });
});
