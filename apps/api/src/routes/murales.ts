import { Router, type NextFunction, type Request, type Response } from 'express';
import { prisma, type Prisma } from '@delocalsoy/db';
import {
  HORAS_ALIAS_NUEVO,
  MuralAvisoSchema,
  MuralCuentaSchema,
  MuralesQuerySchema,
  MuralMasPruebasSchema,
  MuralMensajeSchema,
  MuralMuestraSchema,
  MuralOtraFotoSchema,
  MuralOtraRevisionSchema,
  MuralReclamarSchema,
  MuralRespuestaSchema,
  MuralSumarSchema,
  PRUEBAS_MAXIMAS,
  type ArtistaDeUnMural,
  type EstadoDeAlias,
  type EstadoDeMural,
  type EstadoDeReclamo,
  type FichaDeMural,
  type MiMural,
  type MiMuralEntero,
  type MuralConmigo,
  type MuralEnLista,
  type MuralesDelLugar,
  type MuralSumado,
} from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { avisar } from '../lib/avisar.js';
import { conCodigo } from '../lib/conCodigo.js';
import {
  aliasALaVista,
  borrarFotosDe,
  centroDe,
  LA_FOTO,
  leerPedido,
  lugarDe,
  mismaEsquina,
  puedePedirOtra,
  RechazoConCodigo,
  rutaDeMurales as ruta,
  sacarArtista,
  seVeLaFoto,
  sinContacto,
  sinContactoEnMensaje,
  turnoDelMural,
  usarFotos,
  yo,
} from '../lib/murales.js';
import { pasoElLimite, pasoElLimitePorIp, unaVezPorIp } from '../lib/rate-limit.js';
import { caminoDeClaves, leerUnidades, nodoDe, ref } from '../lib/territorio.js';
import { segundoPasoActivo } from '../lib/titular.js';
import { Rechazo, registrar, turno, type Registro, type Tx } from '../nucleo/index.js';

/**
 * Murales y arte del lugar (3.10). Lo que cualquiera ve, lo que suma una cuenta y
 * lo que maneja quien lo pintó. Las gracias y los mensajes van sin sello: un sello
 * es público, y cuántos tiene un mural lo ve solo su artista.
 */
const router: Router = Router();
const UN_DIA = 86_400;
const HORA_MS = 3_600_000;
/** Ningún lugar llega hoy; si llega, la lista avisa en vez de cortar callada. */
const TOPE = 1000;
const noEsta = () => new Rechazo(404, 'mural no encontrado');

function guardado<T>(r: Registro<T>): T {
  if (r.estado === 'duplicado') throw new Rechazo(409, 'eso ya está guardado');
  return r.fila;
}
const sello = (tipo: string, nodo_key: string, accion: string, mural_id?: string) => ({ tipo, payload: { nodo_key, accion, ...(mural_id === undefined ? {} : { mural_id }) } });

function conCuentaSiHay(req: Request, res: Response, next: NextFunction): void {
  if (/^(?:Bearer)?\s*$/.test(req.get('authorization') ?? '')) next();
  else requireJwt(req, res, next);
}

// ── Lo que ve cualquiera ──

const A_LA_VISTA = {
  id: true, nombre: true, donde: true, nodo_key: true, subnodo_key: true, lat: true, lng: true,
  estado: true, dominio_publico: true, sin_foto: true, autor: true,
  fotos: LA_FOTO,
  reclamos: {
    where: { estado: 'comprobado' },
    orderBy: [{ comprobado_en: 'asc' }, { id: 'asc' }],
    select: {
      id: true, usuario_id: true, estado: true, nombre_artistico: true, palabras: true, comprobado_en: true,
      muestra_foto: true, recibe_mensajes: true, recibe_aportes: true, alias: true, alias_estado: true, alias_visible_desde: true,
    },
  },
} satisfies Prisma.muralesSelect;
type Visto = Prisma.muralesGetPayload<{ select: typeof A_LA_VISTA }>;
type Unidades = Awaited<ReturnType<typeof leerUnidades>>;

const enLista = (m: Visto, unidades: Unidades): MuralEnLista => ({
  id: m.id,
  nombre: m.nombre,
  donde: m.donde,
  lugar: lugarDe(unidades, m),
  punto: m.lat === null || m.lng === null ? null : { lat: m.lat, lng: m.lng },
  artistas: m.reclamos.map((r) => r.nombre_artistico),
  foto_id: seVeLaFoto(m) ? (m.fotos[0]?.id ?? null) : null,
  dominio_publico: m.dominio_publico,
  autor: m.dominio_publico ? m.autor : null,
});

async function publicado(id: string): Promise<Visto> {
  const mural = (await prisma.murales.findFirst({ where: { id, estado: 'publicado' }, select: A_LA_VISTA })) as Visto | null;
  if (mural === null) throw noEsta();
  return mural;
}

