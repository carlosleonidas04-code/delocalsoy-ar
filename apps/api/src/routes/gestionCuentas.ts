import { Router, type Request, type Response } from 'express';
import { hayCorreo } from '@delocalsoy/correo';
import {
  AvisarRecuperacionSchema,
  CerrarRecuperacionSchema,
  ConfirmarRecuperacionSchema,
  SacarSegundoPasoSchema,
  type RecuperacionAbierta,
  type RecuperacionEnLista,
  type TipoDeCuenta,
} from '@delocalsoy/contracts';
import { prisma } from '@delocalsoy/db';
import { detectaPII } from '../lib/anti-pii.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { conCodigo } from '../lib/conCodigo.js';
import { pedirCorreo, tomarCuenta } from '../lib/correos.js';
import { permisoParaActivar } from '../lib/segundoPaso.js';
import { sinDatos } from '../lib/titular.js';
import { Rechazo, registrar, type Tx } from '../nucleo/index.js';

/**
 * «Recuperar una cuenta» (8.1, `rol-cuenta`): sacarle el segundo paso a quien
 * perdió el teléfono y los códigos. La contraseña no se ve ni se cambia acá.
 * La espera de 24 horas y la otra persona las exige el servidor.
 */
const router: Router = Router();
const ESPERA_MS = 24 * 3_600_000;
const VISTO_MS = 30 * 86_400_000;

interface Fila {
  id: string;
  usuario_id: string;
  estado: string;
  pedida_en: Date;
  ok_correo: boolean;
  ok_persona: boolean;
  comprobada_por: string | null;
  aviso_salio_en: Date | null;
  confirmada_por: string | null;
  cerrada_en: Date | null;
  usuario: { email: string; rol: string; display_name: string | null; _count: { comercios_reclamados: number } };
}
const CON_CUENTA = { usuario: { select: { email: true, rol: true, display_name: true, _count: { select: { comercios_reclamados: { where: { estado: 'comprobado' } } } } } } };

const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;
const cambio = (): Rechazo => new Rechazo(409, 'el pedido cambió: volvé a abrirlo');

/** Se mira cada vez: entre el pedido y el final la cuenta pudo empezar a moderar o a vender. */
const tipoDe = ({ usuario: u }: Fila): TipoDeCuenta => (u.rol === 'moderador' || u.rol === 'admin' ? 'modera' : u._count.comercios_reclamados > 0 ? 'vende' : 'vecino');
/** De un vecino hay solo el correo. Con lo demás, además hay que verse: el teléfono de un comercio lo cambia quien entra a la cuenta, así que no prueba quién es. */
const alcanza = (tipo: TipoDeCuenta, ok: { ok_correo: boolean; ok_persona: boolean }): boolean => ok.ok_correo && (tipo === 'vecino' || ok.ok_persona);
const faltaOtra = (f: Fila): boolean => tipoDe(f) === 'modera' && f.confirmada_por === null;

const enLista = (f: Fila, quien: string): RecuperacionEnLista => ({
  id: f.id,
  tipo: tipoDe(f),
  nombre: f.usuario.display_name,
  estado: f.estado as RecuperacionEnLista['estado'],
  pedida_en: f.pedida_en.toISOString(),
  aviso_salio_en: f.aviso_salio_en?.toISOString() ?? null,
  se_puede_desde: f.aviso_salio_en === null ? null : new Date(f.aviso_salio_en.getTime() + ESPERA_MS).toISOString(),
  falta_otra: faltaOtra(f),
  propia: f.usuario_id === quien,
});

const ruta =
  (nombre: string, atender: (req: Request, res: Response) => Promise<void>) =>
  async (req: Request, res: Response): Promise<void> => {
    try {
      // La base no admite ese carácter.
      if (String(req.params.id ?? '').includes('\0')) throw new Rechazo(404, 'pedido no encontrado');
      await atender(req, res);
    } catch (err) {
      if (err instanceof Rechazo) {
        res.status(err.status).json({ success: false, error: err.message });
        return;
      }
      console.error(`[gestion] cuentas, ${nombre}:`, sinDatos(err));
      res.status(500).json({ success: false, error: 'fallo al recuperar una cuenta' });
    }
  };
const invalido = (res: Response): void => {
  res.status(400).json({ success: false, error: 'datos inválidos' });
};

