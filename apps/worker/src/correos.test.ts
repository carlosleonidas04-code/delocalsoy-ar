import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { createServer, type Server } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { elCorreo, elSitio, hayCorreo, NoExiste, smtp, type Carta } from '@delocalsoy/correo';

// 8.2: qué se manda, a quién, y qué pasa si no sale.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
const { prisma } = await import('@delocalsoy/db');
const { andan, mandarCorreos } = await import('./correos.js');
const { crearLatido } = await import('./latido.js');
const { limpiarVencidos } = await import('./limpieza.js');
const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `correos-${Date.now()}`;
const SITIO = 'https://ejemplo.test';
const MINUTO = 60_000;
const huellaDe = (s: string) => createHash('sha256').update(s).digest('hex');

let cartas: Carta[] = [];
let falla: Error | null = null;
const correo = {
  mandar: async (c: Carta) => {
    if (falla !== null) throw falla;
    cartas.push(c);
  },
};
const mandar = (enMs = 0) => mandarCorreos(() => new Date(Date.now() + enMs), correo, SITIO);
async function cuenta(nombre: string, confirmado = true) {
  const id = `${marca}-${nombre}`;
  const email = `${id}@example.test`;
  await prisma.usuarios.create({ data: { id, email, password_hash: 'x', correo_confirmado_en: confirmado ? new Date() : null } });
  return { id, email };
}
const pedir = (clase: string, para: string, usuario_id: string | null = null, hace = 0) =>
  prisma.correos.create({ data: { clase, para, usuario_id, creado_en: new Date(Date.now() - hace), probar_en: new Date(Date.now() - 1000) } });
const secretoDe = (c: Carta, camino: string) => new RegExp(`${SITIO}/#/${camino}/([\\w-]{43})\\n`).exec(c.texto)?.[1] ?? '';
const limpiar = () => prisma.correos.deleteMany({ where: { para: { startsWith: marca } } });

