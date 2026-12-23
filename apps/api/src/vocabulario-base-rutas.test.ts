import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// WP-0.9 (plan de lanzamiento #1107): piso común de categorías de reporte. En
// los 19 departamentos se puede reportar, los tres ejemplos que el protocolo
// de la alfa lee en voz alta tienen su categoría en los tres departamentos de
// la prueba, y lo que no entra en ninguna se manda como «Otro problema».
// Requiere Postgres/PostGIS real (job test de CI); sin base → skip honesto
// (patrón nodos-rutas). Corre el comando REAL (db:seed), no una copia.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-wp09-vocabulario-base-32-chars';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { SanJuanNodeSlugSchema } = await import('@delocalsoy/contracts');

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const DEPARTAMENTOS: readonly string[] = SanJuanNodeSlugSchema.options;
const PILOTO = ['capital', 'caucete', 'iglesia'];

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

let server: any;
let base = '';

beforeAll(async () => {
  if (dbUp) execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: repoRoot, stdio: 'pipe' });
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

async function categorias(nodo: string): Promise<Array<{ code: string; label: string; layer: string }>> {
  const res = await fetch(base + '/api/nodos/' + nodo + '/categorias');
  expect(res.status, nodo).toBe(200);
  return ((await res.json()) as any).data;
}

describe.skipIf(!dbUp)('piso común de categorías de reporte (WP-0.9)', () => {
  it('los 19 departamentos tienen categorías y «Otro problema»', async () => {
    expect(DEPARTAMENTOS).toHaveLength(19);
    for (const nodo of DEPARTAMENTOS) {
      const cats = await categorias(nodo);
      expect(cats.length, nodo).toBeGreaterThanOrEqual(15);
      expect(cats.find((c) => c.code === 'other_problem')?.label, nodo).toBe('Otro problema');
    }
  });

  it('los departamentos sin vocabulario propio reciben el mismo piso de 15', async () => {
    const piso = (await categorias('rawson')).map((c) => c.code + '=' + c.label);
    expect(piso).toHaveLength(15);
    for (const nodo of DEPARTAMENTOS.filter((n) => !PILOTO.includes(n))) {
      expect((await categorias(nodo)).map((c) => c.code + '=' + c.label), nodo).toEqual(piso);
    }
  });

  it('una luz apagada, una vereda rota y un bache se pueden reportar en los tres departamentos de la alfa', async () => {
    const EJEMPLOS = [
      ['broken_lamp', 'street_lighting'],
      ['damaged_sidewalk', 'sidewalk_condition'],
      ['urban_surface'],
    ];
    for (const nodo of PILOTO) {
      const codigos = (await categorias(nodo)).map((c) => c.code);
      for (const alternativas of EJEMPLOS) {
        expect(alternativas.some((a) => codigos.includes(a)), nodo + ': ' + alternativas.join(' o ')).toBe(true);
      }
    }
  });

  it('los nombres del piso ya estaban ratificados: mismo código, mismo nombre que en Capital, Caucete o Iglesia', async () => {
    const ratificados = new Map<string, Set<string>>();
    for (const nodo of PILOTO) {
      for (const c of await categorias(nodo)) {
        ratificados.set(c.code, (ratificados.get(c.code) ?? new Set()).add(c.label));
      }
    }
    for (const c of await categorias('rawson')) {
      expect(ratificados.get(c.code)?.has(c.label), c.code + ' = ' + c.label).toBe(true);
    }
  });

  it('«Otro problema» se envía y queda en el departamento elegido (antes «Otra» daba siempre 400)', async () => {
    const jsonHeaders = { 'content-type': 'application/json' };
    const cuenta = { email: 'wp09-' + Date.now() + '@example.test', password: 'contrasena-muy-secreta-8+chars' };
    const alta = await fetch(base + '/api/auth/register', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(cuenta) });
    expect(alta.status).toBe(201);
    const login = await fetch(base + '/api/auth/login', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(cuenta) });
    const { token } = ((await login.json()) as any).data;
    const res = await fetch(base + '/api/reportes', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + token },
      body: JSON.stringify({
        nodo_key: 'rawson',
        categoria: 'other_problem',
        descripcion: 'Hay un cartel caído sobre la vereda',
        lat: -31.5786,
        lng: -68.5353,
      }),
    });
    expect(res.status).toBe(201);
    const { id } = ((await res.json()) as any).data;
    const guardado = await prisma.reportes.findUnique({ where: { id }, include: { nodo: true } });
    expect(guardado?.categoria).toBe('other_problem');
    expect((guardado as any)?.nodo?.key).toBe('rawson');
  });
});
