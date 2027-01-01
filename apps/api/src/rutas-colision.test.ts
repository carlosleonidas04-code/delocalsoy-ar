import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import express, { Router, type Request, type Response } from 'express';

// WP-0.3 del rediseño (Ola 0 — Suelo firme, ADR-094 propuesto): prueba
// guardián de colisiones de rutas. Antecedentes REALES, ambos documentados en
// app.ts junto a los montajes que los arreglaron:
//   1. El catálogo RAG del asistente pisaba GET /api/fuentes (arreglo #1000,
//      ADR-080/085): dos routers declaraban el mismo método y camino, y
//      Express entregaba solo el primero — sin error de build ni de test.
//   2. alertasRouter montado en /api/alertas declaraba rutas con su propio
//      prefijo /alertas: quedaban en /api/alertas/alertas (404 en producción).
//
// MECANISMO (iteración 3, tras dos hallazgos del propio CI de este PR,
// runs #1950 y #1952): intercepción del REGISTRO de rutas. Se envuelven los
// métodos use y route del Router de Express ANTES de importar app.js — la
// misma API pública con la que app.ts monta y declara. Iteración 1: el
// recorrido del stack interno de Express resultó frágil en Express 4:
// layer.path solo se completa al despachar un request (los prefijos de
// montaje se perdían) y route.stack tiene UNA CAPA POR HANDLER, así que
// router.put('/x', validar, grabar) contaba como DOS declaraciones de
// PUT /x y el enjambre entero aparecía «duplicado» (run #1950).
// Iteración 2: el parche sobre Router.prototype no interceptaba nada — en
// Express 4 las instancias heredan de la FÁBRICA, no del prototype — y la
// sanidad dio 0 rutas (run #1952). Iteración 3: se parchea el objeto que
// corresponda según el layout (fábrica o prototype, ver OBJETIVO).
// La intercepción no simula nada (R15): cada entrada del registro es una
// llamada real de createApp(), y además es la única forma de ver el ORDEN
// de registro, que es exactamente lo que decide quién pisa a quién
// (Express entrega la primera capa que matchea). Los métodos y el env se
// restauran en afterAll (lección #949).
//
// El guardián falla si:
//   (a) dos capas declaran el mismo método + camino (una pisaría a la otra;
//       una capa .all registrada antes pisa a todas las que sigan);
//   (b) un mismo router se monta dos veces con el mismo prefijo;
//   (c) un camino final repite un segmento consecutivo (/alertas/alertas);
//   (d) un camino final contiene '/api' más de una vez.
//   (e) WP-0.3b: una ruta con parámetro (:id) declarada ANTES tapa a una
//       literal posterior del mismo largo (GET /:id antes que GET /mios).
//       Hoy no pasa en el enjambre; el WP-3.5 agregará GET /api/reportes/:id
//       junto a /mios y esta es la trampa que lo vigila.
// No toca base de datos (patrón health.test.ts: puerto cerrado localhost:9).

const ENV_PREVIA: Record<string, string | undefined> = {
  DATABASE_URL: process.env.DATABASE_URL,
  SYSTEM_MODE: process.env.SYSTEM_MODE,
};
process.env.DATABASE_URL = 'postgresql://sinbase:sinbase@localhost:9/sinbase?schema=public';
process.env.SYSTEM_MODE = 'real';

// Objetivo del parche (hallazgo del run #1952): en Express 4 las instancias
// de Router heredan de la FÁBRICA (setPrototypeOf(router, proto): use y
// route viven como propiedades del propio express.Router), NO de
// Router.prototype — parchear Router.prototype no interceptaba nada y la
// sanidad dio 0 rutas. En Express 5 / router 2 la fábrica es una clase y
// los métodos viven en Router.prototype: se detecta cuál layout aplica y
// se parchea ese, para no amarrar la guarda a una versión de Express.
const OBJETIVO = (
  typeof (Router as { prototype?: { use?: unknown } }).prototype?.use === 'function'
    ? (Router as unknown as { prototype: Record<string, unknown> }).prototype
    : (Router as unknown as Record<string, unknown>)
) as Record<string, unknown>;

const USE_ORIGINAL = OBJETIVO.use as (...a: unknown[]) => unknown;
const ROUTE_ORIGINAL = OBJETIVO.route as (c: unknown) => { stack?: Array<{ method?: string }> };

