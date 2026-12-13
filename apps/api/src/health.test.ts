import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

// R5 (riesgo #59): este archivo prueba el comportamiento SIN base de datos.
// Puerto cerrado (localhost:9): PrismaClient se construye, pero toda query
// falla → dbConnected() false → el modo efectivo reportado es 'degraded'.
// La honestidad es la invariant: nunca 200 'ok' silencioso sin base.
const ENV_PREVIA: Record<string, string | undefined> = {
  DATABASE_URL: process.env.DATABASE_URL,
  SYSTEM_MODE: process.env.SYSTEM_MODE,
};
// pool sintonizado para el barrido del contrato: un solo cliente Prisma
// encola TODAS las queries del sweep en sus slots; con el default (~cores)
// 246 queries contra un puerto muerto no entran en el timeout. Límite alto +
// connect_timeout=1: cada query falla rápido y en paralelo (la honestidad
// del test no cambia: la base sigue inalcanzable, R5).
process.env.DATABASE_URL = 'postgresql://sinbase:sinbase@localhost:9/sinbase?schema=public&connection_limit=64&connect_timeout=1&pool_timeout=1';
process.env.SYSTEM_MODE = 'real';
// Fix #949: restaurar el env al terminar la suite. Con isolate:true vitest
// reinicia el registro de módulos por archivo pero NO process.env del worker,
// así que sin restauración la suite siguiente (p. ej. fuentes) construye un
// PrismaClient muerto (localhost:9) y falla con 404.
afterAll(() => {
  for (const [k, v] of Object.entries(ENV_PREVIA)) {
    if (v === undefined) delete (process.env as Record<string, string | undefined>)[k];
    else process.env[k] = v;
  }
});

// El barrido del contrato no necesita una base real: solo que CADA query
// falle (modo degraded). El cliente real contra localhost:9 tarda segundos
// POR QUERY en darse por vencido dentro del motor y el sweep de ~246 ops no
// entra en ningún timeout honesto (ni serial ni en paralelo: el pool del
// engine sigue siendo uno). El mock conserva la SEMÁNTICA exacta del
// escenario sin base (toda query rechaza → dbConnected false → degraded;
// rutas de datos → 500), con rechazo instantáneo y determinista (R5).
const rechaza = () => Promise.reject(new Error('mock: sin base (barrido del contrato R5)'));
const tablaSinBase = new Proxy(() => rechaza(), {
  get: (_t, prop) => (prop === 'then' ? undefined : rechaza),
  apply: () => rechaza(),
});
const clienteSinBase = new Proxy({}, {
  get: (_t, prop) => (prop === 'then' ? undefined : tablaSinBase),
});
vi.mock('@delocalsoy/db', () => ({ prisma: clienteSinBase }));
vi.mock('./lib/prisma.js', () => ({ default: clienteSinBase }));

const { createApp } = await import('./app.js');

let server: any;
let base = '';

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

describe('GET /api/health — salud honesta sin base (R5, riesgo #59)', () => {
  it('declara mode degraded y dataSource none — nunca ok silencioso', async () => {
    const res = await fetch(base + '/api/health');
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.mode).toBe('degraded');
    expect(body.status).toBe('degraded');
    expect(body.dataSource).toBe('none');
    expect(body.status).not.toBe('ok');
  });

  it('declara projection_lag null sin base — honesto (AUD-08 D4, R15)', async () => {
    const res = await fetch(base + '/api/health');
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.projection_lag).toBeNull();
  });
});

describe('GET /health legado — retirado (riesgo #57, ADR-028)', () => {
  it('responde 404; /api/health sigue 200 — única salud honesta (R5)', async () => {
    const legacy = await fetch(base + '/health');
    expect(legacy.status).toBe(404);
    await legacy.arrayBuffer();

    const honest = await fetch(base + '/api/health');
    expect(honest.status).toBe(200);
    await honest.arrayBuffer();
  });
});

describe('Contrato OpenAPI ↔ rutas reales (riesgo #53, prueba de #59)', () => {
  it('ningún path declarado en docs/api/openapi.json responde 404', async () => {
    const spec = JSON.parse(
      readFileSync(new URL('../../../docs/api/openapi.json', import.meta.url), 'utf-8'),
    ) as { paths: Record<string, Record<string, unknown>> };
    const paths = Object.keys(spec.paths);
    expect(paths.length).toBeGreaterThan(0);

    // Sin base (localhost:9) cada query Prisma tarda segundos en fallar: el
    // barrido en SERIE de ~246 ops no entra en ningún timeout razonable bajo
    // la carga paralela de los demás suites. El objetivo del contrato es solo
    // "está montado" (un 500 NO es 404, R5): se barre en PARALELO por lotes.
    const pares: Array<{ path: string; method: 'get' | 'post' | 'patch' }> = [];
    for (const path of paths) {
      for (const method of ['get', 'post', 'patch'] as const) {
        if (method in (spec.paths[path] ?? {})) pares.push({ path, method });
      }
    }
    const LOTE = 25;
    const colgados: string[] = [];
    for (let i = 0; i < pares.length; i += LOTE) {
      const lote = pares.slice(i, i + LOTE);
      const resultados = await Promise.all(
        lote.map(async ({ path, method }) => {
          let res: Response | null = null;
          try {
            res = await fetch(base + path, {
              method: method.toUpperCase(),
              headers: { 'content-type': 'application/json' },
              body: method === 'get' ? undefined : '{}',
              signal: AbortSignal.timeout(5000), // un request colgado no bloquea el barrido
            });
            await res.arrayBuffer();
          } catch {
            colgados.push(method.toUpperCase() + ' ' + path);
            return { path, method, status: 0 };
          }
          return { path, method, status: res?.status ?? 0 };
        }),
      );
      for (const r of resultados) {
        expect(
          r.status,
          r.method.toUpperCase() + ' ' + r.path + ' declarado en OpenAPI pero no montado',
        ).not.toBe(404);
      }
    }
    // Un request sin respuesta en 5s es un defecto real (colgado, no 404).
    // Diagnóstico: re-test en SERIE de hasta 5 colgados — distingue "cuelga
    // siempre" (defecto de ruta) de "cuelga solo bajo concurrencia".
    const retest: string[] = [];
    for (const c of colgados.slice(0, 5)) {
      const [m] = c.split(' ');
      const p = c.slice(m.length + 1);
      const t0 = Date.now();
      try {
        const res = await fetch(base + p, {
          method: m,
          headers: { 'content-type': 'application/json' },
          body: m === 'GET' ? undefined : '{}',
          signal: AbortSignal.timeout(5000),
        });
        await res.arrayBuffer();
        retest.push(c + ' → ' + res.status + ' en ' + (Date.now() - t0) + 'ms (serie)');
      } catch {
        retest.push(c + ' → COLGADO también en serie (' + (Date.now() - t0) + 'ms)');
      }
    }
    expect(colgados, 'sin respuesta en 5s (' + colgados.length + '/' + pares.length + '): ' + colgados.join(' | ') + ' || retest serie: ' + retest.join(' | ')).toEqual([]);
  }, 60000);
});
