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
// La especificación de la Ola 1 exige: la lista de rutas (método y camino)
// queda idéntica antes y después del registro, fijada en prueba. Tres
// fijaciones, todas contra la tabla (modulos.ts):
//   (1) los prefijos de los 54 módulos en el orden exacto del app.ts de
//       antes del refactor;
//   (2) createApp() monta exactamente la tabla: mismo orden, mismo
//       prefijo y el MISMO objeto router (identidad, no igualdad);
//   (3) la lista completa de pares método+camino, que era la registrada
//       por los 54 app.use escritos a mano. Derivada por extracción
//       estática de los 54 routers sobre main @ 7b7b032 y confirmada
//       contra la openapi 7.104.0 (docs/api/): las 291 operaciones
//       documentadas siguen todas registradas, con un hallazgo de drift
//       declarado en su PR y corregido (openapi y código declaran
//       GET /api/fuentes/{clave}). Las 8 registradas que la openapi no
//       documenta (escrituras de territorios tras API key R8,
//       /api/comercios/:id/ofertas, /api/visibilizacion/informes y la
//       compuerta /api/contracts/validate-prisma-referential-integrity)
//       también quedan fijadas.

const PREFIJOS_FIJADOS: string[] = [
  '/api/auth',
  '/api/auth/segundo-paso',
  '/api/gestion',
  '/api/gestion',
  '/api/gestion',
  '/api',
  '/api',
  '/api/gestion',
  '/api/gestion/frenos',
  '/api/mercado/frenos',
  '/api/gestion',
  '/api/me',
  '/api/me',
  '/api/health/detailed',
  '/api/health',
  '/api/territorios',
  '/api/nodos',
  '/api/activos',
  '/api/comercios',
  '/api/comercios',
  '/api/comercios',
  '/api/comercios',
  '/api',
  '/api',
  '/api/corredores',
  '/api/fichas-valoracion',
  '/api/oportunidades',
  '/api/lugares',
  '/api/patrimonio',
  '/api/pedidos',
  '/api/portafolios',
  '/api/pps',
  '/api',
  '/api',
  '/api/reportes',
  '/api/practicas',
  '/api/amenazas',
  '/api/salud',
  '/api/comunicacion',
  '/api/convenios',
  '/api/curricular',
  '/api/atlas',
  '/api/territorio',
  '/api/georeport/v2',
  '/api/mediadores',
  '/api/showcase',
  '/api/contracts',
  '/api/evidencias',
  '/api/events',
  '/api/sellos',
  '/api/conexiones',
  '/api/scoring-social',
  '/api/actores-sociales',
  '/api/hogares',
  '/api/referencias-externas',
  '/api/referentes',
  '/api/cuidados',
  '/api/reciprocidad',
  '/api/comision',
  '/api/capacidades',
  '/api/talleres-transito',
  '/api/destrezas',
  '/api/apoyo-laboral',
  '/api/mercado',
  '/api/voluntariado',
  '/api/indice-acogida',
  '/api/visibilizacion',
  '/api/participacion',
  '/api/asistente',
  '/api/asistente',
  '/api/asistente',
  '/api',
  '/api/lectura-facil'
];

