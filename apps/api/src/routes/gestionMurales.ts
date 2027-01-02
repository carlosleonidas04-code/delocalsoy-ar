import { Router, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import {
  DIAS_PARA_REVISAR,
  esDeDominioPublico,
  GestionTitularesQuerySchema,
  MuralAvisoDecisionSchema,
  MuralCuentaDecisionSchema,
  MuralDecisionSchema,
  MuralDisputaDecisionSchema,
  MuralReclamoDecisionSchema,
  type AvisoDeMuralPorDecidir,
  type CasoDeMural,
  type CuentaDeMuralPorDecidir,
  type PaginaDeMurales,
  type PruebaDeMural,
  type QueTieneUnMural,
  type ReclamosPorDecidir,
  type SugeridoPorDecidir,
} from '@delocalsoy/contracts';
import { requireJwt, requireRole } from '../lib/auth.js';
import { avisar } from '../lib/avisar.js';
import {
  borrarFotosDe,
  enDias,
  esParte,
  hayOtraPersona,
  LA_FOTO,
  leerPedido,
  leyendaDelMural,
  lugarDe,
  mismaEsquina,
  RechazoConCodigo,
  rutaDeMurales as ruta,
  sinContactoEnMensaje,
  turnoDelMural,
  vistoDe,
  yo,
} from '../lib/murales.js';
import { elQueSeParece } from '../lib/lugarParecido.js';
import { leerUnidades } from '../lib/territorio.js';
import { Rechazo, registrar, type Tx } from '../nucleo/index.js';

/**
 * «Comprobar murales y artistas» (3.10). No se juzga si es arte: se mira que se
 * pueda mostrar y que sea de quien dice. Quien lo sumó o lo reclama no decide, y
 * ningún sello dice quién decidió.
 */
const router: Router = Router();
const POR_PAGINA = 10;
const noEsta = () => new Rechazo(404, 'eso ya no espera una decisión');
const cambio = () => new RechazoConCodigo(409, 'cambio_concurrente', 'esto cambió mientras lo mirabas: abrilo de nuevo');

/** Antes de mostrar nada y antes de decidir. */
async function noEsParte(base: Pick<Tx, 'murales'>, res: Response, muralId: string): Promise<void> {
  if (await esParte(base, yo(res), muralId)) throw new Rechazo(403, 'lo sumaste o lo reclamás vos: lo mira otra persona');
}

// GET /api/gestion/murales?pagina= — todo junto, del más viejo al más nuevo.
router.get(
  '/murales',
  requireJwt,
  requireRole('moderador', 'admin'),
  ruta('lo que espera', async (req, res) => {
    const { pagina } = leerPedido(GestionTitularesQuerySchema, req.query);
    const filas = (await prisma.$queryRaw`
      WITH casos AS (
        SELECT 'sugerido' AS tipo, m.id, m.id AS mural_id, m.movido_en AS entro FROM murales m WHERE m.estado = 'espera'
        UNION ALL
        -- Con más de una persona adentro es una disputa, aunque una ya esté comprobada o deba pruebas.
        SELECT CASE WHEN count(*) > 1 THEN 'disputa' ELSE 'reclamo' END, r.mural_id, r.mural_id, min(r.movido_en) FILTER (WHERE r.estado = 'espera')
          FROM mural_reclamos r JOIN murales m ON m.id = r.mural_id AND m.estado = 'publicado'
         WHERE r.estado IN ('espera', 'pide_mas', 'comprobado')
         GROUP BY r.mural_id HAVING bool_or(r.estado = 'espera')
        UNION ALL
        SELECT 'cuenta', r.id, r.mural_id, r.alias_cargado_en
          FROM mural_reclamos r JOIN murales m ON m.id = r.mural_id AND m.estado = 'publicado'
         WHERE r.estado = 'comprobado' AND r.recibe_aportes AND r.alias_estado = 'por_comprobar'
        UNION ALL
        SELECT 'aviso', (array_agg(a.id ORDER BY a.creado_en, a.id))[1], a.mural_id, min(a.creado_en)
          FROM mural_avisos a JOIN murales m ON m.id = a.mural_id AND (m.estado = 'publicado' OR a.mensaje_id IS NOT NULL)
         WHERE a.estado = 'espera' GROUP BY a.mural_id, a.mensaje_id
      )
      SELECT c.*, m.nombre, m.donde, m.nodo_key, m.subnodo_key, (count(*) OVER ())::int AS total,
             (COALESCE(m.sumado_por = ${yo(res)}, false)
               OR EXISTS (SELECT 1 FROM mural_reclamos x WHERE x.mural_id = m.id AND x.usuario_id = ${yo(res)})) AS es_parte
        FROM casos c JOIN murales m ON m.id = c.mural_id
       ORDER BY c.entro, c.id LIMIT ${POR_PAGINA} OFFSET ${(pagina - 1) * POR_PAGINA}`) as Array<{
      tipo: CasoDeMural['tipo']; id: string; entro: Date; nombre: string | null; donde: string; nodo_key: string; subnodo_key: string | null; total: number; es_parte: boolean;
    }>;
    const unidades = await leerUnidades(null);
    const pag: PaginaDeMurales = {
      data: filas.map((f) => ({ tipo: f.tipo, id: f.id, nombre: f.nombre, donde: f.donde, lugar: lugarDe(unidades, f), entro: f.entro.toISOString(), es_parte: f.es_parte })),
      total: filas[0]?.total ?? 0,
      por_pagina: POR_PAGINA,
    };
    res.json({ success: true, ...pag, pagina });
  }),
);

// ── Un mural sugerido ──

const SUGERIDO = {
  id: true, estado: true, nombre: true, donde: true, nodo_key: true, artista_dicho: true, sumado_por: true, movido_en: true, decidido_por: true, decidido_en: true,
  fotos: LA_FOTO,
  reclamos: { select: { id: true, usuario_id: true, estado: true, otra_revision: true, otra_revision_en: true } },
} as const;
interface Sugerido {
  id: string; estado: string; nombre: string | null; donde: string; nodo_key: string; artista_dicho: string | null; sumado_por: string | null; movido_en: Date;
  decidido_por: string | null; decidido_en: Date | null;
  fotos: Array<{ id: string }>;
  reclamos: Array<{ id: string; usuario_id: string; estado: string; otra_revision: string | null; otra_revision_en: Date | null }>;
}
async function elSugerido(base: Pick<Tx, 'murales'>, id: string): Promise<{ m: Sugerido; visto: string; otra: string | null }> {
  const m = (await base.murales.findFirst({ where: { id, estado: 'espera' }, select: SUGERIDO })) as Sugerido | null;
  if (m === null) throw noEsta();
  // Volvió porque alguien no estuvo de acuerdo con la decisión anterior.
  const otra = m.reclamos.find((r) => r.otra_revision_en !== null && m.decidido_en !== null && r.otra_revision_en > m.decidido_en)?.otra_revision ?? null;
  return { m, otra, visto: vistoDe([m.id, m.movido_en, m.nombre, m.donde, m.fotos[0]?.id, m.reclamos.map((r) => r.id).sort()]) };
}

router.get(
  '/murales/sugeridos/:id',
  requireJwt,
  requireRole('moderador', 'admin'),
  ruta('un sugerido', async (req, res) => {
    const { m, visto, otra } = await elSugerido(prisma, req.params.id);
    await noEsParte(prisma, res, m.id);
    const otros = (await prisma.murales.findMany({
      where: { nodo_key: m.nodo_key, id: { not: m.id }, estado: { in: ['publicado', 'espera', 'sacado'] } },
      select: { nombre: true, donde: true, estado: true },
      orderBy: { creado_en: 'asc' },
      take: 1000,
    })) as Array<{ nombre: string | null; donde: string; estado: string }>;
    const data: SugeridoPorDecidir = {
      visto,
      foto_id: m.fotos[0]?.id ?? null,
      artista_dicho: m.artista_dicho,
      lo_reclama: m.reclamos.length > 0,
      otra_revision: otra,
      parecidos: otros
        .filter((o) => mismaEsquina(o.donde) === mismaEsquina(m.donde) || elQueSeParece(m.donde, [{ nombre: o.donde }]) !== null || (m.nombre !== null && o.nombre !== null && elQueSeParece(m.nombre, [{ nombre: o.nombre }]) !== null))
        .slice(0, 10)
        .map((o) => ({ nombre: o.nombre, donde: o.donde, sacado: o.estado === 'sacado' })),
    };
    res.json({ success: true, data });
  }),
);

const QUEDA = { publicar: 'publicado', publicar_con_foto: 'publicado', otra_foto: 'otra_foto', no_publicar: 'no_publicado' } as const;

router.post(
  '/murales/sugeridos/:id/decision',
  requireJwt,
  requireRole('moderador', 'admin'),
  ruta('decidir un sugerido', async (req, res) => {
    const d = leerPedido(MuralDecisionSchema, req.body);
    if (d.motivo !== undefined) sinContactoEnMensaje(d.motivo);
    if (d.accion === 'publicar_con_foto' && !esDeDominioPublico(d.autor_murio!)) throw new Rechazo(400, 'con foto, solo si su autor murió hace más de 70 años');
    const { id } = req.params;
    const estado = QUEDA[d.accion];
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelMural(tx, id);
        const { m, visto, otra } = await elSugerido(tx, id);
        await noEsParte(tx, res, id);
        if (visto !== d.visto) throw cambio();
        if (otra !== null && m.decidido_por === yo(res) && (await hayOtraPersona(tx, yo(res), id))) throw new Rechazo(403, 'pidieron que lo mire otra persona');
        if (d.accion === 'publicar_con_foto' && m.reclamos.length > 0) throw new Rechazo(409, 'alguien dice que lo pintó: publicalo sin foto y mirá su reclamo');
        const ahora = new Date();
        const motivo = d.motivo ?? null;
        await tx.murales.update({
          where: { id },
          data: {
            estado, motivo, decidido_por: yo(res), decidido_en: ahora, movido_en: ahora,
            dominio_publico: d.accion === 'publicar_con_foto', autor: d.accion === 'publicar_con_foto' ? d.autor! : null,
          },
        });
        if (estado === 'publicado') await tx.fotos.updateMany({ where: { mural_id: id, estado: 'en_revision' }, data: { estado: 'puesta', que_se_ve: leyendaDelMural(m.donde), borrar_en: null } });
        // La que tiene gente o patentes no se guarda.
        else if (estado === 'otra_foto') await borrarFotosDe(tx, { mural_id: id });
        else await tx.fotos.updateMany({ where: { mural_id: id, estado: 'en_revision' }, data: { borrar_en: enDias(DIAS_PARA_REVISAR) } });
        const objeto = { tipo: 'mural' as const, id };
        const hecho = id + ':' + ahora.toISOString();
        const propio = m.reclamos.find((x) => x.usuario_id === m.sumado_por);
        // Lo sumó quien dice que lo pintó: si no se publica, lo lee en «Mis murales», con el mismo motivo.
        if (propio === undefined || estado !== 'publicado')
          await avisar(tx, { para: [m.sumado_por], clase: estado === 'publicado' ? 'mural_se_ve' : estado === 'otra_foto' ? 'mural_otra_foto' : 'mural_no_se_publica', objeto, hecho });
        if (estado !== 'otra_foto') {
          // Las pruebas que nadie más va a mirar se van a los 90 días. Las de un reclamo que espera, cuando se decida.
          const miradas = m.reclamos.filter((x) => estado === 'no_publicado' || x.estado !== 'espera').map((x) => x.id);
          await tx.fotos.updateMany({ where: { reclamo_id: { in: miradas }, estado: 'en_revision', borrar_en: null }, data: { borrar_en: enDias(DIAS_PARA_REVISAR, ahora) } });
          // Y se entera su artista, o quien pidió que se mirara de nuevo, aunque lo haya sumado otra persona.
          const suyos = m.reclamos.filter((x) => (x.estado === 'comprobado' || x.otra_revision_en !== null) && (estado === 'publicado' || x.usuario_id !== m.sumado_por));
          await avisar(tx, { para: suyos.map((x) => x.usuario_id), clase: 'mural_otra_revision', objeto, hecho });
        }
        return m;
      },
      sello: (m) => ({ tipo: 'mural.revisado', payload: { nodo_key: m.nodo_key, accion: estado, ...(estado === 'publicado' ? { mural_id: id } : {}) } }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { id, estado } });
  }),
);

