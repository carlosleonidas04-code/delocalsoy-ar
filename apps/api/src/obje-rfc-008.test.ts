import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// OBJE-CAMPUS RFC-009 (#579, épica #531) como código: PPS sobre la red de
// convenios LIC-R9. Lectura pública honesta con orden DECLARADO anti-ranking;
// alta y transición SOLO admin (patrón /api/salud/agregados) con
// idempotencia sha256 → 409, sellos pps.* SIN PII y rollback (R4/R15).
// Requiere Postgres/PostGIS real (job test de CI + db:deploy con la
// migración 20261203050000_obje_rfc009_pps); sin base el suite se salta
// (honesto, R5). Lecciones horneadas: fixtures en CAUCETE (capital
// READ-ONLY), aserciones DINÁMICAS (jamás totales hardcodeados — lección
// LIC-R1), rolYLoguear para admin (la promoción es operación de sistema).
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
// El guard es fail-closed: la suite fija su secret ANTES de importar la app.
process.env.JWT_SECRET = 'test-jwt-secret-rfc008-con-mas-de-32-chars-00';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

let server: any;
let base = '';

const stamp = Date.now();
const emailAdmin = 'rfc008-admin-' + stamp + '@example.test';
const emailCiudadano = 'rfc008-ciud-' + stamp + '@example.test';
const password = 'contrasena-muy-secreta-8+chars';

beforeAll(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});

afterAll(async () => {
  await new Promise((resolve, reject) => {
    server.close((err: any) => {
      if (err) reject(err);
      else resolve(null);
    });
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  });
});

