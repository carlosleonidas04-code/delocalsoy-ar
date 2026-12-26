import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import {
  CompararExpedienteSchema,
  COMPROBACIONES,
  DecisionTitularSchema,
  GestionTitularesQuerySchema,
} from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import { avisar } from '../lib/avisar.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { OtroReclamo, responderQueCambio } from '../lib/decision.js';
import { pasoElLimite } from '../lib/rate-limit.js';
import {
  ABIERTOS,
  cerrarReclamo,
  comprobarTitular,
  datosCompletos,
  DIAS_SIN_COMPROBAR,
  enDias,
  hechoDe,
  huellaDeExpediente,
  mismaHuella,
  reflejar,
  segundoPasoActivo,
  sinDatos,
  tieneRelacion,
  turnoDelComercio,
  type TitularFila,
} from '../lib/titular.js';
import { Rechazo, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Comprobar titulares (5.7, parte A). La lista no trae datos personales; para
 * verlos hay que abrir uno, y eso queda anotado con quién y cuándo.
 */
const router: Router = Router();
const POR_PAGINA = 10;

const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;
const noEsta = (res: Response) => res.status(404).json({ success: false, error: 'reclamo no encontrado' });

/** Espera a moderación: un reclamo nuevo o un titular que cambió su nombre o su CUIT. */
const ESPERAN = {
  por_revisar_desde: { not: null },
  estado: { in: ['reclamado', 'comprobado'] },
  cuit: { not: null },
  activo: { visibilidad: { not: 'restricted' } },
};

type EnLista = TitularFila & {
  activo: {
    titulo: string;
    nodo_key: string;
    subnodo_key: string | null;
    titulares: Array<{ id: string; estado: string }>;
  };
};

function queEs(fila: EnLista): 'primera_vez' | 'dos_personas' | 'cambio_de_titular' | 'cambio_de_datos' {
  if (fila.estado === 'comprobado') return 'cambio_de_datos';
  const otros = fila.activo.titulares.filter((t) => t.id !== fila.id);
  if (otros.some((t) => t.estado === 'comprobado')) return 'cambio_de_titular';
  return otros.length > 0 ? 'dos_personas' : 'primera_vez';
}

// GET /api/gestion/titulares?pagina=1 — del más viejo al más nuevo.
router.get('/titulares', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const consulta = GestionTitularesQuerySchema.safeParse(req.query);
  if (!consulta.success) {
    res.status(400).json({ success: false, error: 'consulta inválida', details: consulta.error.issues });
    return;
  }
  const { pagina } = consulta.data;
  try {
    const [filas, total] = (await Promise.all([
      prisma.comercio_titulares.findMany({
        where: ESPERAN,
        include: {
          activo: {
            select: {
              titulo: true,
              nodo_key: true,
              subnodo_key: true,
              titulares: { where: { estado: { in: ['comprobado', ...ABIERTOS] } }, select: { id: true, estado: true } },
            },
          },
        },
        orderBy: [{ por_revisar_desde: 'asc' }, { id: 'asc' }],
        take: POR_PAGINA,
        skip: (pagina - 1) * POR_PAGINA,
      }),
      prisma.comercio_titulares.count({ where: ESPERAN }),
    ])) as [EnLista[], number];
    const claves = filas.flatMap((f) => (f.activo.subnodo_key === null ? [] : [f.activo.subnodo_key]));
    const lugares = (await prisma.subnodos.findMany({ where: { key: { in: claves } }, select: { key: true, label: true } })) as Array<{
      key: string;
      label: string;
    }>;
    const mios = (await prisma.comercio_titulares.findMany({
      where: { usuario_id: yo(res), activo_id: { in: filas.map((f) => f.activo_id) } },
      select: { activo_id: true },
    })) as Array<{ activo_id: string }>;
    const conRelacion = new Set(mios.map((m) => m.activo_id));
    const nombre = new Map(lugares.map((l) => [l.key, l.label]));
    res.json({
      success: true,
      data: filas.map((f) => ({
        reclamo_id: f.id,
        que_es: queEs(f),
        comercio_id: f.activo_id,
        comercio: f.activo.titulo,
        nodo_key: f.activo.nodo_key,
        lugar: f.activo.subnodo_key === null ? null : (nombre.get(f.activo.subnodo_key) ?? null),
        metodo: f.metodo,
        // Se lo pasó quien es titular, con su código.
        con_codigo: f.con_codigo,
        entro: f.por_revisar_desde,
        // Reclamó este comercio, con este reclamo o con otro: al decidir hay que decirlo.
        propio: conRelacion.has(f.activo_id),
        ok_cuit: f.ok_cuit,
        ok_comercio: f.ok_comercio,
        ok_persona: f.ok_persona,
      })),
      total,
      pagina,
      por_pagina: POR_PAGINA,
    });
  } catch (err) {
    console.error('[gestion] titulares:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al obtener los reclamos' });
  }
});