// GET /api/murales?lugar= — los del lugar y los de adentro, por nombre. La cercanía la ordena quien mira.
router.get(
  '/',
  ruta('lista', async (req, res) => {
    const { lugar } = leerPedido(MuralesQuerySchema, req.query);
    const nodo = await nodoDe(lugar);
    if (nodo === null) throw new Rechazo(404, 'lugar no encontrado');
    const unidades = await leerUnidades(nodo);
    const adentro = [...unidades.keys()].filter((c) => caminoDeClaves(unidades, c).includes(lugar));
    const filas = (await prisma.murales.findMany({
      where: { nodo_key: nodo, estado: 'publicado', ...(lugar === nodo ? {} : { subnodo_key: { in: adentro } }) },
      select: A_LA_VISTA,
      orderBy: [{ creado_en: 'asc' }, { id: 'asc' }],
      take: TOPE + 1,
    })) as Visto[];
    if (filas.length > TOPE) console.warn('[murales] un lugar pasó el tope de la lista');
    const data: MuralesDelLugar = {
      lugar: ref(unidades.get(lugar)!),
      departamento: nodo,
      centro: centroDe(unidades, lugar),
      murales: filas.slice(0, TOPE).map((m) => enLista(m, unidades)),
    };
    res.json({ success: true, data });
  }),
);

// ── Sumar ──

interface Donde { lugar: string; donde: string; punto: { lat: number; lng: number } | null; nombre: string | null; foto_id: string }
/**
 * Un mural nuevo, con su foto, a esperar que lo miren. El que su artista pidió
 * sacar no vuelve, salvo que lo reclame quien lo pintó: eso lo mira una persona.
 */
async function crearMural(tx: Tx, quien: string, d: Donde, mas: { artista_dicho?: string | null; lo_pinte: boolean }): Promise<{ id: string; nodo_key: string }> {
  const nodo_key = await nodoDe(d.lugar);
  if (nodo_key === null) throw new Rechazo(404, 'lugar no encontrado');
  await turno(tx, 'murales-de:' + nodo_key);
  if (!mas.lo_pinte) {
    const sacados = (await tx.murales.findMany({ where: { nodo_key, estado: 'sacado' }, select: { donde: true } })) as Array<{ donde: string }>;
    if (sacados.some((s) => mismaEsquina(s.donde) === mismaEsquina(d.donde)))
      throw new RechazoConCodigo(409, 'sacado', 'ahí había un mural que su artista pidió sacar, y no se puede volver a sumar. Si es otro, contá mejor dónde está');
  }
  const { id } = await tx.murales.create({
    data: {
      nodo_key,
      subnodo_key: d.lugar === nodo_key ? null : d.lugar,
      donde: d.donde,
      lat: d.punto?.lat ?? null,
      lng: d.punto?.lng ?? null,
      nombre: d.nombre,
      artista_dicho: mas.artista_dicho ?? null,
      sumado_por: quien,
    },
    select: { id: true },
  });
  await usarFotos(tx, [d.foto_id], quien, 'mural', { mural_id: id });
  return { id, nodo_key };
}

// POST /api/murales — uno que se vio en el barrio.
router.post(
  '/',
  requireJwt,
  ruta('sumar', async (req, res) => {
    const pedido = leerPedido(MuralSumarSchema, req.body);
    sinContacto([pedido.donde, pedido.nombre, pedido.artista]);
    if (await pasoElLimite(res, 'murales:' + yo(res), 10, UN_DIA)) return;
    const mural = guardado(
      await registrar({
        escribir: (tx) => crearMural(tx, yo(res), pedido, { artista_dicho: pedido.artista, lo_pinte: false }),
        sello: (m) => sello('mural.sumado', m.nodo_key, 'sumado'),
      }),
    );
    res.status(201).json({ success: true, data: { id: mural.id } });
  }),
);

// GET /api/murales/sumados — lo que sumó esta cuenta y en qué quedó.
router.get(
  '/sumados',
  requireJwt,
  ruta('sumados', async (_req, res) => {
    const filas = (await prisma.murales.findMany({
      where: { sumado_por: yo(res), estado: { not: 'sacado' }, reclamos: { none: { usuario_id: yo(res) } } },
      select: { id: true, nombre: true, donde: true, nodo_key: true, subnodo_key: true, estado: true, motivo: true, creado_en: true },
      orderBy: [{ creado_en: 'desc' }, { id: 'desc' }],
      take: 100,
    })) as Array<{ id: string; nombre: string | null; donde: string; nodo_key: string; subnodo_key: string | null; estado: string; motivo: string | null; creado_en: Date }>;
    const unidades = await leerUnidades(null);
    const data: MuralSumado[] = filas.map((m) => ({
      id: m.id,
      nombre: m.nombre,
      donde: m.donde,
      lugar: lugarDe(unidades, m),
      estado: m.estado as EstadoDeMural,
      motivo: m.estado === 'otra_foto' || m.estado === 'no_publicado' ? m.motivo : null,
      sumado_en: m.creado_en.toISOString(),
    }));
    res.json({ success: true, data });
  }),
);