/** Si el aviso no salió en un día, el worker lo descarta: se puede mandar de nuevo. */
const avisoPerdido = async (base: Tx, f: Fila): Promise<boolean> =>
  f.estado === 'avisada' && f.aviso_salio_en === null && (await base.correos.count({ where: { usuario_id: f.usuario_id, clase: 'no_fui_yo', mandado_en: null } })) === 0;

/** Uno a la vez por cuenta, y nunca la propia. */
async function abierta(tx: Tx, id: string, quien: string): Promise<Fila> {
  const { usuario_id } = ((await tx.recuperaciones.findUnique({ where: { id }, select: { usuario_id: true } })) ?? {}) as { usuario_id?: string };
  if (usuario_id === undefined) throw new Rechazo(404, 'pedido no encontrado');
  if (usuario_id === quien) throw new Rechazo(403, 'tu propia cuenta la tiene que recuperar otra persona');
  await tomarCuenta(tx, usuario_id);
  const fila = (await tx.recuperaciones.findUnique({ where: { id }, include: CON_CUENTA })) as Fila | null;
  if (fila === null || fila.cerrada_en !== null) throw cambio();
  return fila;
}

// GET /api/gestion/cuentas — los pedidos abiertos y los que la persona canceló en el último mes, sin su correo.
router.get(
  '/',
  requireJwt,
  requireRole('admin'),
  ruta('lista', async (_req, res) => {
    const filas = (await prisma.recuperaciones.findMany({
      where: { OR: [{ cerrada_en: null }, { estado: 'no_fui_yo', cerrada_en: { gt: new Date(Date.now() - VISTO_MS) } }] },
      include: CON_CUENTA,
      orderBy: [{ pedida_en: 'asc' }, { id: 'asc' }],
      take: 100,
    })) as Fila[];
    res.json({ success: true, data: filas.map((f) => enLista(f, yo(res))) });
  }),
);

// GET /api/gestion/cuentas/:id — con el correo de la cuenta: se anota antes de mostrarlo.
router.get(
  '/:id',
  requireJwt,
  requireRole('admin'),
  ruta('ver', async (req, res) => {
    const f = (await prisma.recuperaciones.findUnique({ where: { id: req.params.id }, include: CON_CUENTA })) as Fila | null;
    if (f === null || (f.cerrada_en !== null && f.estado !== 'no_fui_yo')) throw new Rechazo(404, 'pedido no encontrado');
    await prisma.accesos_a_datos.create({ data: { usuario_id: yo(res), objeto_tipo: 'recuperacion', objeto_id: f.id, campos: ['correo'] } });
    const data: RecuperacionAbierta = {
      ...enLista(f, yo(res)),
      correo: f.usuario.email,
      ok_correo: f.ok_correo,
      ok_persona: f.ok_persona,
      la_comprobe: f.comprobada_por === yo(res),
      aviso_perdido: await avisoPerdido(prisma, f),
      cerrada: f.cerrada_en !== null,
    };
    res.json({ success: true, data });
  }),
);

// POST /api/gestion/cuentas/:id/avisar — ya se comprobó quién es: sale el aviso y empiezan las 24 horas.
router.post(
  '/:id/avisar',
  requireJwt,
  requireRole('admin'),
  ruta('avisar', async (req, res) => {
    const pedido = AvisarRecuperacionSchema.safeParse(req.body ?? {});
    if (!pedido.success) return invalido(res);
    // Sin aviso no hay espera que valga.
    if (!hayCorreo()) throw new Rechazo(503, 'todavía no se pueden mandar correos');
    const ok = { ok_correo: pedido.data.correo, ok_persona: pedido.data.persona };
    await prisma.$transaction(async (tx: Tx) => {
      const f = await abierta(tx, req.params.id, yo(res));
      if (f.estado !== 'pedida' && !(await avisoPerdido(tx, f))) throw cambio();
      if (!alcanza(tipoDe(f), ok)) throw new Rechazo(422, 'todavía no alcanza para comprobarlo');
      await tx.recuperaciones.update({ where: { id: f.id }, data: { ...ok, estado: 'avisada', comprobada_por: yo(res), confirmada_por: null } });
      await pedirCorreo(tx, 'no_fui_yo', f.usuario.email, f.usuario_id);
    });
    res.status(202).json({ success: true, data: { avisado: true } });
  }),
);

