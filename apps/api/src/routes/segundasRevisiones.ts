import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import {
  ContestarRevisionSchema,
  DIAS_PARA_CONTESTARLA,
  PaginaDeAvisosSchema,
  PedirRevisionSchema,
  type ObjetoDeAviso,
} from '@delocalsoy/contracts';
import { avisar } from '../lib/avisar.js';
import { exigirHabilitacion, respondioSinHabilitacion } from '../lib/comidaHabilitada.js';
import { objetoDe, casoAbierto, seCorrigio, turnoDeLosAvisos, type CasoFila } from '../lib/avisosDeContenido.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { loQueNoSeManda, porQueEspera } from '../lib/controlOferta.js';
import { avisarAlTitular, decidirAviso, esperarCuentas } from '../lib/decidirAviso.js';
import { responderQueCambio } from '../lib/decision.js';
import { PUESTO, sacarElFreno, type FrenoDeComercio } from '../lib/frenosDePedidos.js';
import { paraEscribir, soloLosTextos, turnoDeLaOferta, type FrenoFila } from '../lib/frenosDeOfertas.js';
import {
  claveDe,
  claveDeRevision,
  decisionDelFreno,
  decisionesQueValen,
  enDiasHabiles,
  porQueLeTocaAOtra,
  pedirHasta,
  vistoDeLaRevision,
  type Decision,
  type RevisionFila,
} from '../lib/segundasRevisiones.js';
import { esTitular, sinQuienResponda } from '../lib/titular.js';
import { Rechazo, registrar, seudonimo, type Sello, type Tx } from '../nucleo/index.js';

/**
 * Pedir otra revisión (5.13, parte B). Quien vende ve qué se decidió sobre lo suyo
 * y por qué, y puede pedir una vez que lo mire otra persona. Quien decidió primero
 * no la contesta, salvo que sea la única que modera.
 */
const router: Router = Router();
const POR_PAGINA = 10;
const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;
/** Cuánto se sigue leyendo un freno que ya se sacó. */
const SACADO_MS = 90 * 86_400_000;
const DEL_COMERCIO = { visibilidad: { not: 'restricted' } };

class Cambio extends Error {}

const fallo = (res: Response, donde: string, err: unknown): void => {
  if (err instanceof Cambio) {
    responderQueCambio(res);
    return;
  }
  if (respondioSinHabilitacion(res, err)) return;
  if (err instanceof Rechazo) {
    res.status(err.status).json({ success: false, error: err.message });
    return;
  }
  // Sin el mensaje: el de la base puede traer lo que escribió la persona.
  console.error('[segundas-revisiones] ' + donde + ':', err instanceof Error ? err.name : 'error');
  res.status(500).json({ success: false, error: 'fallo con las segundas revisiones' });
};

/** Un dato, un enlace o una cuenta no se guardan. Dice qué es, sin repetirlo. */
function noSeGuarda(res: Response, texto: string): boolean {
  const que = loQueNoSeManda(texto);
  if (que === null) return false;
  res.status(400).json({ success: false, codigo: 'texto', error: 'el texto tiene ' + que + ': escribilo sin eso' });
  return true;
}

const selloDe = (objeto_tipo: ObjetoDeAviso, accion: 'pedida' | 'retirada' | 'igual' | 'cambio'): Sello => ({
  tipo: 'contenido.segunda_revision',
  payload: { objeto_tipo, accion },
});