async function registrarYLoguear(email: string): Promise<string> {
  const reg = await fetch(base + '/api/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  expect(reg.status, 'register ' + email).toBe(201);
  const login = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  expect(login.status, 'login ' + email).toBe(200);
  return ((await login.json()) as any).data.token as string;
}

async function rolYLoguear(email: string, rol: string): Promise<string> {
  await registrarYLoguear(email);
  await prisma.usuarios.update({ where: { email }, data: { rol } });
  const login = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  expect(login.status).toBe(200);
  return ((await login.json()) as any).data.token as string;
}

function payloadPps(overrides: Record<string, unknown> = {}) {
  return {
    titulo: 'Práctica territorial en Caucete ' + stamp,
    descripcion: 'Ficha institucional de práctica supervisada (fixture de test)',
    institucion: { nombre: 'Institución de Práctica Test', rol: 'organizadora' },
    ...overrides,
  };
}

describe.skipIf(!dbUp)('RFC-009: PPS sobre la red de convenios (#579)', () => {
  let tokenAdmin = '';
  let tokenCiudadano = '';
  let convenioId = '';
  let proyectoId = '';

  it('lectura pública arranca accesible SIN token (honesto, R15)', async () => {
    tokenAdmin = await rolYLoguear(emailAdmin, 'admin');
    tokenCiudadano = await registrarYLoguear(emailCiudadano);
    const res = await fetch(base + '/api/pps');
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.success).toBe(true);
    expect(typeof body.total).toBe('number');
  });

  it('alta: 401 sin token; 403 ciudadano (SOLO admin, patrón salud/agregados)', async () => {
    const sin = await fetch(base + '/api/pps', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payloadPps()),
    });
    expect(sin.status).toBe(401);
    const ciud = await fetch(base + '/api/pps', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenCiudadano },
      body: JSON.stringify(payloadPps()),
    });
    expect(ciud.status).toBe(403);
  });

  it('alta: anti-PII → 400 y SIN eco del valor (Ley 25.326)', async () => {
    const res = await fetch(base + '/api/pps', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify(payloadPps({ institucion: { nombre: 'Contacto rfc008.' + stamp + '@correo.test', rol: 'organizadora' } })),
    });
    expect(res.status).toBe(400);
    const texto = JSON.stringify(await res.json());
    expect(texto).not.toContain('@correo.test');
  });

  it('alta: convenio inexistente → 400 (la ficha se declara sobre la red REAL, R15)', async () => {
    const res = await fetch(base + '/api/pps', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify(payloadPps({ convenio_id: 'convenio-inexistente-rfc008' })),
    });
    expect(res.status).toBe(400);
  });

  it('alta sin convenio → 201 con convenio_id null (sin_instrumento honesto, null ≠ 0) + sello SIN PII', async () => {
    const res = await fetch(base + '/api/pps', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify(payloadPps()),
    });
    expect(res.status).toBe(201);
    const body: any = await res.json();
    expect(body.data.estado).toBe('propuesto');
    expect(body.data.convenio_id).toBeNull();
    proyectoId = body.data.id;
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'pps.proyecto_declarado', payload: { path: ['proyecto_id'], equals: proyectoId } },
    });
    expect(sello).toBeTruthy();
    const crudo = JSON.stringify(sello!.payload);
    expect(crudo).not.toContain(emailAdmin);
  });

  it('idempotencia: el mismo payload del mismo admin → 409 (sha256)', async () => {
    const res = await fetch(base + '/api/pps', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify(payloadPps()),
    });
    expect(res.status).toBe(409);
  });

  it('alta con convenio real (fixture caucete) → 201 con convenio_id', async () => {
    const convenio = await prisma.convenios.create({
      data: {
        nodo_key: 'caucete',
        contraparte: 'Institución de Práctica Test',
        contraparte_tipo: 'organizacion_social',
        objeto: 'convenio de prácticas territoriales (fixture rfc008)',
        estado: 'vigente',
        fuente_key: 'fuente_test_rfc008',
        fecha_corte: '2026-12-01',
        created_by_hash: 'fixture-rfc008',
        hash: 'rfc008-convenio-' + stamp,
      },
    });
    convenioId = convenio.id;
    const res = await fetch(base + '/api/pps', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify(payloadPps({
        titulo: 'Práctica con convenio ' + stamp,
        convenio_id: convenioId,
        horas_declaradas: 160,
        referencia_corpus: 'perfil de egreso DLUI — contenido declarado (ECO-5)',
      })),
    });
    expect(res.status).toBe(201);
    const body: any = await res.json();
    expect(body.data.convenio_id).toBe(convenioId);
    expect(body.data.horas_declaradas).toBe(160);
  });

  it('transición inválida (propuesto → finalizado) → 409 (matriz DECLARADA, anti-ranking)', async () => {
    const res = await fetch(base + '/api/pps/' + proyectoId, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify({ estado: 'finalizado' }),
    });
    expect(res.status).toBe(409);
  });

  it('transición válida propuesto → en_curso → 200 + sello pps.estado_cambiado', async () => {
    const res = await fetch(base + '/api/pps/' + proyectoId, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify({ estado: 'en_curso' }),
    });
    expect(res.status).toBe(200);
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'pps.estado_cambiado', payload: { path: ['proyecto_id'], equals: proyectoId } },
    });
    expect(sello).toBeTruthy();
    const payload: any = sello!.payload;
    expect(payload.desde).toBe('propuesto');
    expect(payload.hacia).toBe('en_curso');
  });

  it('transición: 401 sin token', async () => {
    const res = await fetch(base + '/api/pps/' + proyectoId, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ estado: 'finalizado' }),
    });
    expect(res.status).toBe(401);
  });

  it('filtros dinámicos: estado y sin_instrumento (jamás totales hardcodeados)', async () => {
    const porEstado = await fetch(base + '/api/pps?estado=propuesto');
    const bodyEstado: any = await porEstado.json();
    expect(bodyEstado.data.every((p: any) => p.estado === 'propuesto')).toBe(true);
    const sin = await fetch(base + '/api/pps?convenio_id=sin_instrumento');
    const bodySin: any = await sin.json();
    expect(bodySin.data.every((p: any) => p.convenio_id === null)).toBe(true);
    const conConvenio = await fetch(base + '/api/pps?convenio_id=' + convenioId);
    const bodyCon: any = await conConvenio.json();
    expect(bodyCon.data.every((p: any) => p.convenio_id === convenioId)).toBe(true);
    expect(bodyCon.data.length).toBeGreaterThanOrEqual(1);
  });

  it('la lista va del más nuevo al más viejo, y lo dice', async () => {
    const alta = await fetch(base + '/api/pps', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify(payloadPps({ titulo: 'Práctica más nueva ' + stamp })),
    });
    expect(alta.status).toBe(201);
    const nuevo: any = await alta.json();
    const body: any = await (await fetch(base + '/api/pps')).json();
    expect(body.data.length).toBeGreaterThanOrEqual(2);
    expect(body.data[0].id).toBe(nuevo.data.id);
    expect(body.meta.orden).toContain('creado_en desc');
  });

  it('anti-ranking: la lectura pública jamás expone score/puntaje/ranking', async () => {
    const res = await fetch(base + '/api/pps');
    const crudo = JSON.stringify(await res.json()).toLowerCase();
    expect(crudo).not.toContain('puntaje');
    expect(crudo).not.toContain('"score"');
    expect(crudo).not.toContain('ranking');
  });
});