// POST /api/murales/:id/foto — la otra foto que pidió la moderación.
router.post(
  '/:id/foto',
  requireJwt,
  ruta('otra foto', async (req, res) => {
    const { foto_id } = leerPedido(MuralOtraFotoSchema, req.body);
    const { id } = req.params;
    guardado(
      await registrar({
        escribir: async (tx) => {
          await turnoDelMural(tx, id);
          const mural = (await tx.murales.findFirst({ where: { id, sumado_por: yo(res) }, select: { estado: true, nodo_key: true } })) as { estado: string; nodo_key: string } | null;
          if (mural === null) throw noEsta();
          if (mural.estado !== 'otra_foto') throw new Rechazo(409, 'este mural no espera otra foto');
          await borrarFotosDe(tx, { mural_id: id });
          await usarFotos(tx, [foto_id], yo(res), 'mural', { mural_id: id });
          await tx.murales.update({ where: { id }, data: { estado: 'espera', motivo: null, movido_en: new Date() } });
          return mural;
        },
        sello: (m) => sello('mural.sumado', m.nodo_key, 'otra_foto'),
      }),
    );
    res.json({ success: true, data: { id, estado: 'espera' } });
  }),
);

// ── Es mi mural ──

// POST /api/murales/reclamos — uno que ya está, o uno nuevo en el mismo paso.
router.post(
  '/reclamos',
  requireJwt,
  ruta('reclamar', async (req, res) => {
    const pedido = leerPedido(MuralReclamarSchema, req.body);
    sinContacto([pedido.nombre_artistico, pedido.otras_personas, pedido.palabras, pedido.nuevo?.donde, pedido.nuevo?.nombre]);
    const quien = yo(res);
    if (await pasoElLimite(res, 'mural-reclamos:' + quien, 10, UN_DIA)) return;
    if (pedido.cuenta !== undefined && !(await conCodigo(res, pedido.cuenta.codigo))) return;
    const ahora = new Date();
    const r = guardado(
      await registrar({
        escribir: async (tx) => {
          let mural: { id: string; nodo_key: string };
          if (pedido.nuevo !== undefined) mural = await crearMural(tx, quien, pedido.nuevo, { lo_pinte: true });
          else {
            await turnoDelMural(tx, pedido.mural_id!);
            const visto = (await tx.murales.findFirst({ where: { id: pedido.mural_id!, estado: 'publicado' }, select: { id: true, nodo_key: true, dominio_publico: true } })) as { id: string; nodo_key: string; dominio_publico: boolean } | null;
            if (visto === null) throw noEsta();
            if (visto.dominio_publico) throw new Rechazo(409, 'quien pintó este mural murió hace más de 70 años. Si no es así, avisá que algo está mal');
            mural = visto;
          }
          const antes = (await tx.mural_reclamos.findUnique({ where: { mural_id_usuario_id: { mural_id: mural.id, usuario_id: quien } }, select: { id: true, estado: true, alias_comprobado_en: true } })) as { id: string; estado: string; alias_comprobado_en: Date | null } | null;
          if (antes?.estado === 'comprobado') throw new Rechazo(409, 'ya comprobamos que es tuyo: está en «Mis murales»');
          if (antes !== null && antes.estado !== 'no_comprobado') throw new Rechazo(409, 'ya lo estamos comprobando: está en «Mis murales»');
          // Igual que al cambiarlo desde «Mis murales»: si ya hubo uno comprobado, el nuevo espera 24 horas.
          const cambiaElAlias = pedido.cuenta !== undefined && antes !== null && antes.alias_comprobado_en !== null;
          const datos = {
            estado: 'espera',
            nombre_artistico: pedido.nombre_artistico,
            otras_personas: pedido.otras_personas,
            palabras: pedido.palabras,
            sin_palabras: false,
            pruebas: pedido.pruebas,
            aclaracion: null,
            muestra_foto: pedido.muestra_foto,
            recibe_mensajes: pedido.recibe_mensajes,
            recibe_aportes: pedido.cuenta !== undefined,
            nombre_completo: pedido.cuenta?.nombre_completo ?? null,
            alias: pedido.cuenta?.alias ?? null,
            alias_estado: pedido.cuenta === undefined ? null : 'por_comprobar',
            alias_cargado_en: pedido.cuenta === undefined ? null : ahora,
            alias_visible_desde: cambiaElAlias ? new Date(ahora.getTime() + HORAS_ALIAS_NUEVO * HORA_MS) : null,
            motivo: null,
            otra_revision: null,
            movido_en: ahora,
          };
          if (antes !== null) await borrarFotosDe(tx, { reclamo_id: antes.id });
          const { id } =
            antes === null
              ? await tx.mural_reclamos.create({ data: { ...datos, mural_id: mural.id, usuario_id: quien }, select: { id: true } })
              : await tx.mural_reclamos.update({ where: { id: antes.id }, data: datos, select: { id: true } });
          await usarFotos(tx, pedido.fotos, quien, 'prueba_mural', { reclamo_id: id });
          if (cambiaElAlias) await avisar(tx, { para: [quien], clase: 'mural_cuenta_cambiada', objeto: { tipo: 'mural', id: mural.id }, hecho: id + ':' + ahora.toISOString() });
          return { id, mural };
        },
        // Sin decir de cuál: a quien ya lo reclamó no se le cuenta que hay otra persona.
        sello: ({ mural }) => sello('mural.artista', mural.nodo_key, 'reclamado'),
      }),
    );
    res.status(201).json({ success: true, data: { id: r.id } });
  }),
);