// GET /api/me/decisiones — lo que se decidió sobre los comercios de esta cuenta, con su motivo.
router.get('/me/decisiones', requireJwt, async (_req: Request, res: Response) => {
  const quien = yo(res);
  try {
    const mios = (await prisma.comercio_titulares.findMany({
      where: { usuario_id: quien, estado: 'comprobado', activo: DEL_COMERCIO },
      select: { activo_id: true },
    })) as Array<{ activo_id: string }>;
    const activos = mios.map((m) => m.activo_id);
    const [decisiones, sacados, revisiones] = (await Promise.all([
      decisionesQueValen(prisma, activos),
      prisma.frenos_pedidos.findMany({ where: { ...PUESTO, activo_id: { in: activos }, sacado_en: { gte: new Date(Date.now() - SACADO_MS) } } }),
      prisma.segundas_revisiones.findMany({ where: { OR: [{ activo_id: { in: activos } }, { usuario_id: quien }] } }),
    ])) as [Decision[], FrenoDeComercio[], RevisionFila[]];
    const deCada = new Map(revisiones.map((r) => [claveDeRevision(r), r]));
    const valen = new Map(decisiones.map((d) => [claveDe(d), d]));
    const yaSacados = new Map(sacados.map((f) => [claveDe(decisionDelFreno(f)), f]));
    const ids = [...new Set([...decisiones.map((d) => d.activo_id), ...sacados.map((f) => f.activo_id), ...revisiones.map((r) => r.activo_id)])];
    const nombres = new Map(
      ((await prisma.activos.findMany({ where: { id: { in: ids } }, select: { id: true, titulo: true } })) as Array<{ id: string; titulo: string }>).map((a) => [a.id, a.titulo]),
    );
    const productos = new Map(
      ((await prisma.productos.findMany({
        where: { id: { in: revisiones.filter((r) => r.objeto_tipo === 'oferta').map((r) => r.objeto_id) } },
        select: { id: true, nombre: true },
      })) as Array<{ id: string; nombre: string }>).map((p) => [p.id, p.nombre]),
    );
    const ahora = Date.now();
    const filas = [...new Set([...valen.keys(), ...yaSacados.keys(), ...deCada.keys()])].map((clave) => {
      const d = valen.get(clave) ?? null;
      const r = deCada.get(clave) ?? null;
      const sacado = yaSacados.get(clave) ?? null;
      const mia = r !== null && r.usuario_id === quien;
      const comun = d ?? (sacado && decisionDelFreno(sacado)) ?? { de: r!.decision_tipo, id: r!.decision_id, activo_id: r!.activo_id, objeto_tipo: r!.objeto_tipo, que: r!.que_se_decidio, motivo: r!.motivo_primero, decidida_en: r!.decidida_en };
      return {
        de: comun.de,
        decision_id: comun.id,
        objeto_tipo: comun.objeto_tipo,
        nombre: d?.nombre ?? (r === null ? null : (productos.get(r.objeto_id) ?? null)),
        // Lo que no se aceptó de una edición: lo que se ve sigue igual.
        era_un_cambio: d !== null && d.cambio !== null,
        comercio_id: comun.activo_id,
        comercio: nombres.get(comun.activo_id) ?? null,
        que: comun.que,
        motivo: comun.motivo,
        decidida_en: comun.decidida_en,
        /** Hasta cuándo se puede pedir; `null` si ya no. */
        pedir_hasta: d !== null && r === null && pedirHasta(d).getTime() > ahora ? pedirHasta(d) : null,
        /** Ya no es titular: lee lo que pidió, no cómo está el comercio hoy. */
        ya_no: !activos.includes(comun.activo_id),
        /** El freno ya se sacó, y por qué. */
        sacado: sacado && { en: sacado.sacado_en, motivo: sacado.motivo_al_sacarlo },
        revision:
          r === null
            ? null
            : {
                id: r.id,
                estado: r.estado,
                pedida_en: r.creado_en,
                contestar_hasta: r.contestar_hasta,
                contestada_en: r.contestada_en,
                motivo: r.motivo,
                // Lo que escribió quien era titular antes no lo lee quien lo es ahora.
                detalle: mia ? r.detalle : null,
                se_puede_retirar: mia && r.estado === 'espera',
              },
      };
    });
    filas.sort((a, b) => b.decidida_en.getTime() - a.decidida_en.getTime() || (a.decision_id < b.decision_id ? -1 : 1));
    res.json({ success: true, data: filas.slice(0, 50) });
  } catch (err) {
    fallo(res, 'las mías', err);
  }
});

