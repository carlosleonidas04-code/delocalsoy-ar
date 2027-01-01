import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import {
  DecisionDeOfertaSchema,
  CAMPOS_DEL_TITULAR,
  FRENO_ABIERTO,
  FUERA_POR_MODERACION,
  OfertasParaModerarSchema,
  type ClaseDeAviso,
  type DecisionDeOferta,
  type EstadoDeFreno,
} from '@delocalsoy/contracts';
import { avisar } from '../lib/avisar.js';
import { casoAbierto, seCorrigio } from '../lib/avisosDeContenido.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { loQueNoSeManda, porQueEspera } from '../lib/controlOferta.js';
import { responderQueCambio } from '../lib/decision.js';
import { exigirHabilitacion, respondioSinHabilitacion } from '../lib/comidaHabilitada.js';
import { fueraPorModeracion, loQueCambia, paraEscribir, soloLosTextos, vistoDe, type FrenoFila } from '../lib/frenosDeOfertas.js';
import { PUESTO } from '../lib/frenosDePedidos.js';
import { turnoParaPublicar } from '../lib/ofertasDelTitular.js';
import { esTitular } from '../lib/titular.js';
import { Rechazo, registrar, seudonimo, type Sello, type Tx } from '../nucleo/index.js';

/**
 * Ofertas frenadas (5.13, parte A): las que el control no dejó salir solas, y
 * las publicadas que se pueden pausar o sacar. El control decide qué se mira; acá
 * decide una persona, que no puede ser titular de ese comercio.
 */
const router: Router = Router();
const POR_PAGINA = 10;

/** Las que cuentan al mirar una oferta: la que espera y la que la tiene fuera de la vista. */
const VIGENTES = { estado: { in: [...FRENO_ABIERTO, ...FUERA_POR_MODERACION] } };
const DEL_COMERCIO = { visibilidad: { not: 'restricted' }, comercio_ficha: { isNot: null } };

/** Lo que va a leer el vecino: se decide sobre la oferta entera. */
const LO_QUE_SE_LEE = [...(Object.keys(CAMPOS_DEL_TITULAR) as Array<keyof typeof CAMPOS_DEL_TITULAR>), 'temporada_meses', 'vigencia_desde', 'vigencia_hasta'] as const;

interface OfertaFila extends Record<(typeof LO_QUE_SE_LEE)[number], unknown> {
  id: string;
  activo_id: string;
  nombre: string;
  categoria: string | null;
  descripcion: string | null;
  precio_centavos: number | null;
  estado: string;
  created_at: Date;
  tipo: string | null;
  version: number;
  activo: { titulo: string; nodo_key: string; subnodo_key: string | null };
  frenos: FrenoFila[];
}

const abiertoDe = (p: OfertaFila) => p.frenos.find((f) => (FRENO_ABIERTO as readonly string[]).includes(f.estado)) ?? null;

// GET /api/gestion/ofertas-frenadas?ver=frenadas|publicadas&q=&pagina=1
router.get('/ofertas-frenadas', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const consulta = OfertasParaModerarSchema.safeParse(req.query);
  if (!consulta.success) {
    res.status(400).json({ success: false, error: 'consulta inválida', details: consulta.error.issues });
    return;
  }
  const { ver, q, pagina } = consulta.data;
  const nombre = q === undefined ? {} : { nombre: { contains: q, mode: 'insensitive' as const } };
  const pagina_ = { take: POR_PAGINA, skip: (pagina - 1) * POR_PAGINA };
  const incluir = {
    activo: { select: { titulo: true, nodo_key: true, subnodo_key: true } },
    frenos: { where: VIGENTES, orderBy: { creado_en: 'asc' as const } },
  };
  try {
    let filas: OfertaFila[];
    let total: number;
    if (ver === 'frenadas') {
      const where = { estado: 'espera', producto: { ...nombre, activo: DEL_COMERCIO } };
      const [frenos, cuenta] = (await Promise.all([
        prisma.oferta_frenos.findMany({
          where,
          include: { producto: { include: incluir } },
          orderBy: [{ creado_en: 'asc' }, { id: 'asc' }],
          ...pagina_,
        }),
        prisma.oferta_frenos.count({ where }),
      ])) as [Array<{ producto: OfertaFila }>, number];
      filas = frenos.map((f) => f.producto);
      total = cuenta;
    } else {
      const where = { ...nombre, estado: { in: ['aprobado', 'pausado'] }, activo: DEL_COMERCIO };
      [filas, total] = (await Promise.all([
        prisma.productos.findMany({ where, include: incluir, orderBy: [{ nombre: 'asc' }, { id: 'asc' }], ...pagina_ }),
        prisma.productos.count({ where }),
      ])) as [OfertaFila[], number];
    }
    const frenados = new Set(
      ((await prisma.frenos_pedidos.findMany({ where: { ...PUESTO, activo_id: { in: filas.map((p) => p.activo_id) } }, select: { activo_id: true } })) as Array<{ activo_id: string }>).map((f) => f.activo_id),
    );
    res.json({
      success: true,
      data: filas.map((p) => {
        const freno = abiertoDe(p);
        return {
          id: p.id,
          nombre: p.nombre,
          categoria: p.categoria,
          ...Object.fromEntries(LO_QUE_SE_LEE.map((c) => [c, p[c]])),
          precio_centavos: p.precio_centavos,
          estado: p.estado,
          comercio: p.activo.titulo,
          comercio_id: p.activo_id,
          comercio_frenado: frenados.has(p.activo_id),
          publicada: p.created_at,
          freno: freno && { causa: freno.causa, palabra: freno.palabra, estado: freno.estado, desde: freno.creado_en, cambio: loQueCambia(freno.cambio) },
          // La pudo editar mientras estaba en pausa: quien la vuelve a mostrar tiene que saberlo.
          alerta: p.estado === 'pausado' ? porQueEspera(p, false) : null,
          visto: vistoDe(p, p.frenos),
        };
      }),
      total,
      pagina,
      por_pagina: POR_PAGINA,
    });
  } catch (err) {
    console.error('[gestion] ofertas frenadas:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener las ofertas' });
  }
});

