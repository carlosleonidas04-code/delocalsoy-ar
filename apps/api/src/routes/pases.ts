import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import { PasarComercioSchema, RecibirComercioSchema, VerPaseSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { conCodigo } from '../lib/conCodigo.js';
import { pasoElLimite, pasoElLimitePorIp } from '../lib/rate-limit.js';
import {
  ABIERTOS,
  avisarAlTitular,
  cerrarReclamo,
  comercioQueSeVe,
  DIAS_DEL_PASE,
  enDias,
  huellaDePase,
  miTitularidad,
  nuevoPase,
  reflejar,
  segundoPasoActivo,
  sinDatos,
  turnoDelComercio,
  type TitularFila,
} from '../lib/titular.js';
import { Rechazo, registrar, type Tx } from '../nucleo/index.js';

/**
 * Pasar un comercio a otra persona (5.7, parte E; D-MA-32). Quien es titular
 * crea un código; quien lo recibe lo usa con su propia cuenta y abre un reclamo
 * que moderación comprueba como cualquiera. Mientras tanto el comercio no vende.
 */
const router: Router = Router();

const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;

/** Un rechazo que la pantalla distingue por su clave. */
class ConClave extends Rechazo {
  constructor(status: number, readonly codigo: 'pase' | 'segundo_paso' | 'ya_titular' | 'ya_reclamado' | 'en_curso', mensaje: string) {
    super(status, mensaje);
  }
}
/** Una sola respuesta: no se dice si existió. */
const noSirve = () => new ConClave(409, 'pase', 'ese código no sirve: venció, ya se usó, se anuló o está mal escrito');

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
      console.error('[pases] ' + nombre + ':', sinDatos(err));
      res.status(500).json({ success: false, error: 'no se pudo guardar' });
    }
  };

/** Sin los detalles completos: ninguno repite lo que se escribió. */
const invalido = (res: Response, issues: Array<{ path: PropertyKey[]; message: string }>): void => {
  res.status(400).json({ success: false, error: 'datos inválidos', details: issues.map(({ path, message }) => ({ path, message })) });
};

const conLlave = (huella: string | null): string => {
  if (huella === null) throw new Rechazo(503, 'falta TITULARES_KEY: por ahora no se puede pasar un comercio');
  return huella;
};

const enCurso = (base: Pick<Tx, 'comercio_titulares'>, activoId: string): Promise<TitularFila | null> =>
  base.comercio_titulares.findFirst({
    where: { activo_id: activoId, con_codigo: true, estado: { in: ABIERTOS } },
  }) as Promise<TitularFila | null>;

// ── Quien lo pasa ──

// GET /api/comercios/:id/pasar — si hay un código sin usar o un cambio en marcha.
// De quien lo recibe no se dice nada: lo sabe quien se lo pasó.
router.get(
  '/:id/pasar',
  requireJwt,
  ruta('ver', async (req, res) => {
    const { id } = req.params;
    const titular = await miTitularidad(prisma, id, yo(res));
    const pase = await prisma.comercio_pases.findFirst({ where: { titular_id: titular.id, vence_en: { gt: new Date() } } });
    const cambio = await enCurso(prisma, id);
    res.json({
      success: true,
      data: {
        codigo: pase === null ? null : { vence_en: pase.vence_en },
        en_curso: cambio === null ? null : { desde: cambio.creado_en, a_corregir: cambio.estado === 'a_corregir' },
      },
    });
  }),
);

// POST /api/comercios/:id/pasar — crea el código. Es la única vez que se ve.
// Con pedidos sin terminar no se puede: esa cuenta la suma el 5.11.
router.post(
  '/:id/pasar',
  requireJwt,
  ruta('crear', async (req, res) => {
    const { id } = req.params;
    const usuario = yo(res);
    const pedido = PasarComercioSchema.safeParse(req.body);
    if (!pedido.success) {
      invalido(res, pedido.error.issues);
      return;
    }
    await miTitularidad(prisma, id, usuario);
    const siHayUno = async (base: Pick<Tx, 'comercio_titulares'>) => {
      if ((await enCurso(base, id)) !== null) throw new ConClave(409, 'en_curso', 'ya hay un cambio de titular en marcha');
    };
    await siHayUno(prisma); // antes de gastar el código de la aplicación
    const codigo = nuevoPase();
    const codigo_huella = conLlave(huellaDePase(codigo));
    if (await pasoElLimite(res, 'pasar:' + usuario, 10, 86_400)) return;
    if (!(await conCodigo(res, pedido.data.codigo))) return;
    const vence_en = enDias(DIAS_DEL_PASE);
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelComercio(tx, id);
        const titular = await miTitularidad(tx, id, usuario);
        await siHayUno(tx);
        const datos = { titular_id: titular.id, codigo_huella, creado_en: new Date(), vence_en };
        return tx.comercio_pases.upsert({ where: { activo_id: id }, create: { activo_id: id, ...datos }, update: datos });
      },
      sello: () => ({ tipo: 'comercio.pase', payload: { comercio_id: id, accion: 'creado' } }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.status(201).json({ success: true, data: { pase: 'PC-' + codigo, vence_en } });
  }),
);

