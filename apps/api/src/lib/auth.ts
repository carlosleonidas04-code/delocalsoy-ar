import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import prisma from './prisma.js';
import { frenarEscrituras } from './rate-limit.js';

/**
 * Identidad por etapas — CORE-004 R3 (ADR-031, #87).
 *
 * Cero dependencias nuevas (decisión de implementación, R3b): scrypt para
 * contraseñas y HS256 para JWT salen del node:crypto nativo — nada entra al
 * lockfile, nada nuevo que auditar por Dependabot.
 *
 * R8 aplicado a sesiones: fail-closed. Sin JWT_SECRET (>= 16 chars) la
 * identidad queda CERRADA, nunca abierta por defecto (mismo criterio que
 * TERRITORIOS_API_KEY / HEALTH_MODE_API_KEY).
 *
 * OBJE-CAMPUS RFC-006 (#577, épica #531): revocación global de sesiones sin
 * tabla de sesiones — el epoch de sesión (columna usuarios.session_epoch)
 * viaja en el JWT (claim ses) y requireJwt lo compara contra la columna.
 * POST /api/me/logout-all incrementa la columna → todo JWT emitido antes
 * queda inválido (401) aunque no haya expirado (TTL 15 min, ADR-031).
 */

// ARTEFACTOS-ROLES AR1 (#400, épica #399): 'visitante' es un rol REAL de la
// API (cuenta ligera de tránsito, SOLO LECTURA en v0.2 — la API es la
// compuerta: PUT /api/me/residencia responde 403 real). El vecino NO es rol:
// residencia = atributo de la cuenta (decisión DH 2026-11-06).
const ROLES = ['ciudadano', 'visitante', 'moderador', 'admin'] as const;
export type Rol = (typeof ROLES)[number];

// scrypt: parámetros por defecto de Node (N=16384, r=8, p=1), 64 bytes de hash.
export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(plain, salt, 64).toString('hex');
  return 'scrypt$' + salt + '$' + hash;
}

export function verifyPassword(plain: string, stored: string): boolean {
  const [algo, salt, hash] = stored.split('$');
  if (algo !== 'scrypt' || !salt || !hash) return false;
  const calc = scryptSync(plain, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return calc.length === expected.length && timingSafeEqual(calc, expected);
}

function jwtSecret(): string | null {
  const s = process.env.JWT_SECRET;
  return s && s.length >= 16 ? s : null;
}

// Access token 15 min (ADR-031). Lo renueva la sesión larga (lib/sesiones.ts).
const TOKEN_TTL_SEG = 15 * 60;

function firmar(datos: Record<string, unknown>, duracionSeg: number): string {
  const s = jwtSecret();
  if (!s) throw new Error('JWT_SECRET no configurada (>= 16 chars)');
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const claims = { ...datos, iat: now, exp: now + duracionSeg };
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const sig = createHmac('sha256', s).update(header + '.' + payload).digest('base64url');
  return header + '.' + payload + '.' + sig;
}

export function signToken(user: { id: string; rol: Rol; ses?: number }): string {
  // RFC-006 (#577): epoch de sesión — login lo pasa; logout-all lo invalida.
  return firmar(
    { sub: user.id, rol: user.rol, ...(typeof user.ses === 'number' ? { ses: user.ses } : {}) },
    TOKEN_TTL_SEG,
  );
}

export type UsuarioJWT = { id: string; rol: Rol; ses?: number };

type Claims = { sub?: string; rol?: Rol; exp?: number; ses?: number; uso?: string };

/** Los datos de un pase con firma buena y sin vencer; null si no. */
function leerFirmado(token: string): Claims | null {
  const s = jwtSecret();
  if (!s) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts;
  const expected = createHmac('sha256', s).update(header + '.' + payload).digest();
  const got = Buffer.from(sig, 'base64url');
  if (got.length !== expected.length || !timingSafeEqual(got, expected)) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Claims;
    if (typeof claims.exp !== 'number' || claims.exp * 1000 < Date.now()) return null;
    return claims;
  } catch {
    return null;
  }
}

export function verifyToken(token: string): UsuarioJWT | null {
  const claims = leerFirmado(token);
  if (!claims?.sub || !claims.rol || !(ROLES as readonly string[]).includes(claims.rol)) return null;
  if (claims.ses !== undefined && typeof claims.ses !== 'number') return null;
  return claims.ses !== undefined ? { id: claims.sub, rol: claims.rol, ses: claims.ses } : { id: claims.sub, rol: claims.rol };
}