// ── De quién es ──

const ABIERTOS = ['espera', 'pide_mas', 'comprobado'];
const RECLAMO = {
  id: true, usuario_id: true, estado: true, creado_en: true, movido_en: true, nombre_artistico: true, otras_personas: true, palabras: true, aclaracion: true, pruebas: true,
  muestra_foto: true, recibe_mensajes: true, recibe_aportes: true, otra_revision: true, otra_revision_en: true, decidido_por: true, decidido_en: true,
  _count: { select: { fotos: { where: { uso: 'prueba_mural', estado: 'en_revision' } } } },
} as const;
interface ReclamoFila {
  id: string; usuario_id: string; estado: string; creado_en: Date; movido_en: Date; nombre_artistico: string; otras_personas: string | null; palabras: string | null; aclaracion: string | null; pruebas: string[];
  muestra_foto: boolean; recibe_mensajes: boolean; recibe_aportes: boolean; otra_revision: string | null; otra_revision_en: Date | null; decidido_por: string | null; decidido_en: Date | null;
  _count: { fotos: number };
}
interface EnDisputa {
  id: string; nodo_key: string; artista_dicho: string | null; fotos: Array<{ id: string }>; reclamos: ReclamoFila[];
}
async function losReclamos(base: Pick<Tx, 'murales'>, muralId: string): Promise<{ m: EnDisputa; visto: string }> {
  const m = (await base.murales.findFirst({
    where: { id: muralId, estado: 'publicado', reclamos: { some: { estado: 'espera' } } },
    select: { id: true, nodo_key: true, artista_dicho: true, fotos: LA_FOTO, reclamos: { where: { estado: { in: ABIERTOS } }, select: RECLAMO, orderBy: [{ creado_en: 'asc' }, { id: 'asc' }] } },
  })) as EnDisputa | null;
  if (m === null) throw noEsta();
  return { m, visto: vistoDe([m.id, m.fotos[0]?.id, m.reclamos.map((r) => [r.id, r.estado, r.movido_en, r._count.fotos, r.palabras])]) };
}
/** Pidieron otra revisión después de la última decisión. */
const pidioOtra = (r: ReclamoFila): boolean => r.otra_revision_en !== null && r.decidido_en !== null && r.otra_revision_en > r.decidido_en;

