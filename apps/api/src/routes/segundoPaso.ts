import { Router, type Request, type Response } from 'express';
import { randomBytes } from 'node:crypto';
import { SegundoPasoActivarSchema, SegundoPasoClaveSchema, SegundoPasoDesactivarSchema } from '@delocalsoy/contracts';
import { requireJwt, signToken, verifyPassword, type Rol } from '../lib/auth.js';
import prisma from '../lib/prisma.js';
import { consumirIntentos } from '../lib/rate-limit.js';
import {
  aBase32,
  cifrar,
  comprobarCodigo,
  hashRepuesto,
  nuevosRepuestos,
  permisoValido,
  rolExigeSegundoPaso,
  segundoPasoDisponible,
} from '../lib/segundoPaso.js';
import { abrirSesion } from '../lib/sesiones.js';
import { registrar } from '../nucleo/registrar.js';

/**
 * Segundo paso de la propia cuenta: verlo, prepararlo, activarlo y quitarlo.
 * Preparar y quitar piden la contraseña otra vez: con un pase robado no
 * alcanza. Activar o quitar sube session_epoch, así caen los pases viejos.
 *
 * El sello 'system.segundo_paso' dice qué pasó y con qué rol, nunca de quién
 * es la cuenta (Ley 25.326). No se lista en el libro público (TIPOS_SOLO_CONTEO).
 */
const router: Router = Router();

const cuentaDe = (res: Response): string => (res.locals.usuario as { id: string }).id;

function demasiados(res: Response, segundos: number): void {
  res
    .status(429)
    .set('Retry-After', String(segundos))
    .json({ success: false, error: 'demasiados intentos: reintentá en ' + segundos + 's' });
}

const sello = (rol: string, accion: 'activado' | 'desactivado') => ({
  tipo: 'system.segundo_paso',
  payload: { rol, accion },
});

/** La cuenta, si la contraseña es la suya; si no, ya respondió. */
async function conContrasena(res: Response, password: string) {
  const id = cuentaDe(res);
  const intentos = await consumirIntentos('segundo-paso-clave:' + id);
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
  return usuario;
}

/** Express 4 no atrapa las promesas: un fallo de base no deja el pedido colgado. */
const ruta =
  (nombre: string, atender: (req: Request, res: Response) => Promise<void>) =>
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (!segundoPasoDisponible()) {
        res.status(503).json({ success: false, error: 'segundo paso no disponible: falta SEGUNDO_PASO_KEY' });
        return;
      }
      await atender(req, res);
    } catch (err) {
      console.error('[segundo-paso] ' + nombre + ':', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'fallo en el segundo paso' });
    }
  };

const datosInvalidos = (res: Response): void => {
  res.status(400).json({ success: false, error: 'datos inválidos' });
};

// GET / — si está activo, cuántos repuestos quedan y si la cuenta lo necesita.
router.get(
  '/',
  requireJwt,
  ruta('ver', async (_req, res) => {
    const usuario = await prisma.usuarios.findUnique({ where: { id: cuentaDe(res) }, include: { segundo_paso: true } });
    if (!usuario) {
      res.status(401).json({ success: false, error: 'sesión inválida: el usuario no existe' });
      return;
    }
    const activo = usuario.segundo_paso?.activo_en != null;
    res.json({
      success: true,
      data: {
        activo,
        repuestos: activo ? usuario.segundo_paso.repuestos.length : 0,
        obligatorio: rolExigeSegundoPaso(usuario.rol as Rol),
      },
    });
  }),
);

// POST / — prepara una clave nueva. No cambia nada hasta que se la activa.
router.post(
  '/',
  requireJwt,
  ruta('preparar', async (req, res) => {
    const cuerpo = SegundoPasoClaveSchema.safeParse(req.body ?? {});
    if (!cuerpo.success) return datosInvalidos(res);
    const usuario = await conContrasena(res, cuerpo.data.password);
    if (!usuario) return;

    const clave = randomBytes(20);
    const datos = { clave_cifrada: cifrar(clave, usuario.id) };
    await prisma.segundo_paso.createMany({ data: { usuario_id: usuario.id, ...datos }, skipDuplicates: true });
    const { count } = await prisma.segundo_paso.updateMany({ where: { usuario_id: usuario.id, activo_en: null }, data: datos });
    if (count === 0) {
      res.status(409).json({ success: false, error: 'el segundo paso ya está activo: desactivalo antes de cambiarlo' });
      return;
    }
    const secreto = aBase32(clave);
    const cuenta = encodeURIComponent('DELocalSoy.AR:' + usuario.email);
    res.set('Cache-Control', 'no-store').status(201).json({
      success: true,
      data: { clave: secreto, enlace: `otpauth://totp/${cuenta}?secret=${secreto}&issuer=DELocalSoy.AR` },
    });
  }),
);

