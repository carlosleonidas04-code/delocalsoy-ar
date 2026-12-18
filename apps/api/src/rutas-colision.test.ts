import { afterAll, describe, expect, it } from 'vitest';

// WP-0.3 del rediseño (Ola 0 — Suelo firme, ADR-094 propuesto): prueba
// guardián de colisiones de rutas. Antecedentes REALES, ambos documentados en
// app.ts junto a los montajes que los arreglaron:
//   1. El catálogo RAG del asistente pisaba GET /api/fuentes (arreglo #1000,
//      ADR-080/085): dos routers declaraban el mismo método y camino, y
//      Express entregaba solo el primero — sin error de build ni de test.
//   2. alertasRouter montado en /api/alertas declaraba rutas con su propio
//      prefijo /alertas: quedaban en /api/alertas/alertas (404 en producción).
// Este test recorre TODOS los routers montados por createApp() (mismo
// recorrido del stack que envolverRouters) y falla si:
//   (a) dos capas declaran el mismo método + camino (una pisaría a la otra);
//   (b) un camino final repite un segmento consecutivo (/alertas/alertas);
//   (c) un camino final contiene '/api' más de una vez (router que declara
//       el prefijo completo y además se monta bajo él).
// No toca base de datos: solo inspecciona el enrutador armado (patrón
// health.test.ts, puerto cerrado localhost:9). R15: nada se simula — las
// rutas se leen del stack real de Express.

const ENV_PREVIA: Record<string, string | undefined> = {
  DATABASE_URL: process.env.DATABASE_URL,
  SYSTEM_MODE: process.env.SYSTEM_MODE,
};
process.env.DATABASE_URL = 'postgresql://sinbase:sinbase@localhost:9/sinbase?schema=public';
process.env.SYSTEM_MODE = 'real';
// Restaurar el env al terminar (lección #949: sin restauración, la suite
// siguiente construye un PrismaClient muerto).
afterAll(() => {
  for (const [k, v] of Object.entries(ENV_PREVIA)) {
    if (v === undefined) delete (process.env as Record<string, string | undefined>)[k];
    else process.env[k] = v;
  }
});

const { createApp } = await import('./app.js');

interface RutaDeclarada {
  metodo: string;
  camino: string;
}

const joinPath = (prefijo: string, camino: string): string => {
  const izq = prefijo.endsWith('/') && prefijo !== '/' ? prefijo.slice(0, -1) : prefijo;
  const der = camino.startsWith('/') ? camino : '/' + camino;
  return izq === '/' ? der : izq + der;
};

/**
 * Recorrido del stack de Express (espejo del envolverRouters de app.ts):
 * capa.route → ruta terminal; capa.handle.stack → sub-router montado, con
 * capa.path como prefijo del montaje.
 */
const rutasDeStack = (stack: unknown[], prefijo: string, salida: RutaDeclarada[]): void => {
  for (const capa of stack ?? []) {
    const c = capa as { route?: { path: unknown; stack?: unknown[] }; handle?: { use?: unknown; stack?: unknown[] }; path?: unknown };
    if (c.route) {
      const caminos = Array.isArray(c.route.path) ? c.route.path : [c.route.path];
      for (const camino of caminos) {
        const completo = joinPath(prefijo, String(camino));
        for (const paso of (c.route.stack ?? []) as Array<{ method?: string }>) {
          if (paso?.method) salida.push({ metodo: paso.method, camino: completo });
        }
      }
    } else if (
      c.handle &&
      typeof (c.handle as { use?: unknown }).use === 'function' &&
      Array.isArray(c.handle.stack)
    ) {
      const montado = typeof c.path === 'string' ? c.path : '/';
      rutasDeStack(c.handle.stack, joinPath(prefijo, montado), salida);
    }
  }
};

const rutasDeApp = (app: unknown): RutaDeclarada[] => {
  const salida: RutaDeclarada[] = [];
  const raiz = (app as { _router?: { stack?: unknown[] } })._router;
  rutasDeStack(raiz?.stack ?? [], '/', salida);
  return salida;
};

describe('Guardián WP-0.3: colisiones de rutas en createApp()', () => {
  const app = createApp();
  const rutas = rutasDeApp(app);

  it('el recorrido encuentra el enjambre completo de rutas (sanidad del propio guardián)', () => {
    // Radiografía al 18-dic: 246 operaciones en 52 dominios. El conteo por
    // método+camino debe ser del mismo orden; si esto bajara a decenas, el
    // recorrido se rompió (y con él, la guarda).
    expect(rutas.length).toBeGreaterThan(150);
    const caminos = new Set(rutas.map((r) => r.camino));
    expect(caminos.size).toBeGreaterThan(150);
    expect(rutas).toContainEqual({ metodo: 'get', camino: '/api/health' });
  });

  it('ninguna ruta declara el mismo método y camino dos veces (pisarse, arreglo #1000)', () => {
    const porClave = new Map<string, string[]>();
    for (const r of rutas) {
      const clave = `${r.metodo.toUpperCase()} ${r.camino}`;
      porClave.set(clave, [...(porClave.get(clave) ?? []), r.camino]);
    }
    const duplicadas = [...porClave.entries()].filter(([, v]) => v.length > 1);
    expect(
      duplicadas.map(([clave]) => clave),
      'rutas declaradas más de una vez (Express entrega solo la primera; las demás quedan pisadas)',
    ).toEqual([]);
  });

  it('ningún camino final repite un segmento consecutivo (doble prefijo /api/alertas/alertas)', () => {
    const caminos = [...new Set(rutas.map((r) => r.camino))];
    const repetidos = caminos.filter((camino) => {
      const segmentos = camino.split('/').filter((s) => s.length > 0);
      return segmentos.some((s, i) => i > 0 && s === segmentos[i - 1]);
    });
    expect(repetidos, 'caminos con segmento repetido consecutivo (síntoma de doble prefijo)').toEqual([]);
  });

  it('ningún camino final contiene "/api" más de una vez (prefijo declarado dentro de un montaje /api)', () => {
    const caminos = [...new Set(rutas.map((r) => r.camino))];
    const dobles = caminos.filter((camino) => camino.indexOf('/api', 1) !== -1);
    expect(dobles, 'caminos con "/api" repetido (router que declara el prefijo completo)').toEqual([]);
  });

  it('el detector de colisiones atrapa un caso armado a propósito (eficacia de la guarda)', async () => {
    // Acreditación de aceptación del WP-0.3: con un Express nuevo que declara
    // DOS veces el mismo método+camino y un doble prefijo, el MISMO recorrido
    // del guardián los encuentra. Así la guarda no puede quedar en verde por
    // estar rota.
    const { default: express } = await import('express');
    const mal = express();
    mal.get('/demo/colision', (_req, res) => {
      res.json({});
    });
    mal.get('/demo/colision', (_req, res) => {
      res.json({});
    });
    const sub = express.Router();
    sub.get('/alertas', (_req, res) => {
      res.json({});
    });
    mal.use('/alertas', sub);

    const detectadas = rutasDeApp(mal);
    const duplicadas = detectadas.filter((r) => r.camino === '/demo/colision');
    expect(duplicadas.length).toBe(2); // misma declaración dos veces
    expect(detectadas).toContainEqual({ metodo: 'get', camino: '/alertas/alertas' }); // doble prefijo
    const repes = ['/demo/colision', '/alertas/alertas'].filter((camino) => {
      const seg = camino.split('/').filter((s) => s.length > 0);
      return seg.some((s, i) => i > 0 && s === seg[i - 1]);
    });
    expect(repes).toContain('/alertas/alertas'); // el detector de segmentos repetidos la marca
  });
});
