import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M9-S2 (#509, épica #459): informes de
// visibilización SOLO en horas (ADR-067), extremo a extremo:
// - GET nace honesto: sin informes, regla y cautela declaradas (R15)
// - 401 anónimo al publicar
// - ANTI-MONETIZACIÓN a nivel contrato: SROI, pesos, dólares, equivalente
//   monetario → 400 (incluso en informes internos)
// - teoría del cambio EXIGIDA (demasiado corta → 400)
// - publicación VERSIONADA: v1 y v2 coexisten, jamás sobrescribe
// - agregados SOLO de horas del ledger M3 + participación (0 honesto, DL-5)
// - anti-PII en título y teoría del cambio; catálogo sin hashes
//
// Requiere Postgres real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m9-s2-509';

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

const TEORIA = 'La red de cuidados sostiene a quienes sostienen: cada hora acreditada en el ledger muestra el sostén mutuo real del nodo y guía dónde hace falta acompañar más.';

describe.skipIf(!dbUp)('Informes de visibilización solo en horas (M9-S2 — #509, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let token = '';

  beforeAll(async () => {
    const email = 'm9s2-info-' + ts + '@test.local';
    const reg = await fetch(base + '/api/auth/register', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email, password: PASSWORD }),
    });
    expect(reg.status).toBe(201);
    await prisma.usuarios.update({ where: { email }, data: { rol: 'moderador' } });
    const login = await fetch(base + '/api/auth/login', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email, password: PASSWORD }),
    });
    expect(login.status).toBe(200);
    token = ((await login.json()) as any).data.token as string;
  }, 60000);

  it('GET nace honesto: sin informes, regla y cautela declaradas', async () => {
    const res = await fetch(base + '/api/visibilizacion/informes');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(Array.isArray(body.data.informes)).toBe(true);
    expect(body.data.regla).toContain('nunca monetizadas');
    expect(body.data.regla).toContain('SROI');
    expect(body.data.cautela).toContain('honesto');
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('publicado_por_hash');
  });

  it('401 anónimo al publicar', async () => {
    const res = await fetch(base + '/api/visibilizacion/informes', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Informe ' + ts, teoria_cambio: TEORIA }),
    });
    expect(res.status).toBe(401);
  });

  it('ANTI-MONETIZACIÓN: SROI, pesos, dólares o equivalente monetario → 400', async () => {
    const casos = [
      { titulo: 'Informe SROI del nodo ' + ts, teoria_cambio: TEORIA },
      { titulo: 'Informe del nodo ' + ts, teoria_cambio: 'Cada hora equivale a 5000 pesos de valor generado según SROI.' },
      { titulo: 'Valorización económica ' + ts, teoria_cambio: TEORIA },
      { titulo: 'Informe ' + ts, teoria_cambio: 'El retorno de inversión social fue positivo y medido en dólares.' },
    ];
    for (const [i, caso] of casos.entries()) {
      const res = await fetch(base + '/api/visibilizacion/informes', {
        method: 'POST',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + token },
        body: JSON.stringify({ nodo_key: 'caucete', ...caso }),
      });
      expect(res.status, 'caso ' + i).toBe(400);
    }
  });

  it('teoría del cambio exigida: demasiado corta → 400', async () => {
    const res = await fetch(base + '/api/visibilizacion/informes', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + token },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Informe corto ' + ts, teoria_cambio: 'Muy corto.' }),
    });
    expect(res.status).toBe(400);
  });

  it('publicación versionada: v1 y v2 coexisten con agregados solo de horas', async () => {
    const publica = (titulo: string) =>
      fetch(base + '/api/visibilizacion/informes', {
        method: 'POST',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + token },
        body: JSON.stringify({ nodo_key: 'caucete', titulo, teoria_cambio: TEORIA }),
      });

    const v1 = await publica('Primer informe de horas ' + ts);
    expect(v1.status).toBe(201);
    const v1Body = (await v1.json()) as any;
    expect(v1Body.data.version).toBe(1);
    expect(typeof v1Body.data.agregados.horas_acreditadas).toBe('number');
    expect(typeof v1Body.data.agregados.horas_gastadas).toBe('number');
    expect(v1Body.data.agregados.horas_acreditadas).toBeGreaterThanOrEqual(0);

    const v2 = await publica('Segundo informe de horas ' + ts);
    expect(v2.status).toBe(201);
    expect(((await v2.json()) as any).data.version).toBe(2);

    const lista = await fetch(base + '/api/visibilizacion/informes');
    expect(lista.status).toBe(200);
    const listaBody = (await lista.json()) as any;
    const deCaucete = listaBody.data.informes.filter((i: any) => i.nodo_key === 'caucete');
    expect(deCaucete.length).toBeGreaterThanOrEqual(2);
    expect(deCaucete[0].version).toBeGreaterThanOrEqual(deCaucete[1].version);
    const crudo = JSON.stringify(listaBody);
    expect(crudo).not.toContain('publicado_por_hash');
    expect(crudo).not.toContain('@test.local');
  });

  it('sello visibilizacion.informe_publicado en events_raw sin PII', async () => {
    const eventos = await prisma.events_raw.findMany({ where: { type: 'visibilizacion.informe_publicado' } });
    const crudo = JSON.stringify(eventos);
    expect(crudo).toContain('caucete');
    expect(crudo).not.toContain('@test.local');
    expect(crudo).not.toContain('publicado_por_hash');
  });
});
