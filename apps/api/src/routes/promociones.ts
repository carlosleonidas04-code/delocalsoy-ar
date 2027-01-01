import { PROMOCION, PromocionAltaSchema, RetirarOfertaSchema, ataUnSorteo, faltaEnLaOferta, LIMITES_DE_OFERTAS, type PromocionAlta } from '@delocalsoy/contracts';
import { prisma } from '@delocalsoy/db';
import { Router, type Request, type Response } from 'express';
import { requireJwt } from '../lib/auth.js';
import { loQueNoSeGuarda } from '../lib/controlOferta.js';
import { frenoAbierto } from '../lib/frenosDeOfertas.js';
import { NoSeGuarda, TERMINO, controlDe, laOferta, miTitular, porQueNoSale, turnoParaPublicar, yaTermino } from '../lib/ofertasDelTitular.js';
import { TOCAN_EL_PRECIO, diaDe, elPrecioDeAntes, esLaMisma, promocionPropia, sinTerminar, type PromocionFila } from '../lib/promociones.js';
import { pasoElLimite } from '../lib/rate-limit.js';
import { registrar, type Sello, type Tx } from '../nucleo/index.js';
import { UN_DIA_SEG, elActivoDe, fallo, leido, yo } from './ofertasDelTitular.js';

/**
 * Las promociones (5.8, parte C; D-MA-2 y D-MA-4): las pone el titular, con fecha
 * de fin y sobre una oferta que ya se ve. El precio tachado lo calcula el servidor.
 */
const router: Router = Router();
const CAMINO = '/productos/:productoId/promocion';
const DIA = 86_400_000;

const no = (status: number, codigo: string, error: string, mas: object = {}) => new NoSeGuarda(status, { codigo, error, ...mas });

/** Las fechas, contadas con los días de San Juan. */
function revisarLasFechas({ desde, hasta }: PromocionAlta): void {
  const hoy = diaDe(Date.now()).getTime();
  const [d, h] = [Date.parse(desde), Date.parse(hasta)];
  if (d < hoy) throw no(400, 'fecha', 'no puede empezar antes de hoy');
  if (d > hoy + PROMOCION.antes * DIA) throw no(400, 'fecha', `se puede dejar lista hasta ${PROMOCION.antes} días antes`);
  if (h < d) throw no(400, 'fecha', 'la fecha «hasta» es anterior a la fecha «desde»');
  if (h > d + (PROMOCION.dura - 1) * DIA) throw no(400, 'fecha', `dura ${PROMOCION.dura} días como mucho`);
}

/** El límite es un texto que queda a la vista sin que nadie lo apruebe: lo que en una oferta espera, acá no se guarda. */
function revisarElLimite(limite: string | null | undefined): void {
  if (limite == null) return;
  if (ataUnSorteo(limite)) throw no(400, 'sorteo', 'no se puede atar un sorteo a una compra');
  const que = loQueNoSeGuarda([limite]);
  if (que !== null) throw no(400, 'texto', `no se guardó: el límite tiene ${que}. Sacalo y probá de nuevo`);
  if (controlDe({ nombre: limite, categoria: null, descripcion: null }) !== null) throw no(400, 'texto', 'no se guardó: el límite dice algo que tendría que mirar una persona. Sacalo y probá de nuevo');
}

const sello = (accion: 'publicada' | 'apagada', activoId: string, p: PromocionFila): Sello => {
  const { forma, precio_centavos, lleva, paga, precio_antes_centavos, desde, hasta } = promocionPropia(p);
  return { tipo: 'comercio.promocion', payload: { comercio_id: activoId, producto_id: p.producto_id, accion, forma, precio_centavos, lleva, paga, precio_antes_centavos, desde, hasta } };
};

