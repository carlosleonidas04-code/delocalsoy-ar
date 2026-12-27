import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import { FrenarComercioSchema, PaginaDeAvisosSchema, SacarFrenoSchema } from '@delocalsoy/contracts';
import { turnoDeLosAvisos } from '../lib/avisosDeContenido.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { loQueNoSeManda } from '../lib/controlOferta.js';
import { avisarAlTitular, esperarCuentas } from '../lib/decidirAviso.js';
import { responderQueCambio } from '../lib/decision.js';
import { frenoPuesto, PUESTO, sacarElFreno, type FrenoDeComercio } from '../lib/frenosDePedidos.js';
import { comercioQueSeVe, esTitular } from '../lib/titular.js';
import { Rechazo, registrar, type Sello } from '../nucleo/index.js';

/**
 * Frenar un comercio y sacar el freno (5.13, parte C). Lo decide una persona que
 * no es titular de ese comercio. El motivo lo leen el comercio y quien modera.
 */
const router: Router = Router();
const POR_PAGINA = 10;
const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;

class Cambio extends Error {}

const fallo = (res: Response, donde: string, err: unknown): void => {
  if (err instanceof Cambio) {
    responderQueCambio(res);
    return;
  }
  if (err instanceof Rechazo) {
    res.status(err.status).json({ success: false, error: err.message });
    return;
  }
  // Sin el mensaje: el de la base puede traer el motivo.
  console.error('[frenos] ' + donde + ':', err instanceof Error ? err.name : 'error');
  res.status(500).json({ success: false, error: 'fallo con los frenos' });
};

function noSeGuarda(res: Response, motivo: string): boolean {
  const que = loQueNoSeManda(motivo);
  if (que === null) return false;
  res.status(400).json({ success: false, codigo: 'texto', error: 'el motivo tiene ' + que + ': escribilo sin eso' });
  return true;
}

/** No dice de qué comercio: va en solo conteo. */
const sello = (accion: 'puesto' | 'sacado'): Sello => ({ tipo: 'comercio.freno', payload: { accion } });

// GET /api/gestion/comercios-frenados?pagina=
router.get('/comercios-frenados', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const consulta = PaginaDeAvisosSchema.safeParse(req.query);
  if (!consulta.success) {
    res.status(400).json({ success: false, error: 'consulta inválida', details: consulta.error.issues });
    return;
  }
  const { pagina } = consulta.data;
  const where = { ...PUESTO, activo: comercioQueSeVe };
  try {
    const [filas, total] = (await Promise.all([
      prisma.frenos_pedidos.findMany({
        where,
        orderBy: [{ puesto_en: 'asc' }, { id: 'asc' }],
        take: POR_PAGINA,
        skip: (pagina - 1) * POR_PAGINA,
        include: { activo: { select: { titulo: true, nodo_key: true } } },
      }),
      prisma.frenos_pedidos.count({ where }),
    ])) as [Array<FrenoDeComercio & { activo: { titulo: string; nodo_key: string } }>, number];
    const pedidas = (await prisma.segundas_revisiones.findMany({
      where: { decision_tipo: 'freno', decision_id: { in: filas.map((f) => f.id) }, estado: 'espera' },
      select: { decision_id: true },
    })) as Array<{ decision_id: string }>;
    const conPedido = new Set(pedidas.map((p) => p.decision_id));
    const data = await Promise.all(
      filas.map(async (f) => ({
        id: f.id,
        comercio_id: f.activo_id,
        comercio: f.activo.titulo,
        nodo_key: f.activo.nodo_key,
        causa: f.causa,
        motivo: f.motivo,
        desde: f.puesto_en,
        pidio_revision: conPedido.has(f.id),
        es_tuyo: await esTitular(yo(res), f.activo_id),
      })),
    );
    res.json({ success: true, data, total, pagina, por_pagina: POR_PAGINA });
  } catch (err) {
    fallo(res, 'lista', err);
  }
});

// POST /api/gestion/comercios/:id/freno
router.post('/comercios/:id/freno', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const pedido = FrenarComercioSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues });
    return;
  }
  const { causa, motivo } = pedido.data;
  if (noSeGuarda(res, motivo)) return;
  const id = req.params.id;
  const quien = yo(res);
  try {
    if ((await prisma.activos.count({ where: { id, ...comercioQueSeVe } })) === 0) throw new Rechazo(404, 'comercio no encontrado');
    if (await esTitular(quien, id)) throw new Rechazo(403, 'es tu comercio: lo tiene que mirar otra persona');
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDeLosAvisos(tx, id);
        await esperarCuentas(tx, id, null);
        if ((await frenoPuesto(tx, id)) !== null) throw new Cambio();
        const freno = (await tx.frenos_pedidos.create({
          data: { alcance: 'comercio', clave: id, activo_id: id, causa, motivo, puesto_por: quien },
        })) as FrenoDeComercio;
        await avisarAlTitular(tx, freno, 'comercio_frenado', freno.id);
        return freno;
      },
      sello: () => sello('puesto'),
    });
    if (r.estado === 'duplicado') throw new Cambio();
    res.status(201).json({ success: true, data: { id: r.fila.id, comercio_id: id } });
  } catch (err) {
    fallo(res, 'poner', err);
  }
});

// DELETE /api/gestion/comercios/:id/freno
router.delete('/comercios/:id/freno', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const pedido = SacarFrenoSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues });
    return;
  }
  const { freno_id, motivo } = pedido.data;
  if (noSeGuarda(res, motivo)) return;
  const id = req.params.id;
  const quien = yo(res);
  try {
    if (await esTitular(quien, id)) throw new Rechazo(403, 'es tu comercio: lo tiene que mirar otra persona');
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDeLosAvisos(tx, id);
        await esperarCuentas(tx, id, null);
        const freno = await frenoPuesto(tx, id);
        if (freno === null || freno.id !== freno_id || !(await sacarElFreno(tx, freno, motivo, quien))) throw new Cambio();
        // Si habían pedido otra revisión, ya está contestada: el freno se sacó.
        await tx.segundas_revisiones.updateMany({
          where: { decision_tipo: 'freno', decision_id: freno.id, estado: 'espera' },
          data: { estado: 'cambio', motivo, contestada_por: quien, contestada_en: new Date() },
        });
        return freno;
      },
      sello: () => sello('sacado'),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { id: freno_id, comercio_id: id } });
  } catch (err) {
    fallo(res, 'sacar', err);
  }
});

export default router;