const OPERACIONES_OPENAPI: string[] = [
  'DELETE /api/comercios/:id/bloqueos/:bloqueoId',
  'DELETE /api/comercios/:id/cuenta-cobro',
  'DELETE /api/comercios/:id/pasar',
  'DELETE /api/comercios/:id/reclamos/mio',
  'DELETE /api/fotos/:id',
  'DELETE /api/gestion/comercios/:id/freno',
  'DELETE /api/gestion/frenos/:id',
  'DELETE /api/me/bloqueos/:id',
  'DELETE /api/me/segundas-revisiones/:id',
  'DELETE /api/referentes/mio/organizaciones/:actorId',
  'GET /api/activos',
  'GET /api/activos/:id/productos',
  'GET /api/actores-sociales',
  'GET /api/actores-sociales/:id',
  'GET /api/alertas',
  'GET /api/amenazas',
  'GET /api/amenazas/cobertura',
  'GET /api/apoyo-laboral/cobertura',
  'GET /api/asistente/capacidades',
  'GET /api/asistente/consultas',
  'GET /api/asistente/fuentes',
  'GET /api/atlas/:nodo',
  'GET /api/auth/me',
  'GET /api/capacidades/agregado',
  'GET /api/capacidades/perfil/mi',
  'GET /api/comercios',
  'GET /api/comercios/:id',
  'GET /api/comercios/:id/bloqueos',
  'GET /api/comercios/:id/cuenta-cobro',
  'GET /api/comercios/:id/historial',
  'GET /api/comercios/:id/pasar',
  'GET /api/comercios/:id/quien-vende',
  'GET /api/comercios/:id/relay',
  'GET /api/comercios/relay/mios',
  'GET /api/comision/cobertura',
  'GET /api/comision/documentos',
  'GET /api/comunicacion/avisos',
  'GET /api/comunicacion/cobertura',
  'GET /api/conexiones',
  'GET /api/conexiones/sugerencias',
  'GET /api/convenios',
  'GET /api/convenios/:id/referencias',
  'GET /api/convenios/cobertura',
  'GET /api/corredores',
  'GET /api/corredores/:key',
  'GET /api/cuidados/demandas/agregado',
  'GET /api/cuidados/indice',
  'GET /api/cuidados/ofertas',
  'GET /api/cuidados/ofertas/:id',
  'GET /api/cuidados/perfil/agregado',
  'GET /api/curricular',
  'GET /api/curricular/rutas',
  'GET /api/destrezas',
  'GET /api/destrezas/agregado',
  'GET /api/evidencias',
  'GET /api/fichas-valoracion',
  'GET /api/fotos/:id/:medida',
  'GET /api/fuentes',
  'GET /api/fuentes/:clave',
  'GET /api/georeport/v2/requests.:formato',
  'GET /api/georeport/v2/requests/:id.:formato',
  'GET /api/georeport/v2/services.:formato',
  'GET /api/gestion/avisos-de-contenido',
  'GET /api/gestion/cuentas-cobro',
  'GET /api/gestion/cuentas-cobro/:cuentaId/datos',
  'GET /api/gestion/comercios-frenados',
  'GET /api/gestion/frenos',
  'GET /api/gestion/ofertas-frenadas',
  'GET /api/gestion/reportes/:id/confirmaciones',
  'GET /api/gestion/segundas-revisiones',
  'GET /api/gestion/titulares',
  'GET /api/gestion/titulares/:reclamoId/datos',
  'GET /api/health',
  'GET /api/health/detailed',
  'GET /api/hogares/agregado',
  'GET /api/indice-acogida',
  'GET /api/indice-acogida/nodos/:nodo',
  'GET /api/ingestas',
  'GET /api/ingestas/:id',
  'GET /api/lectura-facil',
  'GET /api/lugares',
  'GET /api/lugares/:id',
  'GET /api/lugares/mios',
  'GET /api/lugares/parecidos',
  'GET /api/me/avisos',
  'GET /api/me/avisos-de-contenido',
  'GET /api/me/avisos/nuevos',
  'GET /api/me/avisos/preferencias',
  'GET /api/me/bloqueos',
  'GET /api/me/comercios',
  'GET /api/me/decisiones',
  'GET /api/me/export',
  'GET /api/me/oportunidades',
  'GET /api/me/reportes-seguidos',
  'GET /api/mediadores',
  'GET /api/mercado/anclas',
  'GET /api/mercado/ciclos',
  'GET /api/mercado/consumo',
  'GET /api/mercado/frenos',
  'GET /api/mercado/pedidos',
  'GET /api/mercado/sellos-ess',
  'GET /api/nodos',
  'GET /api/nodos/:key',
  'GET /api/nodos/:key/accesibilidad',
  'GET /api/nodos/:key/capas',
  'GET /api/nodos/:key/categorias',
  'GET /api/nodos/:key/features',
  'GET /api/nodos/:key/infraestructura-movilidad',
  'GET /api/nodos/:key/kpis',
  'GET /api/nodos/:key/observatorio',
  'GET /api/nodos/:key/reportes',
  'GET /api/nodos/:key/subnodos',
  'GET /api/operativa/:activoId',
  'GET /api/oportunidades',
  'GET /api/oportunidades/:id',
  'GET /api/oportunidades/:id/conexiones',
  'GET /api/oportunidades/stats/resumen',
  'GET /api/participacion/alcance',
  'GET /api/participacion/decisiones',
  'GET /api/participacion/decisiones/:id/mi-voto',
  'GET /api/participacion/mesas',
  'GET /api/participacion/mesas/:id/mi-postulacion',
  'GET /api/participacion/procesos',
  'GET /api/participacion/procesos/:id/aportes',
  'GET /api/patrimonio',
  'GET /api/patrimonio/:activoId',
  'GET /api/patrimonio/:activoId/consentimientos',
  'GET /api/patrimonio/:activoId/observaciones',
  'GET /api/pedidos',
  'GET /api/pedidos/:key',
  'GET /api/portafolios/:id',
  'GET /api/portafolios/mios',
  'GET /api/pps',
  'GET /api/productos',
  'GET /api/productos/:productoId',
  'GET /api/reciprocidad/acreditaciones/mias',
  'GET /api/reciprocidad/gastos/mias',
  'GET /api/reciprocidad/ledger/verificacion',
  'GET /api/reciprocidad/ledger/verificacion/gastos',
  'GET /api/reciprocidad/saldos/mi-saldo',
  'GET /api/reciprocidad/saldos/resumen',
  'GET /api/reciprocidad/sumideros',
  'GET /api/reciprocidad/sumideros/cobertura',
  'GET /api/referencias-externas',
  'GET /api/referentes',
  'GET /api/referentes/gestion',
  'GET /api/referentes/mio',
  'GET /api/reportes/:id',
  'GET /api/reportes/:id/historial',
  'GET /api/reportes/mios',
  'GET /api/salud',
  'GET /api/scoring-social/formula',
  'GET /api/sellos',
  'GET /api/sellos/comprobar',
  'GET /api/sellos/control',
  'GET /api/sellos/historia',
  'GET /api/sellos/tipos',
  'GET /api/showcase',
  'GET /api/talleres-transito/talleres',
  'GET /api/talleres-transito/talleres/cobertura',
  'GET /api/territorio',
  'GET /api/territorio/:clave',
  'GET /api/territorio/:clave/hijos',
  'GET /api/territorio/:clave/reportes',
  'GET /api/territorio/buscar',
  'GET /api/territorios',
  'GET /api/visibilizacion/asambleas',
  'GET /api/visibilizacion/tablero-contexto',
  'GET /api/voluntariado/abc',
  'GET /api/voluntariado/convocatorias',
  'GET /api/voluntariado/fondo',
  'GET /api/voluntariado/participaciones',
  'PATCH /api/activos/:id/estado',
  'PATCH /api/alertas/:id/estado',
  'PATCH /api/apoyo-laboral/:id/estado',
  'PATCH /api/apoyo-laboral/:id/preparador',
  'PATCH /api/apoyo-laboral/:id/revision',
  'PATCH /api/asistente/capacidades/:id/estado',
  'PATCH /api/capacidades/perfil',
  'PATCH /api/comercios/:id',
  'PATCH /api/comercios/:id/datos-legales',
  'PATCH /api/comercios/:id/estado',
  'PATCH /api/comercios/:id/habilitacion',
  'PATCH /api/comercios/:id/recibe-mensajes',
  'PATCH /api/comercios/:id/reclamos/mio',
  'PATCH /api/destrezas/:id/estado',
  'PATCH /api/fichas-valoracion/:id/estado',
  'PATCH /api/fotos/:id',
  'PATCH /api/gestion/frenos/:id',
  'PATCH /api/health/mode',
  'PATCH /api/ingestas/:id/estado',
  'PATCH /api/lugares/aportes/:aporteId/estado',
  'PATCH /api/mercado/anclas/:id/estado',
  'PATCH /api/mercado/ciclos/:id/estado',
  'PATCH /api/mercado/pedidos/:id/estado',
  'PATCH /api/mercado/sellos-ess/:id/estado',
  'PATCH /api/oportunidades/:id/estado',
  'PATCH /api/oportunidades/:id/evidencia',
  'PATCH /api/oportunidades/:id/scoring',
  'PATCH /api/participacion/procesos/:id/estado',
  'PATCH /api/patrimonio/:activoId',
  'PATCH /api/patrimonio/:activoId/consentimientos/:consentimientoId',
  'PATCH /api/patrimonio/observaciones/:observacionId/estado',
  'PATCH /api/portafolios/mios',
  'PATCH /api/pps/:id',
  'PATCH /api/productos/:productoId',
  'PATCH /api/productos/:productoId/estado',
  'PATCH /api/reciprocidad/sumideros/:id/estado',
  'PATCH /api/reportes/:id/estado',
  'PATCH /api/talleres-transito/talleres/:id/plan',
  'PATCH /api/visibilizacion/asambleas/:id/estado',
  'PATCH /api/voluntariado/convocatorias/:id/postulaciones/:pid',
  'PATCH /api/voluntariado/convocatorias/:id/postulaciones/:pid/sosten',
  'PATCH /api/voluntariado/participaciones/:id/evaluacion',
  'POST /api/activos',
  'POST /api/activos/:id/productos',
  'POST /api/actores-sociales',
  'POST /api/alertas',
  'POST /api/apoyo-laboral',
  'POST /api/asistente/capacidades',
  'POST /api/asistente/capacidades/:id/evaluaciones',
  'POST /api/asistente/consultas',
  'POST /api/asistente/consultas/:id/respuestas',
  'POST /api/asistente/fuentes',
  'POST /api/asistente/fuentes/:id/versiones',
  'POST /api/auth/login',
  'POST /api/auth/register',
  'POST /api/auth/register-visitante',
  'POST /api/auth/renovar',
  'POST /api/auth/salir',
  'POST /api/avisos-de-contenido',
  'POST /api/capacidades/perfil',
  'POST /api/capacidades/perfil/cud-enlace',
  'POST /api/comercios',
  'POST /api/comercios/:id/bloqueos',
  'POST /api/comercios/:id/cuenta-cobro/frenar',
  'POST /api/comercios/:id/fotos',
  'POST /api/comercios/:id/pasar',
  'POST /api/comercios/:id/reclamos',
  'POST /api/comercios/:id/relay',
  'POST /api/comercios/reclamos/con-codigo',
  'POST /api/comercios/reclamos/ver-codigo',
  'POST /api/comision/mandatos',
  'POST /api/comision/mandatos/:id/ratificar',
  'POST /api/comision/resoluciones',
  'POST /api/comision/resoluciones/:id/derogar',
  'POST /api/comunicacion/avisos',
  'POST /api/conexiones',
  'POST /api/conexiones/:id/aceptar',
  'POST /api/convenios',
  'POST /api/convenios/:id/referencias',
  'POST /api/cuidados/demandas',
  'POST /api/cuidados/indice/recompute',
  'POST /api/cuidados/ofertas',
  'POST /api/cuidados/ofertas/:id/estado',
  'POST /api/cuidados/perfil',
  'POST /api/cuidados/vinculos',
  'POST /api/cuidados/vinculos/:id/aceptacion',
  'POST /api/cuidados/vinculos/:id/evaluacion',
  'POST /api/curricular/cursos',
  'POST /api/destrezas',
  'POST /api/events',
  'POST /api/fichas-valoracion',
  'POST /api/gestion/avisos-de-contenido/:id/decision',
  'POST /api/gestion/cuentas-cobro/:cuentaId/decision',
  'POST /api/gestion/comercios/:id/freno',
  'POST /api/gestion/frenos',
  'POST /api/gestion/ofertas/:id/decision',
  'POST /api/gestion/segundas-revisiones/:id/decision',
  'POST /api/gestion/titulares/:reclamoId/comparar',
  'POST /api/gestion/titulares/:reclamoId/decision',
  'POST /api/hogares',
  'POST /api/indice-acogida/versiones',
  'POST /api/ingestas',
  'POST /api/lectura-facil/adaptaciones',
  'POST /api/lectura-facil/evaluaciones',
  'POST /api/lugares',
  'POST /api/lugares/:id/aportes',
  'POST /api/me/avisos/:id/visto',
  'POST /api/me/avisos/vistos',
  'POST /api/me/bloqueos',
  'POST /api/me/borrar',
  'POST /api/me/logout-all',
  'POST /api/me/segundas-revisiones',
  'POST /api/mediadores',
  'POST /api/mercado/anclas',
  'POST /api/mercado/anclas/:id/respuestas',
  'POST /api/mercado/ciclos',
  'POST /api/mercado/pedidos',
  'POST /api/mercado/sellos-ess',
  'POST /api/nodos/:key/ask',
  'POST /api/oportunidades',
  'POST /api/oportunidades/:id/conexiones',
  'POST /api/participacion/decisiones',
  'POST /api/participacion/decisiones/:id/votos',
  'POST /api/participacion/mesas',
  'POST /api/participacion/mesas/:id/postulaciones',
  'POST /api/participacion/mesas/:id/sorteo',
  'POST /api/participacion/procesos',
  'POST /api/participacion/procesos/:id/afirmaciones',
  'POST /api/participacion/procesos/:id/aportes',
  'POST /api/participacion/procesos/:id/votos',
  'POST /api/patrimonio/:activoId/consentimientos',
  'POST /api/patrimonio/:activoId/observaciones',
  'POST /api/pedidos',
  'POST /api/pedidos/:key/respuesta',
  'POST /api/portafolios/mios/evidencias',
  'POST /api/pps',
  'POST /api/practicas/acreditar',
  'POST /api/reciprocidad/acreditaciones',
  'POST /api/reciprocidad/gastos',
  'POST /api/reciprocidad/gastos/:id/aceptar',
  'POST /api/reciprocidad/gastos/:id/rechazar',
  'POST /api/reciprocidad/sumideros',
  'POST /api/referencias-externas',
  'POST /api/referentes',
  'POST /api/referentes/:id/codigo',
  'POST /api/referentes/:id/no-ratificar',
  'POST /api/referentes/:id/ratificar',
  'POST /api/referentes/unir',
  'POST /api/reportes',
  'POST /api/reportes/:id/confirmaciones',
  'POST /api/reportes/:id/corroboracion',
  'POST /api/salud/agregados',
  'POST /api/talleres-transito/talleres',
  'POST /api/talleres-transito/talleres/:id/estado',
  'POST /api/visibilizacion/asambleas',
  'POST /api/visibilizacion/informes',
  'POST /api/voluntariado/convocatorias',
  'POST /api/voluntariado/convocatorias/:id/abc',
  'POST /api/voluntariado/convocatorias/:id/postulaciones',
  'POST /api/voluntariado/convocatorias/:id/postulaciones/:pid/confirmacion',
  'POST /api/voluntariado/fondo/asignaciones',
  'POST /api/voluntariado/fondo/horas',
  'PUT /api/comercios/:id/cuenta-cobro',
  'PUT /api/me/avisos/preferencias',
  'PUT /api/me/contrasena',
  'PUT /api/me/nombre',
  'PUT /api/me/residencia',
  'PUT /api/referentes/mio/organizaciones/:actorId'
];

