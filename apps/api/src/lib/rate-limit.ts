import { createHash, createHmac } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { redisCommand } from '@delocalsoy/redis';

/**
 * Límites de uso: la entrada (registro y login) y las escrituras por cuenta.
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

// Escrituras con sesión, por cuenta (lo llama requireJwt).
export async function frenarEscrituras(usuarioId: string, res: Response, next: NextFunction): Promise<void> {
  const veredicto = await consumirIntentos('escrituras:' + usuarioId, MAX_ESCRITURAS, VENTANA_ESCRITURAS_SEG);
  if (veredicto.permitido) next();
  else responder429(res, veredicto.reintentoSeg);
}

/** Lecturas sin sesión, por IP: `true` si ya respondió 429. No frena a la IP local (ver arriba). */
export async function pasoElLimitePorIp(req: Request, res: Response, clave: string, maximo: number, ventanaSeg: number): Promise<boolean> {
  const ip = req.ip ?? 'sin-ip';
  if (esLocal(ip)) return false;
  return pasoElLimite(res, clave + ':' + ip, maximo, ventanaSeg);
}

/**
 * Una sola vez por IP y por cosa. La clave va con la IP tapada: en claro diría desde
 * dónde se avisó de qué. `yaPaso` no junta a los de la IP local (ver arriba).
 */
export function unaVezPorIp(req: Request, cosa: string, ventanaSeg: number) {
  const ip = req.ip ?? 'sin-ip';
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

// Middleware de las rutas de identidad (register/login — #101).
export async function rateLimitAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const ip = req.ip ?? 'sin-ip';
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
  const huella = email
    ? createHash('sha256').update(email).digest('hex').slice(0, 32)
    : 'sin-email';
  const clave = ip + ':' + huella;
  const veredicto = await consumirIntentos(clave);
  if (!veredicto.permitido) {
    responder429(res, veredicto.reintentoSeg);
    return;
  }
  res.locals.intentosQuedan = veredicto.quedan;
  res.locals.claveDeIntentos = clave;
  next();
}