class Cambio extends Error {}
/** Hay un aviso de la gente sin contestar: se decide allá, y le llega la respuesta a quien avisó. */
class TieneAviso extends Error {}

type Accion = DecisionDeOferta['accion'];
interface Decidido {
  producto: OfertaFila;
  estado: string;
  /** Se aplicó un cambio que esperaba. */
  campos: string[];
}

async function decidir(tx: Tx, p: OfertaFila, accion: Accion, motivo: string | null, quien: string): Promise<Decidido> {
  const abierto = abiertoDe(p);
  const cerrar = (id: string, estado: EstadoDeFreno) =>
    tx.oferta_frenos.update({ where: { id }, data: { estado, motivo, decidido_por: quien, decidido_en: new Date() } });
  const pasarA = (estado: string) => tx.productos.update({ where: { id: p.id }, data: { estado } });
  const avisarle = async (clase: ClaseDeAviso) => {
    const titular = await tx.comercio_titulares.findFirst({ where: { activo_id: p.activo_id, estado: 'comprobado' }, select: { usuario_id: true } });
    await avisar(tx, {
      para: [titular?.usuario_id ?? null],
      clase,
      objeto: { tipo: 'comercio', id: p.activo_id },
      hecho: p.id + ':' + new Date().toISOString(),
    });
  };

  if (accion === 'publicar' || accion === 'pedir_cambio' || accion === 'no_publicar') {
    if (abierto?.estado !== 'espera') throw new Cambio();
    if (accion === 'pedir_cambio') {
      await cerrar(abierto.id, 'a_corregir');
      await avisarle('oferta_a_corregir');
      return { producto: p, estado: p.estado, campos: [] };
    }
    if (accion === 'no_publicar') {
      await cerrar(abierto.id, 'no_se_publica');
      // Con un cambio que esperaba, la versión de antes sigue como estaba.
      if (p.estado === 'propuesto') await pasarA('rechazado');
      await avisarle('oferta_no_se_publica');
      return { producto: p, estado: p.estado === 'propuesto' ? 'rechazado' : p.estado, campos: [] };
    }
    const cambio = abierto.cambio ?? {};
    const estado = p.estado === 'propuesto' ? 'aprobado' : p.estado;
    // Una comida que ya se ve puede cambiar el texto.
    if (p.tipo !== 'comida' || p.estado !== estado) await exigirHabilitacion(tx, p.activo_id, cambio.tipo ?? p.tipo);
    await cerrar(abierto.id, 'aprobada');
    if (Object.keys(soloLosTextos(cambio)).length > 0) await seCorrigio(tx, p.id);
    await tx.productos.update({ where: { id: p.id }, data: { ...paraEscribir(cambio), estado } });
    if (estado === 'aprobado') await avisarle('oferta_se_ve');
    return { producto: p, estado, campos: Object.keys(loQueCambia(cambio) ?? {}) };
  }

  if ((await casoAbierto(tx, 'oferta', p.id)) !== null) throw new TieneAviso();
  const fuera = await fueraPorModeracion(tx, p.id);
  if (accion === 'volver_a_mostrar') {
    if (p.estado !== 'pausado' || fuera === null) throw new Cambio();
    await exigirHabilitacion(tx, p.activo_id, p.tipo);
    await cerrar(fuera.id, 'aprobada');
    await pasarA('aprobado');
    await avisarle('oferta_se_ve');
    return { producto: p, estado: 'aprobado', campos: [] };
  }
  // Pausar o sacar una que ya se ve; una en pausa también se puede sacar.
  if (p.estado !== 'aprobado' && !(accion === 'sacar' && p.estado === 'pausado')) throw new Cambio();
  const como = accion === 'pausar' ? 'pausada' : 'sacada';
  if (fuera !== null) await cerrar(fuera.id, como);
  else {
    await tx.oferta_frenos.create({
      data: { producto_id: p.id, causa: 'moderacion', estado: como, motivo, decidido_por: quien, decidido_en: new Date() },
    });
  }
  if (accion === 'sacar' && abierto !== null) await cerrar(abierto.id, 'no_se_publica');
  const estado = accion === 'pausar' ? 'pausado' : 'archivado';
  await pasarA(estado);
  await avisarle('oferta_fuera');
  return { producto: p, estado, campos: [] };
}

