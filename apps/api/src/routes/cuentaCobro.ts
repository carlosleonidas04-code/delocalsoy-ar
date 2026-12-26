import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import { CuentaCobroSchema, FrenarCuentaSchema, QuitarCuentaSchema } from '@delocalsoy/contracts';
import { avisar } from '../lib/avisar.js';
import { requireJwt } from '../lib/auth.js';
import { cuentasVivas, enEspera, ESPERA_MS, seMuestra, sinDato, type CuentaFila } from '../lib/cuentaCobro.js';
import { pasoElLimite, responder429 } from '../lib/rate-limit.js';
import { comprobarCodigo, segundoPasoDisponible } from '../lib/segundoPaso.js';
import { cerrarTodas } from '../lib/sesiones.js';
import { sinDatos, turnoDelComercio, type TitularFila } from '../lib/titular.js';
import { Rechazo, registrar, type Tx } from '../nucleo/index.js';

/**
 * «Mi cuenta para cobrar» (5.7, parte B). Solo el titular comprobado; para los
 * demás, el comercio no está. Cargarla, cambiarla y quitarla piden el código de
 * la aplicación en el mismo pedido. Frenarla no: quien se da cuenta de un robo
 * tiene que poder hacerlo ya.
 */
const router: Router = Router();

const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;

async function miTitularidad(base: Pick<Tx, 'comercio_titulares'>, activoId: string, usuarioId: string): Promise<TitularFila> {
  const fila = await base.comercio_titulares.findFirst({
    where: {
      activo_id: activoId,
      usuario_id: usuarioId,
      estado: 'comprobado',
      activo: { estado: { in: ['propuesto', 'aprobado'] }, visibilidad: { not: 'restricted' } },
    },
  });
  if (fila === null) throw new Rechazo(404, 'comercio no encontrado');
  return fila as TitularFila;
}

/** `true` si el código es bueno; si no, ya respondió. */
async function conCodigo(res: Response, codigo: string): Promise<boolean> {
  if (!segundoPasoDisponible()) {
    res.status(503).json({ success: false, error: 'segundo paso no disponible: falta SEGUNDO_PASO_KEY' });
    return false;
  }
  const paso = await prisma.segundo_paso.findUnique({ where: { usuario_id: yo(res) } });
  if (!paso?.activo_en) {
    res.status(409).json({ success: false, codigo: 'segundo_paso', error: 'primero activá el segundo paso' });
    return false;
  }
  const comprobado = await comprobarCodigo(paso, codigo);
  if ('esperar' in comprobado) responder429(res, comprobado.esperar);
  else if (!comprobado.bien) res.status(403).json({ success: false, codigo: 'codigo', error: 'ese código no es: probá con el que ves ahora' });
  else return true;
  return false;
}

const ruta =
  (nombre: string, atender: (req: Request, res: Response) => Promise<void>) =>
  async (req: Request, res: Response): Promise<void> => {
    res.set('Cache-Control', 'no-store');
    try {
      await atender(req, res);
    } catch (err) {
      if (err instanceof Rechazo) {
        res.status(err.status).json({ success: false, error: err.message });
        return;
      }
      console.error('[cuenta-cobro] ' + nombre + ':', sinDatos(err));
      res.status(500).json({ success: false, error: 'no se pudo guardar' });
    }
  };

const invalido = (res: Response, details: unknown): void => {
  res.status(400).json({ success: false, error: 'datos inválidos', details });
};

const sello = (comercio_id: string, accion: string) => ({ tipo: 'comercio.cuenta_cobro', payload: { comercio_id, accion } });

const comoSeVe = (c: CuentaFila) => ({
  tipo: c.tipo,
  valor: c.valor,
  enlace_pago: c.enlace_pago,
  estado: c.estado,
  comprobada_en: c.estado === 'comprobada' ? c.comprobada_en : null,
  visible_desde: c.visible_desde,
});

// GET /api/comercios/:id/cuenta-cobro — la que vale y, si hay, el cambio que espera.
router.get(
  '/:id/cuenta-cobro',
  requireJwt,
  ruta('ver', async (req, res) => {
    const titular = await miTitularidad(prisma, req.params.id, yo(res));
    const [nueva, anterior] = await cuentasVivas(prisma, titular.id);
    const ultima = await prisma.comercio_cuentas_cobro.findFirst({
      where: { titular_id: titular.id },
      orderBy: [{ creada_en: 'desc' }, { id: 'desc' }],
      select: { estado: true },
    });
    const cambia = nueva !== undefined && enEspera(nueva);
    const vigente = cambia ? anterior : nueva;
    res.json({
      success: true,
      data: {
        cuenta: vigente === undefined ? null : comoSeVe(vigente),
        cambio: cambia ? comoSeVe(nueva) : null,
        /** Si alguien que compra la ve hoy. */
        se_muestra: seMuestra(nueva),
        /** Cómo terminó la última que se cargó: no_coincide, frenada o quitada. */
        ultima: ultima?.estado ?? null,
      },
    });
  }),
);

