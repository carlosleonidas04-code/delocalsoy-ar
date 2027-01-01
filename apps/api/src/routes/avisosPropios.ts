import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import {
  AVISOS,
  AvisosPreferenciaSchema,
  AvisosQuerySchema,
  AvisosVistosSchema,
  GRUPOS_DE_AVISO,
  type ClaseDeAviso,
  type DefinicionDeAviso,
  type GrupoDeAviso,
  type ObjetoDeUnAviso,
} from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { ABIERTOS } from '../lib/titular.js';

/**
 * «Avisos para mí» (5.19, parte A). Cada consulta lleva la cuenta: lo ajeno
 * responde 404. Marcar visto y elegir no dejan sello, porque cuándo leyó algo una
 * persona no es historia de la plataforma.
 */
const router: Router = Router();

const POR_PAGINA = 30;
/** Duran 90 días. Se filtra acá también: con el worker caído, uno viejo no se ve. */
const DURAN_MS = 90 * 86_400_000;

const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;
const CATALOGO: Record<ClaseDeAviso, DefinicionDeAviso> = AVISOS;
const clasesDe = (grupo: GrupoDeAviso): string[] => Object.entries(CATALOGO).flatMap(([clase, a]) => (a.grupo === grupo ? [clase] : []));

const mios = (res: Response, grupo?: GrupoDeAviso) => ({
  usuario_id: yo(res),
  creado_en: { gt: new Date(Date.now() - DURAN_MS) },
  clase: { in: grupo === undefined ? Object.keys(CATALOGO) : clasesDe(grupo) },
});

const ruta =
  (nombre: string, atender: (req: Request, res: Response) => Promise<void>) =>
  async (req: Request, res: Response): Promise<void> => {
    res.set('Cache-Control', 'no-store');
    try {
      await atender(req, res);
    } catch (err) {
      console.error('[avisos-propios] ' + nombre + ':', err instanceof Error ? err.name : 'error');
      res.status(500).json({ success: false, error: 'fallo con los avisos' });
    }
  };
const invalido = (res: Response, details: unknown): void => {
  res.status(400).json({ success: false, error: 'datos inválidos', details });
};

// GET /api/me/avisos?grupo=&antes= — lo más nuevo primero, de a 30.
router.get(
  '/avisos',
  requireJwt,
  ruta('lista', async (req, res) => {
    const consulta = AvisosQuerySchema.safeParse(req.query);
    if (!consulta.success) return invalido(res, consulta.error.issues);
    const { grupo, antes } = consulta.data;
    if (antes !== undefined && (await prisma.avisos_propios.count({ where: { id: antes, usuario_id: yo(res) } })) === 0) {
      res.status(404).json({ success: false, error: 'aviso no encontrado' });
      return;
    }
    const filas = (await prisma.avisos_propios.findMany({
      where: mios(res, grupo),
      orderBy: [{ creado_en: 'desc' }, { id: 'desc' }],
      take: POR_PAGINA + 1,
      ...(antes === undefined ? {} : { cursor: { id: antes }, skip: 1 }),
    })) as Array<{ id: string; clase: ClaseDeAviso; objeto_tipo: ObjetoDeUnAviso; objeto_id: string; creado_en: Date; visto_en: Date | null }>;
    const de = (tipo: ObjetoDeUnAviso): string[] => filas.filter((f) => f.objeto_tipo === tipo).map((f) => f.objeto_id);
    // El nombre se lee ahora, con el permiso de ahora: quien ya no tiene nada que
    // ver con el comercio ve el aviso sin nombre ni enlace.
    const comercios = (await prisma.activos.findMany({
      where: {
        id: { in: de('comercio') },
        visibilidad: { not: 'restricted' },
        titulares: { some: { usuario_id: yo(res), estado: { in: ['comprobado', 'no_comprobado', ...ABIERTOS] } } },
      },
      select: { id: true, titulo: true },
    })) as Array<{ id: string; titulo: string }>;
    // De un mural, si está a la vista o si es de quien lo sumó o de quien lo pintó.
    const murales = (await prisma.murales.findMany({
      where: {
        id: { in: de('mural') },
        estado: { not: 'sacado' },
        OR: [{ estado: 'publicado' }, { sumado_por: yo(res) }, { reclamos: { some: { usuario_id: yo(res) } } }],
      },
      select: { id: true, nombre: true, donde: true },
    })) as Array<{ id: string; nombre: string | null; donde: string }>;
    const nombre = new Map([...comercios.map((c) => [c.id, c.titulo] as const), ...murales.map((m) => [m.id, m.nombre ?? m.donde] as const)]);
    res.json({
      success: true,
      data: filas.slice(0, POR_PAGINA).map((f) => {
        const { grupo: de, frase, pantalla, te_toca } = CATALOGO[f.clase];
        const seVe = nombre.has(f.objeto_id);
        return {
          id: f.id,
          clase: f.clase,
          grupo: de,
          frase,
          te_toca,
          sobre: nombre.get(f.objeto_id) ?? null,
          // Lo que avisó cada quien y el freno de un lugar no dependen de un comercio.
          pantalla: seVe || pantalla === 'lo-que-avise' || pantalla === 'frenar-un-lugar' ? pantalla : null,
          objeto_id: seVe ? f.objeto_id : null,
          creado_en: f.creado_en,
          visto: f.visto_en !== null,
        };
      }),
      hay_mas: filas.length > POR_PAGINA,
      nuevos: await prisma.avisos_propios.count({ where: { ...mios(res), visto_en: null } }),
    });
  }),
);