function selloDe({ producto: p, estado, campos }: Decidido, accion: Accion, motivo: string | null, quien: string): Sello {
  const base = {
    producto_id: p.id,
    activo_id: p.activo_id,
    nodo_key: p.activo.nodo_key,
    subnodo_key: p.activo.subnodo_key,
  };
  if (estado !== p.estado) {
    // El motivo de una que nunca se vio lo lee solo el comercio.
    const publico = accion === 'pausar' || accion === 'sacar' ? motivo : null;
    return { tipo: 'producto.estado_cambiado', payload: { ...base, estado, motivo: publico, moderador_hash: seudonimo(quien) } };
  }
  if (campos.length > 0) {
    return {
      tipo: 'producto.atributos_editados',
      payload: { ...base, campos_editados: campos, justificacion: 'la revisó la moderación', actualizado_por_hash: seudonimo(quien) },
    };
  }
  return { tipo: 'producto.frenado', payload: { producto_id: p.id, activo_id: p.activo_id, causa: abiertoDe(p)?.causa ?? null, accion } };
}

// POST /api/gestion/ofertas/:id/decision
router.post('/ofertas/:id/decision', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const pedido = DecisionDeOfertaSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues });
    return;
  }
  const { accion, visto, motivo = null } = pedido.data;
  const que = motivo === null ? null : loQueNoSeManda(motivo);
  if (que !== null) {
    res.status(400).json({ success: false, codigo: 'texto', error: 'el motivo tiene ' + que + ': escribilo sin eso' });
    return;
  }
  const quien = (res.locals.usuario as { id: string }).id;
  try {
    const suya = await prisma.productos.findFirst({ where: { id: req.params.id, activo: DEL_COMERCIO }, select: { activo_id: true } });
    if (suya === null) throw new Rechazo(404, 'oferta no encontrada');
    const r = await registrar({
      escribir: async (tx) => {
        // Antes el del comercio: si su titular lo está dejando, se espera a que termine.
        await turnoParaPublicar(tx, suya.activo_id, req.params.id);
        const p = (await tx.productos.findFirst({
          where: { id: req.params.id, activo: DEL_COMERCIO },
          include: {
            activo: { select: { titulo: true, nodo_key: true, subnodo_key: true } },
            frenos: { where: VIGENTES, orderBy: { creado_en: 'asc' } },
          },
        })) as OfertaFila | null;
        if (p === null) throw new Rechazo(404, 'oferta no encontrada');
        if (await esTitular(quien, p.activo_id)) throw new Rechazo(403, 'es de tu comercio: la tiene que mirar otra persona');
        if (vistoDe(p, p.frenos) !== visto) throw new Cambio();
        return decidir(tx, p, accion, motivo, quien);
      },
      sello: (d) => selloDe(d, accion, motivo, quien),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { id: r.fila.producto.id, estado: r.fila.estado, accion } });
  } catch (err) {
    if (err instanceof Cambio) responderQueCambio(res);
    else if (err instanceof TieneAviso) {
      res.status(409).json({ success: false, codigo: 'tiene_aviso', error: 'alguien avisó algo de esta oferta: se decide en «Avisos y segundas revisiones»' });
    }
    else if (respondioSinHabilitacion(res, err)) return;
    else if (err instanceof Rechazo) res.status(err.status).json({ success: false, error: err.message });
    else {
      console.error('[gestion] decidir una oferta:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'no se pudo guardar la decisión' });
    }
  }
});

export default router;