// PUT /api/comercios/:id/cuenta-cobro — cargarla o cambiarla.
router.put(
  '/:id/cuenta-cobro',
  requireJwt,
  ruta('cargar', async (req, res) => {
    const { id } = req.params;
    const usuario = yo(res);
    const pedido = CuentaCobroSchema.safeParse(req.body);
    if (!pedido.success) {
      // Sin los detalles completos: el de `valor` no repite lo que se escribió.
      invalido(res, pedido.error.issues.map(({ path, message }) => ({ path, message })));
      return;
    }
    const { tipo, valor, enlace_pago, codigo } = pedido.data;
    await miTitularidad(prisma, id, usuario);
    if (await pasoElLimite(res, 'cuenta-cobro:' + usuario, 10, 86_400)) return;
    if (!(await conCodigo(res, codigo))) return;
    let cambio = false;
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelComercio(tx, id);
        const titular = await miTitularidad(tx, id, usuario);
        // Quitarla y cargar otra también es un cambio: así no se saltean las 24 horas.
        cambio = (await tx.comercio_cuentas_cobro.count({ where: { titular_id: titular.id, comprobada_en: { not: null } } })) > 0;
        const vivas = await cuentasVivas(tx, titular.id);
        // Queda solo la que valía, por si se frena; un cambio anterior sin terminar se reemplaza.
        const vigente = vivas.find((c) => !enEspera(c));
        await tx.comercio_cuentas_cobro.updateMany({
          where: { id: { in: vivas.filter((c) => c !== vigente).map((c) => c.id) } },
          data: sinDato('quitada'),
        });
        const cuenta = await tx.comercio_cuentas_cobro.create({
          data: {
            activo_id: id,
            titular_id: titular.id,
            tipo,
            valor,
            enlace_pago: enlace_pago ?? null,
            creada_en: new Date(),
            visible_desde: cambio ? new Date(Date.now() + ESPERA_MS) : null,
          },
        });
        // Reemplazar una sin comprobar no espera, porque nadie la vio, pero se avisa igual.
        if (cambio || vivas.length > 0) {
          await avisar(tx, { para: [usuario], clase: 'cuenta_cambiada', objeto: { tipo: 'comercio', id }, hecho: cuenta.id });
        }
        return cuenta as CuentaFila;
      },
      sello: () => sello(id, cambio ? 'cambiada' : 'cargada'),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.status(201).json({ success: true, data: { estado: r.fila.estado, visible_desde: r.fila.visible_desde } });
  }),
);

// POST /api/comercios/:id/cuenta-cobro/frenar — vuelve la de antes.
router.post(
  '/:id/cuenta-cobro/frenar',
  requireJwt,
  ruta('frenar', async (req, res) => {
    const { id } = req.params;
    const usuario = yo(res);
    const pedido = FrenarCuentaSchema.safeParse(req.body);
    if (!pedido.success) {
      invalido(res, pedido.error.issues);
      return;
    }
    const { no_fui_yo } = pedido.data;
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelComercio(tx, id);
        const titular = await miTitularidad(tx, id, usuario);
        const [nueva] = await cuentasVivas(tx, titular.id);
        if (nueva === undefined || !enEspera(nueva)) throw new Rechazo(409, 'no hay un cambio en espera');
        await tx.comercio_cuentas_cobro.update({ where: { id: nueva.id }, data: sinDato('frenada') });
        if (no_fui_yo) await tx.usuarios.update({ where: { id: usuario }, data: { session_epoch: { increment: 1 } } });
        return nueva.id;
      },
      sello: () => sello(id, no_fui_yo ? 'frenada' : 'cancelada'),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    if (no_fui_yo) {
      // Ya no sirven por session_epoch: si esto falla, el freno vale igual.
      await cerrarTodas(res, usuario).catch((err: unknown) => console.error('[cuenta-cobro] cerrar sesiones:', sinDatos(err)));
    }
    res.json({ success: true, data: { frenada: true, sesiones_cerradas: no_fui_yo } });
  }),
);

// DELETE /api/comercios/:id/cuenta-cobro — dejar de cobrar por acá.
router.delete(
  '/:id/cuenta-cobro',
  requireJwt,
  ruta('quitar', async (req, res) => {
    const { id } = req.params;
    const usuario = yo(res);
    const pedido = QuitarCuentaSchema.safeParse(req.body);
    if (!pedido.success) {
      invalido(res, pedido.error.issues);
      return;
    }
    const titular = await miTitularidad(prisma, id, usuario);
    if ((await cuentasVivas(prisma, titular.id)).length === 0) throw new Rechazo(409, 'no hay ninguna cuenta cargada');
    if (!(await conCodigo(res, pedido.data.codigo))) return;
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelComercio(tx, id);
        const vivas = await cuentasVivas(tx, (await miTitularidad(tx, id, usuario)).id);
        if (vivas.length === 0) throw new Rechazo(409, 'no hay ninguna cuenta cargada');
        await tx.comercio_cuentas_cobro.updateMany({ where: { id: { in: vivas.map((c) => c.id) } }, data: sinDato('quitada') });
        await avisar(tx, { para: [usuario], clase: 'cuenta_cambiada', objeto: { tipo: 'comercio', id }, hecho: vivas[0].id + ':quitada' });
        return vivas[0].id;
      },
      sello: () => sello(id, 'quitada'),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { cuenta: null } });
  }),
);

export default router;