// POST /api/me/segundas-revisiones
router.post('/me/segundas-revisiones', requireJwt, async (req: Request, res: Response) => {
  const pedido = PedirRevisionSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues.map(({ path, message }) => ({ path, message })) });
    return;
  }
  const { de, decision_id, por_que, detalle } = pedido.data;
  const decidida_en = new Date(pedido.data.decidida_en);
  if (noSeGuarda(res, detalle)) return;
  const quien = yo(res);
  try {
    const fila = (
      de === 'aviso'
        ? await prisma.casos_de_contenido.findUnique({ where: { id: decision_id }, select: { activo_id: true } })
        : de === 'freno'
        ? await prisma.frenos_pedidos.findFirst({ where: { id: decision_id, alcance: 'comercio' }, select: { activo_id: true } })
        : (await prisma.oferta_frenos.findUnique({ where: { id: decision_id }, select: { producto: { select: { activo_id: true } } } }))?.producto
    ) as { activo_id: string } | null | undefined;
    // A quien no le toca, la decisión no está.
    if (!fila || !(await esTitular(quien, fila.activo_id))) throw new Rechazo(404, 'decisión no encontrada');
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDeLosAvisos(tx, fila.activo_id);
        const d = (await decisionesQueValen(tx, [fila.activo_id])).find((x) => claveDe(x) === claveDe({ de, id: decision_id, decidida_en }));
        if (d === undefined) throw new Cambio();
        const ahora = new Date();
        if (pedirHasta(d) <= ahora) throw new Rechazo(409, 'ya pasaron los días para pedirla');
        return tx.segundas_revisiones.create({
          data: {
            decision_tipo: de,
            decision_id,
            decidida_en,
            decidida_por: d.decidida_por,
            que_se_decidio: d.que,
            motivo_primero: d.motivo,
            objeto_tipo: d.objeto_tipo,
            objeto_id: d.objeto_id,
            activo_id: d.activo_id,
            usuario_id: quien,
            por_que,
            detalle,
            contestar_hasta: enDiasHabiles(ahora, DIAS_PARA_CONTESTARLA),
          },
          select: { id: true, objeto_tipo: true, contestar_hasta: true },
        }) as Promise<{ id: string; objeto_tipo: ObjetoDeAviso; contestar_hasta: Date }>;
      },
      sello: (f) => selloDe(f.objeto_tipo, 'pedida'),
    });
    if (r.estado === 'duplicado') {
      res.status(409).json({ success: false, codigo: 'ya_pedida', error: 'de esta decisión ya se pidió otra revisión' });
      return;
    }
    res.status(201).json({ success: true, data: { id: r.fila.id, contestar_hasta: r.fila.contestar_hasta } });
  } catch (err) {
    fallo(res, 'pedir', err);
  }
});

// DELETE /api/me/segundas-revisiones/:id — retirarla la gasta: no se puede volver a pedir.
router.delete('/me/segundas-revisiones/:id', requireJwt, async (req: Request, res: Response) => {
  try {
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.segundas_revisiones.findFirst({ where: { id: req.params.id, usuario_id: yo(res) }, select: { objeto_tipo: true } });
        if (fila === null) throw new Rechazo(404, 'pedido no encontrado');
        const { count } = await tx.segundas_revisiones.updateMany({
          where: { id: req.params.id, estado: 'espera' },
          data: { estado: 'retirada', contestada_en: new Date() },
        });
        if (count === 0) throw new Cambio();
        return fila as { objeto_tipo: ObjetoDeAviso };
      },
      sello: (f) => selloDe(f.objeto_tipo, 'retirada'),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { id: req.params.id, estado: 'retirada' } });
  } catch (err) {
    fallo(res, 'retirar', err);
  }
});