const MIO = {
  id: true, usuario_id: true, mural_id: true, nombre_artistico: true, sin_palabras: true, estado: true, motivo: true, otra_revision_en: true, decidido_en: true,
  creado_en: true, movido_en: true, comprobado_en: true, muestra_foto: true, recibe_mensajes: true, recibe_aportes: true,
  alias: true, alias_estado: true, alias_comprobado_en: true, alias_visible_desde: true,
  mural: {
    select: {
      id: true, nombre: true, donde: true, nodo_key: true, subnodo_key: true, estado: true, dominio_publico: true, sin_foto: true, motivo: true, decidido_en: true,
      reclamos: { where: { estado: 'comprobado' }, select: { muestra_foto: true } },
      fotos: LA_FOTO,
    },
  },
  _count: { select: { fotos: { where: { uso: 'prueba_mural', estado: 'en_revision' } }, mensajes: { where: { respuesta: null, no_llega: false } } } },
} satisfies Prisma.mural_reclamosSelect;
type Mio = Prisma.mural_reclamosGetPayload<{ select: typeof MIO }>;

const comoMio = (r: Mio, unidades: Unidades): MiMural => ({
  id: r.id,
  mural_id: r.mural_id,
  nombre: r.mural.nombre,
  donde: r.mural.donde,
  lugar: lugarDe(unidades, r.mural),
  nombre_artistico: r.nombre_artistico,
  estado: r.estado as EstadoDeReclamo,
  mural_estado: r.mural.estado as EstadoDeMural,
  motivo: r.mural.estado === 'no_publicado' || r.mural.estado === 'otra_foto' ? r.mural.motivo : r.estado === 'pide_mas' || r.estado === 'no_comprobado' ? r.motivo : null,
  puede_pedir_otra_revision: puedePedirOtra(r),
  mandado_en: r.creado_en.toISOString(),
  comprobado_en: r.comprobado_en?.toISOString() ?? null,
  pruebas: r._count.fotos,
  se_ve_la_foto: r.estado === 'comprobado' && seVeLaFoto(r.mural) && r.mural.fotos.length > 0,
  sin_contestar: r._count.mensajes,
  muestra: { foto: r.muestra_foto, mensajes: r.recibe_mensajes, aportes: r.recibe_aportes },
  sin_palabras: r.sin_palabras,
});

// GET /api/murales/mios
router.get(
  '/mios',
  requireJwt,
  ruta('mios', async (_req, res) => {
    const filas = (await prisma.mural_reclamos.findMany({ where: { usuario_id: yo(res), mural: { estado: { not: 'sacado' } } }, select: MIO, orderBy: [{ creado_en: 'desc' }, { id: 'desc' }], take: 100 })) as Mio[];
    const unidades = await leerUnidades(null);
    res.json({ success: true, data: filas.map((r) => comoMio(r, unidades)) });
  }),
);

/** El reclamo de esta cuenta; el de otra, para ella, no está. */
async function elMio(tx: Pick<Tx, 'mural_reclamos'>, id: string, quien: string): Promise<Mio> {
  const fila = (await tx.mural_reclamos.findFirst({ where: { id, usuario_id: quien, mural: { estado: { not: 'sacado' } } }, select: MIO })) as Mio | null;
  if (fila === null) throw noEsta();
  return fila;
}
const comprobado = (r: Mio): void => {
  if (r.estado !== 'comprobado') throw new Rechazo(409, 'todavía no comprobamos que es tuyo');
};
/** Toma el turno de su mural y lo vuelve a leer. */
async function conTurno(tx: Tx, id: string, quien: string): Promise<Mio> {
  const { mural_id } = await elMio(tx, id, quien);
  await turnoDelMural(tx, mural_id);
  return elMio(tx, id, quien);
}

