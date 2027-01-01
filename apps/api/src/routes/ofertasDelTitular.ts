import {
  LIMITES_DE_OFERTAS,
  OFERTA_VACIA,
  OfertaAltaSchema,
  OfertaHoySchema,
  ProductoEdicionSchema,
  RetirarOfertaSchema,
  faltaEnLaOferta,
  type FaltaParaPublicar,
} from '@delocalsoy/contracts';
import { prisma } from '@delocalsoy/db';
import { Router, type Request, type Response } from 'express';
import type { z } from 'zod';
import { requireJwt } from '../lib/auth.js';
import { seCorrigio } from '../lib/avisosDeContenido.js';
import { loQueNoSeGuarda, type Freno } from '../lib/controlOferta.js';
import { cambiaUnTexto, cambioParaGuardar, frenoAbierto, fueraPorModeracion, paraEscribir, soloLosTextos, type CambioDeOferta } from '../lib/frenosDeOfertas.js';
import { frenoPuesto } from '../lib/frenosDePedidos.js';
import {
  NoSeGuarda,
  TERMINO,
  completa,
  conLoSuyo,
  controlDe,
  enteraDe,
  laOferta,
  miTitular,
  porQueNoSale,
  propia,
  respondio,
  revisarDonde,
  revisarFechas,
  slugNuevo,
  turnoParaPublicar,
  yaTermino,
  type OfertaFila,
} from '../lib/ofertasDelTitular.js';
import { TOCAN_EL_PRECIO, sinTerminar } from '../lib/promociones.js';
import { pasoElLimite } from '../lib/rate-limit.js';
import { registrar, seudonimo, type Sello, type Tx } from '../nucleo/index.js';

/**
 * Lo que hace el titular con sus ofertas (5.8, parte A; D-MA-1): publica, cambia,
 * retira y dice cómo está hoy, en el momento y sin explicar por qué. Ningún sello
 * lleva su seudónimo: uniría su comercio con lo que reporta como vecino.
 *
 * `altaDelTitular` y `edicionDelTitular` las llama `productos.ts`: comparten
 * dirección con lo que carga otra persona y con lo que no es de un comercio.
 */
const router: Router = Router();
export const UN_DIA_SEG = 86_400;

interface Lugar {
  nodo_key: string;
  subnodo_key: string | null;
}
type ElActivo = Lugar & { id: string };

export const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;

export function leido<T extends z.ZodType>(res: Response, esquema: T, cuerpo: unknown): z.infer<T> | null {
  // La base no guarda el carácter nulo ni medio emoji: sin esto sería un 500.
  let roto = false;
  JSON.stringify(cuerpo, (_clave, v) => ((roto ||= typeof v === 'string' && /\0|[\uD800-\uDFFF]/u.test(v)), v));
  const r = esquema.safeParse(roto ? null : cuerpo);
  if (r.success) return r.data;
  res.status(400).json({
    success: false,
    codigo: 'datos',
    error: 'hay datos que no van así: ' + r.error.issues[0].message,
    details: r.error.issues.map(({ path, message }) => ({ path, message })),
  });
  return null;
}

/** 400 si un texto trae un dato, un enlace o una cuenta. Dice qué es, sin repetirlo. */
function traeLoQueNoVa(res: Response, o: { nombre?: string; categoria?: string; descripcion?: string | null }): boolean {
  const que = loQueNoSeGuarda([o.nombre, o.categoria, o.descripcion]);
  if (que === null) return false;
  res.status(400).json({ success: false, codigo: 'texto', error: 'no se guardó: el texto tiene ' + que + '. Sacalo y probá de nuevo' });
  return true;
}

export function fallo(res: Response, donde: string, err: unknown): void {
  if (respondio(res, err)) return;
  // Sin el mensaje: el de la base puede traer lo que se quiso guardar.
  console.error('[ofertas] ' + donde + ':', err instanceof Error ? err.name : 'error');
  res.status(500).json({ success: false, error: 'no se pudo guardar: probá de nuevo' });
}

const deDonde = (productoId: string, activo: ElActivo) => ({
  producto_id: productoId,
  activo_id: activo.id,
  nodo_key: activo.nodo_key,
  subnodo_key: activo.subnodo_key,
});
const esperando = (productoId: string, activo: ElActivo, freno: Freno): Sello => ({
  tipo: 'producto.frenado',
  payload: { producto_id: productoId, activo_id: activo.id, causa: freno.causa, accion: 'espera' },
});

