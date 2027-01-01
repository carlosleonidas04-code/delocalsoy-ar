import { Router, type Request, type Response } from 'express';
import { hayCorreo } from '@delocalsoy/correo';
import { prisma } from '@delocalsoy/db';
import { ClaveNuevaSchema, EnlaceSchema, PedirAyudaSchema, RecuperarSchema } from '@delocalsoy/contracts';
import { hashPassword, verifyPassword } from '../lib/auth.js';
import { anularEnlaces, anularRecuperacion, enlaceSirve, esperaPara, pedirCorreo, tomarCuenta, usarEnlace, yaNoSirve } from '../lib/correos.js';
import { olvidarIntentos, claveDeIngreso, pasoElLimite, pasoElLimitePorIp, rateLimitAuth, responder429 } from '../lib/rate-limit.js';
import { sinDatos } from '../lib/titular.js';
import { Rechazo, registrar, type Tx } from '../nucleo/index.js';

/**
 * Lo que se hace desde un correo, sin haber entrado (8.2, 8.3 y 8.4).
 *
 * POST /api/auth/recuperar           — pide el enlace para una contraseña nueva.
 * POST /api/auth/recuperar/comprobar — si ese enlace todavía sirve. No lo gasta.
 * POST /api/auth/recuperar/cambiar   — pone la contraseña nueva y cierra todas las sesiones.
 * POST /api/auth/correo/confirmar    — la persona abrió el enlace: el correo es suyo.
 * POST /api/auth/correo/cambiar      — lo mismo con el correo nuevo: recién ahí cambia.
 * POST /api/auth/sin-segundo-paso    — perdió el teléfono y los repuestos: pide que se lo saquen (8.1).
 * POST /api/auth/correo/no-fui-yo    — la persona de la cuenta cancela ese pedido.
 *
 * Ninguna abre una sesión: después hay que entrar, con el código del segundo
 * paso si la cuenta lo tiene. Y ninguna dice de qué cuenta se trata.
 */
const router: Router = Router();

const QUINCE_MINUTOS = 900;
/** Para tardar lo mismo haya o no una cuenta, como en la entrada. */
const SENUELO = hashPassword('senuelo-sin-segundo-paso');

function falla(res: Response, que: string, err: unknown): void {
  if (err instanceof Rechazo) {
    res.status(err.status).json({ success: false, error: err.message });
    return;
  }
  console.error(`[recuperar] ${que}:`, sinDatos(err));
  res.status(500).json({ success: false, error: 'no se pudo completar el pedido' });
}
const invalido = (res: Response): void => {
  res.status(400).json({ success: false, error: 'datos inválidos' });
};

router.post('/recuperar', async (req: Request, res: Response) => {
  const cuerpo = RecuperarSchema.safeParse(req.body ?? {});
  if (!cuerpo.success) return invalido(res);
  if (!hayCorreo()) {
    res.status(503).json({ success: false, error: 'todavía no se pueden mandar correos' });
    return;
  }
  const { email } = cuerpo.data;
  try {
    if (await pasoElLimitePorIp(req, res, 'recuperar-ip', 30, QUINCE_MINUTOS)) return;
    if (await pasoElLimite(res, 'recuperar:' + claveDeIngreso(req, email), 5, QUINCE_MINUTOS)) return;
    const espera = await esperaPara(email);
    if (espera > 0) return responder429(res, espera);
    // Se anota sin mirar si hay una cuenta: contesta y tarda lo mismo si la hay o no.
    await pedirCorreo(prisma, 'contrasena', email);
    res.status(202).json({ success: true, data: { pedido: true } });
  } catch (err) {
    falla(res, 'pedir', err);
  }
});

router.post('/recuperar/comprobar', async (req: Request, res: Response) => {
  const cuerpo = EnlaceSchema.safeParse(req.body ?? {});
  try {
    if (!cuerpo.success || !(await enlaceSirve(prisma, 'contrasena', cuerpo.data.enlace))) throw yaNoSirve();
    res.json({ success: true, data: { sirve: true } });
  } catch (err) {
    falla(res, 'comprobar', err);
  }
});

router.post('/recuperar/cambiar', async (req: Request, res: Response) => {
  const cuerpo = ClaveNuevaSchema.safeParse(req.body ?? {});
  if (!cuerpo.success) return invalido(res);
  const { enlace, nueva } = cuerpo.data;
  try {
    // Calcular la huella de la contraseña cuesta: solo con un enlace bueno.
    if (!(await enlaceSirve(prisma, 'contrasena', enlace))) throw yaNoSirve();
    const password_hash = hashPassword(nueva);
    const cambiada = await registrar({
      escribir: async (tx) => {
        const { usuario_id, para } = await usarEnlace(tx, 'contrasena', enlace);
        // Si en el medio la cuenta pasó a otro correo, este ya no la abre.
        const { count } = await tx.usuarios.updateMany({
          where: { id: usuario_id, email: para, correo_confirmado_en: { not: null } },
          data: { password_hash, session_epoch: { increment: 1 } },
        });
        if (count !== 1) throw yaNoSirve();
        await tx.sesiones.deleteMany({ where: { usuario_id } });
        await anularEnlaces(tx, { id: usuario_id, email: para });
        await pedirCorreo(tx, 'aviso_contrasena', para, usuario_id);
        return tx.usuarios.findUniqueOrThrow({ where: { id: usuario_id }, select: { rol: true, email: true } });
      },
      sello: ({ rol }) => ({ tipo: 'system.cuenta', payload: { accion: 'contrasena', rol } }),
    });
    if (cambiada.estado === 'duplicado') throw new Error('sello duplicado');
    // Los intentos con la que no se acordaba no le frenan la entrada con la nueva.
    await olvidarIntentos(claveDeIngreso(req, cambiada.fila.email));
    res.json({ success: true, data: { cambiada: true } });
  } catch (err) {
    falla(res, 'cambiar', err);
  }
});

