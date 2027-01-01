import express, { Router, type NextFunction, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import { PESO_DE_FOTO, QueSeVeSchema, USOS_DE_FOTO, type EstadoDeFoto } from '@delocalsoy/contracts';
import { elDeposito, MEDIDAS, nombreDe, type Medida } from '@delocalsoy/fotos';
import { esGestion, requireJwt, type UsuarioJWT } from '../lib/auth.js';
import { loQueNoSeGuarda } from '../lib/controlOferta.js';
import { guardarFoto } from '../lib/guardarFoto.js';
import { puedeVerLaDeUnMural, seVeLaFoto, VISTA_DE_LA_FOTO, type MuralDeLaFoto } from '../lib/murales.js';
import { pasoElLimite } from '../lib/rate-limit.js';
import { esTitular, miTitularidad, turnoDelComercio } from '../lib/titular.js';
import { Rechazo, type Tx } from '../nucleo/index.js';

/**
 * Las fotos (5.9, parte A). Subir una la deja suelta: no se ve hasta que se pone
 * en una oferta, y a las 24 horas se borra. Cada foto sale por acá; el depósito
 * no se ve desde afuera. Sin sello: una foto suelta todavía no es nada público.
 */
const router: Router = Router();
const OFERTA = USOS_DE_FOTO.oferta;

const ruta =
  (nombre: string, atender: (req: Request, res: Response) => Promise<void>) =>
  async (req: Request, res: Response): Promise<void> => {
    try {
      await atender(req, res);
    } catch (err) {
      if (err instanceof Rechazo) {
        res.status(err.status).json({ success: false, error: err.message });
        return;
      }
      console.error('[fotos] ' + nombre + ':', err instanceof Error ? err.name : 'error');
      res.status(500).json({ success: false, error: 'fallo con la foto' });
    }
  };
/** Lo que no tiene forma de `id` no se le pregunta a la base. */
const ID = /^[0-9a-f-]{36}$/;
const yo = (res: Response): string => (res.locals.usuario as UsuarioJWT).id;

const muchasSueltas = async (tx: Pick<Tx, 'fotos'>, activoId: string): Promise<void> => {
  if ((await tx.fotos.count({ where: { activo_id: activoId, uso: 'oferta', estado: 'suelta' } })) >= OFERTA.sueltas)
    throw new Rechazo(409, 'hay demasiadas fotos sin poner en una oferta: usalas o sacalas');
};

// POST /api/comercios/:id/fotos — la foto va sola, como cuerpo del pedido.
router.post(
  '/comercios/:id/fotos',
  requireJwt,
  // Antes de recibir nada pesado se mira quién es y si hay dónde guardarla.
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await ruta('permiso', async () => {
      res.set('Cache-Control', 'no-store');
      if (elDeposito() === null) throw new Rechazo(503, 'por ahora no se pueden subir fotos');
      await miTitularidad(prisma, req.params.id, yo(res));
      await muchasSueltas(prisma, req.params.id);
      if (await pasoElLimite(res, 'fotos:' + req.params.id, OFERTA.porDia, 86_400)) return;
      next();
    })(req, res);
  },
  // Una foto ya viene comprimida: lo que llegue comprimido otra vez no se abre (415).
  express.raw({ type: () => true, limit: PESO_DE_FOTO, inflate: false }),
  ruta('subir', async (req, res) => {
    const activo_id = req.params.id;
    const suTurno = async (tx: Tx): Promise<void> => {
      await turnoDelComercio(tx, activo_id);
      await miTitularidad(tx, activo_id, yo(res));
    };
    // Si mientras tanto dejó de ser titular, queda para borrar.
    await guardarFoto(req, res, {
      deQuien: { uso: 'oferta', activo_id },
      antes: async (tx) => {
        await suTurno(tx);
        await muchasSueltas(tx, activo_id);
      },
      despues: suTurno,
    });
  }),
);

/** La foto de un comercio propio; la de otro, para esta cuenta, no está. */
async function laMia(tx: Tx, id: string, usuarioId: string): Promise<void> {
  if (!ID.test(id)) throw new Rechazo(404, 'foto no encontrada');
  const foto = (await tx.fotos.findFirst({ where: { id, estado: { not: 'borrada' } }, select: { activo_id: true } })) as { activo_id: string | null } | null;
  if (foto === null || foto.activo_id === null) throw new Rechazo(404, 'foto no encontrada');
  await turnoDelComercio(tx, foto.activo_id);
  if ((await tx.comercio_titulares.count({ where: { activo_id: foto.activo_id, usuario_id: usuarioId, estado: 'comprobado' } })) === 0)
    throw new Rechazo(404, 'foto no encontrada');
}