const DATOS = [
  'nombre_legal',
  'cuit',
  'domicilio',
  'domicilio_es_para_reclamos',
  'correo_atencion',
  'data_fiscal_url',
] as const;

// GET /api/gestion/titulares/:reclamoId/datos — se anota antes de mostrar. Si no
// se puede anotar, no se muestra.
router.get('/titulares/:reclamoId/datos', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  try {
    const fila = (await prisma.comercio_titulares.findFirst({
      where: { ...ESPERAN, id: req.params.reclamoId },
    })) as TitularFila | null;
    if (fila === null) {
      noEsta(res);
      return;
    }
    await prisma.accesos_a_datos.create({
      data: { usuario_id: yo(res), objeto_tipo: 'comercio_titular', objeto_id: fila.id, campos: [...DATOS] },
    });
    res.json({
      success: true,
      data: { ...Object.fromEntries(DATOS.map((campo) => [campo, fila[campo]])), metodo: fila.metodo, entro: fila.por_revisar_desde },
    });
  } catch (err) {
    console.error('[gestion] datos de un titular:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al obtener los datos' });
  }
});

// POST /api/gestion/titulares/:reclamoId/comparar — dice si es el mismo número, nada más.
router.post('/titulares/:reclamoId/comparar', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const pedido = CompararExpedienteSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'escribí el número de expediente' });
    return;
  }
  try {
    const fila = await prisma.comercio_titulares.findFirst({
      where: { ...ESPERAN, id: req.params.reclamoId, expediente_huella: { not: null } },
      select: { id: true, expediente_huella: true },
    });
    if (fila === null) {
      noEsta(res);
      return;
    }
    if (await pasoElLimite(res, 'comparar:' + fila.id, 5, 300)) return;
    const huella = huellaDeExpediente(pedido.data.expediente);
    if (huella === null) {
      res.status(503).json({ success: false, error: 'falta TITULARES_KEY: no se puede comparar' });
      return;
    }
    res.json({ success: true, data: { igual: mismaHuella(huella, fila.expediente_huella as string) } });
  } catch (err) {
    console.error('[gestion] comparar un expediente:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al comparar' });
  }
});

/** Falta algo para comprobar: la respuesta dice qué. */
class Falta extends Error {
  constructor(readonly falta: string[]) {
    super('todavía no se puede comprobar');
  }
}