afterAll(() => {
  for (const [k, v] of Object.entries(ENV_PREVIA)) {
    if (v === undefined) delete (process.env as Record<string, string | undefined>)[k];
    else process.env[k] = v;
  }
  OBJETIVO.use = USE_ORIGINAL;
  OBJETIVO.route = ROUTE_ORIGINAL;
});

// ---- Registro de montajes y declaraciones (antes de importar app.js) ----

interface Montaje {
  padre: object;
  camino: string;
  hijo: object;
}
interface Declaracion {
  router: object;
  camino: string;
  orden: number;
  ruta: { stack?: Array<{ method?: string }> };
}

const montajes: Montaje[] = [];
const declaraciones: Declaracion[] = [];
/** app.use('/algo', función): contesta sin ser una ruta. */
const funcionesConCamino: string[] = [];
let ordenSiguiente = 0;

// Identidad estable de cada router para las claves de deduplicación.
const ids = new Map<object, number>();
const idDe = (o: object): number => {
  if (!ids.has(o)) ids.set(o, ids.size);
  return ids.get(o) as number;
};

const esRouter = (x: unknown): x is { use: unknown; stack: unknown[] } =>
  !!x &&
  typeof (x as { use?: unknown }).use === 'function' &&
  Array.isArray((x as { stack?: unknown[] }).stack);

// app.use(...) baja al use del router raíz con this = app._router: los
// montajes de la raíz quedan registrados igual que los anidados.
OBJETIVO.use = function (this: object, ...args: unknown[]) {
  const camino = typeof args[0] === 'string' ? (args[0] as string) : '/';
  const fns = ((typeof args[0] === 'string' ? args.slice(1) : args) as unknown[]).flat(Infinity);
  for (const fn of fns) {
    if (esRouter(fn)) montajes.push({ padre: this, camino, hijo: fn as object });
    else if (camino !== '/') funcionesConCamino.push(camino);
  }
  return USE_ORIGINAL.apply(this, args);
};

// Toda declaración de ruta pasa por route: los verbos de Router y los de
// application (app.get/post/...) la llaman. Cada llamada crea una Route
// nueva: dos declaraciones del mismo camino son DOS entradas.
OBJETIVO.route = function (this: object, camino: unknown) {
  const ruta = (ROUTE_ORIGINAL as (c: unknown) => { stack?: Array<{ method?: string }> }).call(
    this,
    camino,
  );
  const caminos = Array.isArray(camino) ? (camino as unknown[]).map(String) : [String(camino)];
  for (const c of caminos) declaraciones.push({ router: this, camino: c, orden: ordenSiguiente++, ruta });
  return ruta;
};

// La importación DESPUÉS de la intercepción: createApp() registra todos sus
// montajes y declaraciones a través de los prototipos envueltos.
const { createApp } = await import('./app.js');
// WP-1.4: la tabla de módulos, también DESPUÉS del parche (modulos.js
// importa los 54 routers; cargarla antes perdería las declaraciones).
const { MODULOS } = await import('./modulos.js');
const { leerPermisos } = await import('./lib/autorizacion.js');

// ---- Resolución de caminos completos sobre el árbol de montajes ----

interface RutaDeclarada {
  metodo: string;
  camino: string;
  orden: number;
}

const joinPath = (prefijo: string, camino: string): string => {
  const izq = prefijo.endsWith('/') && prefijo !== '/' ? prefijo.slice(0, -1) : prefijo;
  const der = camino.startsWith('/') ? camino : '/' + camino;
  const completo = izq === '/' ? der : izq + der;
  // strict: false (default de Express): '/x' y '/x/' son el mismo camino;
  // se normaliza sin barra final para que dos montajes que resuelven al
  // mismo camino cuenten como colisión.
  return completo !== '/' && completo.endsWith('/') ? completo.slice(0, -1) : completo;
};

// Métodos que una Route atiende: route.stack tiene una capa por HANDLER, no
// por método (el hallazgo del run #1950); se deduplican. Una capa .all
// (method undefined) queda como '*': pisa a todos los métodos.
const metodosDe = (ruta: { stack?: Array<{ method?: string }> }): string[] => {
  const out = new Set<string>();
  for (const paso of ruta?.stack ?? []) {
    out.add(typeof paso?.method === 'string' ? paso.method : '*');
  }
  return [...out];
};

