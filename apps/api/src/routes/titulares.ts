import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import { CorreccionReclamoSchema, DatosLegalesSchema, ReclamoTitularSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { VIVAS } from '../lib/cuentaCobro.js';
import { pasoElLimite, pasoElLimitePorIp } from '../lib/rate-limit.js';
import {
  ABIERTOS,
  aLaVista,
  cerrarReclamo,
  comercioQueSeVe,
  cuentaVisible,
  datosCompletos,
  faltaParaPublicar,
  huellaDeExpediente,
  reflejar,
  sinDatos,
  todoComprobado,
  turnoDelComercio,
  whatsappALaVista,
  type TitularFila,
} from '../lib/titular.js';
import { Rechazo, registrar, type Tx } from '../nucleo/index.js';

/**
 * Ser titular de un comercio (5.7, parte A). Los cuatro datos que ve quien
 * compra (D-MA-15) entran con el reclamo y salen por una sola lectura, de a un
 * comercio, cuando moderación los comprobó. Ninguno va en un sello ni en el
 * registro del servidor.
 *
 * A quien no le corresponde, la respuesta es la misma que si no existiera: no
 * se dice si hay otro reclamo ni de quién es el comercio.
 */
const router: Router = Router();

const RECLAMOS_POR_DIA = 5;
const UN_DIA = 86_400;

const noEsta = (res: Response) => res.status(404).json({ success: false, error: 'comercio no encontrado' });
const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;

const seVe = (id: string) => ({ id, ...comercioQueSeVe });

function fallo(res: Response, err: unknown, donde: string): void {
  if (err instanceof Rechazo) {
    res.status(err.status).json({ success: false, error: err.message });
    return;
  }
  console.error('[titulares] ' + donde + ':', sinDatos(err));
  res.status(500).json({ success: false, error: 'no se pudo guardar' });
}

const SIN_LLAVE = 'por ahora no se puede comprobar con el expediente: probá con el CUIT';

/** Se avisa sin frenar: es el correo que va a ver quien compre. */
async function esElDeLaCuenta(usuarioId: string, correo: string | null | undefined): Promise<boolean> {
  if (!correo) return false;
  const cuenta = await prisma.usuarios.findUnique({ where: { id: usuarioId }, select: { email: true } });
  return cuenta?.email.toLowerCase() === correo;
}

/** Cambiar algo comprobado pide volver a mirarlo. */
function porVolverAVer(fila: TitularFila, cambios: Record<string, unknown>): Partial<TitularFila> {
  const cambio = (campo: keyof TitularFila) => cambios[campo] !== undefined && cambios[campo] !== fila[campo];
  const persona = cambio('nombre_legal') || cambio('cuit');
  return {
    ...(persona ? { ok_cuit: null, ok_persona: null, persona_como: null } : {}),
    ...(cambio('expediente_huella') ? { ok_comercio: null } : {}),
  };
}

// POST /api/comercios/:id/reclamos — entra aunque haya otro: el que decide es moderación.
router.post('/:id/reclamos', requireJwt, async (req: Request, res: Response) => {
  const { id } = req.params;
  const usuario = yo(res);
  const pedido = ReclamoTitularSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues });
    return;
  }
  const { expediente, declaracion_consentimiento: _acepto, ...datos } = pedido.data;
  const huella = expediente === undefined ? null : huellaDeExpediente(expediente);
  if (expediente !== undefined && huella === null) {
    res.status(503).json({ success: false, error: SIN_LLAVE });
    return;
  }
  try {
    if ((await prisma.activos.count({ where: seVe(id) })) === 0) {
      noEsta(res);
      return;
    }
    if (await pasoElLimite(res, 'reclamos:' + usuario, RECLAMOS_POR_DIA, UN_DIA)) return;
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelComercio(tx, id);
        const mios = await tx.comercio_titulares.count({
          where: { activo_id: id, usuario_id: usuario, estado: { in: ['comprobado', ...ABIERTOS] } },
        });
        if (mios > 0) throw new Rechazo(409, 'ya pediste figurar como titular de este comercio');
        const fila = await tx.comercio_titulares.create({
          data: { ...datos, activo_id: id, usuario_id: usuario, expediente_huella: huella, por_revisar_desde: new Date() },
        });
        await reflejar(tx, id);
        return fila;
      },
      sello: (fila) => ({
        tipo: 'comercio.titularidad_reclamada',
        payload: { comercio_id: id, reclamo_id: fila.id, metodo: datos.metodo },
      }),
    });
    if (r.estado === 'duplicado') throw new Rechazo(409, 'ya pediste figurar como titular de este comercio');
    res.status(201).json({
      success: true,
      data: {
        reclamo_id: r.fila.id,
        estado: r.fila.estado,
        correo_igual_al_de_la_cuenta: await esElDeLaCuenta(usuario, datos.correo_atencion),
      },
    });
  } catch (err) {
    fallo(res, err, 'reclamar');
  }
});

