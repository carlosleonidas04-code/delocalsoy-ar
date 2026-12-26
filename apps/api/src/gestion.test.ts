import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// WP-2.12: lo que espera decisión, junto y del más antiguo al más nuevo, y que
// una decisión no pise a otra.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-gestion-mas-de-32-caracteres';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { seudonimo } = await import('./nucleo/index.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `gestion-${Date.now()}`;
const MOD = marca + '-mod';
const mod = signToken({ id: MOD, rol: 'moderador' });
const vecino = signToken({ id: marca + '-vecino', rol: 'ciudadano' });
const MOTIVO = 'Se revisó y corresponde a este lugar.';
// Más viejo que cualquier otra fila: así las propias salen primero.
const dia = (n: number) => new Date(Date.UTC(2001, 0, n));

let server: Server;
let base = '';
const id: Record<string, string> = {};
const activos: string[] = [];

type Respuesta = { status: number; body: any };
async function pedir(metodo: string, ruta: string, cuerpo?: unknown, token: string | null = mod): Promise<Respuesta> {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(token === null ? {} : { Authorization: 'Bearer ' + token }) },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}
const bandeja = async (consulta = ''): Promise<any[]> => (await pedir('GET', '/api/gestion/pendientes' + consulta)).body.data;
const mios = (filas: any[]) => filas.filter((f) => Object.values(id).includes(f.id));

async function activo(nombre: string, n: number, extra: object = {}, titularidad?: object): Promise<string> {
  const fila = await prisma.activos.create({
    data: {
      tipo: 'local', titulo: `${marca} ${nombre}`, nodo_key: 'capital', created_by_hash: 'autor-secreto', created_at: dia(n), ...extra,
      ...(titularidad === undefined ? {} : { comercio_ficha: { create: { rubro_id: 'gastronomia', atributos: {}, habilitacion: {}, titularidad } } }),
    },
  });
  activos.push(fila.id);
  return fila.id;
}

