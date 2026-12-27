import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import {
  AporteDecisionSchema,
  LUGARES_POR_PAGINA,
  LugarAporteSchema,
  LugarPropuestaSchema,
  LugaresQuerySchema,
  ParecidosQuerySchema,
  type AporteEstado,
  type AportePublicado,
  type FichaDeLugar,
  type LugarPropuesto,
  type LugarPublicado,
  type PaginaDeLugares,
} from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { responderQueCambio, yaCambio } from '../lib/decision.js';
import { huellaDecidida, lugaresPublicados, nombreDelTipo } from '../lib/lugaresPublicados.js';
import { elQueSeParece } from '../lib/lugarParecido.js';
import { alfabetico, hoyEnSanJuan, leerUnidades, migasDe, nodoDe, ref, type Unidad } from '../lib/territorio.js';
import { hashContenido, registrar, seudonimo, transicionar } from '../nucleo/index.js';

/**
 * Un lugar público y sumar uno que falta (WP-3.8). Cualquiera con cuenta propone
 * un lugar o cuenta lo que sabe de uno. Nada se ve hasta que lo revisa otra
 * persona, y ninguna lectura dice quién lo propuso ni quién lo contó.
 */
const router: Router = Router();

const DATOS_DE_PERSONAS = 'el texto parece tener datos personales identificables (Ley 25.326)';
const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;
const no = (res: Response, estado: number, error: string, details?: unknown): void => {
  res.status(estado).json({ success: false, error, ...(details === undefined ? {} : { details }) });
};
const atender =
  (nombre: string, hacer: (req: Request, res: Response) => Promise<void>) =>
  async (req: Request, res: Response): Promise<void> => {
    try {
      await hacer(req, res);
    } catch (err) {
      console.error(`[lugares] ${nombre}:`, err instanceof Error ? err.message : String(err));
      no(res, 500, 'fallo con los lugares');
    }
  };

interface Fila {
  id: string;
  origen: 'activo' | 'feature';
  nombre: string;
  tipo: string;
  capa: string | null;
  clave: string;
  nodo_key: string;
  protegido: boolean;
  abre: LugarPublicado['abre'];
  donde: string | null;
  detalle: string | null;
  fuente: string | null;
  fecha: string | null;
  desde: Date;
}

/** El lugar que tiene ficha propia con ese código, o null. */
async function buscar(id: string): Promise<Fila | null> {
  if (id.includes('\0')) return null;
  const filas = (await prisma.$queryRaw`
    SELECT * FROM ${lugaresPublicados(null)} l WHERE id = ${id} AND abre = 'lugar'`) as Fila[];
  return filas[0] ?? null;
}

/** Las claves de un lugar y de todo lo que está adentro. */
function conLoDeAdentro(unidades: Map<string, Unidad>, clave: string): Set<string> {
  const adentro = new Set([clave]);
  // Los padres pueden venir después que los hijos: se repite hasta que no entra ninguno.
  for (let antes = 0; antes !== adentro.size; ) {
    antes = adentro.size;
    for (const u of unidades.values()) if (u.padre !== null && adentro.has(u.padre)) adentro.add(u.clave);
  }
  return adentro;
}

// GET /api/lugares?lugar=&tipo=&pagina= — todos los de un tipo en un lugar y en
// los de adentro, por orden alfabético (R5). «Qué hay» trae solo los primeros.
router.get(
  '/',
  atender('lista', async (req, res) => {
    const pedido = LugaresQuerySchema.safeParse(req.query);
    if (!pedido.success) return no(res, 400, 'consulta inválida', pedido.error.issues);
    const { lugar, tipo, pagina } = pedido.data;
    const nodo = await nodoDe(lugar);
    if (nodo === null) return no(res, 404, 'lugar no encontrado');
    const unidades = await leerUnidades(nodo);
    const filas = (await prisma.$queryRaw`
      SELECT id, nombre, abre, clave, protegido FROM ${lugaresPublicados(nodo)} l
       WHERE tipo = ${tipo} AND clave = ANY(${[...conLoDeAdentro(unidades, lugar)]})`) as Fila[];
    filas.sort((a, b) => alfabetico.compare(a.nombre, b.nombre) || a.id.localeCompare(b.id));
    const data: PaginaDeLugares = {
      lugares: filas
        .slice((pagina - 1) * LUGARES_POR_PAGINA, pagina * LUGARES_POR_PAGINA)
        .map(({ id, nombre, abre, protegido, clave }) => ({ id, nombre, abre, protegido, lugar: ref(unidades.get(clave)!) })),
      pagina,
      paginas: Math.max(1, Math.ceil(filas.length / LUGARES_POR_PAGINA)),
      total: filas.length,
    };
    res.json({ success: true, data });
  }),
);

