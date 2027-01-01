import { createHash, createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import type { NextFunction, Request, Response } from 'express';
import { redisCommand } from '@delocalsoy/redis';

/**
 * Límites de uso: todo lo que escribe, por IP; las escrituras con sesión, por
 * cuenta; y la entrada (registro y login), por correo e IP.
 *
 * Rate limiting de identidad — CORE-004 R5a (AUD-05, #101).
 *
 * POST /api/auth/{register,login} limitan intentos por IP + hash del email:
 * acota el credential stuffing por cuenta sin dejar que un atacante remoto
 * bloquee la cuenta de la víctima (para eso necesitaría además su IP).
 *
 * Cero dependencias nuevas (mismo criterio R3b/R4): contadores INCR + EXPIRE
 * sobre el cliente RESP de @delocalsoy/redis. Si Redis no responde, el límite
 * cae a contadores en memoria del proceso (fail-open documentado): la
 * disponibilidad del login no puede depender del transporte — igual que la
 * verdad (events_raw) nunca dependió de él (ADR-032).
 *
 * La IP es la real solo si TRUST_PROXY dice cuántos proxies hay adelante (ver
 * app.ts). Sin eso, detrás de un proxy todos llegan con la misma: el límite
 * por cuenta sigue andando, y el que es por IP no se aplica a la IP local,
 * porque frenaría a todos juntos.
 *
 * El email NUNCA va crudo a Redis (Ley 25.326): solo su sha256 truncado.
 */

function enteroEnv(nombre: string, defecto: number): number {
  const raw = Number(process.env[nombre]);
  return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : defecto;
}

// Defaults: 5 intentos por ventana de 300 s (login y register, por clave).
const MAX_INTENTOS = enteroEnv('RATE_LIMIT_MAX', 5);
const VENTANA_SEG = enteroEnv('RATE_LIMIT_WINDOW_SEG', 300);
// Por IP, sumando todas las cuentas: frena a quien prueba una contraseña en
// muchos correos o crea cuentas en serie. Es alto porque los celulares de una
// misma empresa, o los de un taller, salen por la misma IP.
const MAX_POR_IP = enteroEnv('RATE_LIMIT_IP_MAX', 60);
// Escrituras por cuenta y por minuto: nadie carga a mano a ese ritmo.
const MAX_ESCRITURAS = enteroEnv('RATE_LIMIT_ESCRITURAS_MAX', 60);
// Todo lo que no es leer, por IP y por minuto, tenga cuenta o no. Es alto por lo
// mismo que MAX_POR_IP: está para el que manda pedidos sin parar, no para la gente.
const MAX_ESCRITURAS_POR_IP = enteroEnv('RATE_LIMIT_ESCRITURAS_IP_MAX', 300);
const VENTANA_ESCRITURAS_SEG = 60;

type Veredicto = { permitido: boolean; reintentoSeg: number; quedan: number };

// Fallback en memoria (fail-open): una ventana deslizante por clave.
const memoria = new Map<string, { intentos: number; reiniciaEnMs: number }>();
const MAX_CLAVES_EN_MEMORIA = 10_000;

function olvidarVencidas(ahora: number): void {
  if (memoria.size < MAX_CLAVES_EN_MEMORIA) return;
  for (const [clave, entrada] of memoria) if (entrada.reiniciaEnMs <= ahora) memoria.delete(clave);
}

// Exportado para verificación directa del fallback en pruebas (R5a).
export async function consumirIntentos(clave: string, maximo = MAX_INTENTOS, ventanaSeg = VENTANA_SEG): Promise<Veredicto> {
  const bucket = 'rl:auth:' + clave;
  try {
    const n = await redisCommand(['INCR', bucket]);
    if (typeof n === 'number' && n === 1) {
      await redisCommand(['EXPIRE', bucket, String(ventanaSeg)]);
    }
    if (typeof n === 'number' && n > maximo) {
      const ttl = await redisCommand(['TTL', bucket]);
      // Sin vencimiento (el EXPIRE no llegó a correr), el bloqueo sería para siempre.
      if (ttl === -1) await redisCommand(['EXPIRE', bucket, String(ventanaSeg)]);
      const reintentoSeg = typeof ttl === 'number' && ttl > 0 ? ttl : ventanaSeg;
      return { permitido: false, reintentoSeg, quedan: 0 };
    }
    return { permitido: true, reintentoSeg: 0, quedan: typeof n === 'number' ? maximo - n : maximo };
  } catch {
    const ahora = Date.now();
    const entrada = memoria.get(clave);
    if (!entrada || entrada.reiniciaEnMs <= ahora) {
      olvidarVencidas(ahora);
      memoria.set(clave, { intentos: 1, reiniciaEnMs: ahora + ventanaSeg * 1000 });
      return { permitido: true, reintentoSeg: 0, quedan: maximo - 1 };
    }
    entrada.intentos += 1;
    if (entrada.intentos > maximo) {
      return { permitido: false, reintentoSeg: Math.ceil((entrada.reiniciaEnMs - ahora) / 1000), quedan: 0 };
    }
    return { permitido: true, reintentoSeg: 0, quedan: maximo - entrada.intentos };
  }
}

/** Acertó: lo gastado hasta acá no cuenta para la próxima. */
export async function olvidarIntentos(clave: string): Promise<void> {
  memoria.delete(clave);
  // Sin Redis no hay nada que borrar ahí.
  await redisCommand(['DEL', 'rl:auth:' + clave]).catch(() => undefined);
}

export function responder429(res: Response, reintentoSeg: number): void {
  res
    .status(429)
    .set('Retry-After', String(reintentoSeg))
    .json({ success: false, error: 'demasiados intentos: reintentá en ' + reintentoSeg + 's' });
}

const esLocal = (ip: string): boolean => ip === '::1' || /^(::ffff:)?127\./.test(ip);

/**
 * Desde dónde viene, para contar. En IPv6 cada casa recibe millones de
 * direcciones: se cuenta la red (los primeros 64 bits), o alcanzaría con ir
 * cambiando de dirección para que ningún límite frene.
 */
export function desdeDonde(req: Pick<Request, 'ip'>): string {
  const ip = (req.ip ?? 'sin-ip').replace(/^::ffff:(?=\d+\.)/i, '');
  if (isIP(ip.split('%')[0]) !== 6 || ip === '::1') return ip;
  const [antes, despues] = ip.split('%')[0].toLowerCase().split('::');
  const grupos = antes ? antes.split(':') : [];
  if (despues !== undefined) {
    const cola = despues ? despues.split(':').flatMap((g) => (g.includes('.') ? [g, g] : [g])) : [];
    while (grupos.length + cola.length < 8) grupos.push('0');
    grupos.push(...cola);
  }
  return grupos.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}

const SOLO_LECTURA = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Todo lo que escribe, por IP. Va en app.ts antes de leer el cuerpo y antes de
 * cualquier ruta: una ruta nueva ya nace con límite. No frena a la IP local (ver arriba).
 */
export async function frenarEscriturasPorIp(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (SOLO_LECTURA.has(req.method)) return next();
  if (!(await pasoElLimitePorIp(req, res, 'escrituras-ip', MAX_ESCRITURAS_POR_IP, VENTANA_ESCRITURAS_SEG))) next();
}

/** Para una ruta abierta que le cuesta a la base más que las demás: tantas por IP y por minuto. */
export const porMinuto = (clave: string, maximo: number) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!(await pasoElLimitePorIp(req, res, clave, maximo, 60))) next();
  };

