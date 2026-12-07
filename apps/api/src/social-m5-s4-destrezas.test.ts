import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M5-S4 (#501, épica #459): destrezas de
// intercambio (modelo Nazaret, ADR-046/055), extremo a extremo:
// - nace VACÍA (R15): catálogo y agregado honestos
// - alta sin sesión → 401 (la escritura jamás es anónima)
// - alta → 201 'activa' con costo_horas null honesto (R15: null ≠ 0) +
//   sello destrezas.oferta_declarada SIN PII; re-post idéntico → 409
// - anti-PII: descripcion con email → 400 SIN eco (Ley 25.326/ADR-027)
// - destreza fuera del enum cerrado de fortalezas (M5-S1) → 400
// - estado: solo el titular (403 si no); pausada sale del catálogo + sello
// - catálogo público jamás expone titular_hash ni created_by_hash
// - gate k≥5 ADR-069 en el agregado (agregado sobre PERSONAS):
//   4 oferentes → insuficiente_datos; con el 5.º → por_destreza visible
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m5-s4-501';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

let server: any;
let base = '';

beforeAll(async () => {
  execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: repoRoot, stdio: 'pipe' });
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
}, 60000);

afterAll(async () => {
  await new Promise((resolve, reject) => {
    server.close((err: any) => {
      if (err) reject(err);
      else resolve(null);
    });
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  });
});

describe.skipIf(!dbUp)('Destrezas de intercambio — modelo Nazaret (M5-S4 — #501, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = ['', '', '', '', ''];

  beforeAll(async () => {
    for (let idx = 0; idx < 5; idx += 1) {
      const email = 'm5s4-destreza-' + idx + '-' + ts + '@test.local';
      const reg = await fetch(base + '/api/auth/register', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(reg.status, 'register ' + idx).toBe(201);
      const login = await fetch(base + '/api/auth/login', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(login.status, 'login ' + idx).toBe(200);
      tokens[idx] = ((await login.json()) as any).data.token as string;
    }
  }, 60000);

  it('nace honesto: catálogo y agregado responden 200 con listas declaradas (R15)', async () => {
    const lista = await fetch(base + '/api/destrezas');
    expect(lista.status).toBe(200);
    const listaBody = (await lista.json()) as any;
    expect(Array.isArray(listaBody.data)).toBe(true);

    const ag = await fetch(base + '/api/destrezas/agregado');
    expect(ag.status).toBe(200);
    const agBody = (await ag.json()) as any;
    expect(typeof agBody.data.total).toBe('number');
    expect(Array.isArray(agBody.data.por_destreza)).toBe(true);
    expect(typeof agBody.data.insuficiente_datos).toBe('number');
  });

  it('alta sin sesión → 401 (la escritura jamás es anónima)', async () => {
    const anon = await fetch(base + '/api/destrezas', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', destreza: 'oficios_y_manuales' }),
    });
    expect(anon.status).toBe(401);
  });

  it('destreza fuera del enum cerrado de fortalezas (M5-S1) → 400', async () => {
    const res = await fetch(base + '/api/destrezas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', destreza: 'marketing_digital_influencer' }),
    });
    expect(res.status).toBe(400);
  });

  it('alta → 201 activa con costo_horas null honesto + sello SIN PII; re-post → 409 (idempotencia)', async () => {
    const payload = { nodo_key: 'caucete', destreza: 'oficios_y_manuales', descripcion: 'Ofrezco taller de plomería básica del slice M5-S4' };
    const res = await fetch(base + '/api/destrezas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('activa'); // nace activa (R15)
    expect(body.data.costo_horas).toBeNull(); // sin costo declarado: null, jamás 0 (R15)
    expect(body.data).not.toHaveProperty('titular_hash');

    const sello = await prisma.events_raw.findFirst({
      where: { type: 'destrezas.oferta_declarada', payload: { path: ['oferta_id'], equals: body.data.id } },
    });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain('plumbing básico'); // sello sin PII

    const res2 = await fetch(base + '/api/destrezas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify(payload),
    });
    expect(res2.status).toBe(409);
  });

  it('anti-PII: descripcion con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/destrezas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', destreza: 'informatica_y_digital', descripcion: 'escribime a clases@gmail.com' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('clases@gmail.com');
  });

  it('estado: ajeno → 403; titular pausa → 200 y la pausada sale del catálogo + sello', async () => {
    const alta = await fetch(base + '/api/destrezas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ nodo_key: 'caucete', destreza: 'cocina_y_alimentos', descripcion: 'Ofrezco panificación sin tacc' }),
    });
    expect(alta.status).toBe(201);
    const ofertaId = ((await alta.json()) as any).data.id as string;

    const ajeno = await fetch(base + '/api/destrezas/' + ofertaId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'pausada' }),
    });
    expect(ajeno.status).toBe(403); // solo el titular decide

    const pausa = await fetch(base + '/api/destrezas/' + ofertaId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ estado: 'pausada' }),
    });
    expect(pausa.status).toBe(200);
    expect(((await pausa.json()) as any).data.estado).toBe('pausada');

    const lista = await fetch(base + '/api/destrezas');
    const raw = JSON.stringify(await lista.json());
    expect(raw).not.toContain(ofertaId); // la pausada sale del catálogo

    const sello = await prisma.events_raw.findFirst({
      where: { type: 'destrezas.oferta_estado', payload: { path: ['oferta_id'], equals: ofertaId } },
    });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain('panificación sin tacc');
  });

  it('catálogo público jamás expone titular_hash ni created_by_hash', async () => {
    const lista = await fetch(base + '/api/destrezas');
    expect(lista.status).toBe(200);
    const raw = JSON.stringify(await lista.json());
    expect(raw).not.toContain('titular_hash');
    expect(raw).not.toContain('created_by_hash');
  });

  it('gate k≥5 ADR-069 (agregado sobre personas): 4 oferentes → insuficiente; con el 5.º → visible', async () => {
    for (let idx = 0; idx < 4; idx += 1) {
      const alta = await fetch(base + '/api/destrezas', {
        method: 'POST',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[idx] },
        body: JSON.stringify({ nodo_key: 'caucete', destreza: 'deporte_y_recreacion' }),
      });
      expect(alta.status, 'alta gate ' + idx).toBe(201);
    }

    let ag = await fetch(base + '/api/destrezas/agregado');
    let agBody = (await ag.json()) as any;
    expect(agBody.data.por_destreza.find((d: any) => d.destreza === 'deporte_y_recreacion')).toBeUndefined();
    expect(agBody.data.insuficiente_datos).toBeGreaterThanOrEqual(1);

    const quinta = await fetch(base + '/api/destrezas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[4] },
      body: JSON.stringify({ nodo_key: 'caucete', destreza: 'deporte_y_recreacion', costo_horas: 2, modalidad: 'presencial' }),
    });
    expect(quinta.status).toBe(201);

    ag = await fetch(base + '/api/destrezas/agregado');
    agBody = (await ag.json()) as any;
    const fila = agBody.data.por_destreza.find((d: any) => d.destreza === 'deporte_y_recreacion');
    expect(fila).toBeDefined();
    expect(fila.ofertas).toBe(5);
  });
});