router.get(
  '/murales/reclamos/:muralId',
  requireJwt,
  requireRole('moderador', 'admin'),
  ruta('los reclamos de uno', async (req, res) => {
    const { m, visto } = await losReclamos(prisma, req.params.muralId);
    await noEsParte(prisma, res, m.id);
    const data: ReclamosPorDecidir = {
      visto,
      foto_id: m.fotos[0]?.id ?? null,
      artista_dicho: m.artista_dicho,
      reclamos: m.reclamos.map((r) => ({
        id: r.id,
        mandado_en: r.creado_en.toISOString(),
        nombre_artistico: r.nombre_artistico,
        otras_personas: r.otras_personas,
        palabras: r.palabras,
        aclaracion: r.aclaracion,
        pruebas: r.pruebas as PruebaDeMural[],
        cuantas: r._count.fotos,
        pide: { foto: r.muestra_foto, mensajes: r.recibe_mensajes, aportes: r.recibe_aportes },
        ya_comprobado: r.estado === 'comprobado',
        otra_revision: pidioOtra(r) ? r.otra_revision : null,
      })),
    };
    res.json({ success: true, data });
  }),
);

// GET /api/gestion/murales/reclamos/:muralId/pruebas/:reclamoId — se anota antes de mostrar; sin eso, las fotos no se abren.
router.get(
  '/murales/reclamos/:muralId/pruebas/:reclamoId',
  requireJwt,
  requireRole('moderador', 'admin'),
  ruta('ver las pruebas', async (req, res) => {
    const { m } = await losReclamos(prisma, req.params.muralId);
    await noEsParte(prisma, res, m.id);
    const reclamo = m.reclamos.find((r) => r.id === req.params.reclamoId);
    if (reclamo === undefined) throw noEsta();
    await prisma.accesos_a_datos.create({ data: { usuario_id: yo(res), objeto_tipo: 'mural_pruebas', objeto_id: reclamo.id, campos: ['pruebas'] } });
    const fotos = (await prisma.fotos.findMany({ where: { reclamo_id: reclamo.id, uso: 'prueba_mural', estado: 'en_revision' }, orderBy: [{ creada_en: 'asc' }, { id: 'asc' }], select: { id: true } })) as Array<{ id: string }>;
    res.json({ success: true, data: { fotos: fotos.map((f) => f.id) } });
  }),
);