const rutasDeApp = (app: unknown): RutaDeclarada[] => {
  const raiz = (app as { _router?: object })._router;
  const salida: RutaDeclarada[] = [];
  // router@prefijo: corta ciclos sin perder montajes del mismo router en
  // prefijos distintos (p. ej. dos montajes legítimos en /api).
  const visitados = new Set<string>();
  const resolver = (routerObj: object, prefijo: string): void => {
    for (const d of declaraciones) {
      if (d.router === routerObj) {
        const completo = joinPath(prefijo, d.camino);
        for (const metodo of metodosDe(d.ruta)) {
          salida.push({ metodo, camino: completo, orden: d.orden });
        }
      }
    }
    for (const m of montajes) {
      if (m.padre === routerObj) {
        const prefijoHijo = joinPath(prefijo, m.camino);
        const clave = `${idDe(m.hijo)}@${prefijoHijo}`;
        if (!visitados.has(clave)) {
          visitados.add(clave);
          resolver(m.hijo, prefijoHijo);
        }
      }
    }
  };
  if (raiz) resolver(raiz, '/');
  return salida;
};

/** Declaraciones que pisan a otra: mismo camino, registrada ANTES, con el
 * mismo método (o .all). Express entrega la primera; el resto queda muerto. */
const pisadasDe = (rutas: RutaDeclarada[]): string[] => {
  const porCamino = new Map<string, RutaDeclarada[]>();
  for (const r of rutas) porCamino.set(r.camino, [...(porCamino.get(r.camino) ?? []), r]);
  const pisadas = new Set<string>();
  for (const [camino, capas] of porCamino) {
    capas.sort((a, b) => a.orden - b.orden);
    for (let i = 0; i < capas.length; i++) {
      for (let j = i + 1; j < capas.length; j++) {
        if (capas[i].metodo === '*' || capas[i].metodo === capas[j].metodo) {
          pisadas.add(`${capas[i].metodo.toUpperCase()} ${camino}`);
        }
      }
    }
  }
  return [...pisadas];
};

/** Declaración con segmentos parámetro (:id, *) que TAPA a una declarada
 * DESPUÉS en el mismo camino: Express entrega la primera capa que matchea,
 * así que GET /:id registrado antes que GET /mios captura las requests de
 * /mios y la capa literal queda muerta — sin error de build ni de test,
 * el mismo síntoma silencioso del antecedente (a). También atrapa dos
 * parámetros con distinto nombre en la misma posición (/:id antes que
 * /:key): patrones equivalentes, el segundo es injugable. Límite declarado:
 * el comodín * de path-to-regexp puede abarcar varios segmentos y NO se
 * modela (solo se comparan caminos con la misma cantidad de segmentos). */
const pisadasParametricasDe = (rutas: RutaDeclarada[]): string[] => {
  const segmentos = (camino: string) => camino.split('/').filter((s) => s.length > 0);
  const esParam = (s: string) => s.startsWith(':') || s === '*';
  const tapa = (a: string[], b: string[]) =>
    a.length === b.length && a.every((s, i) => s === b[i] || esParam(s));
  const ordenadas = [...rutas].sort((x, y) => x.orden - y.orden);
  const avisos = new Set<string>();
  for (let i = 0; i < ordenadas.length; i++) {
    for (let j = i + 1; j < ordenadas.length; j++) {
      const a = ordenadas[i];
      const b = ordenadas[j];
      if (a.metodo !== '*' && a.metodo !== b.metodo) continue;
      if (a.camino === b.camino) continue; // colisión exacta: ya la cubre pisadasDe
      if (tapa(segmentos(a.camino), segmentos(b.camino))) {
        avisos.add(`${a.metodo.toUpperCase()} ${a.camino} tapa a ${b.camino}`);
      }
    }
  }
  return [...avisos];
};

const caminosConSegmentoRepetido = (rutas: RutaDeclarada[]): string[] =>
  [...new Set(rutas.map((r) => r.camino))].filter((camino) => {
    const segmentos = camino.split('/').filter((s) => s.length > 0);
    return segmentos.some((s, i) => i > 0 && s === segmentos[i - 1]);
  });