/** Qué pasó: `publicada` se ve ya, `espera` la tiene que mirar una persona. */
const camino = (estado: string, freno: Freno | null): 'publicada' | 'espera' | 'guardada' =>
  freno !== null ? 'espera' : estado === 'aprobado' ? 'publicada' : 'guardada';

const conClave = async (activoId: string, clave: string): Promise<OfertaFila | null> =>
  (await prisma.productos.findFirst({ where: { activo_id: activoId, clave_alta: clave } })) as OfertaFila | null;

async function laQueYaEsta(res: Response, p: OfertaFila): Promise<void> {
  const abierto = await frenoAbierto(prisma, p.id);
  const freno = abierto === null ? null : { causa: abierto.causa, palabra: abierto.palabra };
  res.json({ success: true, data: propia(p), camino: camino(p.estado, freno), ya_estaba: true, ...(freno === null ? {} : { freno }) });
}

export async function altaDelTitular(req: Request, res: Response, activo: ElActivo): Promise<void> {
  const pedido = leido(res, OfertaAltaSchema, req.body);
  if (pedido === null || traeLoQueNoVa(res, pedido)) return;
  const usuario = yo(res);
  const { clave_alta } = pedido;
  try {
    const estaba = await conClave(activo.id, clave_alta);
    if (estaba !== null) return await laQueYaEsta(res, estaba);

    const { clave_alta: _clave, ...datos } = pedido;
    const { entera, cambio } = conLoSuyo(OFERTA_VACIA, datos);
    completa(entera);
    revisarDonde(entera.se_hace_en, activo);
    if (await pasoElLimite(res, 'ofertas-altas:' + activo.id, LIMITES_DE_OFERTAS.altas_por_dia, UN_DIA_SEG)) return;
    const freno = controlDe({ nombre: pedido.nombre, categoria: pedido.categoria ?? null, descripcion: entera.descripcion });

    const r = await registrar({
      escribir: async (tx) => {
        await turnoParaPublicar(tx, activo.id);
        const titular = await miTitular(tx, activo.id, usuario);
        const noSale = await porQueNoSale(tx, activo.id, entera.tipo);
        if (noSale !== null) throw noSale;
        if (await yaTermino(tx, pedido.vigencia_hasta ?? null, entera.detalle)) throw TERMINO;
        return (await tx.productos.create({
          data: {
            // Lo que arma `paraEscribir` sirve igual para crear: son valores sueltos.
            ...(paraEscribir(cambio) as object),
            activo_id: activo.id,
            slug: slugNuevo(),
            nombre: pedido.nombre,
            temporada_meses: pedido.temporada_meses ?? [],
            estado: freno === null ? 'aprobado' : 'propuesto',
            clave_alta,
            a_cargo_de: titular,
            hoy_confirmado_en: new Date(),
            created_by_hash: seudonimo(usuario),
            ...(freno === null ? {} : { frenos: { create: freno } }),
          },
        })) as OfertaFila;
      },
      sello: (p) =>
        freno === null
          ? { tipo: 'producto.publicado', payload: deDonde(p.id, activo) }
          : { tipo: 'producto.propuesto', payload: { ...deDonde(p.id, activo), slug: null, estado: p.estado } },
    });
    if (r.estado === 'duplicado') {
      // Las dos veces llegaron juntas: queda la primera.
      const primera = await conClave(activo.id, clave_alta);
      if (primera === null) throw new Error('única violada');
      return await laQueYaEsta(res, primera);
    }
    res.status(201).json({ success: true, data: propia(r.fila), camino: camino(r.fila.estado, freno), ...(freno === null ? {} : { freno }) });
  } catch (err) {
    fallo(res, 'publicar', err);
  }
}

/** Lo que espera, sin lo que se acaba de cambiar. Si lo que queda ya no cierra con la oferta, quedan los textos. */
function loQueSigueEsperando(pendiente: CambioDeOferta, cambio: CambioDeOferta, ahora: OfertaFila): CambioDeOferta {
  const queda = Object.fromEntries(Object.entries(pendiente).filter(([c]) => cambio[c as keyof CambioDeOferta] === undefined)) as CambioDeOferta;
  const cierra = faltaEnLaOferta(conLoSuyo(enteraDe({ ...ahora, ...cambio } as OfertaFila), queda).entera).length === 0;
  return { ...(cierra ? queda : soloLosTextos(queda)), ...(pendiente.a_cargo_de === undefined ? {} : { a_cargo_de: pendiente.a_cargo_de }) };
}

