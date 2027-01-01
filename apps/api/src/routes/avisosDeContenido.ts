import { Router, type NextFunction, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import {
  AvisoDeContenidoSchema,
  DecisionDeAvisoSchema,
  GRAVES,
  LIMITES_DE_AVISO,
  PaginaDeAvisosSchema,
  type ObjetoDeAviso,
  type QueTiene,
} from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import {
  casoAbierto,
  objetoDe,
  seOculta,
  sinMirar,
  turnoDeLosAvisos,
  vistoDelCaso,
  type CasoFila,
  type Objeto,
} from '../lib/avisosDeContenido.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { loQueNoSeManda, porQueEspera } from '../lib/controlOferta.js';
import { respondioSinHabilitacion } from '../lib/comidaHabilitada.js';
import { avisarAlTitular, decidirAviso, esperarCuentas, selloDelAviso } from '../lib/decidirAviso.js';
import { responderQueCambio } from '../lib/decision.js';
import { turnoDeLaOferta } from '../lib/frenosDeOfertas.js';
import { pasoElLimite, pasoElLimitePorIp, unaVezPorIp } from '../lib/rate-limit.js';
import { loAvisoYHayOtra } from '../lib/segundasRevisiones.js';
import { esTitular } from '../lib/titular.js';
import { Rechazo, registrar, turno, type Tx } from '../nucleo/index.js';

/**
 * Avisar que algo publicado está mal (5.13, parte B). Lo avisa cualquiera, con o
 * sin cuenta, y decide una persona: juntar avisos no saca nada. Quién avisó no
 * sale en ninguna respuesta, ni para quien modera.
 */
const router: Router = Router();
const UN_DIA_SEG = 86_400;
const POR_PAGINA = 10;

const yo = (res: Response): string | null => (res.locals.usuario as { id: string } | undefined)?.id ?? null;

/** Con un pase vencido responde 401 en vez de tomarlo como de nadie: la persona cree que avisó con su cuenta. */
function conCuentaSiHay(req: Request, res: Response, next: NextFunction): void {
  if (/^(?:Bearer)?\s*$/.test(req.get('authorization') ?? '')) next();
  else requireJwt(req, res, next);
}

const fallo = (res: Response, donde: string, err: unknown): void => {
  if (err instanceof Rechazo) {
    res.status(err.status).json({ success: false, error: err.message });
    return;
  }
  // Sin el mensaje: el de la base puede traer lo que escribió quien avisa.
  console.error('[avisos-de-contenido] ' + donde + ':', err instanceof Error ? err.name : 'error');
  res.status(500).json({ success: false, error: 'fallo con los avisos' });
};

/** La saca de la vista hasta que la mire una persona. Devuelve lo que hay que guardar para poder devolverla. */
async function ocultar(tx: Tx, o: Objeto): Promise<{ guardado?: string | null; frase?: string | null }> {
  if (o.tipo === 'comercio') {
    const { descripcion, frase } = await sinMirar(tx, o);
    if (descripcion !== null) await tx.activos.update({ where: { id: o.id }, data: { descripcion: null } });
    // La frase sigue en la vidriera, pero con esto en el caso no se ve (lib/vidriera.ts).
    return { guardado: descripcion, frase };
  }
  await tx.productos.update({ where: { id: o.id }, data: { estado: 'pausado' } });
  await tx.oferta_frenos.create({ data: { producto_id: o.id, causa: 'avisada', estado: 'pausada' } });
  return {};
}

class YaEstaba extends Error {
  constructor(readonly oculto: boolean) {
    super();
  }
}

// POST /api/avisos-de-contenido
router.post('/avisos-de-contenido', conCuentaSiHay, async (req: Request, res: Response) => {
  const pedido = AvisoDeContenidoSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues.map(({ path, message }) => ({ path, message })) });
    return;
  }
  const { objeto_tipo, objeto_id, que_tiene } = pedido.data;
  const detalle = pedido.data.detalle || null;
  if (detalle !== null && detectaPII(detalle) !== null) {
    res.status(400).json({ success: false, codigo: 'texto', error: 'no se guardó: lo que contaste tiene un dato personal. Sacalo y probá de nuevo' });
    return;
  }
  const quien = yo(res);
  const desdeAca = unaVezPorIp(req, `aviso:${objeto_tipo}:${objeto_id}`, UN_DIA_SEG);
  let quedaPorGuardar = false;
  try {
    const visto = await objetoDe(prisma, objeto_tipo, objeto_id);
    const abierto = visto === null ? null : await casoAbierto(prisma, objeto_tipo, objeto_id);
    // Repetirlo no suma, y tampoco gasta de los del día (salvo que lleguen a la vez).
    const repetido =
      quien !== null
        ? abierto !== null && (await prisma.avisos_de_contenido.count({ where: { caso_id: abierto.id, usuario_id: quien } })) > 0
        : visto?.seVe === true && (await desdeAca.yaPaso());
    if (repetido) {
      res.json({ success: true, data: { recibido: true, ya_estaba: true, oculto: abierto?.oculto ?? false } });
      return;
    }
    if (visto === null || !visto.seVe) throw new Rechazo(404, 'eso ya no está a la vista');
    quedaPorGuardar = quien === null;
    if (
      quien === null
        ? await pasoElLimitePorIp(req, res, 'avisos-de-contenido', LIMITES_DE_AVISO.por_ip_y_dia, UN_DIA_SEG)
        : await pasoElLimite(res, 'avisos-de-contenido:' + quien, LIMITES_DE_AVISO.por_cuenta_y_dia, UN_DIA_SEG)
    ) return;

    const r = await registrar({
      escribir: async (tx) => {
        if (quien !== null) await turno(tx, 'avisa:' + quien);
        await turnoDeLosAvisos(tx, visto.activo_id);
        if (objeto_tipo === 'oferta') await turnoDeLaOferta(tx, objeto_id);
        const o = await objetoDe(tx, objeto_tipo, objeto_id);
        const antes = await casoAbierto(tx, objeto_tipo, objeto_id);
        // La misma cuenta, dos veces a la vez: la primera pudo sacarla de la vista.
        if (quien !== null && antes !== null && (await tx.avisos_de_contenido.count({ where: { caso_id: antes.id, usuario_id: quien } })) > 0) {
          throw new YaEstaba(antes.oculto);
        }
        if (o === null || !o.seVe) throw new Rechazo(404, 'eso ya no está a la vista');
        // Ya oculta no se oculta otra vez: se perdería lo guardado para devolverla.
        const oculto = que_tiene === 'datos_de_persona' && quien !== null && antes?.oculto !== true && (await seOculta(tx, o, quien));
        const guardado = oculto ? await ocultar(tx, o) : {};
        const caso =
          antes ??
          ((await tx.casos_de_contenido.create({ data: { objeto_tipo, objeto_id, activo_id: o.activo_id } })) as CasoFila);
        await tx.casos_de_contenido.update({
          where: { id: caso.id },
          data: {
            // Si esperaba que lo corrijan, otro aviso lo vuelve a poner en la lista.
            estado: 'espera',
            ...(GRAVES.includes(que_tiene) ? { grave: true } : {}),
            ...(oculto ? { oculto: true, ...guardado } : {}),
          },
        });
        const aviso = await tx.avisos_de_contenido.create({ data: { caso_id: caso.id, que_tiene, detalle, usuario_id: quien, oculto } });
        if (oculto) await avisarAlTitular(tx, o, objeto_tipo === 'oferta' ? 'oferta_oculta' : 'descripcion_oculta', aviso.id);
        return { oculto };
      },
      sello: ({ oculto }) => ({ tipo: 'contenido.avisado', payload: { objeto_tipo, accion: oculto ? 'se_oculta' : 'se_avisa' } }),
    });
    quedaPorGuardar = false;
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.status(201).json({ success: true, data: { recibido: true, ya_estaba: false, oculto: r.fila.oculto } });
  } catch (err) {
    if (err instanceof YaEstaba) res.json({ success: true, data: { recibido: true, ya_estaba: true, oculto: err.oculto } });
    else fallo(res, 'avisar', err);
  } finally {
    // Si lo frenó el tope del día, mañana no puede decirle que ya lo había avisado.
    if (quedaPorGuardar) await desdeAca.olvidar();
  }
});