describe.skipIf(!dbUp)('mandar los correos', () => {
  beforeEach(async () => {
    await prisma.correos.deleteMany({});
    cartas = [];
    falla = null;
  });
  it('con el servicio caído, el latido lo dice aunque haya un solo correo esperando (7.6)', async () => {
    let minuto = 0;
    const latido = crearLatido(() => minuto * MINUTO);
    const { email } = await cuenta('caido');
    await pedir('contrasena', email);
    falla = new Error('el correo no salió: ECONNREFUSED');
    const avisa: number[] = [];
    for (; minuto <= 30; minuto += 0.25) {
      latido.anotar('correos', andan(await mandar(minuto * MINUTO)));
      if (latido.conFalla().includes('correos')) avisa.push(minuto);
    }
    expect([avisa[0], avisa.at(-1)]).toEqual([10, 30]);
    falla = null;
    latido.anotar('correos', andan(await mandar(40 * MINUTO)));
    expect(latido.conFalla()).toEqual([]);
  });
  afterAll(async () => {
    await limpiar();
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
  });

  it('la contraseña: enlace por 1 hora si hay cuenta confirmada; nada si no hay cuenta', async () => {
    const c = await cuenta('con');
    await pedir('contrasena', c.email);
    await pedir('contrasena', `${marca}-nadie@example.test`);
    expect(await mandar()).toEqual({ mandados: 1, descartados: 1, pendientes: 0 });
    expect(cartas.map((x) => x.para)).toEqual([c.email]);
    const secreto = secretoDe(cartas[0], 'clave-nueva');
    const filas = await prisma.correos.findMany({});
    expect(filas).toMatchObject([{ usuario_id: c.id, huella: huellaDe(secreto) }]);
    expect(JSON.stringify(filas)).not.toContain(secreto);
    const falta = filas[0].vence_en!.getTime() - Date.now();
    expect(falta).toBeGreaterThan(59 * MINUTO);
    expect(falta).toBeLessThanOrEqual(60 * MINUTO);
    // No se manda dos veces.
    expect(await mandar(5 * MINUTO)).toEqual({ mandados: 0, descartados: 0, pendientes: 0 });
  });

  it('pedir otro anula el anterior recién cuando el nuevo sale', async () => {
    const c = await cuenta('otro');
    await pedir('contrasena', c.email);
    await mandar();
    await pedir('contrasena', c.email);
    falla = new Error('no anda');
    expect(await mandar()).toMatchObject({ mandados: 0, pendientes: 1, falla: 'no anda' });
    const sirve = async (i: number) => (await prisma.correos.count({ where: { huella: huellaDe(secretoDe(cartas[i], 'clave-nueva')) } })) === 1;
    expect(await sirve(0)).toBe(true);
    falla = null;
    await mandar(2 * MINUTO);
    expect([await sirve(0), await sirve(1)]).toEqual([false, true]);
  });

  it('sin confirmar no lleva enlace: dice por qué', async () => {
    const c = await cuenta('sin', false);
    await pedir('contrasena', c.email);
    await mandar();
    expect(cartas[0].texto).toContain('nunca se confirmó');
    expect(cartas[0].texto).not.toContain('clave-nueva');
    expect(await prisma.correos.count()).toBe(0);
  });

  it('confirmar, cambiar y los avisos', async () => {
    const [nueva, ya, otra, pide] = [await cuenta('nueva', false), await cuenta('ya'), await cuenta('otra'), await cuenta('pide')];
    await pedir('confirmar', nueva.email, nueva.id, 5000);
    await pedir('confirmar', ya.email, ya.id, 4000);
    await pedir('cambiar', `${marca}-libre@example.test`, ya.id, 3000);
    await pedir('cambiar', otra.email, pide.id, 2000);
    await pedir('aviso_cambio', ya.email, ya.id, 1000);
    await pedir('aviso_contrasena', ya.email, ya.id);
    expect(await mandar()).toEqual({ mandados: 5, descartados: 1, pendientes: 0 });
    expect(cartas.map((c) => c.asunto)).toEqual(['Confirmá tu correo', 'Confirmá tu correo nuevo', 'Este correo ya tiene una cuenta', 'Pidieron cambiar el correo de tu cuenta', 'Tu contraseña cambió']);
    expect(secretoDe(cartas[0], 'correo/confirmar')).toHaveLength(43);
    expect(secretoDe(cartas[1], 'correo/cambiar')).toHaveLength(43);
    // El aviso al de antes no dice cuál es el nuevo.
    expect(cartas[3].texto).not.toContain('libre');
    expect((await prisma.correos.findMany({ orderBy: { creado_en: 'asc' } })).map((f: { clase: string }) => f.clase)).toEqual(['confirmar', 'cambiar', 'cambiar']);
    // La fila de la dirección ocupada queda igual que la otra: quien lo pidió la ve en la copia de sus datos.
    const [libre, ocupada] = await prisma.correos.findMany({ where: { clase: 'cambiar' }, orderBy: { creado_en: 'asc' } });
    for (const f of [libre, ocupada]) expect(f).toMatchObject({ huella: expect.any(String), vence_en: expect.any(Date), mandado_en: expect.any(Date) });
    expect(cartas[2].texto).not.toMatch(/http/);
  });

  it('el aviso de que pidieron sacar el segundo paso: las 24 horas corren desde que sale', async () => {
    const [c, sin] = [await cuenta('paso'), await cuenta('sin-pedido')];
    await prisma.recuperaciones.create({ data: { usuario_id: c.id, estado: 'avisada' } });
    await pedir('no_fui_yo', c.email, c.id, 1000);
    await pedir('no_fui_yo', sin.email, sin.id);
    const salio = async () => (await prisma.recuperaciones.findFirstOrThrow({ where: { usuario_id: c.id } })).aviso_salio_en;
    falla = new Error('no anda');
    await mandar();
    expect(await salio()).toBeNull();
    falla = null;
    // Lo cancelaron antes de que saliera: no le llega nada.
    expect(await mandar(2 * MINUTO)).toEqual({ mandados: 1, descartados: 1, pendientes: 0 });
    expect(Math.abs((await salio())!.getTime() - Date.now() - 2 * MINUTO)).toBeLessThan(MINUTO);
    const enlace = secretoDe(cartas[0], 'correo/no-fui-yo');
    const [fila] = await prisma.correos.findMany({});
    expect(fila.huella).toBe(huellaDe(enlace));
    // Sirve más que lo que dura abierto un pedido.
    expect(fila.vence_en!.getTime() - Date.now()).toBeGreaterThan(30 * 24 * 60 * MINUTO);
  });

  it('se sacó, o no se pudo comprobar: lo dice sin dar detalles y no deja nada', async () => {
    const c = await cuenta('fin');
    await pedir('aviso_sin_segundo_paso', c.email, c.id, 1000);
    await pedir('aviso_no_comprobado', c.email, c.id);
    expect((await mandar()).mandados).toBe(2);
    expect(cartas.map((x) => x.asunto)).toEqual(['Ya podés entrar con tu contraseña', 'No pudimos comprobar que la cuenta es tuya']);
    expect(await prisma.correos.count()).toBe(0);
  });

  it('si se cancela mientras sale, el enlace que llega no sirve', async () => {
    const c = await cuenta('cancela');
    await pedir('contrasena', c.email);
    // Lo que hace la API al cambiar la contraseña, justo cuando la carta está viajando.
    const mientras = { mandar: async (x: Carta) => { await prisma.correos.deleteMany({ where: { usuario_id: c.id } }); cartas.push(x); } };
    expect(await mandarCorreos(() => new Date(), mientras, SITIO)).toEqual({ mandados: 1, descartados: 0, pendientes: 0 });
    expect(cartas).toHaveLength(1);
    expect(await prisma.correos.count({ where: { OR: [{ usuario_id: c.id }, { para: c.email }] } })).toBe(0);
  });

  it('si no sale, insiste cada vez más espaciado y a la hora lo deja', async () => {
    const c = await cuenta('insiste');
    await pedir('contrasena', c.email);
    falla = new Error('no anda');
    expect((await mandar()).pendientes).toBe(1);
    expect(await mandar(30_000)).toEqual({ mandados: 0, descartados: 0, pendientes: 0 }); // todavía no toca
    expect((await mandar(61_000)).pendientes).toBe(1);
    expect((await mandar(61_000 + 61_000)).pendientes).toBe(0);
    falla = null;
    expect(await mandar(61 * MINUTO)).toEqual({ mandados: 0, descartados: 1, pendientes: 0 });
    expect(cartas).toEqual([]);
  });

  it('una dirección que no existe no frena a las demás', async () => {
    const [a, b] = [await cuenta('no-existe'), await cuenta('existe')];
    await pedir('contrasena', a.email, null, 1000);
    await pedir('contrasena', b.email);
    const una = { mandar: async (c: Carta) => { if (c.para === a.email) throw new NoExiste(); cartas.push(c); } };
    expect(await mandarCorreos(() => new Date(), una, SITIO)).toEqual({ mandados: 1, descartados: 1, pendientes: 0 });
    expect(cartas.map((c) => c.para)).toEqual([b.email]);
  });

  it('dos workers a la vez: sale una sola', async () => {
    const c = await cuenta('dos-workers');
    await pedir('contrasena', c.email);
    await Promise.all([mandar(), mandar()]);
    expect(cartas).toHaveLength(1);
  });

  it('la limpieza se lleva el pedido que nadie terminó en 30 días y el cerrado hace un año', async () => {
    const c = await cuenta('pedidos');
    const dias = (n: number) => new Date(Date.now() - n * 24 * 60 * MINUTO);
    const crear = (mas: object) => prisma.recuperaciones.create({ data: { usuario_id: c.id, ...mas } });
    await crear({ estado: 'cerrada', pedida_en: dias(400), cerrada_en: dias(366) });
    const queda = await crear({ estado: 'sacada', pedida_en: dias(60), cerrada_en: dias(59) });
    await crear({ pedida_en: dias(31) });
    expect((await limpiarVencidos()).recuperaciones).toBe(2);
    expect((await prisma.recuperaciones.findMany({ where: { usuario_id: c.id } })).map((r: { id: string }) => r.id)).toEqual([queda.id]);
  });

  it('la limpieza se lleva los vencidos y lo que en un día no salió', async () => {
    const c = await cuenta('limpieza');
    const con = (clase: string, mas: object) => prisma.correos.create({ data: { clase, para: c.email, usuario_id: c.id, ...mas } });
    const ya = new Date();
    await con('contrasena', { mandado_en: ya, vence_en: new Date(ya.getTime() - 1) });
    await con('confirmar', { mandado_en: ya, vence_en: new Date(ya.getTime() + MINUTO) });
    await con('aviso_cambio', { creado_en: new Date(ya.getTime() - 25 * 60 * MINUTO) });
    await con('aviso_contrasena', {});
    expect((await limpiarVencidos(ya)).correos).toBe(2);
    expect((await prisma.correos.findMany({ select: { clase: true } })).map((f: { clase: string }) => f.clase).sort()).toEqual(['aviso_contrasena', 'confirmar']);
  });
});