// GET /api/murales/mios/:id — con lo que le dejaron, que ve solo su artista.
router.get(
  '/mios/:id',
  requireJwt,
  ruta('uno mio', async (req, res) => {
    const r = await elMio(prisma, req.params.id, yo(res));
    const suyo = r.estado === 'comprobado';
    const [gracias, mensajes, unidades, segundo_paso] = (await Promise.all([
      suyo ? prisma.mural_gracias.count({ where: { mural_id: r.mural_id } }) : 0,
      suyo
        ? prisma.mural_mensajes.findMany({ where: { reclamo_id: r.id, no_llega: false }, orderBy: [{ creado_en: 'desc' }, { id: 'desc' }], take: 200, select: { id: true, firma: true, texto: true, creado_en: true, respuesta: true } })
        : [],
      leerUnidades(r.mural.nodo_key),
      segundoPasoActivo(yo(res)),
    ])) as [number, Array<{ id: string; firma: string; texto: string; creado_en: Date; respuesta: string | null }>, Unidades, boolean];
    const data: MiMuralEntero = {
      ...comoMio(r, unidades),
      gracias,
      mensajes: mensajes.map(({ creado_en, ...m }) => ({ ...m, en: creado_en.toISOString() })),
      alias:
        r.alias_estado === null
          ? null
          : {
              valor: r.alias,
              estado: r.alias_estado as EstadoDeAlias,
              comprobado_en: r.alias_estado === 'comprobado' ? (r.alias_comprobado_en?.toISOString() ?? null) : null,
              visible_desde: r.alias_visible_desde?.toISOString() ?? null,
            },
      segundo_paso,
    };
    res.json({ success: true, data });
  }),
);

// PATCH /api/murales/mios/:id/muestra — vale en el momento. Dejar de recibir aportes no pide el código.
router.patch(
  '/mios/:id/muestra',
  requireJwt,
  ruta('qué se muestra', async (req, res) => {
    const pedido = leerPedido(MuralMuestraSchema, req.body);
    const fila = guardado(
      await registrar({
        escribir: async (tx) => {
          const r = await conTurno(tx, req.params.id, yo(res));
          if (pedido.aportes === true && r.alias === null) throw new RechazoConCodigo(409, 'falta_alias', 'para recibir aportes, primero cargá tu alias');
          await tx.mural_reclamos.update({
            where: { id: r.id },
            data: {
              muestra_foto: pedido.foto, recibe_mensajes: pedido.mensajes, recibe_aportes: pedido.aportes,
              // Si no quiere aportes, ya nadie va a comprobar la cuenta: el nombre completo no se guarda.
              ...(pedido.aportes === false && r.alias_estado === 'por_comprobar' ? { nombre_completo: null, alias: null, alias_estado: null, alias_cargado_en: null, alias_visible_desde: null } : {}),
            },
          });
          return elMio(tx, r.id, yo(res));
        },
        sello: (r) => sello('mural.artista', r.mural.nodo_key, 'cambio_que_se_muestra'),
      }),
    );
    res.json({ success: true, data: comoMio(fila, await leerUnidades(fila.mural.nodo_key)).muestra });
  }),
);

// PUT /api/murales/mios/:id/alias — cargarlo o cambiarlo, con el código.
router.put(
  '/mios/:id/alias',
  requireJwt,
  ruta('alias', async (req, res) => {
    const { nombre_completo, alias, codigo } = leerPedido(MuralCuentaSchema, req.body);
    const quien = yo(res);
    comprobado(await elMio(prisma, req.params.id, quien));
    if (await pasoElLimite(res, 'mural-alias:' + quien, 10, UN_DIA)) return;
    if (!(await conCodigo(res, codigo))) return;
    const ahora = new Date();
    const r = guardado(
      await registrar({
        escribir: async (tx) => {
          const antes = await conTurno(tx, req.params.id, quien);
          comprobado(antes);
          // Si alguna vez hubo uno comprobado es un cambio, aunque en el medio se haya cargado otro: así no se saltean las 24 horas.
          const cambia = antes.alias_comprobado_en !== null;
          const visible = cambia ? new Date(ahora.getTime() + HORAS_ALIAS_NUEVO * HORA_MS) : null;
          await tx.mural_reclamos.update({
            where: { id: antes.id },
            data: { nombre_completo, alias, alias_estado: 'por_comprobar', alias_cargado_en: ahora, alias_visible_desde: visible, recibe_aportes: true },
          });
          if (cambia || antes.alias !== null) {
            await avisar(tx, { para: [quien], clase: 'mural_cuenta_cambiada', objeto: { tipo: 'mural', id: antes.mural_id }, hecho: antes.id + ':' + ahora.toISOString() });
          }
          return { nodo_key: antes.mural.nodo_key, cambia, visible };
        },
        sello: ({ nodo_key, cambia }) => sello('mural.cuenta', nodo_key, cambia ? 'cambiada' : 'cargada'),
      }),
    );
    res.json({ success: true, data: { estado: 'por_comprobar', visible_desde: r.visible } });
  }),
);

// POST /api/murales/mios/:id/pruebas — las que pidió la moderación.
router.post(
  '/mios/:id/pruebas',
  requireJwt,
  ruta('más pruebas', async (req, res) => {
    const { fotos, aclaracion } = leerPedido(MuralMasPruebasSchema, req.body);
    if (aclaracion !== null) sinContactoEnMensaje(aclaracion);
    const r = guardado(
      await registrar({
        escribir: async (tx) => {
          const mio = await conTurno(tx, req.params.id, yo(res));
          if (mio.estado !== 'pide_mas') throw new Rechazo(409, 'no estamos esperando más pruebas de este mural');
          if (mio._count.fotos + fotos.length > PRUEBAS_MAXIMAS * 2) throw new Rechazo(409, 'son muchas: mandá las que mejor lo muestran');
          await tx.fotos.updateMany({ where: { reclamo_id: mio.id, estado: 'en_revision' }, data: { borrar_en: null } });
          await usarFotos(tx, fotos, yo(res), 'prueba_mural', { reclamo_id: mio.id });
          await tx.mural_reclamos.update({ where: { id: mio.id }, data: { estado: 'espera', aclaracion, motivo: null, movido_en: new Date() } });
          return mio;
        },
        sello: (m) => sello('mural.artista', m.mural.nodo_key, 'mas_pruebas'),
      }),
    );
    res.json({ success: true, data: { id: r.id, estado: 'espera' } });
  }),
);