// Teléfono reconocido: evita el código por 12 horas, nunca la contraseña. No
// lleva rol, así que no sirve como pase de entrada; y un pase de entrada no
// lleva este uso. Atado a session_epoch: cerrar las sesiones lo anula.
const USO_DISPOSITIVO = 'telefono-reconocido';
const DISPOSITIVO_TTL_SEG = 12 * 60 * 60;

export const firmarDispositivo = (usuarioId: string, ses: number): string =>
  firmar({ sub: usuarioId, ses, uso: USO_DISPOSITIVO }, DISPOSITIVO_TTL_SEG);

export function dispositivoReconocido(pase: string, usuarioId: string, ses: number): boolean {
  const claims = leerFirmado(pase);
  return claims?.uso === USO_DISPOSITIVO && claims.sub === usuarioId && claims.ses === ses;
}

/** Quien modera o administra. */
export const esGestion = (usuario: { rol: string }): boolean => usuario.rol === 'moderador' || usuario.rol === 'admin';

const SOLO_LECTURA = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Lo único que escribe una cuenta de visitante: sus propios datos, que la ley le deja corregir y borrar (25.326). */
const DEL_VISITANTE: readonly string[] = ['/logout-all', '/nombre', '/contrasena', '/correo', '/correo/confirmar', '/borrar'].map((r) => '/api/me' + r);

// Con el pase ya validado. El visitante solo lee (ADR-031): se controla acá, y
// no ruta por ruta, para que una ruta nueva no se lo olvide.
function admitir(req: Request, res: Response, next: NextFunction, user: UsuarioJWT): void {
  res.setHeader('Cache-Control', 'no-store');
  res.locals.usuario = user;
  if (SOLO_LECTURA.has(req.method)) {
    next();
    return;
  }
  if (user.rol === 'visitante' && !DEL_VISITANTE.includes(req.originalUrl.split('?')[0].replace(/\/+$/, ''))) {
    res.status(403).json({ success: false, error: 'la cuenta de visitante es de solo lectura' });
    return;
  }
  void frenarEscrituras(user.id, res, next);
}

// Guard de sesión (R8): sin JWT_SECRET la identidad queda cerrada (503).
export function requireJwt(req: Request, res: Response, next: NextFunction): void {
  // La página renueva el pase y repite el pedido solo si el 401 salió de acá.
  const sinPase = (error: string) => {
    res.status(401).set('WWW-Authenticate', 'Bearer').json({ success: false, error });
  };
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) {
    res.status(503).json({ success: false, error: 'identidad no disponible: falta JWT_SECRET (>= 16 chars)' });
    return;
  }
  const auth = req.get('authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice('Bearer '.length) : '';
  const user = token ? verifyToken(token) : null;
  if (!user) {
    sinPase('no autorizado: se requiere Bearer token válido');
    return;
  }
  // RFC-006 (#577): si el token trae el claim ses (emitido por login/register
  // desde este deploy), el epoch se compara contra la columna
  // usuarios.session_epoch — logout-all la incrementa y todo JWT emitido
  // antes queda inválido (401). Tokens sin ses (firmados fuera del flujo de
  // login, solo pruebas locales) siguen validando stateless: el guard NO
  // necesita base para ellos (patrón health-detailed). Fail-closed (R8): si
  // la columna no se puede consultar → 503, la sesión queda cerrada.
  if (typeof user.ses === 'number') {
    prisma.usuarios
      .findUnique({ where: { id: user.id }, select: { session_epoch: true, rol: true } })
      .then((u: { session_epoch: number; rol: string } | null) => {
        if (u === null) {
          sinPase('sesión inválida: el usuario no existe');
          return;
        }
        if (u.session_epoch !== user.ses) {
          sinPase('sesión revocada: volvé a iniciar sesión');
          return;
        }
        // Un pase no conserva un rol de gestión que la cuenta ya perdió. Al
        // revés sí vale: un pase con menos permisos que la cuenta es legítimo.
        if (esGestion(user) && u.rol !== user.rol) {
          sinPase('el rol de la cuenta cambió: volvé a iniciar sesión');
          return;
        }
        admitir(req, res, next, user);
      })
      .catch(() => {
        res.status(503).json({ success: false, error: 'identidad no disponible: no se pudo validar la sesión' });
      });
    return;
  }
  admitir(req, res, next, user);
}

// Autorización por rol (ADR-031). R5/R6 la usan en las escrituras reales;
// EV-032 la verifica en una ruta de prueba — sin rutas especulativas en prod.
export function requireRole(...roles: Rol[]) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    const user = res.locals.usuario as UsuarioJWT | undefined;
    if (!user || !roles.includes(user.rol)) {
      res.status(403).json({ success: false, error: 'requiere rol: ' + roles.join('|') });
      return;
    }
    next();
  };
}