const LISTA_COMPLETA: string[] = [
  'DELETE /api/comercios/:id/bloqueos/:bloqueoId',
  'DELETE /api/comercios/:id/cuenta-cobro',
  'DELETE /api/comercios/:id/pasar',
  'DELETE /api/comercios/:id/reclamos/mio',
  'DELETE /api/fotos/:id',
  'DELETE /api/gestion/comercios/:id/freno',
  'DELETE /api/gestion/frenos/:id',
  'DELETE /api/me/bloqueos/:id',
  'DELETE /api/me/segundas-revisiones/:id',
  'DELETE /api/referentes/mio/organizaciones/:actorId',
  'DELETE /api/territorios/:id',
  'GET /api/activos',
  'GET /api/activos/:id/productos',
  'GET /api/actores-sociales',
  'GET /api/actores-sociales/:id',
  'GET /api/alertas',
  'GET /api/amenazas',
  'GET /api/amenazas/cobertura',
  'GET /api/apoyo-laboral/cobertura',
  'GET /api/asistente/capacidades',
  'GET /api/asistente/consultas',
  'GET /api/asistente/fuentes',
  'GET /api/atlas/:nodo',
  'GET /api/auth/me',
  'GET /api/auth/segundo-paso',
  'GET /api/capacidades/agregado',
  'GET /api/capacidades/perfil/mi',
  'GET /api/comercios',
  'GET /api/comercios/:id',
  'GET /api/comercios/:id/bloqueos',
  'GET /api/comercios/:id/cuenta-cobro',
  'GET /api/comercios/:id/historial',
  'GET /api/comercios/:id/ofertas',
  'GET /api/comercios/:id/pasar',
  'GET /api/comercios/:id/quien-vende',
  'GET /api/comercios/:id/relay',
  'GET /api/comercios/relay/mios',
  'GET /api/comision/cobertura',
  'GET /api/comision/documentos',
  'GET /api/comunicacion/avisos',
  'GET /api/comunicacion/cobertura',
  'GET /api/conexiones',
  'GET /api/conexiones/sugerencias',
  'GET /api/convenios',
  'GET /api/convenios/:id/referencias',
  'GET /api/convenios/cobertura',
  'GET /api/corredores',
  'GET /api/corredores/:key',
  'GET /api/cuidados/demandas/agregado',
  'GET /api/cuidados/indice',
  'GET /api/cuidados/ofertas',
  'GET /api/cuidados/ofertas/:id',
  'GET /api/cuidados/perfil/agregado',
  'GET /api/curricular',
  'GET /api/curricular/rutas',
  'GET /api/destrezas',
  'GET /api/destrezas/agregado',
  'GET /api/evidencias',
  'GET /api/fichas-valoracion',
  'GET /api/fotos/:id/:medida',
  'GET /api/fuentes',
  'GET /api/fuentes/:clave',
  'GET /api/georeport/v2/requests.:formato',
  'GET /api/georeport/v2/requests/:id.:formato',
  'GET /api/georeport/v2/services.:formato',
  'GET /api/gestion/avisos-de-contenido',
  'GET /api/gestion/comercios',
  'GET /api/gestion/comercios-frenados',
  'GET /api/gestion/cuentas-cobro',
  'GET /api/gestion/cuentas-cobro/:cuentaId/datos',
  'GET /api/gestion/frenos',
  'GET /api/gestion/ofertas-frenadas',
  'GET /api/gestion/pendientes',
  'GET /api/gestion/reportes/:id/confirmaciones',
  'GET /api/gestion/segundas-revisiones',
  'GET /api/gestion/titulares',
  'GET /api/gestion/titulares/:reclamoId/datos',
  'GET /api/health',
  'GET /api/health/detailed',
  'GET /api/hogares/agregado',
  'GET /api/indice-acogida',
  'GET /api/indice-acogida/nodos/:nodo',
  'GET /api/ingestas',
  'GET /api/ingestas/:id',
  'GET /api/lectura-facil',
  'GET /api/lugares',
  'GET /api/lugares/:id',
  'GET /api/lugares/mios',
  'GET /api/lugares/parecidos',
  'GET /api/me/avisos',
  'GET /api/me/avisos-de-contenido',
  'GET /api/me/avisos/nuevos',
  'GET /api/me/avisos/preferencias',
  'GET /api/me/bloqueos',
  'GET /api/me/comercios',
  'GET /api/me/decisiones',
  'GET /api/me/export',
  'GET /api/me/oportunidades',
  'GET /api/me/reportes-seguidos',
  'GET /api/mediadores',
  'GET /api/mercado/anclas',
  'GET /api/mercado/ciclos',
  'GET /api/mercado/consumo',
  'GET /api/mercado/frenos',
  'GET /api/mercado/pedidos',
  'GET /api/mercado/sellos-ess',
  'GET /api/nodos',
  'GET /api/nodos/:key',
  'GET /api/nodos/:key/accesibilidad',
  'GET /api/nodos/:key/capas',
  'GET /api/nodos/:key/categorias',
  'GET /api/nodos/:key/features',
  'GET /api/nodos/:key/infraestructura-movilidad',
  'GET /api/nodos/:key/kpis',
  'GET /api/nodos/:key/observatorio',
  'GET /api/nodos/:key/reportes',
  'GET /api/nodos/:key/subnodos',
  'GET /api/operativa/:activoId',
  'GET /api/oportunidades',
  'GET /api/oportunidades/:id',
  'GET /api/oportunidades/:id/conexiones',
  'GET /api/oportunidades/stats/resumen',
  'GET /api/participacion/alcance',
  'GET /api/participacion/decisiones',
  'GET /api/participacion/decisiones/:id/mi-voto',
  'GET /api/participacion/mesas',
  'GET /api/participacion/mesas/:id/mi-postulacion',
  'GET /api/participacion/procesos',
  'GET /api/participacion/procesos/:id/aportes',
  'GET /api/patrimonio',
  'GET /api/patrimonio/:activoId',
  'GET /api/patrimonio/:activoId/consentimientos',
  'GET /api/patrimonio/:activoId/observaciones',
  'GET /api/pedidos',
  'GET /api/pedidos/:key',
  'GET /api/portafolios/:id',
  'GET /api/portafolios/mios',
  'GET /api/pps',
  'GET /api/productos',
  'GET /api/productos/:productoId',
  'GET /api/reciprocidad/acreditaciones/mias',
  'GET /api/reciprocidad/gastos/mias',
  'GET /api/reciprocidad/ledger/verificacion',
  'GET /api/reciprocidad/ledger/verificacion/gastos',
  'GET /api/reciprocidad/saldos/mi-saldo',
  'GET /api/reciprocidad/saldos/resumen',
  'GET /api/reciprocidad/sumideros',
  'GET /api/reciprocidad/sumideros/cobertura',
  'GET /api/referencias-externas',
  'GET /api/referentes',
  'GET /api/referentes/gestion',
  'GET /api/referentes/mio',
  'GET /api/reportes/:id',
  'GET /api/reportes/:id/historial',
  'GET /api/reportes/mios',
  'GET /api/salud',
  'GET /api/scoring-social/formula',
  'GET /api/sellos',
  'GET /api/sellos/comprobar',
  'GET /api/sellos/control',
  'GET /api/sellos/historia',
  'GET /api/sellos/tipos',
  'GET /api/showcase',
  'GET /api/talleres-transito/talleres',
  'GET /api/talleres-transito/talleres/cobertura',
  'GET /api/territorio',
  'GET /api/territorio/:clave',
  'GET /api/territorio/:clave/hijos',
  'GET /api/territorio/:clave/reportes',
  'GET /api/territorio/buscar',
  'GET /api/territorios',
  'GET /api/territorios/:id',
  'GET /api/visibilizacion/asambleas',
  'GET /api/visibilizacion/informes',
  'GET /api/visibilizacion/tablero-contexto',
  'GET /api/voluntariado/abc',
  'GET /api/voluntariado/convocatorias',
  'GET /api/voluntariado/fondo',
  'GET /api/voluntariado/participaciones',
  'PATCH /api/activos/:id/estado',
  'PATCH /api/alertas/:id/estado',
  'PATCH /api/apoyo-laboral/:id/estado',
  'PATCH /api/apoyo-laboral/:id/preparador',
  'PATCH /api/apoyo-laboral/:id/revision',
  'PATCH /api/asistente/capacidades/:id/estado',
  'PATCH /api/capacidades/perfil',
  'PATCH /api/comercios/:id',
  'PATCH /api/comercios/:id/datos-legales',
  'PATCH /api/comercios/:id/estado',
  'PATCH /api/comercios/:id/habilitacion',
  'PATCH /api/comercios/:id/recibe-mensajes',
  'PATCH /api/comercios/:id/reclamos/mio',
  'PATCH /api/destrezas/:id/estado',
  'PATCH /api/fichas-valoracion/:id/estado',
  'PATCH /api/fotos/:id',
  'PATCH /api/gestion/frenos/:id',
  'PATCH /api/health/mode',
  'PATCH /api/ingestas/:id/estado',
  'PATCH /api/lugares/aportes/:aporteId/estado',
  'PATCH /api/mercado/anclas/:id/estado',
  'PATCH /api/mercado/ciclos/:id/estado',
  'PATCH /api/mercado/pedidos/:id/estado',
  'PATCH /api/mercado/sellos-ess/:id/estado',
  'PATCH /api/oportunidades/:id/estado',
  'PATCH /api/oportunidades/:id/evidencia',
  'PATCH /api/oportunidades/:id/scoring',
  'PATCH /api/participacion/procesos/:id/estado',
  'PATCH /api/patrimonio/:activoId',
  'PATCH /api/patrimonio/:activoId/consentimientos/:consentimientoId',
  'PATCH /api/patrimonio/observaciones/:observacionId/estado',
  'PATCH /api/portafolios/mios',
  'PATCH /api/pps/:id',
  'PATCH /api/productos/:productoId',
  'PATCH /api/productos/:productoId/estado',
  'PATCH /api/reciprocidad/sumideros/:id/estado',
  'PATCH /api/reportes/:id/estado',
  'PATCH /api/talleres-transito/talleres/:id/plan',
  'PATCH /api/visibilizacion/asambleas/:id/estado',
  'PATCH /api/voluntariado/convocatorias/:id/postulaciones/:pid',
  'PATCH /api/voluntariado/convocatorias/:id/postulaciones/:pid/sosten',
  'PATCH /api/voluntariado/participaciones/:id/evaluacion',
  'POST /api/activos',
  'POST /api/activos/:id/productos',
  'POST /api/actores-sociales',
  'POST /api/alertas',
  'POST /api/apoyo-laboral',
  'POST /api/asistente/capacidades',
  'POST /api/asistente/capacidades/:id/evaluaciones',
  'POST /api/asistente/consultas',
  'POST /api/asistente/consultas/:id/respuestas',
  'POST /api/asistente/fuentes',
  'POST /api/asistente/fuentes/:id/versiones',
  'POST /api/auth/login',
  'POST /api/auth/register',
  'POST /api/auth/register-visitante',
  'POST /api/auth/renovar',
  'POST /api/auth/salir',
  'POST /api/auth/segundo-paso',
  'POST /api/auth/segundo-paso/activar',
  'POST /api/auth/segundo-paso/desactivar',
  'POST /api/auth/segundo-paso/repuestos',
  'POST /api/auth/segundo-paso/telefono',
  'POST /api/auth/segundo-paso/telefono/activar',
  'POST /api/avisos-de-contenido',
  'POST /api/capacidades/perfil',
  'POST /api/capacidades/perfil/cud-enlace',
  'POST /api/comercios',
  'POST /api/comercios/:id/bloqueos',
  'POST /api/comercios/:id/cuenta-cobro/frenar',
  'POST /api/comercios/:id/fotos',
  'POST /api/comercios/:id/pasar',
  'POST /api/comercios/:id/reclamos',
  'POST /api/comercios/:id/relay',
  'POST /api/comercios/reclamos/con-codigo',
  'POST /api/comercios/reclamos/ver-codigo',
  'POST /api/comision/mandatos',
  'POST /api/comision/mandatos/:id/ratificar',
  'POST /api/comision/resoluciones',
  'POST /api/comision/resoluciones/:id/derogar',
  'POST /api/comunicacion/avisos',
  'POST /api/conexiones',
  'POST /api/conexiones/:id/aceptar',
  'POST /api/contracts/validate-prisma-referential-integrity',
  'POST /api/convenios',
  'POST /api/convenios/:id/referencias',
  'POST /api/cuidados/demandas',
  'POST /api/cuidados/indice/recompute',
  'POST /api/cuidados/ofertas',
  'POST /api/cuidados/ofertas/:id/estado',
  'POST /api/cuidados/perfil',
  'POST /api/cuidados/vinculos',
  'POST /api/cuidados/vinculos/:id/aceptacion',
  'POST /api/cuidados/vinculos/:id/evaluacion',
  'POST /api/curricular/cursos',
  'POST /api/destrezas',
  'POST /api/events',
  'POST /api/fichas-valoracion',
  'POST /api/gestion/avisos-de-contenido/:id/decision',
  'POST /api/gestion/comercios/:id/freno',
  'POST /api/gestion/cuentas-cobro/:cuentaId/decision',
  'POST /api/gestion/frenos',
  'POST /api/gestion/ofertas/:id/decision',
  'POST /api/gestion/segundas-revisiones/:id/decision',
  'POST /api/gestion/titulares/:reclamoId/comparar',
  'POST /api/gestion/titulares/:reclamoId/decision',
  'POST /api/hogares',
  'POST /api/indice-acogida/versiones',
  'POST /api/ingestas',
  'POST /api/lectura-facil/adaptaciones',
  'POST /api/lectura-facil/evaluaciones',
  'POST /api/lugares',
  'POST /api/lugares/:id/aportes',
  'POST /api/me/avisos/:id/visto',
  'POST /api/me/avisos/vistos',
  'POST /api/me/bloqueos',
  'POST /api/me/borrar',
  'POST /api/me/logout-all',
  'POST /api/me/segundas-revisiones',
  'POST /api/mediadores',
  'POST /api/mercado/anclas',
  'POST /api/mercado/anclas/:id/respuestas',
  'POST /api/mercado/ciclos',
  'POST /api/mercado/pedidos',
  'POST /api/mercado/sellos-ess',
  'POST /api/nodos/:key/ask',
  'POST /api/oportunidades',
  'POST /api/oportunidades/:id/conexiones',
  'POST /api/participacion/decisiones',
  'POST /api/participacion/decisiones/:id/votos',
  'POST /api/participacion/mesas',
  'POST /api/participacion/mesas/:id/postulaciones',
  'POST /api/participacion/mesas/:id/sorteo',
  'POST /api/participacion/procesos',
  'POST /api/participacion/procesos/:id/afirmaciones',
  'POST /api/participacion/procesos/:id/aportes',
  'POST /api/participacion/procesos/:id/votos',
  'POST /api/patrimonio/:activoId/consentimientos',
  'POST /api/patrimonio/:activoId/observaciones',
  'POST /api/pedidos',
  'POST /api/pedidos/:key/respuesta',
  'POST /api/portafolios/mios/evidencias',
  'POST /api/pps',
  'POST /api/practicas/acreditar',
  'POST /api/reciprocidad/acreditaciones',
  'POST /api/reciprocidad/gastos',
  'POST /api/reciprocidad/gastos/:id/aceptar',
  'POST /api/reciprocidad/gastos/:id/rechazar',
  'POST /api/reciprocidad/sumideros',
  'POST /api/referencias-externas',
  'POST /api/referentes',
  'POST /api/referentes/:id/codigo',
  'POST /api/referentes/:id/no-ratificar',
  'POST /api/referentes/:id/ratificar',
  'POST /api/referentes/unir',
  'POST /api/reportes',
  'POST /api/reportes/:id/confirmaciones',
  'POST /api/reportes/:id/corroboracion',
  'POST /api/salud/agregados',
  'POST /api/talleres-transito/talleres',
  'POST /api/talleres-transito/talleres/:id/estado',
  'POST /api/territorios',
  'POST /api/visibilizacion/asambleas',
  'POST /api/visibilizacion/informes',
  'POST /api/voluntariado/convocatorias',
  'POST /api/voluntariado/convocatorias/:id/abc',
  'POST /api/voluntariado/convocatorias/:id/postulaciones',
  'POST /api/voluntariado/convocatorias/:id/postulaciones/:pid/confirmacion',
  'POST /api/voluntariado/fondo/asignaciones',
  'POST /api/voluntariado/fondo/horas',
  'PUT /api/comercios/:id/cuenta-cobro',
  'PUT /api/me/avisos/preferencias',
  'PUT /api/me/contrasena',
  'PUT /api/me/nombre',
  'PUT /api/me/residencia',
  'PUT /api/referentes/mio/organizaciones/:actorId',
  'PUT /api/territorios/:id'
];