// GET /api/lugares/parecidos?lugar=&nombre= — si ya hay uno con ese nombre en el
// departamento. Avisa y no impide seguir. Lo que espera revisión no se nombra.
router.get(
  '/parecidos',
  atender('parecidos', async (req, res) => {
    const pedido = ParecidosQuerySchema.safeParse(req.query);
    if (!pedido.success) return no(res, 400, 'consulta inválida', pedido.error.issues);
    const nodo = await nodoDe(pedido.data.lugar);
    if (nodo === null) return no(res, 404, 'lugar no encontrado');
    const [filas, unidades] = await Promise.all([
      prisma.$queryRaw`
        SELECT id, nombre, abre, clave, protegido FROM ${lugaresPublicados(nodo)} l WHERE abre IN ('lugar', 'patrimonio')` as Promise<Fila[]>,
      leerUnidades(nodo),
    ]);
    const f = elQueSeParece(pedido.data.nombre, filas);
    const data: LugarPublicado | null =
      f === null ? null : { id: f.id, nombre: f.nombre, abre: f.abre, protegido: f.protegido, lugar: ref(unidades.get(f.clave)!) };
    res.json({ success: true, data });
  }),
);

// GET /api/lugares/mios — lo que propuso la cuenta, con el motivo si no se publicó.
router.get(
  '/mios',
  requireJwt,
  atender('mios', async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    const filas = (await prisma.lugares_publicos.findMany({
      where: { activo: { created_by_hash: seudonimo(yo(res)) } },
      select: {
        que_es: true,
        motivo: true,
        activo: { select: { id: true, titulo: true, estado: true, nodo_key: true, subnodo_key: true, created_at: true } },
      },
      orderBy: [{ activo: { created_at: 'desc' } }, { activo_id: 'desc' }],
      take: 50,
    })) as {
      que_es: LugarPropuesto['que_es'];
      motivo: string | null;
      activo: { id: string; titulo: string; estado: LugarPropuesto['estado']; nodo_key: string; subnodo_key: string | null; created_at: Date };
    }[];
    const unidades = filas.length === 0 ? new Map<string, Unidad>() : await leerUnidades(null);
    const data: LugarPropuesto[] = filas.map(({ que_es, motivo, activo: a }) => ({
      id: a.id,
      nombre: a.titulo,
      que_es,
      lugar: ref(unidades.get(a.subnodo_key ?? a.nodo_key) ?? unidades.get(a.nodo_key)!),
      estado: a.estado,
      motivo,
      creado_en: a.created_at.toISOString(),
    }));
    res.json({ success: true, data });
  }),
);

// GET /api/lugares/:id — la ficha, con lo que contaron los vecinos ya revisado.
router.get(
  '/:id',
  atender('ficha', async (req, res) => {
    const f = await buscar(req.params.id);
    if (f === null) return no(res, 404, 'lugar no encontrado');
    const [unidades, aportes] = await Promise.all([
      leerUnidades(f.nodo_key),
      prisma.lugar_aportes.findMany({
        where: { [f.origen === 'activo' ? 'activo_id' : 'feature_id']: f.id, estado: 'publicado' },
        select: { de_que: true, texto: true, creado_en: true },
        orderBy: [{ creado_en: 'desc' }, { id: 'desc' }],
        take: 100,
      }) as Promise<{ de_que: AportePublicado['de_que']; texto: string; creado_en: Date }[]>,
    ]);
    const data: FichaDeLugar = {
      id: f.id,
      nombre: f.nombre,
      tipo: nombreDelTipo(f.tipo, f.capa),
      lugar: { ...ref(unidades.get(f.clave)!), migas: migasDe(unidades, f.clave) },
      protegido: f.protegido,
      // De un lugar protegido se dice la zona: la referencia diría la puerta.
      donde: f.protegido ? null : f.donde,
      detalle: f.detalle,
      aportes: aportes.map((a) => ({ de_que: a.de_que, texto: a.texto, en: a.creado_en.toISOString() })),
      fuente: f.fuente === null ? null : { nombre: f.fuente, fecha_corte: f.fecha },
      desde: f.desde.toISOString(),
    };
    res.json({ success: true, data });
  }),
);

