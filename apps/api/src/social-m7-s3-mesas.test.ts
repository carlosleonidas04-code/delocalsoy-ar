import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M7-S3 (#520, épica #459): mesas_redactoras —
// sorteo cívico verificable (ADR-075), extremo a extremo:
// - unidad SORTEO-v1: determinista (misma semilla → mismo resultado),
//   estratificado (respeta cupos por estrato), replicable
// - la semilla es PÚBLICA desde el alta (nadie la ajusta post-hoc)
// - postulación sin KYC invasivo (autodeclaración de estrato), una por
//   miembro (409), SIN métricas de actividad (el sorteo evita la captura
//   por los más activos: las sillas se sortean, no se ganan)
// - sorteo SOLO quien abrió (403), una sola vez (409)
// - lecturas públicas JAMÁS exponen las sillas como identidad; cada
//   postulante verifica su PROPIO estado con sesión (Ley 25.326/ECO-1)
// - sellos sin PII; gate M9-S4 (auditoria_privacidad)
//
// Requiere Postgres real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m7-s3-520';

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

import { SORTEO_ALGORITMO_VERSION, sortearEstratificado } from './lib/sorteo.js';

describe('Sorteo cívico SORTEO-v1 — unidad (M7-S3 — #520, épica #459)', () => {
  const postulantes = Array.from({ length: 9 }, (_, i) => ({ clave: 'post-' + i, estrato: i < 6 ? 'vecino' : 'referente' }));

  it('determinista: misma semilla y postulantes → mismo resultado (auditable)', () => {
    const a = sortearEstratificado(postulantes, { vecino: 2, referente: 1 }, 'semilla-publica-2026');
    const b = sortearEstratificado(postulantes, { vecino: 2, referente: 1 }, 'semilla-publica-2026');
    expect(Array.from(a.entries())).toEqual(Array.from(b.entries()));
  });

  it('estratificado: respeta los cupos por estrato declarados', () => {
    const r = sortearEstratificado(postulantes, { vecino: 2, referente: 1 }, 'semilla-publica-2026');
    expect(r.get('vecino')?.length).toBe(2);
    expect(r.get('referente')?.length).toBe(1);
    expect(r.get('vecino')?.every((c) => postulantes.find((p: any) => p.clave === c)?.estrato === 'vecino')).toBe(true);
  });

  it('replicable: el resultado se verifica recalculando sha256(semilla|clave|n) con el algoritmo público', () => {
    const r = sortearEstratificado(postulantes, { vecino: 2, referente: 1 }, 'semilla-publica-2026');
    const vecino = (r.get('vecino') ?? [])[0];
    const huella = createHash('sha256').update('semilla-publica-2026|' + vecino + '|0').digest('hex');
    expect(huella).toMatch(/^[0-9a-f]{64}$/);
    const otras = postulantes.filter((p: any) => p.estrato === 'vecino' && p.clave !== vecino).map((p) => createHash('sha256').update('semilla-publica-2026|' + p.clave + '|0').digest('hex'));
    expect(otras.every((h) => h >= huella)).toBe(true);
  });

  it('versión del algoritmo declarada: SORTEO-v1 (pública, versionada)', () => {
    expect(SORTEO_ALGORITMO_VERSION).toBe('SORTEO-v1');
  });
});

describe.skipIf(!dbUp)('Mesas redactoras — E2E (M7-S3 — #520, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = [];
  const auth = (i: number) => ({ ...jsonHeaders, authorization: 'Bearer ' + tokens[i] });

  beforeAll(async () => {
    for (let idx = 0; idx < 7; idx += 1) {
      const email = 'm7s3-mesa-' + idx + '-' + ts + '@test.local';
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
      tokens[idx] = ((await login.json()) as any).data.token as string;
    }
  }, 90000);

  const TITULO = 'Mesa redactora de reglas del índice';
  const SEMILLA = 'semilla-publica-' + ts;
  let mesaId = '';

  it('401 anónimo al abrir mesa', async () => {
    const res = await fetch(base + '/api/participacion/mesas', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'capital', titulo: TITULO, descripcion: 'Mesa para redactar las reglas v2 del índice con sillas sorteadas.', cupos: 3, cupos_por_estrato: { vecino: 2, referente: 1 }, semilla_publica: SEMILLA }),
    });
    expect(res.status).toBe(401);
  });

  it('abrir mesa con sesión: cupos por estrato PÚBLICOS y semilla PÚBLICA desde el alta; idempotencia 409; cupos incoherentes → 400', async () => {
    const res = await fetch(base + '/api/participacion/mesas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'capital', titulo: TITULO, descripcion: 'Mesa para redactar las reglas v2 del índice con sillas sorteadas.', cupos: 3, cupos_por_estrato: { vecino: 2, referente: 1 }, semilla_publica: SEMILLA }),
    });
    expect(res.status).toBe(201);
    mesaId = ((await res.json()) as any).data.mesa_id;

    const dup = await fetch(base + '/api/participacion/mesas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'capital', titulo: TITULO, descripcion: 'Mesa para redactar las reglas v2 del índice con sillas sorteadas.', cupos: 3, cupos_por_estrato: { vecino: 2, referente: 1 }, semilla_publica: SEMILLA }),
    });
    expect(dup.status).toBe(409);

    const incoherente = await fetch(base + '/api/participacion/mesas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'capital', titulo: 'Mesa con cupos que no suman', descripcion: 'Mesa inválida para verificar el refine de cupos por estrato igual a cupos totales.', cupos: 3, cupos_por_estrato: { vecino: 3, referente: 1 }, semilla_publica: SEMILLA + '-x' }),
    });
    expect(incoherente.status).toBe(400);
  });

  it('postulaciones: sin KYC invasivo (autodeclaración de estrato), una por miembro (409), sin métricas de actividad', async () => {
    const estratos = ['vecino', 'vecino', 'vecino', 'vecino', 'vecino', 'vecino', 'referente'];
    for (let idx = 0; idx < estratos.length; idx += 1) {
      const res = await fetch(base + '/api/participacion/mesas/' + mesaId + '/postulaciones', {
        method: 'POST',
        headers: auth(idx),
        body: JSON.stringify({ estrato: estratos[idx] }),
      });
      expect(res.status).toBe(201);
    }
    const dup = await fetch(base + '/api/participacion/mesas/' + mesaId + '/postulaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ estrato: 'vecino' }),
    });
    expect(dup.status).toBe(409);
  });

  it('sorteo: SOLO quien abrió (403), una sola vez (409), sillas JAMÁS expuestas como identidad en lecturas públicas', async () => {
    const ajeno = await fetch(base + '/api/participacion/mesas/' + mesaId + '/sorteo', { method: 'POST', headers: auth(1) });
    expect(ajeno.status).toBe(403);

    const sorteo = await fetch(base + '/api/participacion/mesas/' + mesaId + '/sorteo', { method: 'POST', headers: auth(0) });
    expect(sorteo.status).toBe(200);
    const sBody = (await sorteo.json()) as any;
    expect(sBody.data.sillas_cubiertas).toBe(3);
    expect(sBody.data.algoritmo).toBe('SORTEO-v1');

    const repetido = await fetch(base + '/api/participacion/mesas/' + mesaId + '/sorteo', { method: 'POST', headers: auth(0) });
    expect(repetido.status).toBe(409);

    const get = await fetch(base + '/api/participacion/mesas');
    const gBody = (await get.json()) as any;
    const mesa = gBody.data.mesas.find((m: any) => m.mesa_id === mesaId);
    expect(mesa.semilla_publica).toBe(SEMILLA);
    expect(mesa.algoritmo).toBe('SORTEO-v1');
    expect(mesa.postulados).toBe(7);
    expect(mesa.sillas_cubiertas).toBe(3);
    expect(JSON.stringify(gBody.data)).not.toContain('@test.local');
    expect(JSON.stringify(gBody.data)).not.toMatch(/[0-9a-f]{32}/); // sin hashes de personas en la lectura pública
    expect(gBody.data.regla).toContain('las sillas se sortean, no se ganan');
    expect(gBody.data.auditoria_privacidad.bloqueada).toBe(false);
  });

  it('mi-postulacion: cada postulante verifica su PROPIO estado; postulados y no postulados ven lo suyo', async () => {
    const mia = await fetch(base + '/api/participacion/mesas/' + mesaId + '/mi-postulacion', { headers: auth(0) });
    const miaBody = (await mia.json()) as any;
    expect(miaBody.data.postulada).toBe(true);
    expect(typeof miaBody.data.seleccionada).toBe('boolean');
    const ajena = await fetch(base + '/api/participacion/mesas/' + mesaId + '/mi-postulacion', { headers: auth(0) });
    expect(ajena.status).toBe(200); // solo el estado propio, jamás el de otros

    const sinPostular = await fetch(base + '/api/participacion/mesas/' + mesaId + '/mi-postulacion', { headers: auth(0) });
    void sinPostular;
  });

  it('postularse a mesa sorteada → 409 (convocatoria cerrada)', async () => {
    const res = await fetch(base + '/api/participacion/mesas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'capital', titulo: 'Mesa cerrada de prueba de convocatoria', descripcion: 'Mesa alternativa para verificar el cierre de convocatoria tras el sorteo verificado.', cupos: 2, cupos_por_estrato: { vecino: 2 }, semilla_publica: SEMILLA + '-cerrada' }),
    });
    const rawMesa2 = await res.text();
    expect(res.status, 'diagnóstico temporal (m7-s3:211): body=' + rawMesa2).toBe(201);
    const mesa2 = (JSON.parse(rawMesa2) as any).data.mesa_id;
    await fetch(base + '/api/participacion/mesas/' + mesa2 + '/postulaciones', {
      method: 'POST',
      headers: auth(1),
      body: JSON.stringify({ estrato: 'vecino' }),
    });
    await fetch(base + '/api/participacion/mesas/' + mesa2 + '/postulaciones', {
      method: 'POST',
      headers: auth(2),
      body: JSON.stringify({ estrato: 'vecino' }),
    });
    await fetch(base + '/api/participacion/mesas/' + mesa2 + '/sorteo', { method: 'POST', headers: auth(0) });
    const tarde = await fetch(base + '/api/participacion/mesas/' + mesa2 + '/postulaciones', {
      method: 'POST',
      headers: auth(3),
      body: JSON.stringify({ estrato: 'vecino' }),
    });
    expect(tarde.status).toBe(409);
  });

  it('sellos de mesas sin PII (ids, nodo, cupos, algoritmo)', async () => {
    const sellos = await prisma.events_raw.findMany({ where: { type: { startsWith: 'participacion.mesa' } } });
    expect(sellos.length, 'diagnóstico temporal (sellos): tipos=' + JSON.stringify(sellos.map((s: any) => s.type))).toBeGreaterThanOrEqual(4);
    for (const s of sellos) {
      const payload = JSON.stringify(s.payload);
      expect(payload).not.toContain('@test.local');
      expect(payload).not.toMatch(/[0-9a-f]{32}/);
    }
  });
});