// POST /api/gestion/cuentas/:id/confirmar — la otra persona del equipo, desde su cuenta.
router.post(
  '/:id/confirmar',
  requireJwt,
  requireRole('admin'),
  ruta('confirmar', async (req, res) => {
    if (!ConfirmarRecuperacionSchema.safeParse(req.body ?? {}).success) return invalido(res);
    await prisma.$transaction(async (tx: Tx) => {
      const f = await abierta(tx, req.params.id, yo(res));
      if (f.estado !== 'avisada' || !faltaOtra(f)) throw cambio();
      if (f.comprobada_por === yo(res)) throw new Rechazo(403, 'lo tiene que confirmar otra persona del equipo');
      await tx.recuperaciones.update({ where: { id: f.id }, data: { confirmada_por: yo(res) } });
    });
    res.json({ success: true, data: { confirmado: true } });
  }),
);

// POST /api/gestion/cuentas/:id/sacar — con el código de quien lo hace.
router.post(
  '/:id/sacar',
  requireJwt,
  requireRole('admin'),
  ruta('sacar', async (req, res) => {
    const pedido = SacarSegundoPasoSchema.safeParse(req.body ?? {});
    if (!pedido.success) return invalido(res);
    const listo = (f: Fila): void => {
      if (f.estado !== 'avisada') throw cambio();
      if (f.aviso_salio_en === null || f.aviso_salio_en.getTime() + ESPERA_MS > Date.now()) throw new Rechazo(409, 'todavía no pasaron las 24 horas');
      if (!alcanza(tipoDe(f), f)) throw new Rechazo(422, 'todavía no alcanza para comprobarlo');
      if (faltaOtra(f)) throw new Rechazo(409, 'falta que lo confirme otra persona del equipo');
    };
    // Antes de gastar el código.
    await prisma.$transaction(async (tx: Tx) => listo(await abierta(tx, req.params.id, yo(res))));
    if (!(await conCodigo(res, pedido.data.codigo))) return;
    const hecho = await registrar({
      escribir: async (tx) => {
        const f = await abierta(tx, req.params.id, yo(res));
        listo(f);
        await tx.segundo_paso.deleteMany({ where: { usuario_id: f.usuario_id } });
        await tx.sesiones.deleteMany({ where: { usuario_id: f.usuario_id } });
        await tx.recuperaciones.update({ where: { id: f.id }, data: { estado: 'sacada', cerrada_en: new Date() } });
        if (hayCorreo()) await pedirCorreo(tx, 'aviso_sin_segundo_paso', f.usuario.email, f.usuario_id);
        const { session_epoch } = (await tx.usuarios.update({ where: { id: f.usuario_id }, data: { session_epoch: { increment: 1 } } })) as { session_epoch: number };
        return { tipo: tipoDe(f), rol: f.usuario.rol, usuario: f.usuario_id, session_epoch };
      },
      sello: ({ rol }) => ({ tipo: 'system.segundo_paso', payload: { rol, accion: 'quitado_por_el_equipo' } }),
    });
    if (hecho.estado === 'duplicado') throw new Error('sello duplicado');
    const { tipo, usuario, session_epoch } = hecho.fila;
    // Quien modera lo necesita para activarlo de nuevo. Se muestra una sola vez.
    res.set('Cache-Control', 'no-store').json({ success: true, data: { tipo, codigo: tipo === 'modera' ? permisoParaActivar(usuario, session_epoch) : null } });
  }),
);

// POST /api/gestion/cuentas/:id/cerrar — no se pudo comprobar. A la persona no se le dice qué falló.
router.post(
  '/:id/cerrar',
  requireJwt,
  requireRole('admin'),
  ruta('cerrar', async (req, res) => {
    const pedido = CerrarRecuperacionSchema.safeParse(req.body ?? {});
    if (!pedido.success) return invalido(res);
    if (detectaPII(pedido.data.motivo) !== null) throw new Rechazo(422, 'el motivo tiene datos de una persona: escribilo sin eso');
    await prisma.$transaction(async (tx: Tx) => {
      const f = await abierta(tx, req.params.id, yo(res));
      await tx.correos.deleteMany({ where: { usuario_id: f.usuario_id, clase: 'no_fui_yo' } });
      await tx.recuperaciones.update({ where: { id: f.id }, data: { estado: 'cerrada', cerrada_en: new Date(), motivo: pedido.data.motivo } });
      if (hayCorreo()) await pedirCorreo(tx, 'aviso_no_comprobado', f.usuario.email, f.usuario_id);
    });
    res.json({ success: true, data: { cerrado: true } });
  }),
);

export default router;
