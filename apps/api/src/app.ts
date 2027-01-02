
import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import { randomUUID } from 'node:crypto';
import { levelForStatus, logJson } from './logger.js';
import { frenarEscriturasPorIp } from './lib/rate-limit.js';
import { anotarError } from './lib/vigilancia.js';
// WP-1.4 (Ola 1 · ADR-094): el registro de módulos (modulos.ts) es la única
// fuente de montajes de la API. La historia de cada uno (issue, ADR,
// decisión DH) vive condensada en su `nota`; rutas-colision.test.ts fija
// que la lista de rutas no cambió con este refactor.
import { MODULOS } from './modulos.js';

export function createApp(): Express {
  const app = express();
  app.disable('x-powered-by');
  // Cuántos proxies propios hay adelante (número). Sin la variable no se confía
  // en X-Forwarded-For: lo escribe cualquiera, y con eso se esquivan los
  // límites por IP.
  const proxies = Number(process.env.TRUST_PROXY);
  if (Number.isInteger(proxies) && proxies > 0) app.set('trust proxy', proxies);

  // La API solo contesta datos: nada de lo que devuelve se abre como página,
  // se mete en un marco ni se interpreta como otra cosa.
  app.use((req: Request, res: Response, next: NextFunction) => {
    // Por HTTPS, que el navegador no vuelva a probar sin cifrar durante un año.
    if (req.secure) res.set('Strict-Transport-Security', 'max-age=31536000');
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    });
    next();
  });

  // M1 observabilidad (#288, D3 ratificado DH 2026-10-30): request_id por
  // request + logs JSON estructurados. El id vive en res.locals, se expone
  // como header X-Request-Id y el handler de errores lo REUTILIZA — AUD-06
  // generaba otro distinto y perdia la correlacion. Anti-PII (ADR-027/Ley
  // 25.326): solo metodo, path SIN query string, status y duracion.
  app.use((req: Request, res: Response, next: NextFunction) => {
    const requestId = randomUUID().slice(0, 8);
    res.locals.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    const start = process.hrtime.bigint();
    res.on('finish', () => {
      if (res.statusCode === 500) anotarError();
      logJson(levelForStatus(res.statusCode), 'http_request', {
        request_id: requestId,
        method: req.method,
        path: req.originalUrl.split('?')[0],
        status: res.statusCode,
        duration_ms: Number(process.hrtime.bigint() - start) / 1e6,
      });
    });
    next();
  });
  // La base no admite ese carácter y contestaría con un error: nada de lo guardado lo tiene.
  app.use((req: Request, res: Response, next: NextFunction) => {
    // La consulta es todo lo que sigue al primer «?», aunque haya otro.
    const [camino, ...resto] = req.originalUrl.split('?');
    const consulta = resto.join('?');
    // Estos dos lo contestan ellos, con su propio formato.
    if (/^\/api\/(territorio|georeport)\//i.test(camino)) next();
    else if (camino.includes('%00')) res.status(404).json({ success: false, error: 'no encontrado' });
    else if (consulta.includes('%00')) res.status(400).json({ success: false, error: 'hay un carácter que no se admite' });
    else next();
  });
  // Después del registro, para que un freno o un cuerpo ilegible también queden anotados.
  app.use(frenarEscriturasPorIp);
  // Nada de lo que se manda como texto se acerca a esto; las fotos tienen su tope aparte.
  app.use(express.json({ limit: '100kb' }));

  // WP-1.4: mismo orden que los 54 app.use que estaban escritos uno por
  // uno (verificados por rutas-colision.test.ts: mismos prefijos, mismos
  // routers, mismo orden; la lista de rutas método+camino quedó idéntica,
  // fijada en prueba). Los casos especiales — productos, fuentes y alertas
  // montados en /api, y /api/health/detailed — están declarados en la
  // tabla con su nota.
  for (const modulo of MODULOS) {
    app.use(modulo.prefijo, modulo.router);
  }

  // Riesgo #57 (ADR-028): la ruta legada /health fue retirada — sin consumidores
  // legítimos tras #53/#61. Único health: /api/health (honesto, R5).
  // Verificación ejecutable en health.test.ts: GET /health → 404.

  // FIX (barrido OpenAPI R5, CI #1008): Express 4 NO captura promesas
  // rechazadas de handlers async — un handler con `catch (error) { throw
  // error; }` (convención de toda la era Plataforma Social) dejaba el
  // request COLGADO sin respuesta ante cualquier fallo interno (defecto
  // real expuesto por el barrido de contrato: 22 paths sin respuesta en
  // 5s, confirmado en serie). Envolver cada handler async de los routers
  // montados para desviar el rechazo a next() → error handler central
  // (500 con request_id, AUD-06). R4: jamás un request sin respuesta.
  const envolverPaso = (paso: any): void => {
    const original = paso.handle;
    if (typeof original !== 'function' || original.length >= 4 || paso.__asyncSeguro) return;
    const envuelto = function (this: unknown, ...args: any[]) {
      const next = args[args.length - 1];
      try {
        const resultado = original.apply(this, args);
        if (resultado && typeof (resultado as Promise<unknown>).catch === 'function') {
          (resultado as Promise<unknown>).catch((e: unknown) => next(e));
        }
        return resultado;
      } catch (e) {
        next(e);
      }
    };
    (envuelto as any).__asyncSeguro = true;
    paso.handle = envuelto;
  };
  const envolverRouters = (stack: any[]): void => {
    for (const capa of stack ?? []) {
      if (capa.route) {
        for (const paso of capa.route.stack ?? []) envolverPaso(paso);
      } else if (capa.handle && typeof capa.handle.use === 'function') {
        envolverRouters(capa.handle.stack); // sub-router montado con app.use
      }
    }
  };
  const raiz = (app as any)._router;
  if (raiz?.stack) envolverRouters(raiz.stack);

  // Manejo de errores centralizado
  // AUD-06 (#100): los mensajes internos (Prisma/driver) nunca salen al
  // cliente — quedan server-side con un request_id correlacionable.
  // M1 (#288, D3): reutiliza el request_id del middleware (mismo id en el
  // log de error y en la respuesta) — corrige la correlacion rota de AUD-06.
  app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
    const requestId = (res.locals?.requestId as string | undefined) ?? randomUUID().slice(0, 8);
    // El cuerpo no se pudo leer (JSON roto, demasiado grande): es del pedido, no
    // una falla del servidor. El mensaje original puede repetir lo enviado.
    if (err.type !== undefined && err.status !== undefined && err.status >= 400 && err.status < 500) {
      res.status(err.status).json({ success: false, error: 'no se pudo leer el pedido', request_id: requestId });
      return;
    }
    logJson('error', 'http_error', {
      request_id: requestId,
      error_message: err.message,
    });
    res.status(500).json({ error: 'error interno', request_id: requestId });
  });

  return app;
}