// POST /api/lugares — proponer uno que falta. Es una propuesta de activo con el
// mismo sello y la misma revisión; no pide el punto, así que no sale en el mapa.
router.post(
  '/',
  requireJwt,
  atender('proponer', async (req, res) => {
    const pedido = LugarPropuestaSchema.safeParse(req.body);
    if (!pedido.success) return no(res, 400, 'datos inválidos', pedido.error.issues);
    const { lugar, nombre, que_es, donde, detalle } = pedido.data;
    if (detectaPII(JSON.stringify({ nombre, donde, detalle }))) return no(res, 400, DATOS_DE_PERSONAS);
    const nodo = await nodoDe(lugar);
    if (nodo === null) return no(res, 404, 'lugar no encontrado');
    const autor = seudonimo(yo(res));
    const hash = hashContenido([autor, lugar, nombre, que_es, donde, detalle ?? ''].join('|'));
    const r = await registrar({
      escribir: (tx) =>
        tx.activos.create({
          data: {
            tipo: que_es === 'plaza' || que_es === 'deporte' || que_es === 'otro' ? 'otro' : 'inmueble',
            titulo: nombre,
            descripcion: detalle ?? null,
            estado: 'propuesto',
            nodo_key: nodo,
            subnodo_key: lugar === nodo ? null : lugar,
            procedencia: { source_id: 'vecinos', fuente: 'Vecinos, con revisión', fecha: hoyEnSanJuan(new Date()) },
            created_by_hash: autor,
            lugar_publico: { create: { que_es, donde, hash } },
          },
        }),
      sello: (activo) => ({
        tipo: 'activo.propuesto',
        payload: { activo_id: activo.id, tipo: activo.tipo, nodo_key: nodo, subnodo_key: activo.subnodo_key, estado: activo.estado, created_by_hash: autor },
      }),
    });
    if (r.estado === 'duplicado') {
      const previa = await prisma.lugares_publicos.findUniqueOrThrow({ where: { hash } });
      res.json({ success: true, data: { id: previa.activo_id, duplicada: true } });
      return;
    }
    res.status(201).json({ success: true, data: { id: r.fila.id, duplicada: false } });
  }),
);

// POST /api/lugares/:id/aportes — contar algo que uno sabe.
router.post(
  '/:id/aportes',
  requireJwt,
  atender('contar', async (req, res) => {
    const pedido = LugarAporteSchema.safeParse(req.body);
    if (!pedido.success) return no(res, 400, 'datos inválidos', pedido.error.issues);
    const { de_que, texto } = pedido.data;
    if (detectaPII(JSON.stringify({ texto }))) return no(res, 400, DATOS_DE_PERSONAS);
    const f = await buscar(req.params.id);
    if (f === null) return no(res, 404, 'lugar no encontrado');
    const autor = seudonimo(yo(res));
    const hash = hashContenido([autor, f.id, de_que, texto].join('|'));
    const deCual = f.origen === 'activo' ? { activo_id: f.id } : { feature_id: f.id };
    const r = await registrar({
      escribir: (tx) => tx.lugar_aportes.create({ data: { ...deCual, de_que, texto, created_by_hash: autor, hash } }),
      // Lo que contó no va: el registro es público y todavía nadie lo revisó.
      sello: (aporte) => ({ tipo: 'lugar.contado', payload: { ...deCual, aporte_id: aporte.id, de_que } }),
    });
    if (r.estado === 'duplicado') {
      const previo = await prisma.lugar_aportes.findUniqueOrThrow({ where: { hash } });
      res.json({ success: true, data: { aporte_id: previo.id, duplicado: true } });
      return;
    }
    res.status(201).json({ success: true, data: { aporte_id: r.fila.id, duplicado: false } });
  }),
);

// PATCH /api/lugares/aportes/:aporteId/estado — la revisión. No la hace quien lo contó.
router.patch(
  '/aportes/:aporteId/estado',
  requireJwt,
  requireRole('moderador', 'admin'),
  atender('revisar', async (req, res) => {
    const pedido = AporteDecisionSchema.safeParse(req.body);
    if (!pedido.success) return no(res, 400, 'datos inválidos', pedido.error.issues);
    const { estado, motivo, desde } = pedido.data;
    if (detectaPII(motivo)) return no(res, 400, 'el motivo parece tener datos personales identificables (Ley 25.326)');
    const id = req.params.aporteId;
    const quien = yo(res);
    const aporte = (await prisma.lugar_aportes.findUnique({ where: { id } })) as { estado: AporteEstado; created_by_hash: string; hash: string } | null;
    if (aporte === null) return no(res, 404, 'aporte no encontrado');
    if (aporte.created_by_hash === seudonimo(quien)) return no(res, 403, 'es algo que contaste vos: lo tiene que mirar otra persona del equipo');
    if (yaCambio(res, desde, aporte.estado)) return;
    const t = await transicionar({
      matriz: { espera: ['publicado', 'no_publicado'], publicado: [], no_publicado: [] } as Readonly<Record<AporteEstado, readonly AporteEstado[]>>,
      desde: aporte.estado,
      hacia: estado,
      actualizar: async (tx) => {
        const { count } = await tx.lugar_aportes.updateMany({
          where: { id, estado: 'espera' },
          data: { estado, revisado_por: quien, revisado_en: new Date(), hash: huellaDecidida(aporte.hash, id) },
        });
        return count === 0 ? null : tx.lugar_aportes.findUniqueOrThrow({ where: { id } });
      },
      sello: ({ activo_id, feature_id }) => ({
        tipo: 'lugar.aporte_revisado',
        payload: { ...(activo_id === null ? { feature_id } : { activo_id }), aporte_id: id, estado, motivo },
      }),
    });
    if (t.estado !== 'hecho') {
      responderQueCambio(res);
      return;
    }
    res.json({ success: true, data: { aporte_id: id, estado } });
  }),
);

export default router;