router.post('/correo/confirmar', async (req: Request, res: Response) => {
  const cuerpo = EnlaceSchema.safeParse(req.body ?? {});
  try {
    if (!cuerpo.success) throw yaNoSirve();
    await prisma.$transaction(async (tx: Parameters<typeof usarEnlace>[0]) => {
      const { usuario_id, para } = await usarEnlace(tx, 'confirmar', cuerpo.data.enlace);
      const { count } = await tx.usuarios.updateMany({ where: { id: usuario_id, email: para }, data: { correo_confirmado_en: new Date() } });
      if (count !== 1) throw yaNoSirve();
    });
    res.json({ success: true, data: { confirmado: true } });
  } catch (err) {
    falla(res, 'confirmar', err);
  }
});

router.post('/correo/cambiar', async (req: Request, res: Response) => {
  const cuerpo = EnlaceSchema.safeParse(req.body ?? {});
  try {
    if (!cuerpo.success) throw yaNoSirve();
    const cambiado = await registrar({
      escribir: async (tx) => {
        const { usuario_id, para } = await usarEnlace(tx, 'cambiar', cuerpo.data.enlace);
        const antes = await tx.usuarios.findUnique({ where: { id: usuario_id }, select: { email: true } });
        if (antes === null) throw yaNoSirve();
        // Los enlaces que fueron al correo de antes ya no abren la cuenta.
        await tx.correos.deleteMany({ where: { clase: { in: ['contrasena', 'confirmar', 'cambiar'] }, OR: [{ usuario_id }, { clase: 'contrasena', para: antes.email }] } });
        await anularRecuperacion(tx, usuario_id);
        return tx.usuarios.update({ where: { id: usuario_id }, data: { email: para, correo_confirmado_en: new Date() }, select: { rol: true } });
      },
      sello: ({ rol }) => ({ tipo: 'system.cuenta', payload: { accion: 'correo', rol } }),
    });
    if (cambiado.estado === 'duplicado') throw new Rechazo(409, 'ese correo ya tiene una cuenta');
    res.json({ success: true, data: { cambiado: true } });
  } catch (err) {
    falla(res, 'correo nuevo', err);
  }
});

router.post('/sin-segundo-paso', rateLimitAuth, async (req: Request, res: Response) => {
  const cuerpo = PedirAyudaSchema.safeParse(req.body ?? {});
  if (!cuerpo.success) return invalido(res);
  const { email, password } = cuerpo.data;
  try {
    const usuario = await prisma.usuarios.findUnique({ where: { email }, select: { id: true, password_hash: true, segundo_paso: { select: { activo_en: true } } } });
    const bien = verifyPassword(password, usuario?.password_hash ?? SENUELO);
    if (usuario === null || !bien) throw new Rechazo(401, 'credenciales inválidas');
    if (usuario.segundo_paso?.activo_en == null) throw new Rechazo(409, 'esa cuenta no tiene segundo paso: entrá con tu contraseña');
    // Sin correo no se le puede avisar a la persona de la cuenta, y sin aviso no se saca.
    if (!hayCorreo()) throw new Rechazo(503, 'todavía no se pueden mandar correos');
    await prisma.$transaction(async (tx: Tx) => {
      await tomarCuenta(tx, usuario.id);
      // Si la contraseña o el segundo paso cambiaron recién, lo que se comprobó ya no vale.
      if ((await tx.usuarios.count({ where: { id: usuario.id, password_hash: usuario.password_hash, segundo_paso: { activo_en: { not: null } } } })) === 0) throw new Rechazo(401, 'credenciales inválidas');
      if ((await tx.recuperaciones.count({ where: { usuario_id: usuario.id, cerrada_en: null } })) === 0) await tx.recuperaciones.create({ data: { usuario_id: usuario.id } });
    });
    res.status(202).json({ success: true, data: { pedido: true } });
  } catch (err) {
    falla(res, 'sin segundo paso', err);
  }
});

router.post('/correo/no-fui-yo', async (req: Request, res: Response) => {
  const cuerpo = EnlaceSchema.safeParse(req.body ?? {});
  try {
    if (!cuerpo.success) throw yaNoSirve();
    const hecho = await registrar({
      escribir: async (tx) => {
        const { usuario_id } = await usarEnlace(tx, 'no_fui_yo', cuerpo.data.enlace);
        const pedido = (await tx.recuperaciones.findFirst({ where: { usuario_id, estado: { in: ['avisada', 'sacada'] } }, orderBy: { pedida_en: 'desc' } })) as { id: string; estado: string } | null;
        if (pedido === null) throw yaNoSirve();
        await tx.recuperaciones.update({ where: { id: pedido.id }, data: { estado: 'no_fui_yo', cerrada_en: new Date() } });
        await tx.sesiones.deleteMany({ where: { usuario_id } });
        const { rol } = (await tx.usuarios.update({ where: { id: usuario_id }, data: { session_epoch: { increment: 1 } } })) as { rol: string };
        return { rol, a_tiempo: pedido.estado === 'avisada' };
      },
      sello: ({ rol }) => ({ tipo: 'system.segundo_paso', payload: { rol, accion: 'no_fui_yo' } }),
    });
    if (hecho.estado === 'duplicado') throw new Error('sello duplicado');
    res.json({ success: true, data: { a_tiempo: hecho.fila.a_tiempo } });
  } catch (err) {
    falla(res, 'no fui yo', err);
  }
});

export default router;