/** Cierra o deja esperando un reclamo, con su aviso. Las pruebas se van a los 90 días. */
async function decidir(tx: Tx, res: Response, mural_id: string, r: ReclamoFila, estado: 'comprobado' | 'pide_mas' | 'no_comprobado', motivo: string | null, ahora: Date, sinPalabras: string[] = []): Promise<void> {
  await tx.mural_reclamos.update({
    where: { id: r.id },
    data: {
      estado, motivo, decidido_por: yo(res), decidido_en: ahora, movido_en: ahora,
      comprobado_en: estado === 'comprobado' ? (r.estado === 'comprobado' ? undefined : ahora) : null,
      ...(sinPalabras.includes(r.id) ? { palabras: null, sin_palabras: true } : {}),
    },
  });
  await tx.fotos.updateMany({ where: { reclamo_id: r.id, estado: 'en_revision' }, data: { borrar_en: enDias(DIAS_PARA_REVISAR, ahora) } });
  if (r.estado === 'comprobado' && estado === 'comprobado') return;
  await avisar(tx, {
    para: [r.usuario_id],
    clase: estado === 'comprobado' ? 'mural_es_tuyo' : estado === 'pide_mas' ? 'mural_mas_pruebas' : 'mural_no_comprobado',
    objeto: { tipo: 'mural', id: mural_id },
    hecho: r.id + ':' + ahora.toISOString(),
  });
}
/** Con quien no es parte, mirando lo mismo que hay ahora, y sin que conteste su propia decisión. */
async function paraDecidir(tx: Tx, res: Response, muralId: string, visto: string): Promise<EnDisputa> {
  await turnoDelMural(tx, muralId);
  const ahora = await losReclamos(tx, muralId);
  await noEsParte(tx, res, muralId);
  if (ahora.visto !== visto) throw cambio();
  if (ahora.m.reclamos.some((r) => pidioOtra(r) && r.decidido_por === yo(res)) && (await hayOtraPersona(tx, yo(res), muralId))) throw new Rechazo(403, 'pidieron que lo mire otra persona');
  return ahora.m;
}