// POST /api/murales/mios/:id/otra-revision — una sola vez, y la mira otra persona si la hay.
router.post(
  '/mios/:id/otra-revision',
  requireJwt,
  ruta('otra revisión', async (req, res) => {
    const { por_que } = leerPedido(MuralOtraRevisionSchema, req.body);
    sinContactoEnMensaje(por_que);
    const r = guardado(
      await registrar({
        escribir: async (tx) => {
          const mio = await conTurno(tx, req.params.id, yo(res));
          if (!puedePedirOtra(mio)) throw new Rechazo(409, 'de esta decisión no se puede pedir otra revisión');
          const ahora = new Date();
          await tx.mural_reclamos.update({
            where: { id: mio.id },
            data: { otra_revision: por_que, otra_revision_en: ahora, ...(mio.estado === 'comprobado' ? {} : { estado: 'espera', motivo: null, movido_en: ahora }) },
          });
          await tx.fotos.updateMany({ where: { reclamo_id: mio.id, estado: 'en_revision' }, data: { borrar_en: null } });
          if (mio.mural.estado === 'no_publicado') {
            const { count } = await tx.fotos.updateMany({ where: { mural_id: mio.mural_id, estado: { in: ['en_revision', 'puesta'] } }, data: { estado: 'en_revision', borrar_en: null } });
            if (count === 0) throw new Rechazo(409, 'la foto del mural ya no está: sumalo de nuevo');
            await tx.murales.update({ where: { id: mio.mural_id }, data: { estado: 'espera', movido_en: ahora } });
          }
          return mio;
        },
        sello: (m) => sello('mural.artista', m.mural.nodo_key, 'otra_revision'),
      }),
    );
    res.json({ success: true, data: { id: r.id } });
  }),
);

// DELETE /api/murales/mios/:id — sacarlo de la plataforma, o dejar de reclamarlo.
router.delete(
  '/mios/:id',
  requireJwt,
  ruta('sacarlo', async (req, res) => {
    const quien = yo(res);
    const r = guardado(
      await registrar({
        escribir: async (tx) => {
          const mio = await conTurno(tx, req.params.id, quien);
          const { solo } = await sacarArtista(tx, mio);
          const nodo_key = mio.mural.nodo_key;
          if (mio.estado !== 'comprobado') {
            // El que sumó para reclamarlo y nunca se publicó se va con el reclamo.
            const nuevo = { id: mio.mural_id, sumado_por: quien, estado: { in: ['espera', 'otra_foto', 'no_publicado'] } };
            if ((await tx.murales.count({ where: nuevo })) > 0) {
              await borrarFotosDe(tx, { mural_id: mio.mural_id });
              await tx.murales.deleteMany({ where: nuevo });
            }
            return { nodo_key, sacado: false };
          }
          if (!solo) return { nodo_key, sacado: false };
          const ahora = new Date();
          await borrarFotosDe(tx, { mural_id: mio.mural_id });
          const otros = (await tx.mural_reclamos.findMany({ where: { mural_id: mio.mural_id }, select: { id: true } })) as Array<{ id: string }>;
          await borrarFotosDe(tx, { reclamo_id: { in: otros.map((o) => o.id) } });
          await tx.mural_reclamos.deleteMany({ where: { mural_id: mio.mural_id } });
          await tx.mural_avisos.deleteMany({ where: { mural_id: mio.mural_id } });
          // Queda solo lo que hace falta para que nadie lo vuelva a sumar sin su permiso.
          await tx.murales.update({
            where: { id: mio.mural_id },
            data: { estado: 'sacado', lat: null, lng: null, artista_dicho: null, autor: null, sumado_por: null, motivo: null, decidido_por: null, decidido_en: ahora },
          });
          return { nodo_key, sacado: true };
        },
        sello: ({ nodo_key, sacado }) => (sacado ? sello('mural.sacado', nodo_key, 'sacado') : sello('mural.artista', nodo_key, 'se_fue')),
      }),
    );
    res.json({ success: true, data: { sacado: r.sacado } });
  }),
);

/** Un mensaje de los que le dejaron, con su mural tomado. */
async function suMensaje(tx: Tx, reclamoId: string, mensajeId: string, quien: string) {
  const mio = await conTurno(tx, reclamoId, quien);
  comprobado(mio);
  const mensaje = (await tx.mural_mensajes.findFirst({ where: { id: mensajeId, reclamo_id: mio.id, no_llega: false }, select: { id: true, usuario_id: true, respuesta: true } })) as { id: string; usuario_id: string; respuesta: string | null } | null;
  if (mensaje === null) throw new Rechazo(404, 'mensaje no encontrado');
  return { mio, mensaje };
}

