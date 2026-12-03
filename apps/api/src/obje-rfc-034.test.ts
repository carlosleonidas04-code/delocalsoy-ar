import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// OBJE-CAMPUS RFC-034 (#601, épica #531) como código: enlaces D3 sobre la
// red de convenios LIC-R9. REGLA D3 INNEGOCIABLE: ENLAZAR JAMÁS COPIAR —
// la respuesta pública nunca lleva contenido de terceros, solo el enlace.
// Alta SOLO admin con anti-PII estricto (Ley 25.326/ADR-027), fecha de
// verificación no futura (R15), idempotencia sha256 → 409 y sello
// convenio.referencia_enlazada con rollback (R4/R15). Requiere
// Postgres/PostGIS real (job test de CI + db:deploy con la migración
// 20261203060000_obje_rfc034_convenio_referencias); sin base el suite se
// salta (honesto, R5). Lecciones horneadas: fixtures en CAUCETE (capital
// READ-ONLY), aserciones DINÁMICAS (jamás totales hardcodeados — lección
// LIC-R1), rolYLoguear para admin (la promoción es operación de sistema).
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
// El guard es fail-closed: la suite fija su secret ANTES de importar la app.
process.env.JWT_SECRET = 'test-jwt-secret-rfc034-con-mas-de-32-chars-00';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');