router.post(
  '/murales/reclamos/:muralId/decision',
  requireJwt,
  requireRole('moderador', 'admin'),
  ruta('decidir un reclamo', async (req, res) => {
    const d = leerPedido(MuralReclamoDecisionSchema, req.body);
    if (d.motivo !== undefined) sinContactoEnMensaje(d.motivo);
    const { muralId } = req.params;
    const estado = d.accion === 'confirmar' ? 'comprobado' : d.accion === 'pedir_mas' ? 'pide_mas' : 'no_comprobado';
    const r = await registrar({
      escribir: async (tx) => {
        const m = await paraDecidir(tx, res, muralId, d.visto);
        if (m.reclamos.length !== 1) throw cambio();
        await decidir(tx, res, muralId, m.reclamos[0], estado, d.motivo ?? null, new Date(), d.sin_palabras);
        return m;
      },
      sello: (m) => ({ tipo: 'mural.artista', payload: { nodo_key: m.nodo_key, accion: estado, ...(estado === 'comprobado' ? { mural_id: muralId } : {}) } }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { mural_id: muralId, estado } });
  }),
);

router.post(
  '/murales/disputas/:muralId/decision',
  requireJwt,
  requireRole('moderador', 'admin'),
  ruta('decidir una disputa', async (req, res) => {
    const d = leerPedido(MuralDisputaDecisionSchema, req.body);
    sinContactoEnMensaje(d.motivo);
    const { muralId } = req.params;
    const r = await registrar({
      escribir: async (tx) => {
        const m = await paraDecidir(tx, res, muralId, d.visto);
        if (m.reclamos.length < 2 || (d.de_quien === 'una' && !m.reclamos.some((x) => x.id === d.reclamo_id))) throw cambio();
        const ahora = new Date();
        for (const x of m.reclamos) {
          const estado = d.de_quien === 'no_se_sabe' ? 'pide_mas' : d.de_quien === 'todas' || x.id === d.reclamo_id ? 'comprobado' : 'no_comprobado';
          await decidir(tx, res, muralId, x, estado, d.motivo, ahora, d.sin_palabras);
        }
        return m;
      },
      sello: (m) => ({ tipo: 'mural.artista', payload: { nodo_key: m.nodo_key, accion: d.de_quien === 'no_se_sabe' ? 'pide_mas' : 'comprobado', ...(d.de_quien === 'no_se_sabe' ? {} : { mural_id: muralId }) } }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { mural_id: muralId, de_quien: d.de_quien } });
  }),
);

// ── La cuenta para aportes ──

interface CuentaFila { id: string; mural_id: string; usuario_id: string; nombre_completo: string; alias: string; alias_cargado_en: Date; alias_visible_desde: Date | null; mural: { nodo_key: string } }
async function laCuenta(base: Pick<Tx, 'mural_reclamos'>, id: string): Promise<{ c: CuentaFila; visto: string }> {
  const c = (await base.mural_reclamos.findFirst({
    where: { id, estado: 'comprobado', recibe_aportes: true, alias_estado: 'por_comprobar', mural: { estado: 'publicado' } },
    select: { id: true, mural_id: true, usuario_id: true, nombre_completo: true, alias: true, alias_cargado_en: true, alias_visible_desde: true, mural: { select: { nodo_key: true } } },
  })) as CuentaFila | null;
  if (c === null) throw noEsta();
  return { c, visto: vistoDe([c.id, c.nombre_completo, c.alias, c.alias_cargado_en]) };
}

router.get(
  '/murales/cuentas/:id',
  requireJwt,
  requireRole('moderador', 'admin'),
  ruta('una cuenta', async (req, res) => {
    const { c, visto } = await laCuenta(prisma, req.params.id);
    await noEsParte(prisma, res, c.mural_id);
    await prisma.accesos_a_datos.create({ data: { usuario_id: yo(res), objeto_tipo: 'mural_cuenta', objeto_id: c.id, campos: ['nombre_completo', 'alias'] } });
    const data: CuentaDeMuralPorDecidir = { visto, nombre_completo: c.nombre_completo, alias: c.alias };
    res.json({ success: true, data });
  }),
);

router.post(
  '/murales/cuentas/:id/decision',
  requireJwt,
  requireRole('moderador', 'admin'),
  ruta('decidir una cuenta', async (req, res) => {
    const d = leerPedido(MuralCuentaDecisionSchema, req.body);
    const { id } = req.params;
    const mural_id = (await laCuenta(prisma, id)).c.mural_id;
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelMural(tx, mural_id);
        const { c, visto } = await laCuenta(tx, id);
        await noEsParte(tx, res, mural_id);
        if (visto !== d.visto) throw cambio();
        const ahora = new Date();
        const coincide = d.accion === 'coincide';
        await tx.mural_reclamos.update({
          where: { id },
          data: coincide
            ? { nombre_completo: null, alias_estado: 'comprobado', alias_comprobado_en: ahora, alias_visible_desde: c.alias_visible_desde !== null && c.alias_visible_desde > ahora ? c.alias_visible_desde : ahora }
            : { nombre_completo: null, alias: null, alias_estado: 'no_coincide' },
        });
        await avisar(tx, { para: [c.usuario_id], clase: coincide ? 'mural_cuenta_coincide' : 'mural_cuenta_no_coincide', objeto: { tipo: 'mural', id: mural_id }, hecho: id + ':' + ahora.toISOString() });
        return c;
      },
      sello: (c) => ({ tipo: 'mural.cuenta', payload: { nodo_key: c.mural.nodo_key, accion: d.accion } }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { id, accion: d.accion } });
  }),
);