describe('Guardián WP-0.3: colisiones de rutas en createApp()', () => {
  const app = createApp();
  const rutas = rutasDeApp(app);

  it('el registro captura el enjambre completo de rutas (sanidad del propio guardián)', () => {
    // Radiografía al 18-dic: 246 operaciones en 52 dominios. Si esto bajara
    // a decenas, la intercepción se rompió (y con ella, la guarda).
    expect(rutas.length).toBeGreaterThan(150);
    const claves = new Set(rutas.map((r) => `${r.metodo.toUpperCase()} ${r.camino}`));
    expect(claves.size, 'pares método+camino distintos').toBeGreaterThan(150);
    expect(
      rutas.some((r) => r.metodo === 'get' && r.camino === '/api/health'),
      'GET /api/health (routes/health.ts montado en /api/health)',
    ).toBe(true);
  });

  it('ninguna capa pisa a otra: rutas duplicadas ni routers montados dos veces', () => {
    expect(
      pisadasDe(rutas),
      'rutas declaradas más de una vez (Express entrega solo la primera; las demás quedan pisadas)',
    ).toEqual([]);
    const claveMontaje = new Map<string, number>();
    for (const m of montajes) {
      const clave = `${idDe(m.padre)}@${m.camino}@${idDe(m.hijo)}`;
      claveMontaje.set(clave, (claveMontaje.get(clave) ?? 0) + 1);
    }
    const montadosDosVeces = [...claveMontaje.entries()]
      .filter(([, n]) => n > 1)
      .map(([clave]) => clave);
    expect(
      montadosDosVeces,
      'routers montados dos veces con el mismo prefijo (la segunda capa queda muerta)',
    ).toEqual([]);
  });

  it('ningún camino final repite un segmento consecutivo (doble prefijo /api/alertas/alertas)', () => {
    expect(
      caminosConSegmentoRepetido(rutas),
      'caminos con segmento repetido consecutivo (síntoma de doble prefijo)',
    ).toEqual([]);
  });

  it('ningún camino final contiene "/api" más de una vez', () => {
    const dobles = [...new Set(rutas.map((r) => r.camino))].filter(
      (camino) => camino.indexOf('/api', 1) !== -1,
    );
    expect(
      dobles,
      'caminos con "/api" repetido (router que declara el prefijo completo dentro de un montaje /api)',
    ).toEqual([]);
  });

  it('WP-0.3b: ninguna ruta con parámetro tapa a una literal posterior', () => {
    expect(
      pisadasParametricasDe(rutas),
      'rutas paramétricas que dejan muerta una capa posterior (GET /:id antes que GET /mios)',
    ).toEqual([]);
  });

  it('WP-0.3b: el detector de tapado paramétrico atrapa un caso armado (eficacia)', () => {
    // Acreditación: con un Express nuevo que declara GET /demo2/:id ANTES
    // que GET /demo2/mios, el MISMO mecanismo encuentra el tapado (la
    // guarda no puede quedar verde por rota). El par con dos parámetros de
    // distinto nombre (:id/:otro) también queda detectado: patrones
    // equivalentes, el segundo es injugable.
    const mal = express();
    mal.get('/demo2/:id', (_req: Request, res: Response) => {
      res.json({});
    });
    mal.get('/demo2/mios', (_req: Request, res: Response) => {
      res.json({});
    });
    mal.get('/demo3/:id/:otro', (_req: Request, res: Response) => {
      res.json({});
    });
    mal.get('/demo3/:id/:extra', (_req: Request, res: Response) => {
      res.json({});
    });

    const detectadas = rutasDeApp(mal);
    expect(pisadasParametricasDe(detectadas)).toContain('GET /demo2/:id tapa a /demo2/mios');
    expect(pisadasParametricasDe(detectadas)).toContain(
      'GET /demo3/:id/:otro tapa a /demo3/:id/:extra',
    );
  });

  it('el detector atrapa un caso armado a propósito (eficacia de la guarda)', () => {
    // Acreditación de aceptación del WP-0.3: con un Express nuevo que declara
    // DOS veces el mismo método+camino y un doble prefijo, el MISMO
    // mecanismo del guardián los encuentra (la guarda no puede quedar
    // verde por rota).
    const mal = express();
    mal.get('/demo/colision', (_req: Request, res: Response) => {
      res.json({});
    });
    mal.get('/demo/colision', (_req: Request, res: Response) => {
      res.json({});
    });
    const sub = Router();
    sub.get('/alertas', (_req: Request, res: Response) => {
      res.json({});
    });
    mal.use('/alertas', sub);

    const detectadas = rutasDeApp(mal);
    expect(
      pisadasDe(detectadas),
      'la colisión armada (GET /demo/colision declarado dos veces) queda detectada',
    ).toContain('GET /demo/colision');
    expect(
      detectadas.some((r) => r.metodo === 'get' && r.camino === '/alertas/alertas'),
      'el doble prefijo resuelve a /alertas/alertas',
    ).toBe(true);
    expect(caminosConSegmentoRepetido(detectadas)).toContain('/alertas/alertas');
  });
});

