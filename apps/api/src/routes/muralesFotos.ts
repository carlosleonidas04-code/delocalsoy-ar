import express, { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { PESO_DE_FOTO, USOS_DE_FOTO } from '@delocalsoy/contracts';
import { elDeposito } from '@delocalsoy/fotos';
import { requireJwt } from '../lib/auth.js';
import { guardarFoto } from '../lib/guardarFoto.js';
import { rutaDeMurales, yo } from '../lib/murales.js';
import { pasoElLimite } from '../lib/rate-limit.js';
import { Rechazo, turno, type Tx } from '../nucleo/index.js';

/**
 * Subir la foto de un mural, o una prueba de que es de uno (3.10). La sube
 * cualquiera con cuenta y queda suelta: recién es de un mural cuando se lo suma o
 * se lo reclama. Sin sello, como las del 5.9.
 */
const router: Router = Router();

const ParaQue = z.object({ para: z.enum(['mural', 'prueba_mural']) });
const para = (req: Request): 'mural' | 'prueba_mural' => {
  const pedido = ParaQue.safeParse(req.query);
  if (!pedido.success) throw new Rechazo(400, 'decí para qué es la foto');
  return pedido.data.para;
};

const muchasSueltas = async (tx: Pick<Tx, 'fotos'>, usuario_id: string, uso: 'mural' | 'prueba_mural'): Promise<void> => {
  if ((await tx.fotos.count({ where: { usuario_id, uso, estado: 'suelta' } })) >= USOS_DE_FOTO[uso].sueltas)
    throw new Rechazo(409, 'subiste muchas fotos que no usaste: probá mañana');
};

// POST /api/murales/fotos?para=mural|prueba_mural — la foto va sola, como cuerpo del pedido.
router.post(
  '/fotos',
  requireJwt,
  // Antes de recibir nada pesado se mira quién es y si hay dónde guardarla.
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await rutaDeMurales('permiso para una foto', async () => {
      const uso = para(req);
      if (elDeposito() === null) throw new Rechazo(503, 'por ahora no se pueden subir fotos');
      await muchasSueltas(prisma, yo(res), uso);
      if (await pasoElLimite(res, 'fotos-' + uso + ':' + yo(res), USOS_DE_FOTO[uso].porDia, 86_400)) return;
      next();
    })(req, res);
  },
  express.raw({ type: () => true, limit: PESO_DE_FOTO, inflate: false }),
  rutaDeMurales('subir una foto', async (req, res) => {
    const uso = para(req);
    const usuario_id = yo(res);
    await guardarFoto(req, res, {
      deQuien: { uso, usuario_id },
      antes: async (tx) => {
        await turno(tx, 'fotos-de:' + usuario_id);
        await muchasSueltas(tx, usuario_id, uso);
      },
      // Si borró la cuenta mientras subía, `usuario_id` ya no está y la foto se va.
      despues: async (tx) => {
        if ((await tx.usuarios.count({ where: { id: usuario_id } })) === 0) throw new Rechazo(401, 'la cuenta ya no está');
      },
    });
  }),
);

export default router;