interface Edicion {
  fila: OfertaFila;
  freno: Freno | null;
  /** El cambio espera y la de antes se sigue viendo. */
  espera: boolean;
  /** Salió recién ahora. */
  salio: boolean;
  falta: FaltaParaPublicar[];
}

async function editar(tx: Tx, activo: ElActivo, productoId: string, usuario: string, version: number | undefined, pedido: CambioDeOferta): Promise<Edicion> {
  await turnoParaPublicar(tx, activo.id, productoId);
  const titular = await miTitular(tx, activo.id, usuario);
  const antes = await laOferta(tx, productoId, version);
  const seVe = antes.estado === 'aprobado';
  if (TOCAN_EL_PRECIO.some((c) => pedido[c] !== undefined && pedido[c] !== antes[c]) && (await sinTerminar(tx, productoId)) !== null) {
    throw new NoSeGuarda(409, { codigo: 'con_promocion', error: 'la oferta tiene una promoción: apagala para cambiar el precio o lo que trae' });
  }
  const escribir = async (c: CambioDeOferta, mas: { estado?: string } = {}): Promise<OfertaFila> => {
    if (cambiaUnTexto(c, antes)) await seCorrigio(tx, productoId);
    return (await tx.productos.update({
      where: { id: productoId },
      data: { ...paraEscribir({ ...c, a_cargo_de: titular }), hoy_confirmado_en: new Date(), ...mas },
    })) as OfertaFila;
  };
  const nada = { freno: null, espera: false, salio: false, falta: [] };
  const abierto = await frenoAbierto(tx, productoId);
  const pendiente = seVe ? (abierto?.cambio ?? {}) : {};
  const tocaTextos = Object.keys(soloLosTextos(pedido)).length > 0;

  // El cambio se mira solo, sin lo que espera: es lo que se escribe ahora.
  const solo = conLoSuyo(antes, pedido);
  const junto = tocaTextos ? conLoSuyo(antes, { ...pendiente, ...pedido }) : solo;
  completa(junto.entera);
  revisarDonde(pedido.se_hace_en, activo, antes.se_hace_en);
  const dia = (d: Date | null) => d?.toISOString().slice(0, 10) ?? null;
  const fecha = (c: CambioDeOferta, cual: 'vigencia_desde' | 'vigencia_hasta') => (c[cual] === undefined ? dia(antes[cual]) : c[cual]);
  revisarFechas(fecha(junto.cambio, 'vigencia_desde'), fecha(junto.cambio, 'vigencia_hasta'));
  // Lo que ya no se ve ni espera pasa por el control al volver a publicarse.
  if (!seVe && antes.estado !== 'propuesto') return { ...nada, fila: await escribir(solo.cambio) };

  const termino = await yaTermino(tx, fecha(junto.cambio, 'vigencia_hasta'), junto.entera.detalle);
  const habiaTerminado = seVe && (await yaTermino(tx, dia(antes.vigencia_hasta), antes.detalle));
  // Que vuelva a verse una que terminó, o que pase a ser comida, es publicar.
  if (seVe && ((habiaTerminado && !termino) || (junto.entera.tipo === 'comida' && antes.tipo !== 'comida'))) {
    const noSale = await porQueNoSale(tx, activo.id, junto.entera.tipo);
    // Ya está contada entre las que se ven.
    if (noSale !== null && noSale.cuerpo.codigo !== 'muchas_ofertas') throw noSale;
  }

  if (seVe && !tocaTextos) {
    if (abierto !== null) {
      await tx.oferta_frenos.update({ where: { id: abierto.id }, data: { cambio: cambioParaGuardar(loQueSigueEsperando(pendiente, solo.cambio, antes)) } });
    }
    return { ...nada, fila: await escribir(solo.cambio) };
  }

  const texto = {
    nombre: junto.cambio.nombre ?? antes.nombre,
    categoria: junto.cambio.categoria ?? antes.categoria,
    descripcion: junto.entera.descripcion,
  };
  const elMismo = seVe && !cambiaUnTexto(texto as CambioDeOferta, antes);
  // Con el comercio frenado, cambiarle el texto a una que se ve sería publicar otra.
  const frenado = !elMismo && seVe && (await frenoPuesto(tx, activo.id)) !== null;
  const freno: Freno | null = elMismo ? null : (controlDe(texto) ?? (frenado ? { causa: 'comercio_frenado', palabra: null } : null));
  if (freno === null) {
    // Una que esperaba sale en el momento, si al comercio no le falta nada.
    const noSale = seVe ? null : termino ? TERMINO : await porQueNoSale(tx, activo.id, junto.entera.tipo);
    if (abierto !== null) await tx.oferta_frenos.update({ where: { id: abierto.id }, data: { estado: 'corregida', decidido_en: new Date() } });
    const salio = !seVe && noSale === null;
    return { ...nada, salio, falta: (noSale?.cuerpo.falta as FaltaParaPublicar[] | undefined) ?? [], fila: await escribir(junto.cambio, salio ? { estado: 'aprobado' } : {}) };
  }

  // Cómo está hoy no espera a nadie.
  const { hoy, ...resto } = junto.cambio;
  const cambio = seVe ? { ...resto, a_cargo_de: titular } : null;
  const fila = { ...freno, cambio: cambioParaGuardar(cambio), estado: 'espera', motivo: null, decidido_por: null, decidido_en: null };
  if (abierto === null) await tx.oferta_frenos.create({ data: { ...fila, producto_id: productoId } });
  else await tx.oferta_frenos.update({ where: { id: abierto.id }, data: fila });
  if (!seVe) return { ...nada, freno, fila: await escribir(junto.cambio) };
  // La que se ve sigue como estaba: el cambio se aplica al aprobarse.
  const igual = hoy === undefined ? antes : ((await tx.productos.update({ where: { id: productoId }, data: { hoy, hoy_confirmado_en: new Date() } })) as OfertaFila);
  return { ...nada, freno, espera: true, fila: igual };
}