describe.skipIf(!dbUp)('la bandeja de gestión', () => {
  beforeAll(async () => {
    server = createApp().listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const nodo = await prisma.nodos.upsert({
      where: { key: 'capital' },
      update: {},
      create: { key: 'capital', nombre: 'Capital', subtitle: 'Centro', foco: 'Prueba', centro_lat: -31.5, centro_lng: -68.5, poblacion: 0 },
    });
    const reporte = (n: number, estado: string) =>
      prisma.reportes.create({
        data: { nodo_id: nodo.id, categoria: 'no-existe', descripcion: marca, estado, lat: -31.5, lng: -68.5, hash: `${marca}-${n}`, created_at: dia(n), created_by_hash: 'autor-secreto', reportado_por: 'alias-secreto' },
      });
    id.reporte = (await reporte(1, 'received')).id;
    id.enGestion = (await reporte(2, 'in_progress')).id;
    id.resuelto = (await reporte(3, 'resolved')).id;
    id.comercio = await activo('kiosco', 4, {}, { estado: 'no_reclamada' });
    id.recurso = await activo('canchita', 5);
    id.restringido = await activo('sitio reservado', 6, { visibilidad: 'restricted' });
    for (const quien of ['vecino', 'a', 'b']) {
      await prisma.usuarios.create({ data: { id: `${marca}-${quien}`, email: `${marca}-${quien}@example.test`, password_hash: 'x' } });
    }
    id.reclamado = await activo('panadería', 7, { estado: 'aprobado' }, { estado: 'reclamada', metodo: 'cuit' });
    await prisma.comercio_titulares.create({
      data: { activo_id: id.reclamado, usuario_id: marca + '-vecino', metodo: 'cuit', creado_en: dia(7), por_revisar_desde: dia(7) },
    });
    id.oferta = (await prisma.productos.create({ data: { activo_id: id.reclamado, slug: marca, nombre: 'Facturas', temporada_meses: [], created_by_hash: 'autor-secreto', created_at: dia(8) } })).id;
    const sello = (nombre: string, solicitante_hash: string) =>
      prisma.sellos_ess.create({ data: { nodo_key: 'capital', organizacion_nombre: `${marca} ${nombre}`, reciprocidad: true, trabajo_digno: true, precios_declarados: true, sin_descarte: true, solicitante_hash, hash: marca + nombre, created_at: dia(9) } as any });
    id.sello = (await sello('cooperativa', 'autor-secreto')).id;
    id.selloPropio = (await sello('mía', seudonimo(MOD))).id;
    id.oportunidad = (await prisma.oportunidades.create({ data: { tipo: 'recurso', titulo: 'Una huerta', descripcion: marca, nodo_key: 'capital', evidencia: { validationStatus: 'pending', descripcion: 'Acta de la reunión', reference_url: 'https://example.test/acta' }, actores: [{ role: 'provider', name: 'Cooperativa del barrio' }, { role: 'proposer' }], tags: ['huerta'], created_by_hash: 'autor-secreto', hash: marca, created_at: dia(10) } })).id;
    await prisma.oportunidad_conexiones.create({ data: { oportunidad_id: id.oportunidad, actor_origen: { role: 'provider', name: 'Cooperativa del barrio' }, actor_destino: { role: 'beneficiary', name: 'Comedor del barrio' }, tipo_vinculo: 'oferta', consentimiento_confirmado: true, created_by_hash: 'autor-secreto', hash: marca } });
    id.ficha = (await prisma.fichas_valoracion.create({ data: { nodo_key: 'capital', feature_id: 'sin-espacio', version: 'v1', respuestas: { usos_vitalidad: { observaciones: 'Hay sombra' } }, created_by_hash: 'autor-secreto', hash: marca, created_at: dia(11) } })).id;
  });
  afterAll(async () => {
    await prisma.reportes.deleteMany({ where: { descripcion: marca } });
    await prisma.sellos_ess.deleteMany({ where: { hash: { startsWith: marca } } });
    await prisma.oportunidad_conexiones.deleteMany({ where: { hash: marca } });
    await prisma.oportunidades.deleteMany({ where: { hash: marca } });
    await prisma.fichas_valoracion.deleteMany({ where: { hash: marca } });
    await prisma.activos.deleteMany({ where: { id: { in: activos } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    await new Promise((listo) => server.close(listo));
  });

  it('es solo para quien modera o administra', async () => {
    for (const ruta of ['/api/gestion/pendientes', '/api/gestion/comercios']) {
      expect((await pedir('GET', ruta, undefined, null)).status).toBe(401);
      expect((await pedir('GET', ruta, undefined, vecino)).status).toBe(403);
      expect((await pedir('GET', ruta)).status).toBe(200);
    }
  });

  it('junta los ocho tipos, y deja afuera lo decidido, lo reservado y el sello propio', async () => {
    const filas: any[] = [];
    // Otras pruebas dejan pendientes en la misma base: se recorren todas las páginas.
    for (let pagina = 1, vino = 1; vino > 0; pagina += 1) {
      const deEsta = await bandeja('?pagina=' + pagina);
      vino = deEsta.length;
      filas.push(...deEsta);
    }
    const propias = mios(filas);
    expect(propias.map((f) => f.tipo)).toEqual(expect.arrayContaining(['reporte', 'comercio', 'recurso', 'titularidad', 'oferta', 'sello', 'oportunidad', 'ficha']));
    const vistos = propias.map((f) => f.id);
    for (const afuera of [id.resuelto, id.restringido, id.selloPropio]) expect(vistos).not.toContain(afuera);
    expect(vistos.indexOf(id.reporte)).toBeLessThan(vistos.indexOf(id.enGestion));
    expect(propias.find((f) => f.id === id.oferta)).toMatchObject({ titulo: 'Facturas', comercio: `${marca} panadería`, estado: 'propuesto' });
    expect(propias.find((f) => f.id === id.oportunidad)).toMatchObject({ evidencia_revisada: false, prueba: 'Acta de la reunión', prueba_enlace: 'https://example.test/acta', nombra: 'Comedor del barrio, Cooperativa del barrio', tambien: 'huerta' });
    expect(propias.find((f) => f.id === id.ficha)).toMatchObject({ titulo: 'Espacio público', texto: 'Hay sombra', prueba: null, prueba_enlace: null, nombra: null, tambien: null });
    // Va del más antiguo al más nuevo, sin repetir entre páginas.
    const fechas = filas.map((f) => Date.parse(f.entro));
    expect(fechas).toEqual([...fechas].sort((a, b) => a - b));
    expect(new Set(filas.map((f) => f.tipo + f.id)).size).toBe(filas.length);
  });

  it('no dice de quién es nada', async () => {
    const todo = JSON.stringify([await bandeja(), await bandeja('?pagina=2')]);
    expect(todo).not.toMatch(/secreto|_hash/);
  });

  it('filtra por tipo, y los filtros suman lo mismo que todo', async () => {
    const total = async (consulta: string) => (await pedir('GET', '/api/gestion/pendientes' + consulta)).body.total as number;
    const partes = await Promise.all(['reporte', 'oferta', 'comercio,titularidad,sello', 'recurso', 'oportunidad', 'ficha'].map((t) => total('?tipo=' + t)));
    expect(partes.reduce((a, b) => a + b, 0)).toBe(await total(''));
    expect(new Set((await bandeja('?tipo=comercio,titularidad')).map((f) => f.tipo))).toEqual(new Set(['comercio', 'titularidad']));
    for (const mala of ['?tipo=otro', '?tipo=', '?pagina=0', '?pagina=a']) {
      expect((await pedir('GET', '/api/gestion/pendientes' + mala)).status).toBe(400);
    }
  });

  it('busca un comercio publicado por su nombre', async () => {
    const { data, total } = (await pedir('GET', `/api/gestion/comercios?q=${encodeURIComponent(marca.toUpperCase())}`)).body;
    expect(total).toBe(1);
    expect(data[0]).toMatchObject({ id: id.reclamado, tipo: 'comercio', estado: 'aprobado', titulo: `${marca} panadería` });
    expect(JSON.stringify(data)).not.toMatch(/secreto|_hash/);
    expect((await pedir('GET', '/api/gestion/comercios?q=%00')).status).toBe(400);
  });

  it('una decisión no pisa a otra: con el estado viejo, 409 y nada cambia', async () => {
    const casos: [string, object, () => Promise<string>][] = [
      [`/api/reportes/${id.enGestion}/estado`, { estado: 'descartado', justificacion: MOTIVO, desde: 'evaluating' }, async () => (await prisma.reportes.findUniqueOrThrow({ where: { id: id.enGestion } })).estado],
      [`/api/productos/${id.oferta}/estado`, { estado: 'aprobado', motivo: MOTIVO, desde: 'rechazado' }, async () => (await prisma.productos.findUniqueOrThrow({ where: { id: id.oferta } })).estado],
      [`/api/activos/${id.recurso}/estado`, { estado: 'aprobado', motivo: MOTIVO, desde: 'rechazado' }, async () => (await prisma.activos.findUniqueOrThrow({ where: { id: id.recurso } })).estado],
      [`/api/comercios/${id.comercio}/estado`, { estado: 'aprobado', justificacion: MOTIVO, desde: 'rechazado' }, async () => (await prisma.activos.findUniqueOrThrow({ where: { id: id.comercio } })).estado],
      [`/api/oportunidades/${id.oportunidad}/estado`, { estado: 'under_review', motivo: MOTIVO, desde: 'under_review' }, async () => (await prisma.oportunidades.findUniqueOrThrow({ where: { id: id.oportunidad } })).estado],
      [`/api/mercado/sellos-ess/${id.sello}/estado`, { estado: 'verificado', motivo: MOTIVO, desde: 'verificado' }, async () => (await prisma.sellos_ess.findUniqueOrThrow({ where: { id: id.sello } })).estado],
      [`/api/fichas-valoracion/${id.ficha}/estado`, { estado: 'descartada', motivo: MOTIVO, desde: 'corroborada' }, async () => (await prisma.fichas_valoracion.findUniqueOrThrow({ where: { id: id.ficha } })).estado],
    ];
    for (const [ruta, cuerpo, estado] of casos) {
      const antes = await estado();
      const r = await pedir('PATCH', ruta, cuerpo);
      expect([ruta, r.status, r.body.codigo]).toEqual([ruta, 409, 'cambio_concurrente']);
      expect(await estado()).toBe(antes);
    }
  });

  it('dos decisiones al mismo tiempo sobre una oferta: gana una sola y queda un solo sello', async () => {
    const decidir = (estado: string) => pedir('PATCH', `/api/productos/${id.oferta}/estado`, { estado, motivo: MOTIVO, desde: 'propuesto' });
    const r = await Promise.all([decidir('aprobado'), decidir('rechazado'), decidir('archivado')]);
    expect(r.map((x) => x.status).sort()).toEqual([200, 409, 409]);
    const sellos = await prisma.events_raw.count({ where: { type: 'producto.estado_cambiado', payload: { path: ['producto_id'], equals: id.oferta } } });
    expect(sellos).toBe(1);
    expect((await bandeja('?tipo=oferta')).map((f) => f.id)).not.toContain(id.oferta);
  });

  it('confirmar a un titular y dar un sello dejan su motivo, sin datos personales', async () => {
    const titular = `/api/comercios/${id.reclamado}/titular`;
    expect((await pedir('POST', titular, { accion: 'verificar', motivo: 'corto' })).status).toBe(400);
    expect((await pedir('POST', titular, { accion: 'verificar', motivo: 'Escribir a persona@example.com por esto' })).status).toBe(400);
    expect((await pedir('POST', titular, { accion: 'verificar', motivo: MOTIVO })).status).toBe(200);
    const historial = (await pedir('GET', `/api/comercios/${id.reclamado}/historial`)).body.data as any[];
    expect(historial.find((e) => e.type === 'comercio.titularidad_verificada')).toMatchObject({ motivo: MOTIVO });

    expect((await pedir('PATCH', `/api/mercado/sellos-ess/${id.sello}/estado`, { estado: 'verificado', motivo: MOTIVO })).status).toBe(200);
    const [evento] = await prisma.events_raw.findMany({ where: { type: 'mercado.sello_ess_estado', payload: { path: ['sello_id'], equals: id.sello } } });
    expect(evento.payload).toMatchObject({ motivo: MOTIVO });
    const quedan = (await bandeja('?tipo=titularidad,sello')).map((f) => f.id);
    expect(quedan).not.toContain(id.reclamado);
    expect(quedan).not.toContain(id.sello);
  });

  describe('un reclamo de titularidad', () => {
    const A = signToken({ id: marca + '-a', rol: 'ciudadano' });
    const B = signToken({ id: marca + '-b', rol: 'ciudadano' });
    const nuevo = async (n: number) => {
      const comercio = await activo(`reclamo ${n}`, 20 + n, { estado: 'aprobado' }, { estado: 'sin_reclamo' });
      const ruta = `/api/comercios/${comercio}/titular`;
      return {
        comercio,
        reclamar: (quien: string) => pedir('POST', ruta, { metodo: 'cuit', identificador: `${marca}-${n}`, declaracion_consentimiento: true }, quien),
        desistir: (quien: string) => pedir('POST', ruta, { accion: 'desistir', declaracion_consentimiento: true }, quien),
        decidir: (accion: string, entro?: string) => pedir('POST', ruta, { accion, motivo: MOTIVO, entro }),
        estado: async () => ((await prisma.comercio_ficha.findUniqueOrThrow({ where: { activo_id: comercio } })).titularidad as { estado: string }).estado,
        sellos: async (): Promise<string[]> =>
          (await prisma.events_raw.findMany({ where: { payload: { path: ['comercio_id'], equals: comercio } }, orderBy: { occurred_at: 'asc' } }))
            .map((e: { type: string }) => e.type.replace('comercio.titularidad_', '')),
      };
    };

    it('confirmar y rechazar a la vez: vale una sola, con su único sello', async () => {
      for (let n = 0; n < 8; n += 1) {
        const r = await nuevo(n);
        expect((await r.reclamar(A)).status).toBe(201);
        const estados = (await Promise.all([r.decidir('verificar'), r.decidir('rechazar')])).map((x) => x.status);
        expect(estados.sort()).toEqual([200, 409]);
        expect(await r.sellos()).toEqual(['reclamada', await r.estado()]);
      }
    });

    it('desistir y confirmar a la vez: el sello dice lo mismo que la ficha', async () => {
      for (let n = 10; n < 18; n += 1) {
        const r = await nuevo(n);
        await r.reclamar(A);
        const estados = (await Promise.all([r.desistir(A), r.decidir('verificar')])).map((x) => x.status);
        expect(estados.filter((e) => e === 200)).toHaveLength(1);
        expect(await r.sellos()).toEqual(['reclamada', await r.estado()]);
      }
    });

    it('dos personas reclaman a la vez: queda una sola', async () => {
      const r = await nuevo(20);
      expect((await Promise.all([r.reclamar(A), r.reclamar(B)])).map((x) => x.status).sort()).toEqual([201, 409]);
      expect(await r.sellos()).toEqual(['reclamada']);
    });

    it('si se miraba el de una persona y ahora reclama otra, no se le aplica', async () => {
      const r = await nuevo(21);
      await r.reclamar(A);
      // La fecha que manda la pantalla es la que le dio la bandeja.
      const visto = async (): Promise<string> => {
        for (let pagina = 1; ; pagina += 1) {
          const filas = await bandeja(`?tipo=titularidad&pagina=${pagina}`);
          const mio = filas.find((f) => f.id === r.comercio);
          if (mio !== undefined || filas.length === 0) return mio?.entro;
        }
      };
      const deA = await visto();
      expect(deA).toMatch(/^\d{4}-/);
      await r.desistir(A);
      expect((await r.reclamar(B)).status).toBe(201);
      for (const accion of ['verificar', 'rechazar']) {
        expect(await r.decidir(accion, deA)).toMatchObject({ status: 409, body: { codigo: 'cambio_concurrente' } });
      }
      expect(await r.estado()).toBe('reclamada');
      expect((await r.decidir('verificar', 'ayer')).status).toBe(400);
      expect((await r.decidir('verificar', await visto())).status).toBe(200);
      expect(await r.sellos()).toEqual(['reclamada', 'desistida', 'reclamada', 'verificada']);
    });
  });
});