// POST /api/gestion/titulares/:reclamoId/decision
router.post('/titulares/:reclamoId/decision', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const pedido = DecisionTitularSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues });
    return;
  }
  const { accion, entro, motivo, propio, ok_cuit, ok_comercio, ok_persona, persona_como } = pedido.data;
  const pii = motivo === undefined ? null : detectaPII(motivo);
  if (pii) {
    res.status(400).json({ success: false, error: 'el motivo tiene datos personales (' + pii + '): escribilo sin ellos' });
    return;
  }
  const quien = yo(res);
  try {
    const visto = await prisma.comercio_titulares.findUnique({ where: { id: req.params.reclamoId }, select: { activo_id: true } });
    if (visto === null) {
      noEsta(res);
      return;
    }
    const comercio = visto.activo_id;
    let cambio = false;
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelComercio(tx, comercio);
        const fila = (await tx.comercio_titulares.findFirst({
          where: { ...ESPERAN, id: req.params.reclamoId },
        })) as TitularFila | null;
        if (fila === null || fila.por_revisar_desde?.getTime() !== Date.parse(entro)) throw new OtroReclamo();
        // Lo compara el servidor: quien decide no puede ocultar que también lo reclamó.
        if ((await tieneRelacion(tx, quien, comercio)) !== (propio === true)) {
          throw new Rechazo(400, propio ? 'no reclamaste este comercio' : 'también reclamaste este comercio: hay que decirlo');
        }
        const vistos = { ok_cuit, ok_comercio, ok_persona, persona_como, motivo: motivo ?? null };
        const yaEsTitular = fila.estado === 'comprobado';

        if (accion === 'comprobar') {
          const falta: string[] = COMPROBACIONES.filter((c) => pedido.data[c] !== true);
          if (persona_como === undefined) falta.push('persona_como');
          if (!datosCompletos(fila)) falta.push('datos_legales');
          if (fila.usuario_id === null) falta.push('cuenta');
          else if (!(await segundoPasoActivo(fila.usuario_id, tx))) falta.push('segundo_paso');
          if (falta.length > 0) throw new Falta(falta);
          cambio = await comprobarTitular(tx, fila, vistos);
        } else if (accion === 'pedir_correccion') {
          await tx.comercio_titulares.update({
            where: { id: fila.id },
            data: {
              ...vistos,
              por_revisar_desde: null,
              // A quien ya es titular no se le saca: queda sin vender hasta corregir.
              ...(yaEsTitular ? { correccion_pedida: true } : { estado: 'a_corregir', borrar_en: enDias(DIAS_SIN_COMPROBAR) }),
            },
          });
          await reflejar(tx, comercio);
          await avisar(tx, { para: [fila.usuario_id], clase: 'titular_a_corregir', objeto: { tipo: 'comercio', id: comercio }, hecho: hechoDe(fila) });
        } else {
          if (yaEsTitular) throw new Rechazo(409, 'ya es titular: pedile que corrija el dato');
          await cerrarReclamo(tx, fila, 'no_comprobado', motivo);
        }
        return fila;
      },
      sello: (fila) => {
        const base = { comercio_id: comercio, reclamo_id: fila.id, ...(propio ? { propio } : {}) };
        if (accion === 'pedir_correccion') return { tipo: 'comercio.titular_datos', payload: { ...base, accion: 'correccion_pedida' } };
        if (accion === 'no_comprobar') {
          return {
            tipo: 'comercio.titularidad_rechazada',
            payload: { ...base, metodo: fila.metodo, motivo, rechazado_por_hash: seudonimo(quien) },
          };
        }
        if (cambio) return { tipo: 'comercio.titular_cambiado', payload: base };
        return {
          tipo: 'comercio.titularidad_verificada',
          payload: { ...base, metodo: fila.metodo, motivo: motivo ?? null, verificado_por_hash: seudonimo(quien) },
        };
      },
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { reclamo_id: r.fila.id, accion } });
  } catch (err) {
    if (err instanceof OtroReclamo) responderQueCambio(res);
    else if (err instanceof Falta) res.status(409).json({ success: false, codigo: 'falta', error: err.message, falta: err.falta });
    else if (err instanceof Rechazo) res.status(err.status).json({ success: false, error: err.message });
    else {
      console.error('[gestion] decidir un titular:', sinDatos(err));
      res.status(500).json({ success: false, error: 'no se pudo guardar la decisión' });
    }
  }
});

export default router;