// DELETE /api/comercios/:id/pasar — anula el código o, si ya se usó, corta el
// cambio antes de que se decida. No pide código: deja todo como estaba.
router.delete(
  '/:id/pasar',
  requireJwt,
  ruta('anular', async (req, res) => {
    const { id } = req.params;
    const usuario = yo(res);
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelComercio(tx, id);
        await miTitularidad(tx, id, usuario);
        const cambio = await enCurso(tx, id);
        const { count } = await tx.comercio_pases.deleteMany({ where: { activo_id: id } });
        if (cambio !== null) await cerrarReclamo(tx, cambio, 'no_comprobado', 'Quien es titular decidió no pasar el comercio.');
        else if (count === 0) throw new Rechazo(409, 'no hay ningún código ni cambio en marcha');
        return cambio === null ? 'anulado' : 'cortado';
      },
      sello: (accion) => ({ tipo: 'comercio.pase', payload: { comercio_id: id, accion } }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { accion: r.fila } });
  }),
);

// ── Quien lo recibe ──

/** Probar códigos al azar: 20 por hora y por cuenta, 60 por hora y por conexión. */
const muchosIntentos = async (req: Request, res: Response): Promise<boolean> =>
  (await pasoElLimitePorIp(req, res, 'pase', 60, 3600)) || (await pasoElLimite(res, 'pase:' + yo(res), 20, 3600));

/** El comercio de un código que sirve hoy, para una cuenta que lo puede recibir. */
async function comercioDelPase(base: Pick<Tx, 'comercio_pases' | 'comercio_titulares'>, codigo_huella: string, usuarioId: string) {
  const pase = await base.comercio_pases.findFirst({
    where: { codigo_huella, vence_en: { gt: new Date() }, titular: { estado: 'comprobado' }, activo: comercioQueSeVe },
    include: { activo: { select: { id: true, titulo: true, nodo_key: true, subnodo_key: true } } },
  });
  if (pase === null) throw noSirve();
  const mio = await base.comercio_titulares.findFirst({
    where: { activo_id: pase.activo_id, usuario_id: usuarioId, estado: { in: ['comprobado', ...ABIERTOS] } },
    select: { estado: true },
  });
  if (mio?.estado === 'comprobado') throw new ConClave(409, 'ya_titular', 'ya sos titular de este comercio');
  if (mio !== null) throw new ConClave(409, 'ya_reclamado', 'ya reclamaste este comercio: dejá ese reclamo y volvé a poner el código');
  return pase.activo as { id: string; titulo: string; nodo_key: string; subnodo_key: string | null };
}

// POST /api/comercios/reclamos/ver-codigo — qué comercio es, antes de escribir
// los datos. No gasta el código. Va por POST para que no quede en la dirección.
router.post(
  '/reclamos/ver-codigo',
  requireJwt,
  ruta('ver código', async (req, res) => {
    const pedido = VerPaseSchema.safeParse(req.body);
    if (!pedido.success) {
      invalido(res, pedido.error.issues);
      return;
    }
    if (await muchosIntentos(req, res)) return;
    const comercio = await comercioDelPase(prisma, conLlave(huellaDePase(pedido.data.codigo)), yo(res));
    const lugar =
      comercio.subnodo_key === null
        ? null
        : await prisma.subnodos.findUnique({ where: { key: comercio.subnodo_key }, select: { label: true } });
    res.json({
      success: true,
      data: {
        comercio_id: comercio.id,
        comercio: comercio.titulo,
        nodo_key: comercio.nodo_key,
        lugar: lugar?.label ?? null,
        segundo_paso_activo: await segundoPasoActivo(yo(res)),
      },
    });
  }),
);

// POST /api/comercios/reclamos/con-codigo — gasta el código y abre el reclamo.
router.post(
  '/reclamos/con-codigo',
  requireJwt,
  ruta('recibir', async (req, res) => {
    const usuario = yo(res);
    const pedido = RecibirComercioSchema.safeParse(req.body);
    if (!pedido.success) {
      invalido(res, pedido.error.issues);
      return;
    }
    const { codigo, declaracion_consentimiento: _acepto, ...datos } = pedido.data;
    if (await muchosIntentos(req, res)) return;
    const huella = conLlave(huellaDePase(codigo));
    const { id } = await comercioDelPase(prisma, huella, usuario);
    // Desde acá el comercio deja de vender: que no espere a alguien que no se puede comprobar.
    if (!(await segundoPasoActivo(usuario))) throw new ConClave(409, 'segundo_paso', 'primero activá el segundo paso');
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelComercio(tx, id);
        // Se lee de nuevo con el turno tomado: el código vale una sola vez.
        await comercioDelPase(tx, huella, usuario);
        await tx.comercio_pases.delete({ where: { activo_id: id } });
        const fila = await tx.comercio_titulares.create({
          data: { ...datos, activo_id: id, usuario_id: usuario, metodo: 'cuit', con_codigo: true, por_revisar_desde: new Date() },
        });
        await reflejar(tx, id);
        await avisarAlTitular(tx, fila, 'pase_usado');
        return fila as TitularFila;
      },
      // Que vino con código no se dice: el libro es público.
      sello: (fila) => ({
        tipo: 'comercio.titularidad_reclamada',
        payload: { comercio_id: id, reclamo_id: fila.id, metodo: fila.metodo },
      }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.status(201).json({ success: true, data: { comercio_id: id, estado: r.fila.estado } });
  }),
);

export default router;
