import type { Response } from 'express';
import { verifyPassword } from './auth.js';
import prisma from './prisma.js';
import { consumirIntentos, olvidarIntentos } from './rate-limit.js';

export function demasiados(res: Response, segundos: number): void {
  res
    .status(429)
    .set('Retry-After', String(segundos))
    .json({ success: false, error: 'demasiados intentos: reintentá en ' + segundos + 's' });
}

/**
 * Lo que cambia la cuenta pide la contraseña otra vez: con un pase robado no
 * alcanza. Devuelve la cuenta si es la suya; si no, ya respondió.
 */
export async function conContrasena(res: Response, password: string) {
  const { id } = res.locals.usuario as { id: string };
  const clave = 'segundo-paso-clave:' + id;
  const intentos = await consumirIntentos(clave);
  if (!intentos.permitido) {
    demasiados(res, intentos.reintentoSeg);
    return null;
  }
  const usuario = await prisma.usuarios.findUnique({ where: { id } });
  if (!usuario || !verifyPassword(password, usuario.password_hash)) {
    // 403 y no 401: la sesión sigue siendo válida.
    res.status(403).json({ success: false, error: 'la contraseña no coincide' });
    return null;
  }
  await olvidarIntentos(clave);
  return usuario;
}
