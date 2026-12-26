import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import { DecisionCuentaSchema, GestionTitularesQuerySchema } from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import { avisar } from '../lib/avisar.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { sinDato, type CuentaFila } from '../lib/cuentaCobro.js';
import { OtroReclamo, responderQueCambio } from '../lib/decision.js';
import { sinDatos, tieneRelacion, turnoDelComercio } from '../lib/titular.js';
import { Rechazo, registrar } from '../nucleo/index.js';

/**
 * Comprobar que la cuenta está a nombre del titular (5.7, parte B). Se mira en
 * un banco o billetera, como para transferir, sin mandar plata. Se compara con
 * un nombre y un CUIT ya comprobados: si el titular tiene algo por revisar, la
 * cuenta espera.
 */
const router: Router = Router();
const POR_PAGINA = 10;

const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;
const noEsta = (res: Response) => res.status(404).json({ success: false, error: 'cuenta no encontrada' });

const ESPERAN = {
  estado: 'por_comprobar',
  titular: {
    estado: 'comprobado',
    usuario_id: { not: null },
    por_revisar_desde: null,
    correccion_pedida: false,
    ok_cuit: true,
    ok_comercio: true,
    ok_persona: true,
  },
  activo: { visibilidad: { not: 'restricted' } },
};

type ConTitular = CuentaFila & { titular: { usuario_id: string; nombre_legal: string; cuit: string; comprobado_en: Date | null } };

/**
 * Desde cuándo se puede comparar: cuando se cargó la cuenta o cuando se comprobó
 * al titular, lo último. Si el titular cambió de nombre después de abrir los
 * datos, lo que se comparó ya no vale y la decisión responde 409.
 */
const entroDe = (cuenta: { creada_en: Date }, titular: { comprobado_en: Date | null }): Date =>
  titular.comprobado_en !== null && titular.comprobado_en > cuenta.creada_en ? titular.comprobado_en : cuenta.creada_en;

// GET /api/gestion/cuentas-cobro?pagina=1 — de la más vieja a la más nueva, sin datos personales.
router.get('/cuentas-cobro', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const consulta = GestionTitularesQuerySchema.safeParse(req.query);
  if (!consulta.success) {
    res.status(400).json({ success: false, error: 'consulta inválida', details: consulta.error.issues });
    return;
  }
  const { pagina } = consulta.data;
  try {
    const [filas, total] = (await Promise.all([
      prisma.comercio_cuentas_cobro.findMany({
        where: ESPERAN,
        select: {
          id: true,
          activo_id: true,
          creada_en: true,
          titular: { select: { comprobado_en: true } },
          activo: {
            select: { titulo: true, nodo_key: true, subnodo_key: true, titulares: { where: { usuario_id: yo(res) }, select: { id: true }, take: 1 } },
          },
        },
        orderBy: [{ creada_en: 'asc' }, { id: 'asc' }],
        take: POR_PAGINA,
        skip: (pagina - 1) * POR_PAGINA,
      }),
      prisma.comercio_cuentas_cobro.count({ where: ESPERAN }),
    ])) as [
      Array<{
        id: string;
        activo_id: string;
        creada_en: Date;
        titular: { comprobado_en: Date | null };
        activo: { titulo: string; nodo_key: string; subnodo_key: string | null; titulares: unknown[] };
      }>,
      number,
    ];
    res.json({
      success: true,
      data: filas.map((f) => ({
        cuenta_id: f.id,
        comercio_id: f.activo_id,
        comercio: f.activo.titulo,
        nodo_key: f.activo.nodo_key,
        subnodo_key: f.activo.subnodo_key,
        entro: entroDe(f, f.titular),
        propio: f.activo.titulares.length > 0,
      })),
      total,
      pagina,
      por_pagina: POR_PAGINA,
    });
  } catch (err) {
    console.error('[gestion] cuentas para cobrar:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al obtener las cuentas' });
  }
});

