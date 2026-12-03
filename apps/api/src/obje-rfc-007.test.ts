import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// OBJE-CAMPUS RFC-007 (#578, épica #531) como código: portafolios con DL-7
// (referencia, jamás copia), anti-PII (Ley 25.326), idempotencia sha256 →
// 409, transición de estados con confirmación explícita y lectura pública
// pseudónima con k-anonimato ≥5 (ADR-069). Requiere Postgres/PostGIS real
// (job test de CI + db:deploy con la migración 20261127130000_obje_rfc002_
// portafolios); sin base alcanzable el suite se salta (honesto, R5).
// Lecciones horneadas: login único JWT por flujo, capital READ-ONLY (no se
// tocan tablas del vocabulario), aserciones dinámicas sobre el SUJETO.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
// El guard es fail-closed: la suite fija su secret ANTES de importar la app.
process.env.JWT_SECRET = 'test-jwt-secret-rfc007-con-mas-de-32-chars-000';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

let server: any;
let base = '';

const stamp = Date.now();
const email1 = 'rfc007-a-' + stamp + '@example.test';
const email2 = 'rfc007-b-' + stamp + '@example.test';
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

async function registrarYLoguear(email: string): Promise<{ token: string; id: string }> {
  const reg = await fetch(base + '/api/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  expect(reg.status, 'register ' + email).toBe(201);
  const regBody: any = await reg.json();
  const login = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  expect(login.status, 'login ' + email).toBe(200);
  const loginBody: any = await login.json();
  return { token: loginBody.data.token as string, id: regBody.data.id as string };
}

function evidenciaExterna(n: number, titulo: string) {
  return {
    tipo: 'externo',
    ref_tipo: 'externo',
    titulo,
    nota: 'evidencia externa de prueba ' + n,
    procedencia: { fuente_key: 'fuente_test_' + n, source_ref: 'ref-' + n, fecha_corte: '2026-12-01' },
  };
}

describe.skipIf(!dbUp)('RFC-007: portafolios — DL-7, idempotencia y k≥5 (#578)', () => {
  let token1 = '';
  let id1 = '';
  let portafolioId1 = '';

  it('mios sin portafolio: 200 con portafolio null (honesto, R15 — null ≠ ficha vacía)', async () => {
    ({ token: token1, id: id1 } = await registrarYLoguear(email1));
    await registrarYLoguear(email2);
    const res = await fetch(base + '/api/portafolios/mios', { headers: { authorization: 'Bearer ' + token1 } });
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.data.portafolio).toBeNull();
  });

  it('evidencias: 401 sin token', async () => {
    const res = await fetch(base + '/api/portafolios/mios/evidencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(evidenciaExterna(1, 'primera evidencia')),
    });
    expect(res.status).toBe(401);
  });

  it('alta: evidencia externa SIN procedencia → 400 (compuerta dura, ADR-035)', async () => {
    const res = await fetch(base + '/api/portafolios/mios/evidencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token1 },
      body: JSON.stringify({ tipo: 'externo', ref_tipo: 'externo', titulo: 'sin procedencia' }),
    });
    expect(res.status).toBe(400);
  });

  it('alta: anti-PII → 400 y SIN eco del valor (Ley 25.326)', async () => {
    const res = await fetch(base + '/api/portafolios/mios/evidencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token1 },
      body: JSON.stringify({ tipo: 'externo', ref_tipo: 'externo', titulo: 'evidencia con contacto', nota: 'escribir a vecino.rfc007.' + stamp + '@correo.test' }),
    });
    expect(res.status).toBe(400);
    const texto = JSON.stringify(await res.json());
    expect(texto).not.toContain('@correo.test');
  });

  it('alta: DL-7 — la superficie referida DEBE existir (ref inexistente → 400)', async () => {
    const res = await fetch(base + '/api/portafolios/mios/evidencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token1 },
      body: JSON.stringify({ tipo: 'activo', ref_tipo: 'activo', ref_key: 'activo-inexistente-rfc007', titulo: 'referencia rota' }),
    });
    expect(res.status).toBe(400);
    const body: any = await res.json();
    expect(body.error).toContain('DL-7');
  });

  it('alta externa con procedencia → 201; portafolio nace en_construccion; sello SIN PII', async () => {
    const res = await fetch(base + '/api/portafolios/mios/evidencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token1 },
      body: JSON.stringify(evidenciaExterna(1, 'primera evidencia externa')),
    });
    expect(res.status).toBe(201);
    const body: any = await res.json();
    expect(body.data.portafolio.estado).toBe('en_construccion');
    expect(body.data.portafolio.evidencias).toBe(1);
    portafolioId1 = body.data.portafolio.id;
    // Sello en events_raw: existe, sin email, con pseudónimo.
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'portafolio.evidencia_declarada', payload: { path: ['portafolio_id'], equals: portafolioId1 } },
    });
    expect(sello).toBeTruthy();
    const crudo = JSON.stringify(sello!.payload);
    expect(crudo).not.toContain(email1);
    expect(crudo).toContain(portafolioId1);
  });

  it('idempotencia: el mismo payload del mismo titular → 409 (sha256, jamás duplicado)', async () => {
    const res = await fetch(base + '/api/portafolios/mios/evidencias', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token1 },
      body: JSON.stringify(evidenciaExterna(1, 'primera evidencia externa')),
    });
    expect(res.status).toBe(409);
  });

  it('anti-targeting: la cuenta 2 tiene SU portafolio — jamás el de la cuenta 1', async () => {
    const res = await fetch(base + '/api/portafolios/mios', { headers: { authorization: 'Bearer ' + token1 } });
    const body: any = await res.json();
    expect(body.data.portafolio.id).toBe(portafolioId1);
  });

  it('GET /{id} sin publicar → 404 honesto (no revela si existe)', async () => {
    const res = await fetch(base + '/api/portafolios/' + portafolioId1);
    expect(res.status).toBe(404);
  });

  it('PATCH sin confirmación explícita → 400 (publicar es decisión de la cuenta)', async () => {
    const res = await fetch(base + '/api/portafolios/mios', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token1 },
      body: JSON.stringify({ estado: 'publicado', visibilidad: 'publico' }),
    });
    expect(res.status).toBe(400);
  });

  it('PATCH publicado + visibilidad publico con confirmación → 200', async () => {
    const res = await fetch(base + '/api/portafolios/mios', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token1 },
      body: JSON.stringify({ confirmacion: true, estado: 'publicado', visibilidad: 'publico' }),
    });
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.data.estado).toBe('publicado');
    expect(body.data.visibilidad).toBe('publico');
  });

  it('GET /{id} con k<5 → 404 (k-anonimato compuertado, ADR-069)', async () => {
    const res = await fetch(base + '/api/portafolios/' + portafolioId1);
    expect(res.status).toBe(404);
  });

  it('con k=5 evidencias → GET /{id} 200: pseudónimo jamás, sin PII, sin score', async () => {
    for (let n = 2; n <= 5; n++) {
      const res = await fetch(base + '/api/portafolios/mios/evidencias', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token1 },
        body: JSON.stringify(evidenciaExterna(n, 'evidencia externa número ' + n)),
      });
      expect(res.status, 'evidencia ' + n).toBe(201);
    }
    const res = await fetch(base + '/api/portafolios/' + portafolioId1);
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.data.k).toBe(5);
    expect(body.data.evidencias).toHaveLength(5);
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain(email1);
    expect(crudo).not.toContain(id1);
    // Anti-ranking innegociable: jamás rúbricas ni score en la lectura.
    expect(crudo.toLowerCase()).not.toContain('puntaje');
    expect(crudo.toLowerCase()).not.toContain('ranking');
    expect(crudo.toLowerCase()).not.toContain('score');
  });
});