describe('WP-1.4: registro de módulos (modulos.ts)', () => {
  it('la tabla tiene los 73 módulos, con los prefijos del app.ts de antes, en el mismo orden', () => {
    expect(MODULOS.length).toBe(73);
    expect(MODULOS.map((m) => m.prefijo)).toEqual(PREFIJOS_FIJADOS);
  });

  it('createApp() monta exactamente la tabla: mismo orden, mismo prefijo, el mismo router', () => {
    const app = createApp();
    const raiz = (app as { _router?: object })._router;
    const montajesRaiz = montajes.filter((m) => m.padre === raiz);
    expect(montajesRaiz.length, 'un montaje por fila de la tabla').toBe(MODULOS.length);
    for (let i = 0; i < MODULOS.length; i++) {
      expect(montajesRaiz[i].camino, 'prefijo #' + (i + 1)).toBe(MODULOS[i].prefijo);
      expect(montajesRaiz[i].hijo, 'router #' + (i + 1)).toBe(MODULOS[i].router);
    }
  });

  it('la superficie pública documentada no cambió: las 291 operaciones de la openapi 7.104.0 siguen registradas', () => {
    const rutas = rutasDeApp(createApp());
    const claves = new Set(rutas.map((r) => r.metodo.toUpperCase() + ' ' + r.camino));
    const faltantes = OPERACIONES_OPENAPI.filter((op) => !claves.has(op));
    expect(faltantes, 'operaciones documentadas que dejaron de registrarse').toEqual([]);
  });

  it('la lista completa de rutas (método y camino) quedó idéntica, fijada', () => {
    const rutas = rutasDeApp(createApp());
    const lista = [...new Set(rutas.map((r) => r.metodo.toUpperCase() + ' ' + r.camino))].sort();
    expect(lista).toEqual(LISTA_COMPLETA);
  });
});
