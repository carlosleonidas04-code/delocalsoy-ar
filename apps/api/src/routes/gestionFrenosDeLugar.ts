import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import { DeQueLugarSchema, FrenarLugarSchema, MirarloDespuesSchema, SacarFrenoDeLugarSchema } from '@delocalsoy/contracts';
import { requireJwt, requireRole } from '../lib/auth.js';
import { conCodigo } from '../lib/conCodigo.js';
import { loQueNoSeManda } from '../lib/controlOferta.js';
import { responderQueCambio } from '../lib/decision.js';
import { avisarEnElLugar, cuandoSeMira, losFrenos, loQueSeLee, losQueSiguen, quienesVendenEn, type Donde, type FrenoDeLugar } from '../lib/frenosDeLugar.js';
import { Rechazo, registrar, turno, type Sello } from '../nucleo/index.js';

/**
 * Frenar los pedidos de un lugar (5.13, parte C). Solo administración, y con el
 * código de la aplicación para ponerlo y para sacarlo. Nunca se saca solo.
 */
const router: Router = Router();
const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;

type FilaDeFreno = Omit<FrenoDeLugar, 'nombre'>;

class Cambio extends Error {}

const ruta =
  (nombre: string, atender: (req: Request, res: Response) => Promise<void>) =>
  async (req: Request, res: Response): Promise<void> => {
    res.set('Cache-Control', 'no-store');
    try {
      await atender(req, res);
    } catch (err) {
      if (err instanceof Cambio) {
        responderQueCambio(res);
        return;
      }
      if (err instanceof Rechazo) {
        res.status(err.status).json({ success: false, error: err.message });
        return;
      }
      console.error('[frenos-de-lugar] ' + nombre + ':', err instanceof Error ? err.name : 'error');
      res.status(500).json({ success: false, error: 'fallo con los frenos' });
    }
  };
const invalido = (res: Response, issues: Array<{ path: PropertyKey[]; message: string }>): void => {
  res.status(400).json({ success: false, error: 'datos inválidos', details: issues.map(({ path, message }) => ({ path, message })) });
};

/** Público: el lugar tiene derecho a saberlo. El motivo escrito no va: un sello no se borra. */
const sello = (f: Pick<FrenoDeLugar, 'alcance' | 'clave' | 'causa'>, accion: 'puesto' | 'pospuesto' | 'sacado'): Sello => ({
  tipo: 'mercado.freno_lugar',
  payload: { alcance: f.alcance, clave: f.clave, causa: f.causa, accion },
});

/** El nombre del lugar, o null si no existe. */
async function nombreDe({ alcance, clave }: Donde): Promise<string | null> {
  if (alcance === 'todo') return '';
  if (alcance === 'departamento') return (await prisma.nodos.findUnique({ where: { key: clave }, select: { nombre: true } }))?.nombre ?? null;
  return (await prisma.subnodos.findUnique({ where: { key: clave }, select: { label: true } }))?.label ?? null;
}

const puesto = async (id: string): Promise<void> => {
  if ((await prisma.frenos_pedidos.count({ where: { id, alcance: { not: 'comercio' } } })) === 0) throw new Rechazo(404, 'freno no encontrado');
};
/** Uno a la vez: a quién se le avisa depende de los otros frenos. */
const TURNO = 'frenos-de-lugar';

// GET /api/gestion/frenos?lugar= — los puestos, los de los últimos 90 días y, para el lugar elegido, dónde se puede frenar.
router.get(
  '/',
  requireJwt,
  requireRole('admin'),
  ruta('lista', async (req, res) => {
    const consulta = DeQueLugarSchema.safeParse(req.query);
    if (!consulta.success) return invalido(res, consulta.error.issues);
    const { lugar } = consulta.data;
    const subnodo = (await prisma.subnodos.findUnique({ where: { key: lugar }, select: { nodo_key: true } })) as { nodo_key: string } | null;
    const opciones: Donde[] = [
      ...(subnodo === null ? [] : [{ alcance: 'lugar' as const, clave: lugar }]),
      { alcance: 'departamento', clave: subnodo?.nodo_key ?? lugar },
      { alcance: 'todo', clave: 'todo' },
    ];
    const conCuantos = async (d: Donde) => ({ alcance: d.alcance, clave: d.clave, comercios: (await quienesVendenEn(prisma, d)).length });
    const donde = await Promise.all(opciones.map(async (o) => ({ ...(await conCuantos(o)), lugar: await nombreDe(o) })));
    if (donde.some((d) => d.lugar === null)) throw new Rechazo(404, 'lugar no encontrado');
    const frenos = await losFrenos(prisma);
    res.json({
      success: true,
      data: {
        donde,
        puestos: await Promise.all(
          frenos.filter((f) => f.sacado_en === null).map(async (f) => ({ id: f.id, ...loQueSeLee(f), comercios: (await conCuantos(f)).comercios })),
        ),
        sacados: frenos.filter((f) => f.sacado_en !== null).map((f) => ({ id: f.id, ...loQueSeLee(f), hasta: f.sacado_en })),
      },
    });
  }),
);