// GET /api/gestion/segundas-revisiones?pagina= — primero la que vence antes.
router.get('/gestion/segundas-revisiones', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const consulta = PaginaDeAvisosSchema.safeParse(req.query);
  if (!consulta.success) {
    res.status(400).json({ success: false, error: 'consulta inválida', details: consulta.error.issues });
    return;
  }
  const { pagina } = consulta.data;
  const quien = yo(res);
  const where = { estado: 'espera', activo: DEL_COMERCIO };
  try {
    const [filas, total] = (await Promise.all([
      prisma.segundas_revisiones.findMany({
        where,
        orderBy: [{ contestar_hasta: 'asc' }, { id: 'asc' }],
        take: POR_PAGINA,
        skip: (pagina - 1) * POR_PAGINA,
        include: { activo: { select: { titulo: true, nodo_key: true } } },
      }),
      prisma.segundas_revisiones.count({ where }),
    ])) as [Array<RevisionFila & { activo: { titulo: string; nodo_key: string } }>, number];
    const valen = new Map((await decisionesQueValen(prisma, [...new Set(filas.map((f) => f.activo_id))])).map((d) => [claveDe(d), d]));
    const data = await Promise.all(
      filas.map(async (r) => {
        const d = valen.get(claveDeRevision(r)) ?? null;
        const delFreno = r.decision_tipo === 'freno';
        const objeto = d === null && !delFreno ? await objetoDe(prisma, r.objeto_tipo, r.objeto_id) : null;
        const [texto = null, categoria = null, descripcion = null] = objeto?.texto ?? [];
        const oferta = r.objeto_tipo === 'oferta';
        const decidiste = r.decidida_por === quien;
        const queda = { nombre: d?.cambio?.nombre ?? d?.nombre ?? '', categoria: d?.cambio?.categoria ?? d?.categoria ?? null, descripcion: d?.cambio?.descripcion === undefined ? (d?.descripcion ?? null) : d.cambio.descripcion };
        return {
          id: r.id,
          de: r.decision_tipo,
          objeto_tipo: r.objeto_tipo,
          comercio: r.activo.titulo,
          nodo_key: r.activo.nodo_key,
          nombre: oferta ? (d?.nombre ?? texto) : null,
          categoria: oferta ? (d?.categoria ?? categoria) : null,
          // De una decisión que vale, lo que se sacó y no lo que haya escrito después.
          descripcion: d !== null ? d.descripcion : oferta ? descripcion : texto,
          frase: d?.frase ?? null,
          /** Cómo quedaría, si se decidió sobre una edición. */
          cambio: d?.cambio ?? null,
          que: r.que_se_decidio,
          motivo_primero: r.motivo_primero,
          decidida_en: r.decidida_en,
          por_que: r.por_que,
          detalle: r.detalle,
          pedida_en: r.creado_en,
          contestar_hasta: r.contestar_hasta,
          /** Si no, la oferta ya se corrigió o se decidió otra cosa. */
          se_puede_cambiar: d !== null,
          alerta: oferta && d !== null ? porQueEspera(queda, false) : null,
          es_tuyo: await esTitular(quien, r.activo_id),
          la_decidiste: decidiste,
          le_toca_a_otra: (await porQueLeTocaAOtra(prisma, quien, r)) !== null,
          visto: vistoDeLaRevision(r, d),
        };
      }),
    );
    res.json({ success: true, data, total, pagina, por_pagina: POR_PAGINA });
  } catch (err) {
    fallo(res, 'lista', err);
  }
});

/** Deshace la primera decisión. Devuelve el estado nuevo de la oferta, si cambió. */
async function cambiar(tx: Tx, d: Decision, motivo: string, quien: string): Promise<string | null> {
  if (d.de === 'freno') {
    if (!(await sacarElFreno(tx, d, motivo, quien))) throw new Cambio();
    return null;
  }
  const o = await objetoDe(tx, d.objeto_tipo, d.objeto_id);
  if (o === null) throw new Cambio();
  if (d.de === 'aviso') {
    const caso = (await tx.casos_de_contenido.findUniqueOrThrow({ where: { id: d.id } })) as CasoFila;
    return (await decidirAviso(tx, caso, o, 'dejar', motivo, quien)).estado;
  }
  const freno = (await tx.oferta_frenos.findUniqueOrThrow({ where: { id: d.id } })) as FrenoFila;
  if (['pausada', 'sacada'].includes(freno.estado) && (await casoAbierto(tx, 'oferta', o.id)) !== null) {
    throw new Rechazo(409, 'alguien avisó algo de esta oferta: se decide primero en «Avisos»');
  }
  const ahora = new Date();
  await tx.oferta_frenos.update({ where: { id: d.id }, data: { estado: 'aprobada', motivo, decidido_por: quien, decidido_en: ahora } });
  // De un cambio que se rechazó hace días sale el texto. Lo demás pudo cambiarlo después, sin que nadie lo mire.
  const cambio = freno.estado === 'a_corregir' ? (freno.cambio ?? {}) : soloLosTextos(freno.cambio ?? {});
  if (Object.keys(soloLosTextos(cambio)).length > 0) await seCorrigio(tx, o.id);
  // Sobre una edición, la oferta sigue como esté: a la vista o en pausa.
  const noSeVeia = !o.retirada && (['pausada', 'sacada'].includes(freno.estado) || ['propuesto', 'rechazado'].includes(o.estado));
  const estado = noSeVeia && !(await sinQuienResponda(tx, o)) ? 'aprobado' : o.estado;
  // Una comida que ya se ve puede cambiar el texto.
  if (o.que_es !== 'comida' || estado !== o.estado) await exigirHabilitacion(tx, o.activo_id, cambio.tipo ?? o.que_es);
  await tx.productos.update({ where: { id: o.id }, data: { ...paraEscribir(cambio), estado } });
  if (estado === 'aprobado') await avisarAlTitular(tx, o, 'oferta_se_ve', d.id + ':' + ahora.toISOString());
  return estado === o.estado ? null : estado;
}