// GET /api/me/avisos-de-contenido — lo que avisé y qué se decidió, lo más nuevo primero.
router.get('/me/avisos-de-contenido', requireJwt, async (_req: Request, res: Response) => {
  try {
    const filas = (await prisma.avisos_de_contenido.findMany({
      where: { usuario_id: yo(res) },
      orderBy: [{ creado_en: 'desc' }, { id: 'desc' }],
      take: 30,
      include: { caso: { include: { activo: { select: { titulo: true, visibilidad: true } } } } },
    })) as Array<{ id: string; que_tiene: QueTiene; creado_en: Date; caso: CasoFila & { activo: { titulo: string; visibilidad: string } } }>;
    res.json({
      success: true,
      data: filas.map(({ id, que_tiene, creado_en, caso }) => {
        const decidido = caso.estado !== 'espera';
        return {
          id,
          objeto_tipo: caso.objeto_tipo,
          // El nombre de la oferta no va: puede ser justo lo que estaba mal.
          comercio: caso.activo.visibilidad === 'restricted' ? null : caso.activo.titulo,
          que_tiene,
          creado_en,
          accion: decidido ? caso.accion : null,
          motivo: decidido ? caso.motivo : null,
          decidido_en: decidido ? caso.decidido_en : null,
        };
      }),
    });
  } catch (err) {
    fallo(res, 'los míos', err);
  }
});