/** La fila propia en ese estado, con el turno tomado; si no está, 404. */
async function laMia(tx: Tx, activoId: string, usuarioId: string, estados: string[]): Promise<TitularFila> {
  await turnoDelComercio(tx, activoId);
  const fila = await tx.comercio_titulares.findFirst({
    where: { activo_id: activoId, usuario_id: usuarioId, estado: { in: estados } },
  });
  if (fila === null) throw new Rechazo(404, 'comercio no encontrado');
  return fila as TitularFila;
}

// PATCH /api/comercios/:id/reclamos/mio — lo que pidió corregir moderación.
router.patch('/:id/reclamos/mio', requireJwt, async (req: Request, res: Response) => {
  const { id } = req.params;
  const usuario = yo(res);
  const pedido = CorreccionReclamoSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues });
    return;
  }
  const { expediente, ...datos } = pedido.data;
  const huella = expediente === undefined ? undefined : huellaDeExpediente(expediente);
  if (huella === null) {
    res.status(503).json({ success: false, error: SIN_LLAVE });
    return;
  }
  try {
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await laMia(tx, id, usuario, ABIERTOS);
        if (fila.estado !== 'a_corregir') throw new Rechazo(409, 'este reclamo se está revisando: no hay nada que corregir');
        const cambios = { ...datos, ...(huella === undefined ? {} : { expediente_huella: huella, metodo: 'expediente' }) };
        // Un reclamo de antes del 5.7 no los traía: a medias, nadie lo podría comprobar.
        if (!datosCompletos({ ...fila, ...cambios } as TitularFila)) {
          throw new Rechazo(400, 'completá el nombre, el CUIT, el domicilio y el correo');
        }
        await tx.comercio_titulares.update({
          where: { id: fila.id },
          data: {
            ...cambios,
            ...porVolverAVer(fila, cambios),
            // Lo que moderación marcó mal también se mira de nuevo.
            ...(fila.ok_cuit === false ? { ok_cuit: null } : {}),
            ...(fila.ok_comercio === false ? { ok_comercio: null } : {}),
            ...(fila.ok_persona === false ? { ok_persona: null } : {}),
            estado: 'reclamado',
            motivo: null,
            por_revisar_desde: new Date(),
            borrar_en: null,
          },
        });
        return fila;
      },
      sello: (fila) => ({
        tipo: 'comercio.titular_datos',
        payload: { comercio_id: id, reclamo_id: fila.id, accion: 'corregidos' },
      }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({
      success: true,
      data: { estado: 'reclamado', correo_igual_al_de_la_cuenta: await esElDeLaCuenta(usuario, datos.correo_atencion) },
    });
  } catch (err) {
    fallo(res, err, 'corregir');
  }
});

// DELETE /api/comercios/:id/reclamos/mio — desistir.
router.delete('/:id/reclamos/mio', requireJwt, async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await laMia(tx, id, yo(res), ABIERTOS);
        await cerrarReclamo(tx, fila, 'desistido');
        return fila;
      },
      sello: (fila) => ({
        tipo: 'comercio.titularidad_desistida',
        payload: { comercio_id: id, reclamo_id: fila.id, metodo: fila.metodo },
      }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { estado: 'desistido' } });
  } catch (err) {
    fallo(res, err, 'desistir');
  }
});

