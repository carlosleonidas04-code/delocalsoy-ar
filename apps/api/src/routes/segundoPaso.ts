import { Router, type Request, type Response } from 'express';
import { randomBytes } from 'node:crypto';
import { SegundoPasoActivarSchema, SegundoPasoClaveSchema, SegundoPasoDesactivarSchema } from '@delocalsoy/contracts';
import { requireJwt, signToken, verifyPassword, type Rol } from '../lib/auth.js';
import prisma from '../lib/prisma.js';
import { consumirIntentos, olvidarIntentos } from '../lib/rate-limit.js';
import {
  aBase32,
  cifrar,
  comprobarClaveNueva,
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
 * Segundo paso de la propia cuenta: verlo, prepararlo, activarlo, quitarlo,
 * hacer repuestos nuevos y pasarlo a otro teléfono. Todo lo que cambia algo
 * pide la contraseña otra vez: con un pase robado no alcanza. Activar, quitar o
 * cambiar de teléfono sube session_epoch, así caen los pases viejos.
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

const sello = (rol: string, accion: 'activado' | 'desactivado' | 'repuestos_nuevos' | 'otro_telefono') => ({
  tipo: 'system.segundo_paso',
  payload: { rol, accion },
});

/** La cuenta, si la contraseña es la suya; si no, ya respondió. */
async function conContrasena(res: Response, password: string) {
  const id = cuentaDe(res);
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

const codigoMalo = (res: Response, quedan: number): void => {
  res.status(400).json({ success: false, error: 'el código no coincide', quedan });
};

/** La contraseña, el segundo paso activo y un código suyo; si algo no está, ya respondió. */
async function conLosDosPasos(req: Request, res: Response) {
  const cuerpo = SegundoPasoDesactivarSchema.safeParse(req.body ?? {});
  if (!cuerpo.success) {
    datosInvalidos(res);
    return null;
  }
  const usuario = await conContrasena(res, cuerpo.data.password);
  if (!usuario) return null;
  const fila = await prisma.segundo_paso.findUnique({ where: { usuario_id: usuario.id } });
  if (!fila || fila.activo_en === null) {
    res.status(409).json({ success: false, error: 'el segundo paso no está activo' });
    return null;
  }
  return { usuario, fila, comprobar: async (): Promise<boolean> => {
    const comprobado = await comprobarCodigo(fila, cuerpo.data.codigo);
    if ('esperar' in comprobado) demasiados(res, comprobado.esperar);
    else if (!comprobado.bien) codigoMalo(res, comprobado.quedan);
    else return true;
    return false;
  } };
}

/** Quien modera, administra o vende no lo saca: solo lo pasa a otro teléfono. */
const sePuedeQuitar = async (usuario: { id: string; rol: string }): Promise<boolean> =>
  !rolExigeSegundoPaso(usuario.rol as Rol) &&
  (await prisma.comercio_titulares.count({ where: { usuario_id: usuario.id, estado: 'comprobado' } })) === 0;

const claveNueva = (usuario: { id: string; email: string }) => {
  const clave = randomBytes(20);
  const secreto = aBase32(clave);
  const cuenta = encodeURIComponent('DELocalSoy.AR:' + usuario.email);
  return {
    cifrada: cifrar(clave, usuario.id),
    respuesta: { clave: secreto, enlace: `otpauth://totp/${cuenta}?secret=${secreto}&issuer=DELocalSoy.AR` },
  };
};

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
        desde: usuario.segundo_paso?.activo_en ?? null,
        repuestos: activo ? usuario.segundo_paso.repuestos.length : 0,
        obligatorio: rolExigeSegundoPaso(usuario.rol as Rol),
        se_puede_quitar: await sePuedeQuitar(usuario),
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

    const { cifrada, respuesta } = claveNueva(usuario);
    const datos = { clave_cifrada: cifrada };
    await prisma.segundo_paso.createMany({ data: { usuario_id: usuario.id, ...datos }, skipDuplicates: true });
    const { count } = await prisma.segundo_paso.updateMany({ where: { usuario_id: usuario.id, activo_en: null }, data: datos });
    if (count === 0) {
      res.status(409).json({ success: false, error: 'el segundo paso ya está activo: desactivalo antes de cambiarlo' });
      return;
    }
    res.set('Cache-Control', 'no-store').status(201).json({ success: true, data: respuesta });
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
    if ('esperar' in comprobado) return demasiados(res, comprobado.esperar);
    if (!comprobado.bien) return codigoMalo(res, comprobado.quedan);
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
    await abrirSesion(req, res, { usuarioId: id, rol: rol as Rol, epoch: session_epoch });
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
    const pasos = await conLosDosPasos(req, res);
    if (!pasos) return;
    const { usuario } = pasos;
    if (!(await sePuedeQuitar(usuario))) {
      res.status(409).json({ success: false, codigo: 'no_se_quita', error: 'esta cuenta modera, administra o vende: no puede quedar sin el segundo paso' });
      return;
    }
    if (!(await pasos.comprobar())) return;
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

// POST /repuestos — ocho códigos nuevos. Los de antes dejan de servir.
router.post(
  '/repuestos',
  requireJwt,
  ruta('repuestos', async (req, res) => {
    const pasos = await conLosDosPasos(req, res);
    if (!pasos || !(await pasos.comprobar())) return;
    const { usuario, fila } = pasos;
    const repuestos = nuevosRepuestos();
    const hecho = await registrar({
      escribir: (tx) =>
        // Con la clave que se comprobó: si en el medio cambió de teléfono, no los pisa.
        tx.segundo_paso.update({
          where: { usuario_id: usuario.id, clave_cifrada: fila.clave_cifrada },
          data: { repuestos: repuestos.map((r) => hashRepuesto(usuario.id, r)) },
        }),
      sello: () => sello(usuario.rol, 'repuestos_nuevos'),
    });
    if (hecho.estado === 'duplicado') throw new Error('sello duplicado');
    res.set('Cache-Control', 'no-store').json({ success: true, data: { repuestos } });
  }),
);

// POST /telefono — la clave para la aplicación del teléfono nuevo. La de antes
// vale hasta que se prueba un código de esta.
router.post(
  '/telefono',
  requireJwt,
  ruta('telefono', async (req, res) => {
    const pasos = await conLosDosPasos(req, res);
    if (!pasos || !(await pasos.comprobar())) return;
    const { cifrada, respuesta } = claveNueva(pasos.usuario);
    await prisma.segundo_paso.update({ where: { usuario_id: pasos.usuario.id }, data: { clave_nueva_cifrada: cifrada } });
    res.set('Cache-Control', 'no-store').status(201).json({ success: true, data: respuesta });
  }),
);

// POST /telefono/activar — con un código de la clave nueva. Como activar: ocho
// repuestos por única vez, un pase nuevo, y los anteriores dejan de servir.
router.post(
  '/telefono/activar',
  requireJwt,
  ruta('telefono/activar', async (req, res) => {
    const cuerpo = SegundoPasoActivarSchema.safeParse(req.body ?? {});
    if (!cuerpo.success) return datosInvalidos(res);
    const id = cuentaDe(res);
    const nueva = (await prisma.segundo_paso.findUnique({ where: { usuario_id: id } }))?.clave_nueva_cifrada ?? null;
    if (nueva === null) {
      res.status(409).json({ success: false, error: 'primero prepará la clave' });
      return;
    }
    const comprobado = await comprobarClaveNueva(id, nueva, cuerpo.data.codigo);
    if ('esperar' in comprobado) return demasiados(res, comprobado.esperar);
    if ('quedan' in comprobado) return codigoMalo(res, comprobado.quedan);
    const repuestos = nuevosRepuestos();
    const cambiado = await registrar({
      escribir: async (tx) => {
        await tx.segundo_paso.update({
          where: { usuario_id: id, clave_nueva_cifrada: nueva },
          data: {
            clave_cifrada: nueva,
            clave_nueva_cifrada: null,
            ultimo_intervalo: comprobado.intervalo,
            activo_en: new Date(),
            repuestos: repuestos.map((r) => hashRepuesto(id, r)),
          },
        });
        return tx.usuarios.update({ where: { id }, data: { session_epoch: { increment: 1 } } });
      },
      sello: (cuenta) => sello(cuenta.rol, 'otro_telefono'),
    });
    if (cambiado.estado === 'duplicado') throw new Error('sello duplicado');
    const { rol, session_epoch } = cambiado.fila;
    await abrirSesion(req, res, { usuarioId: id, rol: rol as Rol, epoch: session_epoch });
    res.set('Cache-Control', 'no-store').json({
      success: true,
      data: { repuestos, token: signToken({ id, rol: rol as Rol, ses: session_epoch }) },
    });
  }),
);

export default router;
