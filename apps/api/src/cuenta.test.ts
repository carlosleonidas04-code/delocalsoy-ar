import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// 8.4: corregir los datos propios y borrar la cuenta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-cuenta-mas-de-32-caracteres';
process.env.TITULARES_KEY = 'clave-de-prueba-de-titulares-con-mas-de-32';
process.env.SEGUNDO_PASO_KEY = Buffer.alloc(32, 7).toString('base64');
process.env.TRUST_PROXY = '1';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { hashPassword, signToken } = await import('./lib/auth.js');
const { leerLoPropio } = await import('./lib/borrarCuenta.js');
const { seudonimo } = await import('./nucleo/index.js');
const { redisCommand } = await import('@delocalsoy/redis');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `cta-${Date.now()}`;
const CLAVE = 'la-clave-de-antes';
const NUEVA = 'la-clave-de-ahora';
const HASH = hashPassword(CLAVE);
let n = 0;
let server: Server;
let base = '';
const comercios: string[] = [];

type Respuesta = { status: number; body: any; cookies: string[] };
async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown, cookie = ''): Promise<Respuesta> {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      'X-Forwarded-For': `10.8.4.${++n % 250}`,
      ...(cookie ? { cookie } : {}),
      ...(token === null ? {} : { Authorization: 'Bearer ' + token }),
    },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  });
  return { status: res.status, body: await res.json().catch(() => null), cookies: res.headers.getSetCookie() };
}
async function cuenta(nombre: string, rol = 'ciudadano') {
  const id = `${marca}-${nombre}`;
  const email = `${id}@example.test`;
  await prisma.usuarios.create({ data: { id, email, password_hash: HASH, rol, display_name: 'antes' } });
  return { id, email, yo: seudonimo(id), token: signToken({ id, rol: rol as 'ciudadano', ses: 1 }) };
}
const entrar = (email: string, password: string) => pedir('POST', '/api/auth/login', null, { email, password });
const borrar = (token: string, password = CLAVE, mas: object = { entiendo: true }) => pedir('POST', '/api/me/borrar', token, { password, ...mas });
const sesionDe = (r: Respuesta) => (r.cookies.find((c) => c.startsWith('dls_sesion=')) ?? '').split(';')[0];
async function comercio(filas: object[]): Promise<string> {
  const fila = await prisma.activos.create({
    data: {
      tipo: 'local', titulo: `${marca} panadería`, nodo_key: 'jachal', estado: 'aprobado', visibilidad: 'public', created_by_hash: 'x',
      comercio_ficha: { create: { rubro_id: 'food_drink', atributos: {}, habilitacion: {}, titularidad: { estado: 'verificada', reclamado_por_hash: 'x' } } },
      titulares: { create: filas },
    },
  });
  comercios.push(fila.id);
  return fila.id;
}
const DATOS = { metodo: 'cuit', nombre_legal: 'Ana Quiroga Zeballos', cuit: '27281234566', domicilio: 'Casa 14', correo_atencion: 'ana@example.test' };