export async function edicionDelTitular(req: Request, res: Response, activo: ElActivo): Promise<void> {
  const pedido = leido(res, ProductoEdicionSchema, req.body);
  if (pedido === null || traeLoQueNoVa(res, pedido)) return;
  // La justificación que mandaban las pantallas de antes no se guarda: no hay que dar explicaciones.
  const { version, justificacion: _ya_no, ...resto } = pedido;
  const cambio = Object.fromEntries(Object.entries(resto).filter(([, v]) => v !== undefined)) as CambioDeOferta;
  const productoId = req.params.productoId;
  try {
    if (await pasoElLimite(res, 'ofertas-cambios:' + activo.id, LIMITES_DE_OFERTAS.cambios_por_dia, UN_DIA_SEG)) return;
    const r = await registrar({
      escribir: (tx) => editar(tx, activo, productoId, yo(res), version, cambio),
      sello: (e) =>
        e.espera && e.freno !== null
          ? esperando(productoId, activo, e.freno)
          : e.salio
            ? { tipo: 'producto.publicado', payload: deDonde(productoId, activo) }
            : { tipo: 'producto.atributos_editados', payload: { ...deDonde(productoId, activo), slug: null, campos_editados: Object.keys(cambio) } },
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    const { fila, freno, espera, falta } = r.fila;
    res.json({
      success: true,
      data: propia(fila),
      camino: camino(fila.estado, freno),
      campos_editados: espera ? [] : Object.keys(cambio),
      ...(freno === null ? {} : { freno }),
      ...(falta.length === 0 ? {} : { falta }),
    });
  } catch (err) {
    fallo(res, 'cambiar', err);
  }
}

/** De qué comercio es. Para quien no es su titular, 403 sin decir de quién. */
export async function elActivoDe(req: Request, res: Response): Promise<ElActivo | null> {
  const p = (await prisma.productos.findUnique({
    where: { id: req.params.productoId },
    select: { activo: { select: { id: true, nodo_key: true, subnodo_key: true } } },
  })) as { activo: ElActivo } | null;
  if (p !== null) return p.activo;
  res.status(404).json({ success: false, error: 'producto no encontrado' });
  return null;
}

/** Una acción sobre una oferta propia: un turno, un titular leído adentro y un sello. */
function accion<T extends z.ZodType>(
  esquema: T,
  que: (tx: Tx, p: OfertaFila, titular: string, pedido: z.infer<T>) => Promise<{ fila: OfertaFila; freno?: Freno | null }>,
  sello: (fila: OfertaFila, activo: ElActivo) => Sello,
) {
  return async (req: Request, res: Response): Promise<void> => {
    const pedido = leido(res, esquema, req.body ?? {});
    if (pedido === null) return;
    try {
      const activo = await elActivoDe(req, res);
      if (activo === null) return;
      const usuario = yo(res);
      await miTitular(prisma, activo.id, usuario);
      if (await pasoElLimite(res, 'ofertas-cambios:' + activo.id, LIMITES_DE_OFERTAS.cambios_por_dia, UN_DIA_SEG)) return;
      const r = await registrar({
        escribir: async (tx) => {
          await turnoParaPublicar(tx, activo.id, req.params.productoId);
          const titular = await miTitular(tx, activo.id, usuario);
          return que(tx, await laOferta(tx, req.params.productoId, (pedido as { version?: number }).version), titular, pedido);
        },
        sello: ({ fila }) => sello(fila, activo),
      });
      if (r.estado === 'duplicado') throw new Error('única violada');
      const { fila, freno = null } = r.fila;
      res.json({ success: true, data: propia(fila), camino: camino(fila.estado, freno), ...(freno === null ? {} : { freno }) });
    } catch (err) {
      fallo(res, 'acción', err);
    }
  };
}

const estadoCambiado = (p: OfertaFila, activo: ElActivo): Sello => ({
  tipo: 'producto.estado_cambiado',
  payload: { ...deDonde(p.id, activo), slug: null, estado: p.estado, motivo: null },
});

// PUT /api/productos/:productoId/hoy — cómo está hoy, con un toque.
router.put(
  '/productos/:productoId/hoy',
  requireJwt,
  accion(
    OfertaHoySchema,
    async (tx, p, _titular, { hoy }) => {
      if (!['aprobado', 'propuesto'].includes(p.estado)) throw new NoSeGuarda(409, { codigo: 'no_se_ve', error: 'esta oferta no está publicada' });
      if ((hoy === 'disponible' || hoy === 'a_pedido') && (await yaTermino(tx, p.vigencia_hasta?.toISOString().slice(0, 10) ?? null, p.detalle))) throw TERMINO;
      return { fila: (await tx.productos.update({ where: { id: p.id }, data: { hoy, hoy_confirmado_en: new Date() } })) as OfertaFila };
    },
    (p) => ({ tipo: 'producto.hoy', payload: { accion: p.hoy ?? 'no_dice' } }),
  ),
);

// POST /api/productos/:productoId/retirar — deja de verse en el momento. Puede volver.
router.post(
  '/productos/:productoId/retirar',
  requireJwt,
  accion(
    RetirarOfertaSchema,
    async (tx, p) => {
      if (!['aprobado', 'propuesto'].includes(p.estado)) {
        throw new NoSeGuarda(409, { codigo: 'no_se_ve', error: p.estado === 'pausado' ? 'la está mirando la moderación: ya no se ve' : 'esta oferta ya no está publicada' });
      }
      const abierto = await frenoAbierto(tx, p.id);
      if (abierto !== null) await tx.oferta_frenos.update({ where: { id: abierto.id }, data: { estado: 'corregida', decidido_en: new Date() } });
      return { fila: (await tx.productos.update({ where: { id: p.id }, data: { estado: 'archivado', retirada_en: new Date() } })) as OfertaFila };
    },
    estadoCambiado,
  ),
);

// POST /api/productos/:productoId/volver — pasa otra vez por el control.
router.post(
  '/productos/:productoId/volver',
  requireJwt,
  accion(
    RetirarOfertaSchema,
    async (tx, p, titular) => {
      if (['aprobado', 'propuesto'].includes(p.estado)) throw new NoSeGuarda(409, { codigo: 'ya_esta', error: 'esta oferta ya está publicada o en revisión' });
      if (p.retirada_en === null || (await fueraPorModeracion(tx, p.id)) !== null) {
        throw new NoSeGuarda(403, { codigo: 'la_saco_moderacion', error: 'la sacó la moderación: no se puede volver a publicar desde acá' });
      }
      completa(enteraDe(p));
      const noSale = await porQueNoSale(tx, p.activo_id, p.tipo);
      if (noSale !== null) throw noSale;
      if (await yaTermino(tx, p.vigencia_hasta?.toISOString().slice(0, 10) ?? null, p.detalle)) throw TERMINO;
      const freno = controlDe(p);
      const fila = (await tx.productos.update({
        where: { id: p.id },
        data: {
          estado: freno === null ? 'aprobado' : 'propuesto',
          a_cargo_de: titular,
          hoy_confirmado_en: new Date(),
          ...(freno === null ? {} : { frenos: { create: freno } }),
        },
      })) as OfertaFila;
      return { fila, freno };
    },
    estadoCambiado,
  ),
);

export default router;
