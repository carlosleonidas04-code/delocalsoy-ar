import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// WP-0.12 (plan de lanzamiento #1107): el centro de cada departamento es su
// cabecera. El mapa para marcar el punto abre ahí: si el centro cae en medio
// del cerro, la persona no reconoce nada. Requiere Postgres/PostGIS real (job
// test de CI); sin base → skip honesto. Corre el comando REAL (db:seed).
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-wp012-centros-departamentos-32-chars';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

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

async function datos(ruta: string): Promise<any[]> {
  const res = await fetch(base + ruta);
  expect(res.status, ruta).toBe(200);
  return ((await res.json()) as any).data;
}

/** Kilómetros entre dos puntos (esfera; alcanza para comparar cercanía). */
function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = Math.PI / 180;
  const s =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(s));
}

describe.skipIf(!dbUp)('centro de los departamentos (WP-0.12)', () => {
  it('cada centro cae en un lugar registrado del propio departamento', async () => {
    const nodos = await datos('/api/nodos');
    expect(nodos).toHaveLength(19);
    for (const nodo of nodos) {
      // Los barrios de Capital están cargados sin coordenada (ADR-036): se
      // controla aparte, abajo.
      if (nodo.key === 'capital') continue;
      const lugares = (await datos('/api/nodos/' + nodo.key + '/subnodos')).filter((s) => s.lat !== null);
      const cerca = Math.min(...lugares.map((s) => km({ lat: nodo.centro_lat, lng: nodo.centro_lng }, s)));
      expect(cerca, nodo.key + ': km al lugar registrado más cercano').toBeLessThan(5);
    }
  });

  it('las cabeceras salen de la coordenada oficial ya cargada', async () => {
    const nodos = await datos('/api/nodos');
    const centro = (key: string) => {
      const n = nodos.find((x) => x.key === key);
      return [n.centro_lat, n.centro_lng];
    };
    expect(centro('veinticinco_de_mayo')).toEqual([-31.744818, -68.314291]); // Villa Santa Rosa
    expect(centro('nueve_de_julio')).toEqual([-31.669751, -68.390042]); // Villa Nueve de Julio
    expect(centro('ullum')).toEqual([-31.465692, -68.734714]); // Villa Ibáñez
    expect(centro('calingasta')).toEqual([-31.458099, -69.421553]); // Tamberías
  });

  it('Capital, Caucete e Iglesia conservan el centro ratificado', async () => {
    const nodos = await datos('/api/nodos');
    const centro = (key: string) => {
      const n = nodos.find((x) => x.key === key);
      return [n.centro_lat, n.centro_lng];
    };
    expect(centro('capital')).toEqual([-31.537, -68.522]);
    expect(centro('caucete')).toEqual([-31.651, -68.282]);
    expect(centro('iglesia')).toEqual([-30.4213, -69.2293]);
  });
});
