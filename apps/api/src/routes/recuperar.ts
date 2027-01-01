import { Router, type Request, type Response } from 'express';
import { hayCorreo } from '@delocalsoy/correo';
import { prisma } from '@delocalsoy/db';
import { ClaveNuevaSchema, EnlaceSchema, RecuperarSchema } from '@delocalsoy/contracts';
import { hashPassword } from '../lib/auth.js';
import { anularEnlaces, enlaceSirve, esperaPara, pedirCorreo, usarEnlace, yaNoSirve } from '../lib/correos.js';
import { olvidarIntentos, claveDeIngreso, pasoElLimite, pasoElLimitePorIp, responder429 } from '../lib/rate-limit.js';
import { sinDatos } from '../lib/titular.js';
import { Rechazo, registrar } from '../nucleo/index.js';

/**
 * Lo que se hace desde un correo, sin haber entrado (8.2, 8.3 y 8.4).
 *
 * POST /api/auth/recuperar           — pide el enlace para una contraseña nueva.
 * POST /api/auth/recuperar/comprobar — si ese enlace todavía sirve. No lo gasta.
 * POST /api/auth/recuperar/cambiar   — pone la contraseña nueva y cierra todas las sesiones.
 * POST /api/auth/correo/confirmar    — la persona abrió el enlace: el correo es suyo.
 * POST /api/auth/correo/cambiar      — lo mismo con el correo nuevo: recién ahí cambia.
 *
 * Ninguna abre una sesión: después hay que entrar, con el código del segundo
 * paso si la cuenta lo tiene. Y ninguna dice de qué cuenta se trata.
 */
const router: Router = Router();

const QUINCE_MINUTOS = 900;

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

export default router;