const dbUp = await prisma
  .$queryRaw\`SELECT 1\`
  .then(() => true)
  .catch(() => false);

let server: any;
let base = '';

const stamp = Date.now();
const emailAdmin = 'rfc034-admin-' + stamp + '@example.test';
const emailCiudadano = 'rfc034-ciud-' + stamp + '@example.test';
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

function payloadReferencia(overrides: Record<string, unknown> = {}) {
  return {
    url: 'https://www.argentina.gob.ar/inaes/federaciones-ejemplo-' + stamp,
    entidad: 'inaes',
    fecha_verificacion: new Date().toISOString().slice(0, 10),
    estado_enlace: 'verificado',
    ...overrides,
  };
}

describe.skipIf(!dbUp)('RFC-034: enlaces D3 sobre convenios (#601) — enlazar jamás copiar', () => {
  let tokenAdmin = '';
  let tokenCiudadano = '';
  let convenioId = '';
  let referenciaId = '';

  it('lectura pública arranca accesible SIN token; tabla NACE VACÍA (R15)', async () => {
    tokenAdmin = await rolYLoguear(emailAdmin, 'admin');
    tokenCiudadano = await registrarYLoguear(emailCiudadano);

    // Fixture del convenio vía la ruta LIC-R9 (curaduría admin, nodo caucete).
    const resC = await fetch(base + '/api/convenios', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify({
        nodo_key: 'caucete',
        contraparte: 'Institución Test RFC-034 ' + stamp,
        contraparte_tipo: 'organizacion_social',
        objeto: 'Objeto institucional de prueba para referencias D3 del slice',
        estado: 'vigente',
        fuente_key: 'test-rfc034',
        fecha_corte: '2026-12-01',
      }),
    });
    expect(resC.status, 'fixture convenio').toBe(201);
    convenioId = ((await resC.json()) as any).data.id as string;

    const res = await fetch(base + '/api/convenios/' + convenioId + '/referencias');
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.success).toBe(true);
    expect(body.data).toEqual([]);
    expect(body.count).toBe(0);
    expect(body.meta.regla).toContain('enlazar jamás copiar');
  });

  it('GET de convenio inexistente → 404 honesto (precedente not_found, R15)', async () => {
    const res = await fetch(base + '/api/convenios/no-existe-rfc034/referencias');
    expect(res.status).toBe(404);
    const body: any = await res.json();
    expect(body.success).toBe(false);
  });

  it('alta: 401 sin token; 403 ciudadano (SOLO admin, patrón salud/agregados)', async () => {
    const sin = await fetch(base + '/api/convenios/' + convenioId + '/referencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payloadReferencia()),
    });
    expect(sin.status).toBe(401);
    const ciud = await fetch(base + '/api/convenios/' + convenioId + '/referencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenCiudadano },
      body: JSON.stringify(payloadReferencia()),
    });
    expect(ciud.status).toBe(403);
  });

  it('alta admin → 201 + estado declarado al alta + sello convenio.referencia_enlazada SIN PII', async () => {
    const res = await fetch(base + '/api/convenios/' + convenioId + '/referencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify(payloadReferencia()),
    });
    expect(res.status).toBe(201);
    const body: any = await res.json();
    referenciaId = body.data.id;
    expect(body.data.entidad).toBe('inaes');
    expect(body.data.estado_enlace).toBe('verificado');
    expect(body.data.url).toContain('https://');

    const sello = await prisma.events_raw.findFirst({
      where: { type: 'convenio.referencia_enlazada', payload: { path: ['referencia_id'], equals: referenciaId } },
    });
    expect(sello).toBeTruthy();
    const payload: any = sello!.payload;
    expect(payload.convenio_id).toBe(convenioId);
    expect(payload.entidad).toBe('inaes');
  });

  it('idempotencia: misma url+convenio → 409 (hash sha256, D3: el enlace no se duplica)', async () => {
    const res = await fetch(base + '/api/convenios/' + convenioId + '/referencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify(payloadReferencia()),
    });
    expect(res.status).toBe(409);
  });

  it('misma URL institucional en OTRO convenio → 409 (url UNIQUE global — D3)', async () => {
    const resC2 = await fetch(base + '/api/convenios', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify({
        nodo_key: 'caucete',
        contraparte: 'Segunda Institución Test RFC-034 ' + stamp,
        contraparte_tipo: 'organizacion_social',
        objeto: 'Objeto institucional de prueba segunda para referencias D3',
        estado: 'vigente',
        fuente_key: 'test-rfc034',
        fecha_corte: '2026-12-01',
      }),
    });
    expect(resC2.status).toBe(201);
    const convenio2 = ((await resC2.json()) as any).data.id as string;
    const res = await fetch(base + '/api/convenios/' + convenio2 + '/referencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify(payloadReferencia()),
    });
    expect(res.status).toBe(409);
  });

  it('anti-PII: nota con correo personal → 400 (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/convenios/' + convenioId + '/referencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify(payloadReferencia({ url: 'https://www.argentina.gob.ar/inaes/pii-' + stamp, nota: 'consultar a juan.perez@example.com' })),
    });
    expect(res.status).toBe(400);
    const body: any = await res.json();
    expect(body.error).toContain('dato personal');
  });

  it('fecha de verificación futura → 400 (R15: la fecha es del alta, jamás futura)', async () => {
    const futura = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const res = await fetch(base + '/api/convenios/' + convenioId + '/referencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tokenAdmin },
      body: JSON.stringify(payloadReferencia({ url: 'https://www.argentina.gob.ar/inaes/futura-' + stamp, fecha_verificacion: futura })),
    });
    expect(res.status).toBe(400);
    const body: any = await res.json();
    expect(body.error).toContain('futura');
  });

  it('lectura pública tras el alta: count dinámico ≥ 1; ENLAZAR JAMÁS COPIAR (sin contenido de terceros)', async () => {
    const res = await fetch(base + '/api/convenios/' + convenioId + '/referencias');
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.data.length).toBeGreaterThanOrEqual(1);
    expect(body.data.every((r: any) => r.convenio_id === convenioId)).toBe(true);
    const crudo = JSON.stringify(body).toLowerCase();
    expect(crudo).not.toContain('"contenido"');
    expect(crudo).not.toContain('"texto_copiado"');
    expect(crudo).not.toContain('scraping');
  });

  it('diente anti-drift: convenios.ts queda declarado en la matriz de autorización (5 rutas)', async () => {
    const { contarRutasConvenios } = await import('./obje-rfc-034-diente.js');
    expect(contarRutasConvenios()).toBe(5);
  });
});
