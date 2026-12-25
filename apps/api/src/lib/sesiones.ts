import { createHash, randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import prisma from './prisma.js';
import { esGestion, type Rol } from './auth.js';

/**
 * La sesión larga (WP-8.1, ADR-097, D-MA-26). El pase de 15 minutos no cambia:
 * esta sesión sirve solo para pedir otro. Va en una cookie que la página no
 * puede leer y en la base queda su sha256, así que ni una falla en la página ni
 * una copia de la base alcanzan para usarla.
 */
const COOKIE = 'dls_sesion';
/** No abre nada: le dice a la página que hay una sesión para renovar, aunque el navegador le haya borrado lo guardado. */
const SENAL = 'dls_hay_sesion';

const HORA = 60 * 60 * 1000;
const DIA = 24 * HORA;
/** `sinUso` se cuenta desde la última vez que se renovó; `total`, desde que entró. */
const DURACION = {
  comun: { sinUso: 30 * DIA, total: 90 * DIA },
  gestion: { sinUso: 2 * HORA, total: 12 * HORA },
};

const huellaDe = (secreto: string): string => createHash('sha256').update(secreto).digest('hex');

function venceEn(rol: string, creadaEn: Date): Date {
  const d = esGestion({ rol }) ? DURACION.gestion : DURACION.comun;
  return new Date(Math.min(Date.now() + d.sinUso, creadaEn.getTime() + d.total));
}

function secretoDe(req: Request): string | null {
  const m = /(?:^|;\s*)dls_sesion=([\w-]{43})(?:;|$)/.exec(req.get('cookie') ?? '');
  return m ? m[1] : null;
}

function ponerCookies(req: Request, res: Response, secreto: string, expires: Date): void {
  const comun = { sameSite: 'strict', secure: req.secure || process.env.NODE_ENV === 'production', expires } as const;
  res.cookie(COOKIE, secreto, { ...comun, httpOnly: true, path: '/api/auth' });
  res.cookie(SENAL, '1', { ...comun, path: '/' });
}

function sacarCookies(res: Response): void {
  res.clearCookie(COOKIE, { path: '/api/auth' });
  res.clearCookie(SENAL, { path: '/' });
}

/**
 * Al entrar: la sesión nueva reemplaza a la que hubiera en este teléfono. De
 * paso se borran las vencidas. Si no se puede abrir, se entra igual por los 15
 * minutos del pase, y se saca la cookie: la que quedara sería de otra cuenta.
 */
export async function abrirSesion(
  req: Request,
  res: Response,
  de: { usuarioId: string; rol: Rol; epoch: number },
): Promise<void> {
  try {
    await guardarSesion(req, res, de);
  } catch (err) {
    sacarCookies(res);
    console.error('[auth] sesión larga:', err instanceof Error ? err.message : String(err));
  }
}

async function guardarSesion(
  req: Request,
  res: Response,
  de: { usuarioId: string; rol: Rol; epoch: number },
): Promise<void> {
  const secreto = randomBytes(32).toString('base64url');
  const creada_en = new Date();
  const vence_en = venceEn(de.rol, creada_en);
  const anterior = secretoDe(req);
  await prisma.sesiones.deleteMany({
    where: { OR: [{ vence_en: { lt: creada_en } }, ...(anterior ? [{ huella: huellaDe(anterior) }] : [])] },
  });
  await prisma.sesiones.create({
    data: { huella: huellaDe(secreto), usuario_id: de.usuarioId, rol: de.rol, session_epoch: de.epoch, creada_en, vence_en },
  });
  ponerCookies(req, res, secreto, vence_en);
}

/**
 * Los datos del pase nuevo, o null si hay que volver a entrar. El secreto no
 * cambia al renovar: dos pestañas a la vez, o una respuesta que no llegó,
 * dejarían a la persona afuera.
 */
export async function renovarSesion(req: Request, res: Response): Promise<{ id: string; rol: Rol; ses: number } | null> {
  const secreto = secretoDe(req);
  const huella = secreto ? huellaDe(secreto) : null;
  const sesion = huella
    ? await prisma.sesiones.findUnique({
        where: { huella },
        include: { usuario: { select: { session_epoch: true, rol: true } } },
      })
    : null;
  const sirve =
    sesion !== null &&
    sesion.vence_en.getTime() > Date.now() &&
    sesion.session_epoch === sesion.usuario.session_epoch &&
    // Como en requireJwt: no conserva un rol de gestión que la cuenta perdió.
    (!esGestion(sesion) || sesion.rol === sesion.usuario.rol);
  if (!secreto || !huella || !sirve) {
    if (huella) await prisma.sesiones.deleteMany({ where: { huella } });
    sacarCookies(res);
    return null;
  }
  const vence_en = venceEn(sesion.rol, sesion.creada_en);
  // Si en el medio se cerró, no se la revive.
  const { count } = await prisma.sesiones.updateMany({ where: { huella }, data: { vence_en } });
  if (count !== 1) {
    sacarCookies(res);
    return null;
  }
  ponerCookies(req, res, secreto, vence_en);
  return { id: sesion.usuario_id, rol: sesion.rol as Rol, ses: sesion.session_epoch };
}

/** Salir en este teléfono. */
export async function cerrarSesion(req: Request, res: Response): Promise<void> {
  sacarCookies(res);
  const secreto = secretoDe(req);
  if (secreto) await prisma.sesiones.deleteMany({ where: { huella: huellaDe(secreto) } });
}

/** Salir en todos: ya no sirven por session_epoch; acá se borran. */
export async function cerrarTodas(res: Response, usuarioId: string): Promise<void> {
  sacarCookies(res);
  await prisma.sesiones.deleteMany({ where: { usuario_id: usuarioId } });
}