// PATCH /api/fotos/:id — qué se ve en ella.
router.patch(
  '/fotos/:id',
  requireJwt,
  ruta('contar', async (req, res) => {
    const pedido = QueSeVeSchema.safeParse(req.body);
    if (!pedido.success) throw new Rechazo(400, 'contá qué se ve, en 3 a 200 letras');
    const que = loQueNoSeGuarda([pedido.data.que_se_ve]);
    if (que !== null) {
      res.status(400).json({ success: false, codigo: 'texto', error: 'lo que contaste tiene ' + que + ': escribilo sin eso' });
      return;
    }
    const { id } = req.params;
    await prisma.$transaction(async (tx: Tx) => {
      await laMia(tx, id, yo(res));
      // Quien decide tiene que leer lo mismo que se avisó.
      const { count } = await tx.fotos.updateMany({ where: { id, estado: { in: ['suelta', 'en_revision', 'puesta'] } }, data: pedido.data });
      if (count === 0) throw new Rechazo(409, 'esta foto está oculta por un aviso: no se puede cambiar hasta que se decida');
    });
    res.json({ success: true, data: { id, ...pedido.data } });
  }),
);

// DELETE /api/fotos/:id — deja de verse en el momento; el archivo lo borra el worker.
router.delete(
  '/fotos/:id',
  requireJwt,
  ruta('sacar', async (req, res) => {
    const { id } = req.params;
    await prisma.$transaction(async (tx: Tx) => {
      await laMia(tx, id, yo(res));
      // Con una decisión pendiente no se borra: es lo que hay que mirar.
      const { count } = await tx.fotos.updateMany({ where: { id, estado: { in: ['suelta', 'en_revision', 'puesta'] } }, data: { estado: 'borrada', borrar_en: new Date() } });
      if (count === 0) throw new Rechazo(409, 'esta foto está oculta por un aviso: no se puede sacar hasta que se decida');
    });
    res.json({ success: true, data: { id } });
  }),
);

type FotoAVer = {
  uso: keyof typeof USOS_DE_FOTO;
  estado: EstadoDeFoto;
  activo_id: string | null;
  activo: { estado: string; visibilidad: string } | null;
  producto: { estado: string } | null;
  usuario_id: string | null;
  reclamo_id: string | null;
  mural: MuralDeLaFoto | null;
};
/** Con la oferta retirada o el comercio sacado, su foto tampoco se ve. La de un mural, solo con el sí de su artista (3.10). */
const laVeCualquiera = (f: FotoAVer): boolean => {
  if (!USOS_DE_FOTO[f.uso].publica || f.estado !== 'puesta') return false;
  if (f.uso === 'mural') return f.mural !== null && seVeLaFoto(f.mural);
  return f.producto?.estado === 'aprobado' && f.activo?.estado === 'aprobado' && f.activo.visibilidad === 'public';
};

// GET /api/fotos/:id/:medida — sin cuenta. Con una, quien la subió ve la suya antes de ponerla.
router.get(
  '/fotos/:id/:medida',
  (req: Request, res: Response, next: NextFunction): void => {
    if (req.headers.authorization === undefined) next();
    else requireJwt(req, res, next);
  },
  ruta('ver', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const medida = MEDIDAS.find((m) => String(m) === req.params.medida) as Medida | undefined;
    const noEsta = new Rechazo(404, 'foto no encontrada');
    if (!ID.test(req.params.id)) throw noEsta;
    const foto = (await prisma.fotos.findUnique({
      where: { id: req.params.id },
      select: {
        uso: true,
        estado: true,
        activo_id: true,
        activo: { select: { estado: true, visibilidad: true } },
        producto: { select: { estado: true } },
        usuario_id: true,
        reclamo_id: true,
        mural: { select: VISTA_DE_LA_FOTO },
      },
    })) as FotoAVer | null;
    const deposito = elDeposito();
    if (medida === undefined || foto === null || deposito === null) throw noEsta;
    const publica = laVeCualquiera(foto);
    if (!publica) {
      const quien = res.locals.usuario as UsuarioJWT | undefined;
      const puede =
        quien !== undefined &&
        (foto.uso === 'mural' || foto.uso === 'prueba_mural'
          ? await puedeVerLaDeUnMural(quien, foto)
          : (foto.estado === 'en_revision' && esGestion(quien)) ||
          (['suelta', 'en_revision', 'puesta'].includes(foto.estado) && foto.activo_id !== null && (await esTitular(quien.id, foto.activo_id))));
      if (!puede) throw noEsta;
    }
    const datos = await deposito.leer(nombreDe(req.params.id, medida)).catch(() => {
      throw new Rechazo(503, 'por ahora no se puede ver la foto');
    });
    if (datos === null) throw noEsta;
    // La de un mural se deja de ver en el momento en que su artista la saca: no se guarda en ningún lado.
    const seGuarda = publica && foto.uso !== 'mural';
    // Una foto sacada puede tardar hasta una hora en irse de un teléfono que ya la vio.
    res.set({ 'Cache-Control': seGuarda ? 'public, max-age=3600' : 'private, no-store', 'Content-Type': 'image/webp', 'Content-Disposition': 'inline' });
    res.end(datos);
  }),
);

export default router;