// POST /api/murales/mios/:id/mensajes/:mensajeId/respuesta — una sola vez.
router.post(
  '/mios/:id/mensajes/:mensajeId/respuesta',
  requireJwt,
  ruta('contestar', async (req, res) => {
    const { texto } = leerPedido(MuralRespuestaSchema, req.body);
    sinContactoEnMensaje(texto);
    await prisma.$transaction(async (tx: Tx) => {
      const { mio, mensaje } = await suMensaje(tx, req.params.id, req.params.mensajeId, yo(res));
      if (mensaje.respuesta !== null) throw new Rechazo(409, 'ya lo contestaste');
      if ((await tx.mural_bloqueos.count({ where: { artista_id: yo(res), usuario_id: mensaje.usuario_id } })) > 0) throw new Rechazo(409, 'avisaste de quien escribió esto: no se le puede contestar');
      await tx.mural_mensajes.update({ where: { id: mensaje.id }, data: { respuesta: texto, respondido_en: new Date() } });
      await avisar(tx, { para: [mensaje.usuario_id], clase: 'mural_respuesta', objeto: { tipo: 'mural', id: mio.mural_id }, hecho: mensaje.id });
    });
    res.status(201).json({ success: true, data: { respuesta: texto } });
  }),
);

// POST /api/murales/mios/:id/mensajes/:mensajeId/avisar — no le escribe más, y lo mira la moderación.
router.post(
  '/mios/:id/mensajes/:mensajeId/avisar',
  requireJwt,
  ruta('avisar de un mensaje', async (req, res) => {
    const pedido = leerPedido(MuralAvisoSchema, req.body);
    if (pedido.detalle) sinContactoEnMensaje(pedido.detalle);
    const quien = yo(res);
    await prisma.$transaction(async (tx: Tx) => {
      const { mio, mensaje } = await suMensaje(tx, req.params.id, req.params.mensajeId, quien);
      await tx.mural_bloqueos.createMany({ data: [{ artista_id: quien, usuario_id: mensaje.usuario_id }], skipDuplicates: true });
      await tx.mural_avisos.createMany({ data: [{ mural_id: mio.mural_id, mensaje_id: mensaje.id, usuario_id: quien, que_tiene: pedido.que_tiene, detalle: pedido.detalle || null }], skipDuplicates: true });
    });
    res.status(201).json({ success: true, data: { bloqueado: true } });
  }),
);

// ── Un mural ── (después de las rutas con nombre)

// GET /api/murales/:id
router.get(
  '/:id',
  ruta('ficha', async (req, res) => {
    const m = await publicado(req.params.id);
    const { artistas: _, ...resto } = enLista(m, await leerUnidades(m.nodo_key));
    const data: FichaDeMural = {
      ...resto,
      artistas: m.reclamos.map((r): ArtistaDeUnMural => {
        const alias = aliasALaVista(r);
        return {
          id: r.id,
          nombre: r.nombre_artistico,
          palabras: r.palabras,
          comprobado_en: r.comprobado_en!.toISOString(),
          recibe_mensajes: r.recibe_mensajes,
          recibe_aportes: alias !== null,
          alias,
        };
      }),
    };
    res.json({ success: true, data });
  }),
);

/** «alguien de Centro», por el lugar que esa cuenta dijo que es el suyo. */
async function firmaDe(base: Pick<Tx, 'usuarios'>, quien: string): Promise<string> {
  const usuario = (await base.usuarios.findUnique({ where: { id: quien }, select: { residencia_subnodo_key: true } })) as { residencia_subnodo_key: string | null } | null;
  if (!usuario?.residencia_subnodo_key) return 'alguien';
  const nodo = await nodoDe(usuario.residencia_subnodo_key);
  const nombre = nodo === null ? undefined : (await leerUnidades(nodo)).get(usuario.residencia_subnodo_key)?.nombre;
  return nombre === undefined ? 'alguien' : 'alguien de ' + nombre;
}

// GET /api/murales/:id/conmigo — lo de esta cuenta con este mural.
router.get(
  '/:id/conmigo',
  requireJwt,
  ruta('conmigo', async (req, res) => {
    const m = await publicado(req.params.id);
    const quien = yo(res);
    const [gracias, mensajes, firma] = (await Promise.all([
      prisma.mural_gracias.count({ where: { mural_id: m.id, usuario_id: quien } }),
      prisma.mural_mensajes.findMany({
        where: { usuario_id: quien, reclamo: { mural_id: m.id, estado: 'comprobado' } },
        orderBy: [{ creado_en: 'desc' }, { id: 'desc' }],
        take: 50,
        select: { id: true, texto: true, creado_en: true, respuesta: true, respondido_en: true, reclamo: { select: { nombre_artistico: true } } },
      }),
      firmaDe(prisma, quien),
    ])) as [number, Array<{ id: string; texto: string; creado_en: Date; respuesta: string | null; respondido_en: Date | null; reclamo: { nombre_artistico: string } }>, string];
    const data: MuralConmigo = {
      es_mio: m.reclamos.some((r) => r.usuario_id === quien),
      ya_di_gracias: gracias > 0,
      firma,
      mensajes: mensajes.map((x) => ({ id: x.id, para: x.reclamo.nombre_artistico, texto: x.texto, en: x.creado_en.toISOString(), respuesta: x.respuesta, respondido_en: x.respondido_en?.toISOString() ?? null })),
    };
    res.json({ success: true, data });
  }),
);