// GET /api/me/avisos/nuevos — solo el número de «Mi cuenta».
router.get(
  '/avisos/nuevos',
  requireJwt,
  ruta('nuevos', async (_req, res) => {
    res.json({ success: true, data: { nuevos: await prisma.avisos_propios.count({ where: { ...mios(res), visto_en: null } }) } });
  }),
);

// POST /api/me/avisos/vistos — los que se ven en la pantalla.
router.post(
  '/avisos/vistos',
  requireJwt,
  ruta('vistos', async (req, res) => {
    const pedido = AvisosVistosSchema.safeParse(req.body);
    if (!pedido.success) return invalido(res, pedido.error.issues);
    const donde = mios(res, pedido.data.grupo);
    const { count } = await prisma.avisos_propios.updateMany({
      where: { ...donde, creado_en: { ...donde.creado_en, lte: new Date(pedido.data.hasta) }, visto_en: null },
      data: { visto_en: new Date() },
    });
    res.json({ success: true, data: { vistos: count } });
  }),
);

// POST /api/me/avisos/:id/visto
router.post(
  '/avisos/:id/visto',
  requireJwt,
  ruta('visto', async (req, res) => {
    const donde = { ...mios(res), id: req.params.id };
    if ((await prisma.avisos_propios.count({ where: donde })) === 0) {
      res.status(404).json({ success: false, error: 'aviso no encontrado' });
      return;
    }
    await prisma.avisos_propios.updateMany({ where: { ...donde, visto_en: null }, data: { visto_en: new Date() } });
    res.json({ success: true, data: { visto: true } });
  }),
);

/** Un grupo se puede apagar si alguna de sus clases se apaga. */
const seApaga = (grupo: GrupoDeAviso): boolean => Object.values(CATALOGO).some((a) => a.grupo === grupo && a.se_apaga);

// GET /api/me/avisos/preferencias
router.get(
  '/avisos/preferencias',
  requireJwt,
  ruta('preferencias', async (_req, res) => {
    const filas = (await prisma.avisos_preferencias.findMany({ where: { usuario_id: yo(res) } })) as Array<{ grupo: string; prendido: boolean }>;
    const elegido = new Map(filas.map((f) => [f.grupo, f.prendido]));
    res.json({
      success: true,
      data: (Object.keys(GRUPOS_DE_AVISO) as GrupoDeAviso[]).map((grupo) => ({
        grupo,
        nombre: GRUPOS_DE_AVISO[grupo],
        prendido: elegido.get(grupo) ?? true,
        se_apaga: seApaga(grupo),
      })),
    });
  }),
);

// PUT /api/me/avisos/preferencias — prende o apaga un grupo. No borra lo que ya llegó.
router.put(
  '/avisos/preferencias',
  requireJwt,
  ruta('elegir', async (req, res) => {
    const pedido = AvisosPreferenciaSchema.safeParse(req.body);
    if (!pedido.success) return invalido(res, pedido.error.issues);
    const { grupo, prendido } = pedido.data;
    if (!prendido && !seApaga(grupo)) {
      res.status(400).json({ success: false, error: 'estos avisos no se apagan: te pueden hacer perder un plazo' });
      return;
    }
    const clave = { usuario_id: yo(res), grupo };
    await prisma.avisos_preferencias.upsert({
      where: { usuario_id_grupo: clave },
      create: { ...clave, prendido },
      update: { prendido },
    });
    res.json({ success: true, data: { grupo, prendido } });
  }),
);

export default router;