// POST /activar — con un código de la aplicación. Devuelve los repuestos, por
// única vez, y un pase nuevo: los anteriores dejan de servir.
router.post(
  '/activar',
  requireJwt,
  ruta('activar', async (req, res) => {
    const cuerpo = SegundoPasoActivarSchema.safeParse(req.body ?? {});
    if (!cuerpo.success) return datosInvalidos(res);
    const id = cuentaDe(res);
    const fila = await prisma.segundo_paso.findUnique({ where: { usuario_id: id }, include: { usuario: true } });
    if (!fila || fila.activo_en !== null) {
      res.status(409).json({ success: false, error: fila ? 'el segundo paso ya está activo' : 'primero prepará la clave' });
      return;
    }
    const comprobado = await comprobarCodigo(fila, cuerpo.data.codigo);
    if (typeof comprobado === 'object') return demasiados(res, comprobado.esperar);
    if (comprobado === 'mal') {
      res.status(400).json({ success: false, error: 'el código no coincide' });
      return;
    }
    // El rol de la base y no el del pase: sin segundo paso, el pase es de ciudadano.
    const { rol: suRol, session_epoch: epoch } = fila.usuario;
    if (rolExigeSegundoPaso(suRol as Rol) && !permisoValido(cuerpo.data.permiso ?? '', id, epoch)) {
      res.status(403).json({ success: false, error: 'falta el código que da la plataforma con el rol, o ya venció' });
      return;
    }
    const repuestos = nuevosRepuestos();
    const activado = await registrar({
      escribir: async (tx) => {
        // La misma clave que se comprobó: si se preparó otra en el medio, no se activa.
        const { count } = await tx.segundo_paso.updateMany({
          where: { usuario_id: id, activo_en: null, clave_cifrada: fila.clave_cifrada },
          data: { activo_en: new Date(), repuestos: repuestos.map((r) => hashRepuesto(id, r)) },
        });
        if (count !== 1) throw new Error('la clave cambió mientras se activaba');
        // Con el rol y la época que se comprobaron: si cambiaron en el medio, no se activa.
        return tx.usuarios.update({ where: { id, rol: suRol, session_epoch: epoch }, data: { session_epoch: { increment: 1 } } });
      },
      sello: (cuenta) => sello(cuenta.rol, 'activado'),
    });
    if (activado.estado === 'duplicado') throw new Error('sello duplicado');
    const { rol, session_epoch } = activado.fila;
    await abrirSesion(req, res, { usuarioId: id, rol: rol as Rol, epoch: session_epoch }).catch((err: unknown) =>
      console.error('[segundo paso] sesión larga:', err instanceof Error ? err.message : String(err)),
    );
    res.set('Cache-Control', 'no-store').json({
      success: true,
      data: { repuestos, token: signToken({ id, rol: rol as Rol, ses: session_epoch }) },
    });
  }),
);

// POST /desactivar — pide la contraseña y un código. Todos los pases caen.
router.post(
  '/desactivar',
  requireJwt,
  ruta('desactivar', async (req, res) => {
    const cuerpo = SegundoPasoDesactivarSchema.safeParse(req.body ?? {});
    if (!cuerpo.success) return datosInvalidos(res);
    const usuario = await conContrasena(res, cuerpo.data.password);
    if (!usuario) return;
    const fila = await prisma.segundo_paso.findUnique({ where: { usuario_id: usuario.id } });
    if (!fila || fila.activo_en === null) {
      res.status(409).json({ success: false, error: 'el segundo paso no está activo' });
      return;
    }
    const comprobado = await comprobarCodigo(fila, cuerpo.data.codigo);
    if (typeof comprobado === 'object') return demasiados(res, comprobado.esperar);
    if (comprobado === 'mal') {
      res.status(400).json({ success: false, error: 'el código no coincide' });
      return;
    }
    const quitado = await registrar({
      escribir: async (tx) => {
        await tx.segundo_paso.delete({ where: { usuario_id: usuario.id } });
        await tx.usuarios.update({ where: { id: usuario.id }, data: { session_epoch: { increment: 1 } } });
      },
      sello: () => sello(usuario.rol, 'desactivado'),
    });
    if (quitado.estado === 'duplicado') throw new Error('sello duplicado');
    res.json({ success: true, data: { activo: false } });
  }),
);

export default router;