describe.skipIf(!dbUp)('la cuenta propia', () => {
  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((listo) => server.once('listening', listo));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  beforeEach(async () => {
    const claves = (await redisCommand(['KEYS', `rl:auth:*${marca}*`]).catch(() => [])) as string[] | null;
    if (claves?.length) await redisCommand(['DEL', ...claves]).catch(() => null);
  });
  afterAll(async () => {
    await prisma.activos.deleteMany({ where: { id: { in: comercios } } });
    await prisma.usuarios.deleteMany({ where: { id: { startsWith: marca } } });
    server.closeAllConnections();
    await new Promise((listo) => server.close(listo));
  });

  it('el nombre se guarda sin espacios de más, y no con menos de 3 letras', async () => {
    const c = await cuenta('nombre');
    expect((await pedir('PUT', '/api/me/nombre', c.token, { display_name: '  vecina nueva ' })).body.data).toEqual({ display_name: 'vecina nueva' });
    for (const mal of ['', ' ab ', 'x'.repeat(81)]) expect((await pedir('PUT', '/api/me/nombre', c.token, { display_name: mal })).status).toBe(400);
    expect((await pedir('GET', '/api/auth/me', c.token)).body.data.display_name).toBe('vecina nueva');
    expect((await pedir('PUT', '/api/me/nombre', null, { display_name: 'nadie' })).status).toBe(401);
  });

  it('cambiar la contraseña pide la de ahora, cierra las otras sesiones y esta sigue', async () => {
    const c = await cuenta('clave');
    const [aca, alla] = [await entrar(c.email, CLAVE), await entrar(c.email, CLAVE)];
    const cambiar = (password: string, nueva: string) => pedir('PUT', '/api/me/contrasena', aca.body.data.token, { password, nueva }, sesionDe(aca));
    expect((await cambiar('otra', NUEVA)).status).toBe(403);
    expect((await cambiar(CLAVE, 'corta')).status).toBe(400);
    const r = await cambiar(CLAVE, NUEVA);
    expect(r.status, JSON.stringify(r.body)).toBe(200);

    expect((await pedir('GET', '/api/auth/me', r.body.data.token)).status).toBe(200);
    expect((await pedir('GET', '/api/auth/me', alla.body.data.token)).status).toBe(401);
    expect((await pedir('POST', '/api/auth/renovar', null, {}, sesionDe(r))).status).toBe(200);
    expect((await pedir('POST', '/api/auth/renovar', null, {}, sesionDe(alla))).status).toBe(401);
    expect((await entrar(c.email, CLAVE)).status).toBe(401);
    expect((await entrar(c.email, NUEVA)).status).toBe(200);
  });

  it('quien modera sin el segundo paso no gana el rol al cambiarla', async () => {
    const c = await cuenta('sin-paso', 'moderador');
    const token = signToken({ id: c.id, rol: 'ciudadano', ses: 1 });
    const r = await pedir('PUT', '/api/me/contrasena', token, { password: CLAVE, nueva: NUEVA });
    expect(JSON.parse(Buffer.from(r.body.data.token.split('.')[1], 'base64url').toString()).rol).toBe('ciudadano');
  });

  it('borrar pide la contraseña y haber entendido; después no queda nada con qué entrar', async () => {
    const c = await cuenta('se-va');
    const dentro = await entrar(c.email, CLAVE);
    const { token } = dentro.body.data;
    expect((await borrar(token, 'otra')).status).toBe(403);
    expect((await borrar(token, CLAVE, {})).status).toBe(400);
    expect(await prisma.usuarios.count({ where: { id: c.id } })).toBe(1);

    const r = await borrar(token);
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(await prisma.usuarios.count({ where: { OR: [{ id: c.id }, { email: c.email }] } })).toBe(0);
    expect(await prisma.sesiones.count({ where: { usuario_id: c.id } })).toBe(0);
    expect((await pedir('GET', '/api/auth/me', token)).status).toBe(401);
    expect((await pedir('POST', '/api/auth/renovar', null, {}, sesionDe(dentro))).status).toBe(401);
    expect((await entrar(c.email, CLAVE)).status).toBe(401);
    const sello = await prisma.events_raw.findFirst({ where: { type: 'system.cuenta' }, orderBy: { occurred_at: 'desc' } });
    expect(sello?.payload).toEqual({ accion: 'borrada', rol: 'ciudadano' });
    // El mismo correo puede volver a empezar.
    expect((await pedir('POST', '/api/auth/register', null, { email: c.email, password: CLAVE })).status).toBe(201);
    await prisma.usuarios.deleteMany({ where: { email: c.email } });
  });

  it('con un rol, primero hay que dejarlo', async () => {
    for (const rol of ['moderador', 'admin']) {
      const c = await cuenta('rol-' + rol, rol);
      expect((await borrar(c.token)).status).toBe(409);
      expect(await prisma.usuarios.count({ where: { id: c.id } })).toBe(1);
    }
  });

  it('se va lo que contó de sí misma y deja de contar en lo abierto; lo de otros y lo cerrado queda', async () => {
    const [c, otra] = [await cuenta('propio'), await cuenta('ajena')];
    const [hoy, ayer] = [new Date(), new Date(Date.now() - 2 * 86_400_000)].map((d) => d.toISOString().slice(0, 10));
    const en = { nodo_key: 'capital' };
    const proceso = (estado: string) =>
      prisma.procesos_participacion.create({ data: { ...en, titulo: marca, descripcion: 'x', asamblea_fecha: hoy, estado, abierto_por_hash: 'x', hash: `${marca}-${estado}` } });
    const [abierto, resuelto] = [await proceso('deliberacion_digital'), await proceso('resuelto')];
    const urna = (cierre: string) =>
      prisma.decisiones_ratif.create({ data: { ...en, titulo: marca, descripcion: 'x', opciones: ['a', 'b'], quorum_minimo: 1, apertura: ayer, cierre, reglas_version: 'v', abierta_por_hash: 'x', hash: `${marca}-${cierre}` } });
    const [viva, cerrada] = [await urna(hoy), await urna(ayer)];
    const mesa = await prisma.mesas_redactoras.create({ data: { ...en, titulo: marca, descripcion: 'x', cupos: 2, cupos_por_estrato: {}, semilla_publica: 's', abierta_por_hash: 'x', hash: marca } });
    const local = await prisma.activos.create({ data: { ...en, tipo: 'local', titulo: marca, created_by_hash: 'x' } });
    comercios.push(local.id);
    for (const { id, yo } of [c, otra]) {
      await prisma.bloqueos.create({ data: { usuario_id: id, activo_id: local.id, lo_puso: 'persona' } });
      const hash = `${marca}-${yo}`;
      const demanda = await prisma.cuidado_demandas.create({ data: { ...en, categoria: 'compania', consentimiento_confirmado: true, created_by_hash: yo, hash } });
      await prisma.cuidado_vinculos.create({ data: { ...en, oferta_id: 'x', demanda_id: demanda.id, propuesto_por_hash: 'x', evaluacion_participativa: 'me ayudó', created_by_hash: 'x', hash } });
      await prisma.portafolios.create({ data: { usuario_id: id, slug: 'x', titulo: 'x', hash, evidencias: { create: { tipo: 'externo', ref_tipo: 'externo', titulo: 'mi certificado', created_by_hash: yo, hash } } } });
      await prisma.cuidado_perfiles.create({ data: { ...en, categorias_apoyo: [], titular_hash: yo, created_by_hash: yo, hash } });
      await prisma.cuidado_ofertas.create({ data: { ...en, actor_social_id: 'x', categoria: 'compania', modalidad: 'presencial', created_by_hash: yo, hash } });
      await prisma.hogares.create({ data: { ...en, created_by_hash: yo, hash } });
      await prisma.capacidad_perfiles.create({ data: { ...en, fortalezas: [], titular_hash: yo, created_by_hash: yo, hash } });
      await prisma.destrezas_intercambio.create({ data: { ...en, destreza: 'x', titular_hash: yo, created_by_hash: yo, hash } });
      await prisma.apoyo_laborales.create({ data: { ...en, puesto: 'x', titular_hash: yo, preparador_hash: c.yo, created_by_hash: yo, hash } });
      for (const estado of ['postulada', 'acreditada']) await prisma.voluntariado_postulaciones.create({ data: { ...en, convocatoria_id: 'x', estado, postulante_hash: yo, hash: hash + estado } });
      await prisma.voluntariado_aceptaciones_abc.create({ data: { ...en, convocatoria_id: 'x', version: 'v', persona_hash: yo, hash } });
      await prisma.mesa_postulaciones.create({ data: { mesa_id: mesa.id, postulante_hash: yo, estrato: 'x' } });
      for (const p of [abierto, resuelto]) await prisma.participacion_votos.create({ data: { proceso_id: p.id, afirmacion_id: p.id, votante_hash: yo, posicion: 'acuerdo', hash: hash + p.id } });
      for (const d of [viva, cerrada]) await prisma.decisiones_ratif_votos.create({ data: { decision_id: d.id, votante_hash: yo, opcion: 'a', referente_declarado_hash: 'x', huella: `${marca}-${yo === c.yo ? 1 : 2}-${d.id}` } });
      await prisma.referentes.create({ data: { ...en, alias: `${marca}-${yo === c.yo ? 1 : 2}`, ambito: 'cultura', estado: 'ratificado', propuesto_por_hash: 'x', usuario_id: id, hash } });
      const mural = await prisma.murales.create({ data: { ...en, donde: marca, estado: 'publicado', sumado_por: id } });
      const suyo = await prisma.mural_reclamos.create({ data: { mural_id: mural.id, usuario_id: id, nombre_artistico: 'x' } });
      await prisma.mural_gracias.create({ data: { mural_id: mural.id, usuario_id: id } });
      await prisma.mural_bloqueos.create({ data: { artista_id: id, usuario_id: id } });
      await prisma.mural_mensajes.create({ data: { reclamo_id: suyo.id, usuario_id: id, firma: 'alguien', texto: 'me gusta' } });
      await prisma.confirmaciones.create({ data: { objeto_tipo: 'reporte', objeto_id: marca, respuesta: 'sigue_igual', confirmante_hash: yo, creado_en: new Date() } });
    }
    const cuantas = async (yo: { id: string }) => Object.fromEntries(Object.entries(await leerLoPropio(prisma, yo.id)).map(([k, v]) => [k, v.length]));
    const todas = await cuantas(otra);
    expect(Object.values(todas)).not.toContain(0);

    // Antes de irse, la copia trae todo eso y ningún seudónimo.
    const copia = (await pedir('GET', '/api/me/export', c.token)).body.data.lo_que_contaste;
    expect(Object.fromEntries(Object.entries(copia).map(([k, v]) => [k, (v as unknown[]).length]))).toEqual(todas);
    expect(copia.vinculos_de_apoyo[0].evaluacion_participativa).toBe('me ayudó');
    expect(copia.portafolios[0].evidencias[0].titulo).toBe('mi certificado');
    expect(JSON.stringify(copia)).not.toMatch(/hash|[0-9a-f]{32}/);

    expect((await borrar(c.token)).status).toBe(200);
    expect(await cuantas(c)).toEqual({ ...Object.fromEntries(Object.keys(todas).map((k) => [k, 0])), apoyos_que_ofrezco: 1, postulaciones: 1, votos: 1, votos_en_urna: 1 });
    expect(await prisma.participacion_votos.count({ where: { votante_hash: c.yo, proceso_id: resuelto.id } })).toBe(1);
    expect(await prisma.decisiones_ratif_votos.count({ where: { votante_hash: c.yo, decision_id: cerrada.id } })).toBe(1);
    expect((await prisma.cuidado_ofertas.findFirst({ where: { created_by_hash: c.yo } }))?.estado).toBe('pausada');
    expect(await prisma.cuidado_vinculos.count({ where: { hash: { startsWith: marca } } })).toBe(1);
    expect(await prisma.confirmaciones.count({ where: { objeto_id: marca } })).toBe(2);
    expect(await cuantas(otra)).toEqual(todas);
    expect((await prisma.apoyo_laborales.findFirst({ where: { titular_hash: otra.yo } }))?.preparador_hash).toBeNull();

    for (const t of ['cuidado_vinculos', 'cuidado_demandas', 'cuidado_perfiles', 'cuidado_ofertas', 'hogares', 'capacidad_perfiles', 'destrezas_intercambio', 'apoyo_laborales', 'voluntariado_postulaciones', 'voluntariado_aceptaciones_abc', 'participacion_votos', 'procesos_participacion', 'decisiones_ratif', 'mesas_redactoras'])
      await (prisma as any)[t].deleteMany({ where: { hash: { startsWith: marca } } });
    await prisma.decisiones_ratif_votos.deleteMany({ where: { huella: { startsWith: marca } } });
    await prisma.mesa_postulaciones.deleteMany({ where: { mesa_id: mesa.id } });
    await prisma.confirmaciones.deleteMany({ where: { objeto_id: marca } });
    // Los murales que sumó siguen, sin su nombre.
    expect(await prisma.murales.deleteMany({ where: { donde: marca } })).toEqual({ count: 2 });
  });

  it('su comercio queda publicado y sin titular; sus datos legales esperan los 3 años y la cuenta para cobrar se va', async () => {
    const c = await cuenta('vende');
    const id = await comercio([{ ...DATOS, usuario_id: c.id, estado: 'comprobado', comprobado_en: new Date() }]);
    const [titular] = await prisma.comercio_titulares.findMany({ where: { activo_id: id } });
    await prisma.comercio_cuentas_cobro.create({ data: { activo_id: id, titular_id: titular.id, tipo: 'alias', valor: 'pan.de.ana', estado: 'comprobada', visible_desde: new Date(0) } });
    await prisma.comercio_pases.create({ data: { activo_id: id, titular_id: titular.id, codigo_huella: marca, vence_en: new Date(Date.now() + 86_400_000) } });
    expect((await borrar(c.token)).status).toBe(200);

    const fila = await prisma.comercio_titulares.findUniqueOrThrow({ where: { id: titular.id } });
    expect(fila).toMatchObject({ usuario_id: null, estado: 'terminado', nombre_legal: DATOS.nombre_legal });
    const anios = ((fila.borrar_en as Date).getTime() - Date.now()) / (365 * 86_400_000);
    expect(anios).toBeGreaterThan(2.99);
    expect(anios).toBeLessThan(3.02);
    expect(await prisma.comercio_cuentas_cobro.findFirst({ where: { activo_id: id } })).toMatchObject({ estado: 'quitada', valor: null });
    expect(await prisma.comercio_pases.count({ where: { activo_id: id } })).toBe(0);
    const activo = await prisma.activos.findUniqueOrThrow({ where: { id }, include: { comercio_ficha: true } });
    expect(activo.estado).toBe('aprobado');
    expect(activo.comercio_ficha?.titularidad).toEqual({ estado: 'sin_reclamo' });
    expect(activo.comercio_ficha?.mensajes_desde).not.toBeNull();
  });

  it('un reclamo que no se comprobó se borra, y quien lo estaba pasando se entera', async () => {
    const [c, titular] = [await cuenta('recibe'), await cuenta('pasa')];
    const id = await comercio([
      { ...DATOS, usuario_id: titular.id, estado: 'comprobado', comprobado_en: new Date() },
      { ...DATOS, usuario_id: c.id, estado: 'reclamado', con_codigo: true },
      { ...DATOS, usuario_id: c.id, estado: 'no_comprobado' },
    ]);
    expect((await borrar(c.token)).status).toBe(200);
    expect((await prisma.comercio_titulares.findMany({ where: { activo_id: id } })).map((f: { usuario_id: string }) => f.usuario_id)).toEqual([titular.id]);
    expect(await prisma.avisos_propios.count({ where: { usuario_id: titular.id, clase: 'pase_sin_terminar' } })).toBe(1);
    expect((await prisma.comercio_ficha.findUniqueOrThrow({ where: { activo_id: id } })).titularidad).toMatchObject({ estado: 'verificada' });
  });

  it('lo que avisó que estaba mal queda, sin decir quién avisó', async () => {
    const c = await cuenta('avisa');
    const id = await comercio([]);
    const aviso = { objeto_tipo: 'comercio', objeto_id: id, que_tiene: 'falso', detalle: 'esa casa cerró' };
    expect((await pedir('POST', '/api/avisos-de-contenido', c.token, aviso)).status).toBe(201);
    expect((await borrar(c.token)).status).toBe(200);
    const caso = await prisma.casos_de_contenido.findFirstOrThrow({ where: { objeto_id: id }, include: { avisos: true } });
    expect(caso.estado).toBe('espera');
    expect(caso.avisos).toMatchObject([{ usuario_id: null, detalle: aviso.detalle }]);
  });
});