// GET /api/gestion/cuentas-cobro/:cuentaId/datos — se anota antes de mostrar.
router.get('/cuentas-cobro/:cuentaId/datos', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  res.set('Cache-Control', 'no-store');
  try {
    const fila = (await prisma.comercio_cuentas_cobro.findFirst({
      where: { ...ESPERAN, id: req.params.cuentaId },
      include: { titular: true },
    })) as ConTitular | null;
    if (fila === null) {
      noEsta(res);
      return;
    }
    await prisma.accesos_a_datos.create({
      data: { usuario_id: yo(res), objeto_tipo: 'comercio_cuenta', objeto_id: fila.id, campos: ['nombre_legal', 'cuit', 'valor', 'enlace_pago'] },
    });
    res.json({
      success: true,
      data: {
        nombre_legal: fila.titular.nombre_legal,
        cuit: fila.titular.cuit,
        tipo: fila.tipo,
        valor: fila.valor,
        enlace_pago: fila.enlace_pago,
        entro: entroDe(fila, fila.titular),
      },
    });
  } catch (err) {
    console.error('[gestion] datos de una cuenta:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al obtener los datos' });
  }
});

// POST /api/gestion/cuentas-cobro/:cuentaId/decision
router.post('/cuentas-cobro/:cuentaId/decision', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const pedido = DecisionCuentaSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues });
    return;
  }
  const { accion, entro, motivo, propio } = pedido.data;
  const pii = motivo === undefined ? null : detectaPII(motivo);
  if (pii) {
    res.status(400).json({ success: false, error: 'el motivo tiene datos personales (' + pii + '): escribilo sin ellos' });
    return;
  }
  const quien = yo(res);
  const { cuentaId } = req.params;
  try {
    const vista = await prisma.comercio_cuentas_cobro.findUnique({ where: { id: cuentaId }, select: { activo_id: true } });
    if (vista === null) {
      noEsta(res);
      return;
    }
    const comercio = vista.activo_id;
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelComercio(tx, comercio);
        const fila = (await tx.comercio_cuentas_cobro.findFirst({
          where: { ...ESPERAN, id: cuentaId },
          include: { titular: true },
        })) as ConTitular | null;
        if (fila === null || entroDe(fila, fila.titular).getTime() !== Date.parse(entro)) throw new OtroReclamo();
        if ((await tieneRelacion(tx, quien, comercio)) !== (propio === true)) {
          throw new Rechazo(400, propio ? 'no reclamaste este comercio' : 'también reclamaste este comercio: hay que decirlo');
        }
        const ahora = new Date();
        await tx.comercio_cuentas_cobro.update({
          where: { id: fila.id },
          data:
            accion === 'coincide'
              ? { estado: 'comprobada', comprobada_en: ahora, visible_desde: fila.visible_desde ?? ahora }
              : sinDato('no_coincide'),
        });
        await avisar(tx, {
          para: [fila.titular.usuario_id],
          clase: accion === 'coincide' ? 'cuenta_coincide' : 'cuenta_no_coincide',
          objeto: { tipo: 'comercio', id: comercio },
          hecho: fila.id + ':' + ahora.toISOString(),
        });
        return fila.id;
      },
      sello: () => ({
        tipo: 'comercio.cuenta_cobro',
        payload: {
          comercio_id: comercio,
          accion: accion === 'coincide' ? 'comprobada' : 'no_coincide',
          ...(propio ? { propio, motivo } : {}),
        },
      }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { cuenta_id: cuentaId, accion } });
  } catch (err) {
    if (err instanceof OtroReclamo) responderQueCambio(res);
    else if (err instanceof Rechazo) res.status(err.status).json({ success: false, error: err.message });
    else {
      console.error('[gestion] decidir una cuenta:', sinDatos(err));
      res.status(500).json({ success: false, error: 'no se pudo guardar la decisión' });
    }
  }
});

export default router;
