import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import { BloquearComercioSchema, BloquearPersonaSchema, RecibeMensajesSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import type { Lado } from '../lib/bloqueos.js';
import { pasoElLimite } from '../lib/rate-limit.js';
import { miTitularidad, turnoDelComercio } from '../lib/titular.js';
import { Rechazo, registrar, type Sello, type Tx } from '../nucleo/index.js';

/**
 * Bloquear (5.13, parte D; D-MA-32). Lo hace quien compra o quien vende, corta
 * lo nuevo y no avisa. Cada parte ve solo su lista. El comercio no ve a quién:
 * lo señala por un mensaje y, con el 5.11, por un pedido.
 */
const router: Router = Router();
const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;
const POR_DIA = 30;

class ConClave extends Rechazo {
  constructor(readonly codigo: 'propio' | 'sin_cuenta', mensaje: string) {
    super(409, mensaje);
  }
}

const ruta =
  (nombre: string, atender: (req: Request, res: Response) => Promise<void>) =>
  async (req: Request, res: Response): Promise<void> => {
    res.set('Cache-Control', 'no-store');
    try {
      await atender(req, res);
    } catch (err) {
      if (err instanceof Rechazo) {
        res.status(err.status).json({ success: false, error: err.message, ...(err instanceof ConClave ? { codigo: err.codigo } : {}) });
        return;
      }
      console.error('[bloqueos] ' + nombre + ':', err instanceof Error ? err.name : 'error');
      res.status(500).json({ success: false, error: 'no se pudo guardar' });
    }
  };
const invalido = (res: Response): void => {
  res.status(400).json({ success: false, error: 'datos inválidos' });
};

/**
 * Solo conteo, y sin decir de qué lado: quién y a quién no va. Apagar los mensajes
 * lleva el mismo sello y no otro: desde afuera tiene que verse igual que bloquear.
 */
const sello = (accion: 'puesto' | 'sacado' | 'mensajes_apagados' | 'mensajes_prendidos'): Sello => ({ tipo: 'mercado.bloqueo', payload: { accion } });

type Fila = { usuario_id: string; activo_id: string; lo_puso: Lado; mensaje_id?: string };

/** Bloquear dos veces no es un error: queda el que estaba. */
async function bloquear(res: Response, armar: (tx: Tx) => Promise<Fila>): Promise<void> {
  if (await pasoElLimite(res, 'bloquear:' + yo(res), POR_DIA, 86_400)) return;
  // La violación de la única puede no traer la fila: se guarda qué se quiso bloquear.
  let fila: Fila | null = null;
  const r = await registrar({
    escribir: async (tx) => {
      fila = await armar(tx);
      return (await tx.bloqueos.create({ data: fila })) as { id: string };
    },
    sello: () => sello('puesto'),
  });
  if (r.estado !== 'duplicado') {
    res.status(201).json({ success: true, data: { id: r.fila.id } });
    return;
  }
  const { usuario_id, activo_id, lo_puso } = fila as unknown as Fila;
  const ya = await prisma.bloqueos.findFirst({ where: { usuario_id, activo_id, lo_puso }, select: { id: true } });
  if (ya === null) throw new Rechazo(409, 'cambió en este momento: probá de nuevo');
  res.json({ success: true, data: { id: ya.id } });
}

async function desbloquear(res: Response, donde: { id: string; lo_puso: Lado; usuario_id?: string; activo_id?: string }): Promise<void> {
  const r = await registrar({
    escribir: async (tx) => {
      if (donde.activo_id !== undefined) await miTitularidad(tx, donde.activo_id, yo(res));
      const { count } = await tx.bloqueos.deleteMany({ where: donde });
      if (count === 0) throw new Rechazo(404, 'bloqueo no encontrado');
      return donde.id;
    },
    sello: () => sello('sacado'),
  });
  if (r.estado === 'duplicado') throw new Error('única violada');
  res.json({ success: true, data: { id: donde.id } });
}

// GET /api/me/bloqueos — los que puso esta cuenta. Los de un comercio suyo se ven en ese comercio.
router.get(
  '/me/bloqueos',
  requireJwt,
  ruta('mios', async (_req, res) => {
    const filas = (await prisma.bloqueos.findMany({
      where: { usuario_id: yo(res), lo_puso: 'persona' },
      select: { id: true, creado_en: true, activo_id: true, activo: { select: { titulo: true } } },
      orderBy: [{ creado_en: 'desc' }, { id: 'asc' }],
      take: 500,
    })) as Array<{ id: string; creado_en: Date; activo_id: string; activo: { titulo: string } }>;
    res.json({ success: true, data: filas.map((b) => ({ id: b.id, comercio_id: b.activo_id, comercio: b.activo.titulo, desde: b.creado_en })) });
  }),
);

// POST /api/me/bloqueos
router.post(
  '/me/bloqueos',
  requireJwt,
  ruta('a-un-comercio', async (req, res) => {
    const pedido = BloquearComercioSchema.safeParse(req.body);
    if (!pedido.success) return invalido(res);
    const { comercio_id } = pedido.data;
    await bloquear(res, async (tx) => {
      const hay = await tx.activos.count({
        where: { id: comercio_id, visibilidad: { not: 'restricted' }, estado: { in: ['propuesto', 'aprobado'] }, comercio_ficha: { isNot: null } },
      });
      if (hay === 0) throw new Rechazo(404, 'comercio no encontrado');
      if ((await tx.comercio_titulares.count({ where: { activo_id: comercio_id, usuario_id: yo(res), estado: 'comprobado' } })) > 0)
        throw new ConClave('propio', 'ese comercio es tuyo');
      return { usuario_id: yo(res), activo_id: comercio_id, lo_puso: 'persona' };
    });
  }),
);

// DELETE /api/me/bloqueos/:id
router.delete(
  '/me/bloqueos/:id',
  requireJwt,
  ruta('sacar-mio', async (req, res) => {
    await desbloquear(res, { id: req.params.id, lo_puso: 'persona', usuario_id: yo(res) });
  }),
);

// GET /api/comercios/:id/bloqueos — sin la cuenta: cada una se reconoce por el mensaje.
router.get(
  '/comercios/:id/bloqueos',
  requireJwt,
  ruta('del-comercio', async (req, res) => {
    const { id } = req.params;
    await miTitularidad(prisma, id, yo(res));
    const filas = (await prisma.bloqueos.findMany({
      where: { activo_id: id, lo_puso: 'comercio' },
      select: { id: true, creado_en: true, mensaje: { select: { mensaje: true, created_at: true } } },
      orderBy: [{ creado_en: 'desc' }, { id: 'asc' }],
      take: 500,
    })) as Array<{ id: string; creado_en: Date; mensaje: { mensaje: string; created_at: Date } | null }>;
    res.json({ success: true, data: filas.map((b) => ({ id: b.id, desde: b.creado_en, mensaje: b.mensaje?.mensaje ?? null, escribio_en: b.mensaje?.created_at ?? null })) });
  }),
);

// POST /api/comercios/:id/bloqueos
router.post(
  '/comercios/:id/bloqueos',
  requireJwt,
  ruta('a-una-persona', async (req, res) => {
    const pedido = BloquearPersonaSchema.safeParse(req.body);
    if (!pedido.success) return invalido(res);
    const { id } = req.params;
    await miTitularidad(prisma, id, yo(res));
    await bloquear(res, async (tx) => {
      await turnoDelComercio(tx, id);
      await miTitularidad(tx, id, yo(res));
      const ficha = await tx.comercio_ficha.findUnique({ where: { activo_id: id }, select: { mensajes_desde: true } });
      const mensaje = (await tx.comercio_relay.findFirst({
        where: { id: pedido.data.mensaje_id, comercio_id: id, ...(ficha?.mensajes_desde ? { created_at: { gt: ficha.mensajes_desde } } : {}) },
        select: { id: true, creado_por_hash: true },
      })) as { id: string; creado_por_hash: string } | null;
      if (mensaje === null) throw new Rechazo(404, 'mensaje no encontrado');
      // El mensaje guarda solo el seudónimo de quien escribió (nucleo/hash.ts): la cuenta se busca acá y no sale.
      // Si la está borrando en este momento, se espera a que termine.
      const [quien] = await tx.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM usuarios WHERE left(encode(sha256(convert_to(id, 'UTF8')), 'hex'), 32) = ${mensaje.creado_por_hash}
           FOR KEY SHARE`;
      if (quien === undefined) throw new ConClave('sin_cuenta', 'esa cuenta ya no existe');
      if (quien.id === yo(res)) throw new ConClave('propio', 'ese mensaje es tuyo');
      return { usuario_id: quien.id, activo_id: id, lo_puso: 'comercio', mensaje_id: mensaje.id };
    });
  }),
);

// DELETE /api/comercios/:id/bloqueos/:bloqueoId
router.delete(
  '/comercios/:id/bloqueos/:bloqueoId',
  requireJwt,
  ruta('sacar-del-comercio', async (req, res) => {
    await desbloquear(res, { id: req.params.bloqueoId, lo_puso: 'comercio', activo_id: req.params.id });
  }),
);

// PATCH /api/comercios/:id/recibe-mensajes — los que ya llegaron se siguen leyendo.
router.patch(
  '/comercios/:id/recibe-mensajes',
  requireJwt,
  ruta('recibe-mensajes', async (req, res) => {
    const pedido = RecibeMensajesSchema.safeParse(req.body);
    if (!pedido.success) return invalido(res);
    const { id } = req.params;
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelComercio(tx, id);
        await miTitularidad(tx, id, yo(res));
        return tx.comercio_ficha.update({ where: { activo_id: id }, data: { recibe_mensajes: pedido.data.recibe }, select: { recibe_mensajes: true } });
      },
      sello: () => sello(pedido.data.recibe ? 'mensajes_prendidos' : 'mensajes_apagados'),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { recibe: r.fila.recibe_mensajes } });
  }),
);

export default router;
