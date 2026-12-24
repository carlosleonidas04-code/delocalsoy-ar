import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M3-S1 (#493, épica #459): dominio
// reciprocidad — banco de tiempo fase 1 (ADR-054/055), extremo a extremo:
// - emisión sin sesión → 401 (la escritura jamás es anónima)
// - contrato (ADR-055): evidencia < 8 → 400; actividad fuera del enum → 400;
//   horas ≤ 0 → 400 (una hora = una hora)
// - emisión contra actividad inexistente → 201 estado 'rechazada' con motivo
//   VISIBLE (el rechazo se registra, jamás se oculta — R15)
// - actividad con dominio sin aterrizar (mercado_social) → 201 'rechazada'
//   (fase 1: mutual_credit=false, ADR-054)
// - anti-PII: evidencia con email → 400 SIN eco (Ley 25.326/ADR-027)
// - emisión contra cuidado_vinculo ACTIVO con revisión vigente → 201
//   'registrada' + sello reciprocidad.acreditacion_registrada SIN PII;
//   re-post idéntico → 409
// - GET /mias (solo el titular) y GET /ledger/verificacion (cadena íntegra)
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m3-s1-493';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;
const { seudonimo } = await import('./nucleo/hash.js');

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

describe.skipIf(!dbUp)('Reciprocidad — ledger inmutable del banco de tiempo (M3-S1 — #493, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let tokenA = '';
  let tokenB = '';

  const idDeToken = (token: string): string =>
    JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8')).sub;

  async function crearCuenta(prefijo: string): Promise<string> {
    const email = prefijo + '-' + ts + '-' + Math.random().toString(36).slice(2, 8) + '@test.local';
    const reg = await fetch(base + '/api/auth/register', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(reg.status, 'register ' + prefijo).toBe(201);
    const login = await fetch(base + '/api/auth/login', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(login.status, 'login ' + prefijo).toBe(200);
    return ((await login.json()) as any).data.token as string;
  }

  async function crearVinculoActivo(): Promise<string> {
    // Patrón M4-S4: oferta + demanda (CAUCETE) + propuesta por A + aceptación
    // bilateral por B → vínculo activo con revisión a 30 días vigente.
    const oferta = await prisma.cuidado_ofertas.create({
      data: {
        actor_social_id: 'm3s1actorref' + ts.toString(36),
        nodo_key: 'caucete',
        categoria: 'compania_y_participacion',
        modalidad: 'presencial',
        created_by_hash: seudonimo(idDeToken(tokenA)),
        hash: 'm3s1ofertahash-' + ts + '-' + Math.random().toString(36).slice(2, 8),
      },
    });
    const demanda = await prisma.cuidado_demandas.create({
      data: {
        nodo_key: 'caucete',
        categoria: 'compania_y_participacion',
        consentimiento_confirmado: true,
        created_by_hash: seudonimo(idDeToken(tokenB)),
        hash: 'm3s1demandahash-' + ts + '-' + Math.random().toString(36).slice(2, 8),
      },
    });
    const res = await fetch(base + '/api/cuidados/vinculos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ oferta_id: oferta.id, demanda_id: demanda.id }),
    });
    expect(res.status, 'propuesta vínculo fixture').toBe(201);
    const vinculoId = ((await res.json()) as any).data.id as string;
    const ok = await fetch(base + '/api/cuidados/vinculos/' + vinculoId + '/aceptacion', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB },
      body: '{}',
    });
    expect(ok.status, 'aceptación bilateral fixture').toBe(200);
    return vinculoId;
  }

  beforeAll(async () => {
    tokenA = await crearCuenta('m3s1-autor');
    tokenB = await crearCuenta('m3s1-otro');
  }, 30000);

  it('emisión sin sesión → 401; GET /mias sin sesión → 401 (la escritura jamás es anónima)', async () => {
    const anon = await fetch(base + '/api/reciprocidad/acreditaciones', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', actividad: 'cuidado_vinculo', actividad_ref: 'noexiste000000000000', horas: 2, evidencia: 'evidencia de prueba' }),
    });
    expect(anon.status).toBe(401);
    const mias = await fetch(base + '/api/reciprocidad/acreditaciones/mias');
    expect(mias.status).toBe(401);
  });

  it('contrato (ADR-055): evidencia < 8 → 400; actividad fuera del enum → 400; horas ≤ 0 → 400', async () => {
    const base1 = { nodo_key: 'caucete', actividad: 'cuidado_vinculo', actividad_ref: 'noexiste000000000000', horas: 2 };
    const rEvid = await fetch(base + '/api/reciprocidad/acreditaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ ...base1, evidencia: 'corta' }),
    });
    expect(rEvid.status).toBe(400);
    const rEnum = await fetch(base + '/api/reciprocidad/acreditaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ ...base1, actividad: 'actividad_inexistente', evidencia: 'evidencia válida de prueba' }),
    });
    expect(rEnum.status).toBe(400);
    const rHoras = await fetch(base + '/api/reciprocidad/acreditaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ ...base1, horas: 0, evidencia: 'evidencia válida de prueba' }),
    });
    expect(rHoras.status).toBe(400);
  });

  it('emisión contra actividad inexistente → 201 rechazada con motivo VISIBLE + sello de rechazo (R15: el rechazo no se oculta)', async () => {
    const res = await fetch(base + '/api/reciprocidad/acreditaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', actividad: 'cuidado_vinculo', actividad_ref: 'noexiste000000000000', horas: 2, evidencia: 'evidencia referencia inexistente' }),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('rechazada');
    expect(String(body.data.motivo_rechazo)).toContain('ADR-055');
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'reciprocidad.acreditacion_rechazada', payload: { path: ['acreditacion_id'], equals: body.data.id } },
    });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain('evidencia referencia inexistente');
  });

  it('actividad con dominio sin aterrizar (mercado_social) → 201 rechazada (fase 1: mutual_credit=false, ADR-054)', async () => {
    const res = await fetch(base + '/api/reciprocidad/acreditaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', actividad: 'mercado_social', actividad_ref: 'pedido-inexistente-m3s1', horas: 3, evidencia: 'evidencia mercado sin dominio' }),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('rechazada');
    expect(String(body.data.motivo_rechazo)).toContain('ADR-054');
  });

  it('anti-PII: evidencia con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/reciprocidad/acreditaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', actividad: 'cuidado_vinculo', actividad_ref: 'noexiste000000000000', horas: 1, evidencia: 'escribir a emisor-ejemplo@correo.com' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('emisor-ejemplo@correo.com');
  });

  it('emisión contra cuidado_vinculo ACTIVO con revisión vigente → 201 registrada + sello SIN PII; re-post idéntico → 409', async () => {
    const vinculoId = await crearVinculoActivo();
    const evidencia = 'evidencia-vinculo-activo-m3s1-' + ts;
    const payload = { nodo_key: 'caucete', actividad: 'cuidado_vinculo', actividad_ref: vinculoId, horas: 2, evidencia };
    const res = await fetch(base + '/api/reciprocidad/acreditaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('registrada');
    expect(body.data.motivo_rechazo).toBeNull();
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'reciprocidad.acreditacion_registrada', payload: { path: ['acreditacion_id'], equals: body.data.id } },
    });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain(evidencia);
    const res2 = await fetch(base + '/api/reciprocidad/acreditaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify(payload),
    });
    expect(res2.status).toBe(409);
  });

  it('GET /acreditaciones/mias — solo las filas del titular, con motivo de rechazo visible', async () => {
    const res = await fetch(base + '/api/reciprocidad/acreditaciones/mias', {
      headers: { authorization: 'Bearer ' + tokenA },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.count).toBeGreaterThanOrEqual(3);
    for (const fila of body.data) {
      expect(fila.evidencia).toBeUndefined();
      expect(typeof fila.estado).toBe('string');
    }
    const vacio = await fetch(base + '/api/reciprocidad/acreditaciones/mias', {
      headers: { authorization: 'Bearer ' + tokenB },
    });
    const bodyB = (await vacio.json()) as any;
    expect(bodyB.count).toBe(0);
  });

  it('GET /ledger/verificacion — público: conteos honestos y cadena íntegra (hash chain ECO-9)', async () => {
    const res = await fetch(base + '/api/reciprocidad/ledger/verificacion');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.total_filas).toBeGreaterThanOrEqual(3);
    expect(body.data.registradas).toBeGreaterThanOrEqual(1);
    expect(body.data.rechazadas).toBeGreaterThanOrEqual(2);
    expect(body.data.cadena_integra).toBe(true);
    expect(typeof body.data.ultimo_hash).toBe('string');
    const filas = (await prisma.tiempo_acreditaciones.findMany({ orderBy: [{ created_at: 'asc' }, { id: 'asc' }] })) as Array<{ hash_previo: string | null; hash_propio: string }>;
    for (let i = 1; i < filas.length; i++) {
      expect(filas[i].hash_previo).toBe(filas[i - 1].hash_propio);
    }
  });
});