// PATCH /api/comercios/:id/datos-legales — el titular comprobado. Domicilio,
// correo y Data Fiscal cambian en el momento; con otro nombre o CUIT hay que
// comprobar de nuevo y, mientras tanto, el comercio no vende.
router.patch('/:id/datos-legales', requireJwt, async (req: Request, res: Response) => {
  const { id } = req.params;
  const usuario = yo(res);
  const pedido = DatosLegalesSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues });
    return;
  }
  const datos = pedido.data;
  try {
    let porRevisar = false;
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await laMia(tx, id, usuario, ['comprobado']);
        const despues = { ...fila, ...datos, ...porVolverAVer(fila, datos) } as TitularFila;
        // Lo que se pidió corregir se mira siempre, aunque las tres marcas sigan bien.
        const faltaVer = !todoComprobado(despues) || fila.correccion_pedida || fila.por_revisar_desde !== null;
        porRevisar = datosCompletos(despues) && faltaVer;
        const { ok_cuit, ok_comercio, ok_persona, persona_como } = despues;
        await tx.comercio_titulares.update({
          where: { id: fila.id },
          data: {
            ...datos,
            ok_cuit,
            ok_comercio,
            ok_persona,
            persona_como,
            motivo: null,
            por_revisar_desde: porRevisar ? new Date() : null,
            correccion_pedida: fila.correccion_pedida && !porRevisar,
          },
        });
        // La cuenta se comprobó contra el nombre y el CUIT de antes. Las 24 horas no se reinician.
        if (despues.nombre_legal !== fila.nombre_legal || despues.cuit !== fila.cuit) {
          await tx.comercio_cuentas_cobro.updateMany({
            where: { titular_id: fila.id, estado: { in: VIVAS } },
            data: { estado: 'por_comprobar' },
          });
        }
        return fila;
      },
      sello: (fila) => ({
        tipo: 'comercio.titular_datos',
        payload: { comercio_id: id, reclamo_id: fila.id, accion: 'cambiados' },
      }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({
      success: true,
      data: { por_revisar: porRevisar, correo_igual_al_de_la_cuenta: await esElDeLaCuenta(usuario, datos.correo_atencion) },
    });
  } catch (err) {
    fallo(res, err, 'datos legales');
  }
});

// GET /api/comercios/:id/quien-vende — a quién le comprás (D-MA-15). Sin cuenta,
// de a uno y con límite, para que no se baje la lista entera.
router.get('/:id/quien-vende', async (req: Request, res: Response) => {
  const { id } = req.params;
  res.set({ 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' });
  try {
    if (await pasoElLimitePorIp(req, res, 'quien-vende', 30, 3600)) return;
    if ((await prisma.activos.count({ where: seVe(id) })) === 0) {
      noEsta(res);
      return;
    }
    const loQueFalta = await faltaParaPublicar(id);
    // La misma cuenta que ve quien vende: si le falta algo, sus datos no salen.
    const frenado = loQueFalta.includes('comercio_frenado');
    // Un freno no los tapa: quien ya compró tiene que saber a quién reclamarle, y afuera no se dice que está frenado.
    const falta = loQueFalta.filter((f) => f !== 'comercio_frenado');
    const titular = (await prisma.comercio_titulares.findFirst({
      where: { activo_id: id, estado: 'comprobado' },
    })) as TitularFila | null;
    if (falta.length > 0 || !aLaVista(titular)) {
      res.json({ success: true, data: { puede_vender: false } });
      return;
    }
    const { nombre_legal, cuit, domicilio, domicilio_es_para_reclamos, correo_atencion, data_fiscal_url, comprobado_en } = titular;
    res.json({
      success: true,
      data: {
        puede_vender: true,
        nombre_legal,
        cuit,
        domicilio,
        domicilio_es_para_reclamos,
        correo_atencion,
        data_fiscal_url,
        comprobado: ['cuit', 'comercio', 'persona'],
        comprobado_en,
        // Si se le puede pagar por acá. La cuenta la ve quien compra, con el pedido aceptado.
        cobra_por_aca: (await cuentaVisible(id)) !== null,
        // Solo acá, de a uno: no va en la ficha ni en los listados, para que no se bajen todos juntos (5.8, §6).
        whatsapp: frenado ? null : await whatsappALaVista(id),
      },
    });
  } catch (err) {
    console.error('[titulares] quien vende:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al obtener quién vende' });
  }
});

export default router;