// Escrituras con sesión, por cuenta (lo llama requireJwt).
export async function frenarEscrituras(usuarioId: string, res: Response, next: NextFunction): Promise<void> {
  const veredicto = await consumirIntentos('escrituras:' + usuarioId, MAX_ESCRITURAS, VENTANA_ESCRITURAS_SEG);
  if (veredicto.permitido) next();
  else responder429(res, veredicto.reintentoSeg);
}

/** Por IP: `true` si ya respondió 429. No frena a la IP local (ver arriba). */
export async function pasoElLimitePorIp(req: Request, res: Response, clave: string, maximo: number, ventanaSeg: number): Promise<boolean> {
  const ip = desdeDonde(req);
  if (esLocal(ip)) return false;
  return pasoElLimite(res, clave + ':' + ip, maximo, ventanaSeg);
}

/**
 * Una sola vez por IP y por cosa. La clave va con la IP tapada: en claro diría desde
 * dónde se avisó de qué. `yaPaso` no junta a los de la IP local (ver arriba).
 */
export function unaVezPorIp(req: Request, cosa: string, ventanaSeg: number) {
  const ip = desdeDonde(req);
  const clave = 'una-vez:' + createHmac('sha256', process.env.JWT_SECRET ?? '').update(cosa + '|' + ip).digest('hex').slice(0, 32);
  return {
    yaPaso: async (): Promise<boolean> => !esLocal(ip) && !(await consumirIntentos(clave, 1, ventanaSeg)).permitido,
    /** No quedó guardado: la próxima cuenta como la primera. */
    olvidar: (): Promise<void> => olvidarIntentos(clave),
  };
}

/** `true` si ya respondió 429. */
export async function pasoElLimite(res: Response, clave: string, maximo: number, ventanaSeg: number): Promise<boolean> {
  const veredicto = await consumirIntentos(clave, maximo, ventanaSeg);
  if (!veredicto.permitido) responder429(res, veredicto.reintentoSeg);
  return !veredicto.permitido;
}

/** Desde dónde y con qué correo se quiere entrar. El correo va tapado (Ley 25.326). */
export const claveDeIngreso = (req: Pick<Request, 'ip'>, email: string): string =>
  desdeDonde(req) + ':' + (email ? createHash('sha256').update(email).digest('hex').slice(0, 32) : 'sin-email');

// Middleware de las rutas de identidad (register/login — #101).
export async function rateLimitAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const ip = desdeDonde(req);
  if (!esLocal(ip)) {
    const porIp = await consumirIntentos('ip:' + ip, MAX_POR_IP);
    if (!porIp.permitido) {
      responder429(res, porIp.reintentoSeg);
      return;
    }
  }
  const email =
    typeof (req.body as { email?: unknown } | undefined)?.email === 'string'
      ? (req.body as { email: string }).email.trim().toLowerCase()
      : '';
  const clave = claveDeIngreso(req, email);
  const veredicto = await consumirIntentos(clave);
  if (!veredicto.permitido) {
    responder429(res, veredicto.reintentoSeg);
    return;
  }
  res.locals.intentosQuedan = veredicto.quedan;
  res.locals.claveDeIntentos = clave;
  next();
}