// POST /api/gestion/frenos
router.post(
  '/',
  requireJwt,
  requireRole('admin'),
  ruta('poner', async (req, res) => {
    const pedido = FrenarLugarSchema.safeParse(req.body);
    if (!pedido.success) return invalido(res, pedido.error.issues);
    const { alcance, clave, causa, motivo = null, revisar, codigo } = pedido.data;
    const que = motivo === null ? null : loQueNoSeManda(motivo);
    if (que !== null) {
      res.status(400).json({ success: false, codigo: 'texto', error: 'el motivo tiene ' + que + ': escribilo sin eso' });
      return;
    }
    if ((await nombreDe({ alcance, clave })) === null) throw new Rechazo(404, 'lugar no encontrado');
    if ((await prisma.frenos_pedidos.count({ where: { alcance, clave, sacado_en: null } })) > 0) throw new Cambio();
    if (!(await conCodigo(res, codigo))) return;
    const r = await registrar({
      escribir: async (tx) => {
        await turno(tx, TURNO);
        const freno = (await tx.frenos_pedidos.create({
          data: { alcance, clave, causa, motivo, puesto_por: yo(res), revisar_en: cuandoSeMira(revisar) },
        })) as FilaDeFreno;
        return { freno, avisados: await avisarEnElLugar(tx, freno, 'lugar_frenado') };
      },
      sello: ({ freno }) => sello(freno, 'puesto'),
    });
    // Otra persona lo frenó recién.
    if (r.estado === 'duplicado') throw new Cambio();
    res.status(201).json({ success: true, data: { id: r.fila.freno.id, avisados: r.fila.avisados } });
  }),
);

// PATCH /api/gestion/frenos/:id — cuándo se mira de nuevo.
router.patch(
  '/:id',
  requireJwt,
  requireRole('admin'),
  ruta('posponer', async (req, res) => {
    const pedido = MirarloDespuesSchema.safeParse(req.body);
    if (!pedido.success) return invalido(res, pedido.error.issues);
    const { id } = req.params;
    await puesto(id);
    const r = await registrar({
      escribir: async (tx) => {
        const { count } = await tx.frenos_pedidos.updateMany({
          where: { id, sacado_en: null },
          data: { revisar_en: cuandoSeMira(pedido.data.revisar), recordatorios: 0 },
        });
        if (count === 0) throw new Cambio();
        return (await tx.frenos_pedidos.findUniqueOrThrow({ where: { id } })) as FilaDeFreno;
      },
      sello: (f) => sello(f, 'pospuesto'),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { id, revisar_en: r.fila.revisar_en } });
  }),
);

// DELETE /api/gestion/frenos/:id
router.delete(
  '/:id',
  requireJwt,
  requireRole('admin'),
  ruta('sacar', async (req, res) => {
    const pedido = SacarFrenoDeLugarSchema.safeParse(req.body);
    if (!pedido.success) return invalido(res, pedido.error.issues);
    const { id } = req.params;
    await puesto(id);
    if ((await prisma.frenos_pedidos.count({ where: { id, sacado_en: null } })) === 0) throw new Cambio();
    if (!(await conCodigo(res, pedido.data.codigo))) return;
    const r = await registrar({
      escribir: async (tx) => {
        await turno(tx, TURNO);
        const { count } = await tx.frenos_pedidos.updateMany({ where: { id, sacado_en: null }, data: { sacado_en: new Date(), sacado_por: yo(res) } });
        if (count === 0) throw new Cambio();
        const freno = (await tx.frenos_pedidos.findUniqueOrThrow({ where: { id } })) as FilaDeFreno;
        return { freno, avisados: await avisarEnElLugar(tx, freno, 'lugar_sin_freno'), siguen: await losQueSiguen(tx, freno) };
      },
      sello: ({ freno }) => sello(freno, 'sacado'),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    const { freno, avisados, siguen } = r.fila;
    res.json({
      success: true,
      data: {
        id,
        desde: freno.puesto_en,
        hasta: freno.sacado_en,
        avisados,
        siguen: { encima: siguen.encima.map(loQueSeLee), adentro: siguen.adentro.map(loQueSeLee) },
      },
    });
  }),
);

export default router;