// POST /api/gestion/segundas-revisiones/:id/decision
router.post('/gestion/segundas-revisiones/:id/decision', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const pedido = ContestarRevisionSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues });
    return;
  }
  const { resultado, visto, motivo } = pedido.data;
  if (noSeGuarda(res, motivo)) return;
  const quien = yo(res);
  try {
    const antes = (await prisma.segundas_revisiones.findFirst({
      where: { id: req.params.id, activo: DEL_COMERCIO },
      select: { activo_id: true, objeto_tipo: true, objeto_id: true, decidida_por: true, usuario_id: true, decision_tipo: true, decision_id: true, activo: { select: { nodo_key: true, subnodo_key: true } } },
    })) as (Pick<RevisionFila, 'activo_id' | 'objeto_tipo' | 'objeto_id' | 'decidida_por' | 'usuario_id' | 'decision_tipo' | 'decision_id'> & { activo: { nodo_key: string; subnodo_key: string | null } }) | null;
    if (antes === null) throw new Rechazo(404, 'pedido no encontrado');
    if (await esTitular(quien, antes.activo_id)) throw new Rechazo(403, 'es de tu comercio: la tiene que mirar otra persona');
    const otra = await porQueLeTocaAOtra(prisma, quien, antes);
    if (otra !== null) throw new Rechazo(403, (otra === 'aviso' ? 'lo avisaste con tu cuenta' : 'la primera decisión fue tuya') + ': la tiene que mirar otra persona');
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDeLosAvisos(tx, antes.activo_id);
        if (antes.objeto_tipo === 'oferta') await turnoDeLaOferta(tx, antes.objeto_id);
        await esperarCuentas(tx, antes.activo_id, antes.decision_tipo === 'aviso' ? antes.decision_id : null, [antes.usuario_id]);
        const fila = (await tx.segundas_revisiones.findUnique({ where: { id: req.params.id } })) as RevisionFila | null;
        if (fila === null || fila.estado !== 'espera') throw new Cambio();
        const d = (await decisionesQueValen(tx, [antes.activo_id])).find((x) => claveDe(x) === claveDeRevision(fila)) ?? null;
        if (vistoDeLaRevision(fila, d) !== visto) throw new Cambio();
        if (resultado === 'cambio' && d === null) throw new Rechazo(409, 'esa decisión ya no vale: no hay nada para cambiar');
        // Retirarla no espera el turno: si llegó antes, no hay nada que contestar.
        const { count } = await tx.segundas_revisiones.updateMany({
          where: { id: fila.id, estado: 'espera' },
          data: { estado: resultado, motivo, contestada_por: quien, contestada_en: new Date() },
        });
        if (count === 0) throw new Cambio();
        const estado = resultado === 'cambio' && d !== null ? await cambiar(tx, d, motivo, quien) : null;
        await avisar(tx, { para: [fila.usuario_id], clase: 'revision_contestada', objeto: { tipo: 'comercio', id: fila.activo_id }, hecho: fila.id });
        return estado;
      },
      sello: (estado): Sello =>
        estado === null
          ? selloDe(antes.objeto_tipo, resultado)
          : {
              tipo: 'producto.estado_cambiado',
              // El motivo lo lee quien la publicó. No va al libro.
              payload: { producto_id: antes.objeto_id, activo_id: antes.activo_id, ...antes.activo, estado, motivo: null, moderador_hash: seudonimo(quien) },
            },
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { id: req.params.id, resultado } });
  } catch (err) {
    fallo(res, 'contestar', err);
  }
});

export default router;
