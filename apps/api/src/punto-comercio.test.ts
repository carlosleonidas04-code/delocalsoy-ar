import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Quien vende desde su casa no publica dónde vive (ADR-027, Ley 25.326): el
// punto de un comercio sale solo si su titular comprobado dijo que tiene local
// a la calle. Se recorre toda lectura GET de openapi.json buscando el punto.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'clave-de-prueba-punto-de-un-comercio';
const LIMITE = process.env.RATE_LIMIT_MAX;
process.env.RATE_LIMIT_MAX = '500';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

const RUTAS = Object.entries(
  JSON.parse(readFileSync(new URL('../../../docs/api/openapi.json', import.meta.url), 'utf8')).paths as Record<string, object>
)
  .filter(([, metodos]) => 'get' in metodos)
  .map(([ruta]) => ruta);

let server: any;
let base = '';

describe.skipIf(!dbUp)('el punto exacto de un comercio', () => {
  const marca = Date.now();
  const lugar = `punto_prueba_${marca}`;
  const CENTRO = { lat: -31.41, lng: -68.61 };
  // Lejos del centro del lugar, y con dígitos que no aparecen en otra fila.
  const CASA = { lat: -31.4917263, lng: -68.4918357 };
  const cerca = ({ lat, lng }: { lat: number; lng: number }) => `${lng - 0.001},${lat - 0.001},${lng + 0.001},${lat + 0.001}`;
  let quienCarga = '';
  let titular = '';
  let moderacion = '';
  let comercio = '';
  let suelto = '';
  let galpon = '';

  async function pedir(ruta: string, token = '', method = 'GET', cuerpo?: object) {
    const res = await fetch(base + ruta, {
      method,
      headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
    return { status: res.status, body: (await res.json()) as any };
  }
  async function cuenta(nombre: string, rol?: string): Promise<string> {
    const datos = { email: `punto-${nombre}-${marca}@example.test`, password: 'contrasena-larga-de-prueba-8' };
    expect((await pedir('/api/auth/register', '', 'POST', datos)).status).toBe(201);
    if (rol) await prisma.usuarios.update({ where: { email: datos.email }, data: { rol } });
    return (await pedir('/api/auth/login', '', 'POST', datos)).body.data.token;
  }
  const reclamar = (token: string) =>
    pedir(`/api/comercios/${comercio}/titular`, token, 'POST', {
      metodo: 'expediente', identificador: 'EXP-PUNTO-1', declaracion_consentimiento: true,
    });
  const declarar = (token: string, local_a_la_calle: boolean) =>
    pedir(`/api/comercios/${comercio}`, token, 'PATCH', { local_a_la_calle });
  const ids = async (ruta: string) => (await pedir(ruta)).body.data.map((c: any) => c.id);
  const ficha = async () => (await pedir(`/api/comercios/${comercio}`)).body.data;

  async function rutasConElPunto(): Promise<string[]> {
    const urls = RUTAS.flatMap((ruta) => {
      const conNodo = ruta.replace(/\{(key|nodo)\}/, 'capital');
      return /\{\w+\}/.test(conNodo) ? [comercio, suelto].map((id) => conNodo.replace(/\{\w+\}/, id)) : [conNodo];
    });
    urls.push(`/api/activos?mes=3&nodo=capital`, `/api/activos?bbox=${cerca(CENTRO)}`, `/api/comercios?bbox=${cerca(CENTRO)}`);
    const con: string[] = [];
    await Promise.all(
      urls.map(async (url) => {
        const texto = await (await fetch(base + url)).text();
        if (texto.includes(String(CASA.lat)) || texto.includes(String(CASA.lng))) con.push(url);
      })
    );
    return con.sort();
  }

  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    base = 'http://127.0.0.1:' + server.address().port;
    await prisma.subnodos.create({
      data: { key: lugar, nodo_key: 'capital', label: 'Lugar de prueba', type: 'locality', assignment_status: 'confirmed', ...CENTRO },
    });
    quienCarga = await cuenta('carga');
    titular = await cuenta('titular');
    moderacion = await cuenta('moderacion', 'moderador');

    const alta = await pedir('/api/comercios', quienCarga, 'POST', {
      nodo_key: 'capital', subnodo_key: lugar, titulo: `Pan casero ${marca}`, rubro_id: 'food_drink', tipo: 'local',
      local_a_la_calle: true, ...CASA,
    });
    expect(alta.status).toBe(201);
    comercio = alta.body.data.activo.id;
    const estado = { estado: 'aprobado', justificacion: 'Aprobado para la prueba del punto' };
    expect((await pedir(`/api/comercios/${comercio}/estado`, moderacion, 'PATCH', estado)).status).toBe(200);
    await prisma.activos_operativa.create({ data: { activo_id: comercio, temporada_meses: [3], capacity_status: 'sin_dato', procedencia: {} } as any });

    const cargar = async (tipo: string) =>
      (await pedir('/api/activos', quienCarga, 'POST', { tipo, titulo: `${tipo} ${marca}`, nodo_key: 'capital', subnodo_key: lugar, ...CASA })).body.data.id;
    suelto = await cargar('prestador');
    galpon = await cargar('inmueble');
    // Del inmueble el punto sí es público: se corre para que no se confunda con la casa.
    await prisma.activos.update({ where: { id: galpon }, data: { lat: -31.45, lng: -68.52 } });
  }, 60_000);

  afterAll(async () => {
    if (LIMITE === undefined) delete process.env.RATE_LIMIT_MAX;
    else process.env.RATE_LIMIT_MAX = LIMITE;
    await prisma.activos.deleteMany({ where: { id: { in: [comercio, suelto, galpon] } } });
    await prisma.subnodos.deleteMany({ where: { key: lugar } });
    await new Promise((resolve) => {
      server.close(resolve);
      server.closeAllConnections?.();
    });
  });

  it('sin que el titular lo diga, no sale por ninguna lectura, aunque quien lo cargó mande la marca', async () => {
    expect(await rutasConElPunto()).toEqual([]);
    expect(await ficha()).toMatchObject({ lat: null, lng: null, local_a_la_calle: false, subnodo_key: lugar });
  }, 60_000);

  it.each(['/api/comercios', '/api/activos'])('%s: un recuadro alrededor de la casa no lo encuentra; el del centro del lugar, sí', async (ruta) => {
    expect(await ids(`${ruta}?bbox=${cerca(CASA)}`)).not.toContain(comercio);
    expect(await ids(`${ruta}?bbox=${cerca(CENTRO)}`)).toContain(comercio);
  });

  it('lo que no es un comercio sigue mostrando su punto', async () => {
    const filas = (await pedir(`/api/activos?bbox=${cerca({ lat: -31.45, lng: -68.52 })}`)).body.data;
    expect(filas.find((a: any) => a.id === galpon)).toMatchObject({ lat: -31.45, lng: -68.52, geometry: { type: 'Point' } });
  });

  it('solo el titular comprobado puede ponerla: ni quien lo cargó, ni moderación, ni quien recién reclamó', async () => {
    expect((await reclamar(titular)).status).toBe(201);
    for (const token of [quienCarga, moderacion, titular]) expect((await declarar(token, true)).status).toBe(403);
    expect((await ficha()).lat).toBeNull();
  });

  it('con la marca sale el punto, y se puede sacar', async () => {
    expect((await pedir(`/api/comercios/${comercio}/titular`, moderacion, 'POST', {})).status).toBe(200);
    expect((await ficha()).lat).toBeNull();
    expect((await declarar(titular, true)).body.data).toMatchObject(CASA);
    expect(await ficha()).toMatchObject({ ...CASA, local_a_la_calle: true });
    for (const ruta of ['/api/comercios', '/api/activos']) {
      const filas = (await pedir(`${ruta}?bbox=${cerca(CASA)}`)).body.data;
      expect(filas.find((c: any) => c.id === comercio)).toMatchObject(CASA);
      expect(await ids(`${ruta}?bbox=${cerca(CENTRO)}`)).not.toContain(comercio);
    }
    expect((await declarar(titular, false)).body.data).toMatchObject({ lat: null, lng: null });
    expect(await rutasConElPunto()).toEqual([]);
  }, 60_000);

  it('sin punto cargado, la respuesta avisa que no hay ninguno a la vista', async () => {
    await prisma.activos.update({ where: { id: comercio }, data: { lat: null, lng: null } });
    expect((await declarar(titular, true)).body.data).toMatchObject({ local_a_la_calle: true, lat: null, lng: null });
    await prisma.activos.update({ where: { id: comercio }, data: CASA });
  });

  it('si la titularidad cambia de persona, la marca de la anterior no vale', async () => {
    expect((await declarar(titular, true)).status).toBe(200);
    // Hoy ninguna ruta pasa un comercio ya comprobado a otra persona: se hace en la base.
    await prisma.comercio_ficha.update({
      where: { activo_id: comercio },
      data: { titularidad: { estado: 'verificada', reclamado_por_hash: 'otra-persona' } },
    });
    expect(await ficha()).toMatchObject({ lat: null, local_a_la_calle: false });
  });

  it('sin nada que editar, 400', async () => {
    expect((await pedir(`/api/comercios/${comercio}`, quienCarga, 'PATCH', {})).status).toBe(400);
  });
});