async function poner(tx: Tx, activoId: string, productoId: string, usuario: string, pedido: PromocionAlta): Promise<PromocionFila> {
  await turnoParaPublicar(tx, activoId, productoId);
  const titular = await miTitular(tx, activoId, usuario);
  const oferta = await laOferta(tx, productoId, pedido.version);
  if (oferta.estado !== 'aprobado') throw no(409, 'no_se_ve', 'esta oferta no está a la vista');
  if (oferta.precio_centavos === null) throw no(409, 'sin_precio', 'la oferta no tiene precio: ponéselo para hacer una promoción');
  // De una que cargó otra persona, o el titular de antes, todavía no responde nadie.
  if (faltaEnLaOferta(oferta).length > 0 || oferta.a_cargo_de !== titular) throw no(409, 'sin_revisar', 'primero abrí la oferta, completala y guardala');
  if (await yaTermino(tx, oferta.vigencia_hasta?.toISOString().slice(0, 10) ?? null, oferta.detalle)) throw TERMINO;
  const noSale = await porQueNoSale(tx, activoId, oferta.tipo);
  // Ya está contada entre las que se ven.
  if (noSale !== null && noSale.cuerpo.codigo !== 'muchas_ofertas') throw noSale;
  const pendiente = (await frenoAbierto(tx, productoId))?.cambio ?? {};
  if (TOCAN_EL_PRECIO.some((c) => c in pendiente)) throw no(409, 'cambio_en_revision', 'hay un cambio de precio en revisión: esperá a que salga');
  if ((await sinTerminar(tx, productoId)) !== null) throw no(409, 'ya_hay_promocion', 'esta oferta ya tiene una promoción sin terminar: apagala para poner otra');

  let antes: number | null = null;
  if (pedido.forma === 'precio') {
    if (pedido.precio_centavos >= oferta.precio_centavos) throw no(400, 'precio', 'tiene que ser más bajo que el precio de hoy');
    const deAntes = await elPrecioDeAntes(tx, oferta);
    antes = deAntes.precio_antes_centavos;
    if (antes === null) throw no(400, 'sin_precio_de_antes', 'para poner un precio más bajo, la oferta tiene que estar 7 días a la vista al precio de siempre', { puede_desde: deAntes.puede_desde });
    if (pedido.precio_centavos >= antes) throw no(400, 'precio', 'tiene que ser más bajo que el que tuvo en los últimos días', { precio_antes_centavos: antes });
  } else if (pedido.paga >= pedido.lleva) throw no(400, 'cantidades', 'tiene que pagar menos de las que lleva');

  return (await tx.promociones.create({
    data: {
      producto_id: productoId,
      forma: pedido.forma,
      ...(pedido.forma === 'precio' ? { precio_centavos: pedido.precio_centavos, precio_antes_centavos: antes } : { lleva: pedido.lleva, paga: pedido.paga }),
      limite: pedido.limite ?? null,
      desde: new Date(pedido.desde),
      hasta: new Date(pedido.hasta),
    },
  })) as PromocionFila;
}

const alDia = (res: Response, activoId: string) => pasoElLimite(res, 'ofertas-cambios:' + activoId, LIMITES_DE_OFERTAS.cambios_por_dia, UN_DIA_SEG);

// POST /api/productos/:productoId/promocion — se ve desde su primer día y se apaga sola.
router.post(CAMINO, requireJwt, async (req: Request, res: Response) => {
  const pedido = leido(res, PromocionAltaSchema, req.body);
  if (pedido === null) return;
  const { productoId } = req.params;
  try {
    const activo = await elActivoDe(req, res);
    if (activo === null) return;
    await miTitular(prisma, activo.id, yo(res));
    // Se cortó la conexión y tocó de nuevo: no hay dos, ni un segundo sello.
    const hay = await sinTerminar(prisma, productoId);
    if (hay !== null && esLaMisma(hay, pedido)) {
      res.json({ success: true, data: promocionPropia(hay), ya_estaba: true });
      return;
    }
    revisarLasFechas(pedido);
    revisarElLimite(pedido.limite);
    if (await alDia(res, activo.id)) return;
    const r = await registrar({
      escribir: (tx) => poner(tx, activo.id, productoId, yo(res), pedido),
      sello: (p) => sello('publicada', activo.id, p),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.status(201).json({ success: true, data: promocionPropia(r.fila) });
  } catch (err) {
    fallo(res, 'promoción', err);
  }
});

// DELETE /api/productos/:productoId/promocion — el precio vuelve al de siempre en el momento.
router.delete(CAMINO, requireJwt, async (req: Request, res: Response) => {
  if (leido(res, RetirarOfertaSchema, req.body ?? {}) === null) return;
  const { productoId } = req.params;
  try {
    const activo = await elActivoDe(req, res);
    if (activo === null) return;
    await miTitular(prisma, activo.id, yo(res));
    if (await alDia(res, activo.id)) return;
    const r = await registrar({
      escribir: async (tx) => {
        await turnoParaPublicar(tx, activo.id, productoId);
        await miTitular(tx, activo.id, yo(res));
        const hay = await sinTerminar(tx, productoId);
        if (hay === null) throw no(409, 'no_hay_promocion', 'esta oferta ya no tiene una promoción');
        return (await tx.promociones.update({ where: { id: hay.id }, data: { apagada_en: new Date() } })) as PromocionFila;
      },
      sello: (p) => sello('apagada', activo.id, p),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: null });
  } catch (err) {
    fallo(res, 'apagar la promoción', err);
  }
});

// GET /api/productos/:productoId/precio-antes — el tachado que saldría hoy, o desde qué día puede haber uno.
router.get('/productos/:productoId/precio-antes', requireJwt, async (req: Request, res: Response) => {
  try {
    const activo = await elActivoDe(req, res);
    if (activo === null) return;
    await miTitular(prisma, activo.id, yo(res));
    const oferta = await laOferta(prisma as unknown as Tx, req.params.productoId, undefined);
    res.json({ success: true, data: oferta.precio_centavos === null ? { precio_antes_centavos: null, puede_desde: null } : await elPrecioDeAntes(prisma, oferta) });
  } catch (err) {
    fallo(res, 'precio de antes', err);
  }
});

export default router;
