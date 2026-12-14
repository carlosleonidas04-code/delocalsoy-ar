
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M9-S1 (#508, épica #459): Índice de Acogida v1
// (ADR-053/066), extremo a extremo:
// - GET nace honesto: sin versiones → vacío + regla y cautela declaradas (R15)
// - 401 anónimo al computar
// - POST computa versión 1: núcleo de 5 subindicadores EN ORDEN publicado con
//   fuentes reales donde existen (respuesta_7d, sostenimiento_3m,
//   reciprocidad) y null honesto donde la fuente falta (cobertura,
//   federacion_activa) — JAMÁS 0 fabricado; indice_valor null mientras haya
//   subindicadores sin fuente; panel P1..P3 SIN pesos (ADR-066)
// - historia NUNCA sobrescrita: segunda versión coexiste, GET historial
//   muestra ambas en orden desc
// - recompute idempotente: mismo día y mismo contenido → 409
// - sello indice_acogida.version_registrada en events_raw sin PII
//
// Fixture de LECTURA en CAUCETE (no siembra datos de dominio: el índice nace
// con lo que hay y lo declara). Única excepción: la prueba de historia acredita
// horas de fixtura para que la versión 2 tenga contenido distinto (el recompute
// del mismo día con el mismo contenido sigue → 409). Requiere Postgres real
// (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m9-s1-508';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const dbUp = await prisma
  .$queryRawUnsafe('SELECT 1')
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

describe.skipIf(!dbUp)('Índice de Acogida v1 — núcleo + panel (M9-S1 — #508, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let token = '';

  beforeAll(async () => {
    const email = 'm9s1-indice-' + ts + '@test.local';
    const reg = await fetch(base + '/api/auth/register', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email, password: PASSWORD }),
    });
    expect(reg.status).toBe(201);
    const login = await fetch(base + '/api/auth/login', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email, password: PASSWORD }),
    });
    expect(login.status).toBe(200);
    token = ((await login.json()) as any).data.token as string;
  }, 60000);

  it('GET nace honesto: sin versiones, regla y cautela declaradas', async () => {
    const res = await fetch(base + '/api/indice-acogida');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(Array.isArray(body.data.por_nodo)).toBe(true);
    expect(body.data.regla).toContain('núcleo de 5');
    expect(body.data.regla).toContain('NUNCA se sobrescribe');
    expect(body.data.cautela).toContain('k-anonimato');
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('computed_by_hash');
    expect(crudo).not.toContain('titular_hash');
  });

  it('401 anónimo al computar', async () => {
    const res = await fetch(base + '/api/indice-acogida/versiones', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete' }),
    });
    expect(res.status).toBe(401);
  });

  it('POST computa versión 1: núcleo de 5 en orden publicado, panel sin pesos, honesto', async () => {
    const res = await fetch(base + '/api/indice-acogida/versiones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + token },
      body: JSON.stringify({ nodo_key: 'caucete' }),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.version).toBe(1);
    expect(body.data.nodo_key).toBe('caucete');
    expect(body.data.nucleo).toHaveLength(5);
    expect(body.data.nucleo.map((s: any) => s.clave)).toEqual([
      'respuesta_7d',
      'sostenimiento_3m',
      'reciprocidad',
      'cobertura',
      'federacion_activa',
    ]);
    // honestidad: subindicadores sin fuente suficiente → null, JAMÁS 0 fabricado
    const cobertura = body.data.nucleo.find((s: any) => s.clave === 'cobertura');
    expect(cobertura.valor).toBeNull();
    expect(cobertura.insuficiente_datos).toBe(true);
    const federacion = body.data.nucleo.find((s: any) => s.clave === 'federacion_activa');
    expect(federacion.valor).toBeNull();
    // índice ponderado: null mientras haya subindicadores sin fuente
    expect(body.data.indice_valor).toBeNull();
    // panel SIN pesos: P1..P3 en valores brutos con declaración
    expect(body.data.panel.map((s: any) => s.clave)).toEqual([
      'P1_rezago_reciprocidad',
      'P2_inserciones_sostenidas',
      'P3_anclas_adjudicadas',
    ]);
    expect(body.data.fuente_nota).toContain('ADR-066');
    expect(body.data.fuente_nota).toContain('20%');
  });

  it('historia NUNCA sobrescrita: versión 2 coexiste y el historial muestra ambas', async () => {
    // El dato de dominio cambió desde la versión 1: el recompute produce
    // contenido distinto y agrega una versión NUEVA (historia append-only,
    // ADR-066). El recompute del MISMO día con el MISMO contenido sigue → 409:
    // se verifica al final de esta misma prueba.
    await prisma.tiempo_acreditaciones.createMany({
      data: [0, 1, 2, 3, 4].map((i) => ({
        nodo_key: 'caucete',
        actividad: 'trabajo_comunitario',
        actividad_ref: 'm9s1-fixtura-' + ts + '-' + i,
        horas: 1,
        evidencia:
          'Fixtura de lectura del suite M9-S1: una hora por persona distinta para que el recompute produzca contenido nuevo (sin PII, ADR-027).',
        titular_hash: 'm9s1fixtura' + ts + i,
        created_by_hash: 'm9s1fixturaagente',
        hash: 'm9s1-fixtura-hash-' + ts + '-' + i,
        hash_propio: 'm9s1-fixtura-propio-' + ts + '-' + i,
      })),
    });
    const res = await fetch(base + '/api/indice-acogida/versiones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + token },
      body: JSON.stringify({ nodo_key: 'caucete' }),
    });
    expect(res.status).toBe(201);
    expect(((await res.json()) as any).data.version).toBeGreaterThanOrEqual(2);

    const hist = await fetch(base + '/api/indice-acogida/nodos/caucete');
    expect(hist.status).toBe(200);
    const histBody = (await hist.json()) as any;
    expect(histBody.data.versiones.length).toBeGreaterThanOrEqual(2);
    expect(histBody.data.versiones[0].version).toBeGreaterThanOrEqual(histBody.data.versiones[1].version);
    expect(histBody.data.regla).toContain('NUNCA sobrescrita');

    // recompute idempotente: mismo día y mismo contenido → 409
    const repetido = await fetch(base + '/api/indice-acogida/versiones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + token },
      body: JSON.stringify({ nodo_key: 'caucete' }),
    });
    expect(repetido.status).toBe(409);
  });

  it('GET público muestra la última versión por nodo; nodo inválido → 400', async () => {
    const res = await fetch(base + '/api/indice-acogida');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    const caucete = body.data.por_nodo.find((n: any) => n.nodo_key === 'caucete');
    expect(caucete).toBeDefined();
    expect(caucete.version).toBeGreaterThanOrEqual(2);

    const invalido = await fetch(base + '/api/indice-acogida/nodos/otro-nodo');
    expect(invalido.status).toBe(400);
  });

  it('sello indice_acogida.version_registrada en events_raw sin PII', async () => {
    const eventos = await prisma.events_raw.findMany({ where: { type: 'indice_acogida.version_registrada' } });
    const crudo = JSON.stringify(eventos);
    expect(crudo).toContain('caucete');
    expect(crudo).not.toContain('@test.local');
    expect(crudo).not.toContain('computed_by_hash');
  });
});
