import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M3-S5 (#494, épica #459): comision_emisora
// (ADR-057, extensión D4) — comisión emisora comunitaria por nodo con
// mandato ratificado por la DH: gobernanza EJECUTORA, nunca legisladora
// paralela (M7):
// - POST /mandatos sin sesión → 401; GET /documentos público → 200
// - mandato → 201 'pendiente_ratificacion'; resolución sin mandato
//   ratificado → 409 (gobernanza ejecutora)
// - ratificar → 200; resoluciones numeradas 1 y 2; el libro jamás expone
//   created_by_hash; anti-PII → 400; idempotencia → 409
// - derogar con motivo visible; cobertura honesta por nodo (null ≠ 0)
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m3-s5-494';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;
const { signToken } = await import('./lib/auth.js');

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

describe.skipIf(!dbUp)('Comisión emisora comunitaria — comision_emisora (M3-S5 — #494, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let tokenA = '';
  let mandatoId = '' as string;
  const tokenAdmin = signToken({ id: 'm3s5-admin', rol: 'admin' });

  async function crearCuenta(prefijo: string): Promise<string> {
    const email = prefijo + '-' + ts + '-' + Math.random().toString(36).slice(2, 8) + '@test.local';
    const reg = await fetch(base + '/api/auth/register', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(reg.status, 'register ' + prefijo).toBe(201);
    const login = await fetch(base + '/api/auth/login', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(login.status, 'login ' + prefijo).toBe(200);
    return ((await login.json()) as any).data.token as string;
  }

  beforeAll(async () => {
    tokenA = await crearCuenta('m3s5-a');
  }, 60000);

  it('mandato sin sesión → 401; libro público → 200', async () => {
    const anon = await fetch(base + '/api/comision/mandatos', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'mandato fantasma ' + ts }),
    });
    expect(anon.status).toBe(401);
    const pub = await fetch(base + '/api/comision/documentos');
    expect(pub.status).toBe(200);
  });

  it('mandato → 201 pendiente_ratificacion (la firma real es acto de la DH); sin mandato ratificado no hay resolución → 409; un solo mandato por nodo → 409', async () => {
    const alta = await fetch(base + '/api/comision/mandatos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'mandato comisión emisora caucete ' + ts, contenido: 'mandato de gobernanza ejecutora m3s5' }),
    });
    expect(alta.status).toBe(201);
    const mandato = ((await alta.json()) as any).data;
    expect(mandato.estado).toBe('pendiente_ratificacion');
    expect(mandato.numero).toBeNull();
    mandatoId = mandato.id as string;
    const resolucion = await fetch(base + '/api/comision/resoluciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'resolución prematura ' + ts, contenido: 'no puede existir sin mandato ratificado' }),
    });
    expect(resolucion.status).toBe(409);
    const duplicado = await fetch(base + '/api/comision/mandatos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'segundo mandato ' + ts }),
    });
    expect(duplicado.status).toBe(409);
  });

  it('una cuenta común no ratifica, ni la que propuso el mandato → 403', async () => {
    const res = await fetch(base + '/api/comision/mandatos/' + mandatoId + '/ratificar', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: '{}',
    });
    expect(res.status).toBe(403);
  });

  it('ratificar → 200; resoluciones numeradas 1 y 2; el libro jamás expone created_by_hash; anti-PII → 400', async () => {
    const rat = await fetch(base + '/api/comision/mandatos/' + mandatoId + '/ratificar', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenAdmin },
      body: '{}',
    });
    expect(rat.status).toBe(200);
    expect(((await rat.json()) as any).data.estado).toBe('ratificado');
    const r1 = await fetch(base + '/api/comision/resoluciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'resolución sumidero feria ' + ts, contenido: 'crear feria de canje mensual en caucete (m3s5)' }),
    });
    expect(r1.status).toBe(201);
    const d1 = ((await r1.json()) as any).data;
    expect(d1.numero).toBe(1);
    expect(d1.estado).toBe('vigente');
    const r2 = await fetch(base + '/api/comision/resoluciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'resolución difusión ' + ts, contenido: 'difundir el catálogo de sumideros en el nodo (m3s5)' }),
    });
    expect(r2.status).toBe(201);
    expect(((await r2.json()) as any).data.numero).toBe(2);
    const pii = await fetch(base + '/api/comision/resoluciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'resolución con juan@mail.com ' + ts, contenido: 'texto con dato personal' }),
    });
    expect(pii.status).toBe(400);
    const libro = await fetch(base + '/api/comision/documentos?nodo_key=caucete');
    expect(libro.status).toBe(200);
    const crudo = JSON.stringify(await libro.json());
    expect(crudo.includes('created_by_hash')).toBe(false);
  });

  it('ratificar dos veces → 409; ratificar inexistente → 404', async () => {
    const deNuevo = await fetch(base + '/api/comision/mandatos/' + mandatoId + '/ratificar', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenAdmin },
      body: '{}',
    });
    expect(deNuevo.status).toBe(409);
    const fantasma = await fetch(base + '/api/comision/mandatos/no-existe-m3s5/ratificar', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenAdmin },
      body: '{}',
    });
    expect(fantasma.status).toBe(404);
  });

  it('derogar con motivo visible; cobertura honesta por nodo (null ≠ 0)', async () => {
    const libro = await fetch(base + '/api/comision/documentos?nodo_key=caucete');
    const documentos = ((await libro.json()) as any).data as any[];
    const resolucion1 = documentos.find((d: any) => d.tipo === 'resolucion' && d.numero === 1);
    expect(resolucion1).toBeDefined();
    const ajena = { ...jsonHeaders, authorization: 'Bearer ' + (await crearCuenta('m3s5-ajena')) };
    const emitir = await fetch(base + '/api/comision/resoluciones', {
      method: 'POST',
      headers: ajena,
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'resolución ajena ' + ts, contenido: 'emitida por quien no es de la comisión' }),
    });
    expect(emitir.status).toBe(403);
    const derogar = await fetch(base + '/api/comision/resoluciones/' + resolucion1.id + '/derogar', {
      method: 'POST',
      headers: ajena,
      body: JSON.stringify({ motivo: 'derogada por quien no es de la comisión' }),
    });
    expect(derogar.status).toBe(403);
    const der = await fetch(base + '/api/comision/resoluciones/' + resolucion1.id + '/derogar', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ motivo: 'la feria pasa a organizarse con el subnodo (m3s5)' }),
    });
    expect(der.status).toBe(200);
    expect(((await der.json()) as any).data.estado).toBe('derogada');
    const cob = await fetch(base + '/api/comision/cobertura');
    expect(cob.status).toBe(200);
    const body = (await cob.json()) as any;
    const caucete = body.data.nodos.find((n: any) => n.nodo_key === 'caucete');
    const capital = body.data.nodos.find((n: any) => n.nodo_key === 'capital');
    expect(caucete.mandato).toBe('ratificado');
    expect(caucete.puede_emitir_resoluciones).toBe(true);
    expect(caucete.resoluciones_vigentes).toBeGreaterThanOrEqual(1);
    expect(capital.mandato).toBe('sin_mandato');
    expect(capital.puede_emitir_resoluciones).toBe(false);
    const crudo = JSON.stringify(body);
    expect(crudo.includes('created_by_hash')).toBe(false);
  });
});