// ── Lo que avisaron ──

interface AvisoFila { id: string; que_tiene: string; detalle: string | null }
interface AvisosJuntos { mural_id: string; mensaje_id: string | null; texto: string | null; nodo_key: string; avisos: AvisoFila[]; visto: string }
/** Todos los que esperan sobre lo mismo. Quién avisó no sale. */
async function losAvisos(base: Pick<Tx, 'mural_avisos'>, id: string): Promise<AvisosJuntos> {
  const uno = (await base.mural_avisos.findFirst({
    where: { id, estado: 'espera', OR: [{ mensaje_id: { not: null } }, { mural: { estado: 'publicado' } }] },
    select: { mural_id: true, mensaje_id: true, mensaje: { select: { texto: true } }, mural: { select: { nodo_key: true } } },
  })) as { mural_id: string; mensaje_id: string | null; mensaje: { texto: string } | null; mural: { nodo_key: string } } | null;
  if (uno === null) throw noEsta();
  const { mural_id, mensaje_id } = uno;
  const avisos = (await base.mural_avisos.findMany({ where: { mural_id, mensaje_id, estado: 'espera' }, orderBy: [{ creado_en: 'asc' }, { id: 'asc' }], select: { id: true, que_tiene: true, detalle: true } })) as AvisoFila[];
  return { mural_id, mensaje_id, texto: uno.mensaje?.texto ?? null, nodo_key: uno.mural.nodo_key, avisos, visto: vistoDe(avisos.map((a) => a.id)) };
}
/** Quien avisó no decide sobre lo que avisó, si hay alguien más. */
async function noLoAviso(base: Pick<Tx, 'mural_avisos' | 'usuarios'>, res: Response, a: AvisosJuntos): Promise<void> {
  const mio = (await base.mural_avisos.count({ where: { id: { in: a.avisos.map((x) => x.id) }, usuario_id: yo(res) } })) > 0;
  if (mio && (await hayOtraPersona(base, yo(res), a.mural_id))) throw new Rechazo(403, 'lo avisaste vos: lo mira otra persona');
}