/** A la vista y con su artista; de uno propio, no. */
async function conArtista(tx: Tx, id: string, quien: string): Promise<Visto> {
  await turnoDelMural(tx, id);
  const m = (await tx.murales.findFirst({ where: { id, estado: 'publicado' }, select: A_LA_VISTA })) as Visto | null;
  if (m === null) throw noEsta();
  if (m.reclamos.length === 0) throw new Rechazo(409, 'este mural todavía espera a su artista');
  if (m.reclamos.some((r) => r.usuario_id === quien)) throw new Rechazo(409, 'este mural es tuyo');
  return m;
}

// PUT /api/murales/:id/gracias — una por cuenta. Cuántas son lo ve solo su artista.
router.put(
  '/:id/gracias',
  requireJwt,
  ruta('gracias', async (req, res) => {
    await prisma.$transaction(async (tx: Tx) => {
      const m = await conArtista(tx, req.params.id, yo(res));
      await tx.mural_gracias.createMany({ data: [{ mural_id: m.id, usuario_id: yo(res) }], skipDuplicates: true });
    });
    res.json({ success: true, data: { ya_di_gracias: true } });
  }),
);

// POST /api/murales/:id/mensajes — a uno de sus artistas.
router.post(
  '/:id/mensajes',
  requireJwt,
  ruta('mensaje', async (req, res) => {
    const { artista_id, texto } = leerPedido(MuralMensajeSchema, req.body);
    sinContactoEnMensaje(texto);
    const quien = yo(res);
    if (await pasoElLimite(res, 'mural-mensajes:' + quien, 10, UN_DIA)) return;
    await prisma.$transaction(async (tx: Tx) => {
      const m = await conArtista(tx, req.params.id, quien);
      const artista = m.reclamos.find((r) => r.id === artista_id);
      if (artista === undefined) throw new Rechazo(404, 'quien lo pintó ya no está');
      if (!artista.recibe_mensajes) throw new Rechazo(409, 'quien lo pintó no recibe mensajes por ahora');
      // A quien bloqueó no se le dice: ve su mensaje como mandado, y al artista no le llega.
      const no_llega = (await tx.mural_bloqueos.count({ where: { artista_id: artista.usuario_id, usuario_id: quien } })) > 0;
      const { id } = await tx.mural_mensajes.create({ data: { no_llega, reclamo_id: artista.id, usuario_id: quien, firma: await firmaDe(tx, quien), texto }, select: { id: true } });
      if (!no_llega) await avisar(tx, { para: [artista.usuario_id], clase: 'mural_mensaje', objeto: { tipo: 'mural', id: m.id }, hecho: id });
    });
    res.status(201).json({ success: true, data: { mandado: true } });
  }),
);

// POST /api/murales/:id/avisos — que algo está mal, con o sin cuenta. Juntar avisos no saca nada: decide una persona.
router.post(
  '/:id/avisos',
  conCuentaSiHay,
  ruta('avisar', async (req, res) => {
    const pedido = leerPedido(MuralAvisoSchema, req.body);
    if (pedido.detalle) sinContactoEnMensaje(pedido.detalle);
    const quien = (res.locals.usuario as { id: string } | undefined)?.id ?? null;
    const { id } = await publicado(req.params.id);
    const desdeAca = unaVezPorIp(req, 'mural:' + id, UN_DIA);
    const repetido = quien === null ? await desdeAca.yaPaso() : (await prisma.mural_avisos.count({ where: { mural_id: id, mensaje_id: null, usuario_id: quien, estado: 'espera' } })) > 0;
    if (!repetido) {
      const freno = quien === null ? await pasoElLimitePorIp(req, res, 'mural-avisos', 3, UN_DIA) : await pasoElLimite(res, 'mural-avisos:' + quien, 10, UN_DIA);
      if (freno) {
        if (quien === null) await desdeAca.olvidar();
        return;
      }
      try {
        await prisma.mural_avisos.createMany({ data: [{ mural_id: id, usuario_id: quien, que_tiene: pedido.que_tiene, detalle: pedido.detalle || null }], skipDuplicates: true });
      } catch (err) {
        if (quien === null) await desdeAca.olvidar();
        throw err;
      }
    }
    res.status(201).json({ success: true, data: { recibido: true, ya_estaba: repetido } });
  }),
);

export default router;