// GET /api/gestion/avisos-de-contenido?pagina= — una fila por publicación. Primero lo
// que hay que mirar, y de eso lo que puede hacer daño; después, lo más viejo.
router.get('/gestion/avisos-de-contenido', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const consulta = PaginaDeAvisosSchema.safeParse(req.query);
  if (!consulta.success) {
    res.status(400).json({ success: false, error: 'consulta inválida', details: consulta.error.issues });
    return;
  }
  const { pagina } = consulta.data;
  const where = { estado: { not: 'cerrado' }, activo: { visibilidad: { not: 'restricted' } } };
  try {
    const [casos, total] = (await Promise.all([
      prisma.casos_de_contenido.findMany({
        where,
        // «espera» va después que «a_corregir» en el abecedario.
        orderBy: [{ estado: 'desc' }, { grave: 'desc' }, { creado_en: 'asc' }, { id: 'asc' }],
        take: POR_PAGINA,
        skip: (pagina - 1) * POR_PAGINA,
        include: {
          activo: { select: { nodo_key: true, titulares: { where: { estado: 'comprobado' }, select: { id: true } } } },
          // Sin orden de llegada ni fecha: con eso se podría unir un aviso con quien lo mandó.
          avisos: { select: { que_tiene: true, detalle: true }, orderBy: { que_tiene: 'asc' } },
        },
      }),
      prisma.casos_de_contenido.count({ where }),
    ])) as [
      Array<CasoFila & { activo: { nodo_key: string; titulares: unknown[] }; avisos: Array<{ que_tiene: QueTiene; detalle: string | null }> }>,
      number,
    ];
    const quien = yo(res) as string;
    const [objetos, deOtra] = await Promise.all([
      Promise.all(casos.map((c) => objetoDe(prisma, c.objeto_tipo, c.objeto_id))),
      Promise.all(casos.map((c) => loAvisoYHayOtra(prisma, quien, c.id, c.activo_id))),
    ]);
    res.json({
      success: true,
      data: casos.flatMap((c, i) => {
        const o = objetos[i];
        if (o === null) return [];
        const [primero, categoria = null, descripcion = null] = o.texto;
        const oferta = o.tipo === 'oferta';
        return [
          {
            id: c.id,
            objeto_tipo: c.objeto_tipo,
            objeto_id: c.objeto_id,
            comercio: o.comercio,
            nodo_key: c.activo.nodo_key,
            nombre: oferta ? primero : null,
            categoria: oferta ? categoria : null,
            descripcion: oferta ? descripcion : (c.guardado ?? primero),
            /** La de la vidriera del comercio, aunque esté oculta. */
            frase: oferta ? null : (c.frase ?? categoria),
            estado: c.estado,
            oculto: c.oculto,
            desde: c.creado_en,
            avisos: c.avisos.length,
            que_tiene: [...new Set(c.avisos.map((a) => a.que_tiene))],
            detalles: c.avisos.flatMap((a) => (a.detalle === null ? [] : [a.detalle])),
            /** Lo que se le pidió corregir la vez anterior. */
            pedido: c.accion === 'corregir' ? c.motivo : null,
            alerta: oferta ? porQueEspera({ nombre: primero ?? '', categoria, descripcion }, false) : null,
            // La descripción de un comercio todavía no se puede editar.
            se_puede_corregir: oferta && c.activo.titulares.length > 0,
            /** Lo avisó quien está mirando, y hay otra persona que puede decidir. */
            le_toca_a_otra: deOtra[i],
            visto: vistoDelCaso(c, o, c.avisos),
          },
        ];
      }),
      total,
      pagina,
      por_pagina: POR_PAGINA,
    });
  } catch (err) {
    fallo(res, 'lista', err);
  }
});