// ---- WP-1.4: el registro de módulos es la única fuente de montajes ----
// Ninguna lista a mano: lo montado se compara con la tabla (modulos.ts) y con
// lo documentado (docs/api/openapi/, un archivo por dominio).

/** Montadas y sin documentar, a propósito. */
const SIN_DOCUMENTAR: Readonly<Record<string, string>> = {
  'POST /api/contracts/validate-prisma-referential-integrity': 'Compuerta interna: revisa el esquema de la base.',
};

const { paths } = JSON.parse(readFileSync(new URL('../../../docs/api/openapi.json', import.meta.url), 'utf8')) as {
  paths: Record<string, object>;
};
const documentadas = Object.entries(paths).flatMap(([camino, metodos]) =>
  Object.keys(metodos).map((m) => m.toUpperCase() + ' ' + camino.replace(/\{(\w+)\}/g, ':$1')),
);

describe('WP-1.4: registro de módulos (modulos.ts)', () => {
  it('createApp() monta exactamente la tabla: mismo orden, mismo prefijo, el mismo router', () => {
    const app = createApp();
    const raiz = (app as { _router?: object })._router;
    const montajesRaiz = montajes.filter((m) => m.padre === raiz);
    expect(MODULOS.length).toBeGreaterThan(50);
    expect(montajesRaiz.length, 'un montaje por fila de la tabla').toBe(MODULOS.length);
    for (let i = 0; i < MODULOS.length; i++) {
      expect(montajesRaiz[i].camino, 'prefijo #' + (i + 1)).toBe(MODULOS[i].prefijo);
      expect(montajesRaiz[i].hijo, 'router #' + (i + 1)).toBe(MODULOS[i].router);
    }
  });

  it('toda ruta montada tiene su permiso en autorizacion/, y todo permiso es de una ruta montada', async () => {
    // Sin esto, una ruta puesta en app.ts, en un router de otra carpeta o en un
    // segundo router de un archivo de routes/ quedaría abierta y nadie lo diría.
    const declaradas: string[] = [];
    for (const { archivo, operaciones } of leerPermisos()) {
      const { default: router } = (await import(`./routes/${archivo.replace(/\.ts$/, '')}.ts`)) as { default: Router };
      for (const { prefijo } of MODULOS.filter((m) => m.router === router)) {
        for (const op of Object.keys(operaciones)) {
          const [metodo, camino] = op.split(' ');
          declaradas.push(metodo + ' ' + joinPath(prefijo, camino));
        }
      }
    }
    const montadas = rutasDeApp(createApp()).map((r) => r.metodo.toUpperCase() + ' ' + r.camino);
    expect(declaradas.length).toBeGreaterThan(300);
    expect([...new Set(montadas)].sort()).toEqual([...new Set(declaradas)].sort());
    expect(funcionesConCamino, "app.use('/algo', función): hacela una ruta, para que tenga permiso").toEqual([]);
  });

  it('toda ruta montada está documentada, y toda ruta documentada está montada', () => {
    const montadas = new Set(rutasDeApp(createApp()).map((r) => r.metodo.toUpperCase() + ' ' + r.camino));
    expect(documentadas.length).toBeGreaterThan(300);
    expect(documentadas.filter((op) => !montadas.has(op)), 'documentadas que no están montadas').toEqual([]);
    expect(
      [...montadas].filter((op) => !documentadas.includes(op)).sort(),
      'montadas sin documentar: sumalas a docs/api/openapi/<dominio>.json',
    ).toEqual(Object.keys(SIN_DOCUMENTAR).sort());
  });
});