router.get(
  '/murales/avisos/:id',
  requireJwt,
  requireRole('moderador', 'admin'),
  ruta('un aviso', async (req, res) => {
    const a = await losAvisos(prisma, req.params.id);
    await noEsParte(prisma, res, a.mural_id);
    const data: AvisoDeMuralPorDecidir = {
      visto: a.visto,
      mural_id: a.mural_id,
      mensaje: a.texto,
      que_tiene: [...new Set(a.avisos.map((x) => x.que_tiene as QueTieneUnMural))],
      detalles: a.avisos.flatMap((x) => (x.detalle === null ? [] : [x.detalle])),
    };
    res.json({ success: true, data });
  }),
);

router.post(
  '/murales/avisos/:id/decision',
  requireJwt,
  requireRole('moderador', 'admin'),
  ruta('decidir un aviso', async (req, res) => {
    const d = leerPedido(MuralAvisoDecisionSchema, req.body);
    sinContactoEnMensaje(d.motivo);
    const mural_id = (await losAvisos(prisma, req.params.id)).mural_id;
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelMural(tx, mural_id);
        const a = await losAvisos(tx, req.params.id);
        await noEsParte(tx, res, mural_id);
        await noLoAviso(tx, res, a);
        if (a.visto !== d.visto) throw cambio();
        const ahora = new Date();
        await tx.mural_avisos.updateMany({ where: { id: { in: a.avisos.map((x) => x.id) } }, data: { estado: 'decidido', accion: d.accion, motivo: d.motivo, decidido_por: yo(res), decidido_en: ahora } });
        if (d.accion === 'sacar' && a.mensaje_id !== null) await tx.mural_mensajes.delete({ where: { id: a.mensaje_id } });
        if (d.accion === 'sacar' && a.mensaje_id === null) {
          const suyos = (await tx.mural_reclamos.findMany({ where: { mural_id, estado: { in: ABIERTOS } }, select: { usuario_id: true } })) as Array<{ usuario_id: string }>;
          await tx.murales.update({ where: { id: mural_id }, data: { estado: 'no_publicado', motivo: d.motivo, decidido_por: yo(res), decidido_en: ahora, movido_en: ahora } });
          await tx.fotos.updateMany({ where: { mural_id, estado: 'puesta' }, data: { estado: 'en_revision', borrar_en: enDias(DIAS_PARA_REVISAR, ahora) } });
          await avisar(tx, { para: suyos.map((s) => s.usuario_id), clase: 'mural_fuera', objeto: { tipo: 'mural', id: mural_id }, hecho: mural_id + ':' + ahora.toISOString() });
        }
        return a;
      },
      sello: (a) => ({ tipo: 'mural.revisado', payload: { nodo_key: a.nodo_key, accion: a.mensaje_id !== null ? 'mensaje_avisado' : d.accion === 'sacar' ? 'sacado_de_la_vista' : 'sigue' } }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { accion: d.accion } });
  }),
);

export default router;