class Cambio extends Error {}

// POST /api/gestion/avisos-de-contenido/:id/decision
router.post('/gestion/avisos-de-contenido/:id/decision', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const pedido = DecisionDeAvisoSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues });
    return;
  }
  const { accion, visto, motivo } = pedido.data;
  const que = loQueNoSeManda(motivo);
  if (que !== null) {
    res.status(400).json({ success: false, codigo: 'texto', error: 'el motivo tiene ' + que + ': escribilo sin eso' });
    return;
  }
  const quien = yo(res) as string;
  try {
    const antes = await prisma.casos_de_contenido.findFirst({
      where: { id: req.params.id, activo: { visibilidad: { not: 'restricted' } } },
      select: { activo_id: true, objeto_tipo: true, objeto_id: true, activo: { select: { nodo_key: true, subnodo_key: true } } },
    });
    if (antes === null) throw new Rechazo(404, 'aviso no encontrado');
    if (await esTitular(quien, antes.activo_id)) throw new Rechazo(403, 'es de tu comercio: la tiene que mirar otra persona');
    if (await loAvisoYHayOtra(prisma, quien, req.params.id, antes.activo_id)) throw new Rechazo(403, 'lo avisaste con tu cuenta: lo tiene que mirar otra persona');
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDeLosAvisos(tx, antes.activo_id);
        if (antes.objeto_tipo === 'oferta') await turnoDeLaOferta(tx, antes.objeto_id);
        await esperarCuentas(tx, antes.activo_id, req.params.id);
        const caso = (await tx.casos_de_contenido.findUnique({ where: { id: req.params.id } })) as CasoFila | null;
        const o = await objetoDe(tx, antes.objeto_tipo as ObjetoDeAviso, antes.objeto_id);
        const avisos = await tx.avisos_de_contenido.findMany({ where: { caso_id: req.params.id }, select: { que_tiene: true } });
        if (caso === null || o === null || caso.estado === 'cerrado' || vistoDelCaso(caso, o, avisos) !== visto) throw new Cambio();
        return decidirAviso(tx, caso, o, accion, motivo, quien);
      },
      sello: (d) => selloDelAviso(d, accion, quien, antes.activo),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { id: req.params.id, accion } });
  } catch (err) {
    if (err instanceof Cambio) responderQueCambio(res);
    else if (!respondioSinHabilitacion(res, err)) fallo(res, 'decidir', err);
  }
});

export default router;