describe('por dónde sale', () => {
  it('sin configurar, o con la mitad, no hay correo; en producción la carpeta no vale y el sitio va cifrado', async () => {
    const todo = { CORREO_SERVIDOR: 'smtp.ejemplo.test', CORREO_USUARIO: 'u', CORREO_CLAVE: 'c', CORREO_REMITENTE: 'a@ejemplo.test', SITIO_WEB: SITIO + '/' };
    expect(hayCorreo({})).toBe(false);
    expect(elCorreo({})).toBeNull();
    expect(hayCorreo(todo)).toBe(true);
    expect(elSitio(todo)).toBe(SITIO);
    for (const falta of Object.keys(todo)) expect([falta, hayCorreo({ ...todo, [falta]: '' })]).toEqual([falta, false]);
    expect(hayCorreo({ ...todo, SITIO_WEB: 'http://ejemplo.test' })).toBe(false);
    expect(hayCorreo({ CORREO_CARPETA: '/tmp/x' })).toBe(true);
    expect(hayCorreo({ CORREO_CARPETA: 'x' })).toBe(false);
    expect(hayCorreo({ CORREO_CARPETA: '/tmp/x', NODE_ENV: 'production', SITIO_WEB: SITIO })).toBe(false);
  });

  it('el buzón de prueba guarda la carta entera', async () => {
    const raiz = await mkdtemp(join(tmpdir(), 'buzon-'));
    await elCorreo({ CORREO_CARPETA: raiz })!.mandar({ para: 'a@ejemplo.test', asunto: 'Hola', texto: 'Texto' });
    const [archivo] = await readdir(raiz);
    expect(JSON.parse(await readFile(join(raiz, archivo), 'utf8'))).toEqual({ para: 'a@ejemplo.test', asunto: 'Hola', texto: 'Texto' });
    await rm(raiz, { recursive: true });
  });

  /** Lo justo de un servidor SMTP para hablar con nodemailer. */
  async function conServidor(alDestinatario: string, prueba: (puerto: number, recibido: () => string) => Promise<void>) {
    let recibido = '';
    const servidor: Server = createServer((s) => {
      let enDatos = false;
      s.write('220 prueba\r\n');
      s.on('data', (d) => {
        for (const linea of d.toString().split('\r\n').filter((l) => l !== '')) {
          if (enDatos) {
            recibido += linea + '\n';
            if (linea === '.') { enDatos = false; s.write('250 ok\r\n'); }
          } else if (linea.startsWith('EHLO')) s.write('250-prueba\r\n250 AUTH PLAIN\r\n');
          else if (linea.startsWith('AUTH')) s.write('235 ok\r\n');
          else if (linea.startsWith('RCPT')) s.write(alDestinatario + '\r\n');
          else if (linea === 'DATA') { enDatos = true; s.write('354 dale\r\n'); }
          else s.write('250 ok\r\n');
        }
      });
      s.on('error', () => undefined);
    });
    await new Promise<void>((listo) => servidor.listen(0, '127.0.0.1', listo));
    try {
      await prueba((servidor.address() as { port: number }).port, () => recibido);
    } finally {
      servidor.close();
    }
  }
  const con = (puerto: number, sinCifrar: boolean) => smtp({ servidor: '127.0.0.1', puerto, usuario: 'u', clave: 'c', remitente: 'DELocalSoy.AR <no-responder@ejemplo.test>' }, sinCifrar);
  const CARTA = { para: 'vecina@ejemplo.test', asunto: 'Elegí una contraseña nueva', texto: 'Abrí esto' };

  it('por SMTP llega, es texto solo y dice que es automático; sin cifrado no manda nada', async () => {
    await conServidor('250 ok', async (puerto, recibido) => {
      await expect(con(puerto, false).mandar(CARTA)).rejects.toThrow(/no salió/);
      expect(recibido()).toBe('');
      await con(puerto, true).mandar(CARTA);
      expect(recibido()).toMatch(/Auto-Submitted: auto-generated/i);
      expect(recibido()).toMatch(/To: vecina@ejemplo\.test/);
      expect(recibido()).toMatch(/Content-Type: text\/plain/);
      expect(recibido()).not.toMatch(/text\/html/);
    });
  });

  it('distingue la dirección que no existe de una falla de paso, y ninguna repite el correo', async () => {
    await conServidor('550 no existe vecina@ejemplo.test', async (puerto) => {
      await expect(con(puerto, true).mandar(CARTA)).rejects.toBeInstanceOf(NoExiste);
    });
    await conServidor('451 probá después vecina@ejemplo.test', async (puerto) => {
      const err = await con(puerto, true).mandar(CARTA).catch((e: Error) => e);
      expect(err).not.toBeInstanceOf(NoExiste);
      expect((err as Error).message).toBe('el correo no salió: 451');
    });
  });
});
