import { Router, type Request, type Response } from 'express';
import {
  BuscarLugarQuerySchema,
  HIJOS_POR_PAGINA,
  HijosQuerySchema,
  ReportesDeLugarQuerySchema,
  contarPorEstado,
  type BusquedaDeLugares,
  type HijosDeLugar,
  type TerritorioSanJuan,
} from '@delocalsoy/contracts';
import { buscarLugares, leerDepartamentos, leerExpediente, leerHijos, leerReportes } from '../lib/territorio.js';

/**
 * WP-3.1 (ola 3): la lectura pública de un lugar en cualquier escalón, con sus
 * tres preguntas: qué hay, qué pasa y quién lo cuida. Sin escrituras. Devuelve
 * datos y no frases, siempre en orden alfabético: no compara ni ordena lugares
 * por cantidad (R5, ADR-036).
 */
const router: Router = Router();

const noExiste = (res: Response): void => {
  res.status(404).json({ success: false, codigo: 'no_existe', error: 'No encontramos ese lugar.' });
};

const falla = (res: Response, donde: string, err: unknown): void => {
  console.error(`[territorio] ${donde}:`, err instanceof Error ? err.message : String(err));
  res.status(500).json({ success: false, error: 'No pudimos leer el lugar. Probá de nuevo en un rato.' });
};

router.get('/', async (_req: Request, res: Response) => {
  try {
    const lugares = await leerDepartamentos();
    const data: TerritorioSanJuan = { lugares, por_estado: contarPorEstado(lugares) };
    res.json({ success: true, data });
  } catch (err) {
    falla(res, 'departamentos', err);
  }
});

// Va antes de /:clave: si no, «buscar» se leería como un lugar.
router.get('/buscar', async (req: Request, res: Response) => {
  const pedido = BuscarLugarQuerySchema.safeParse(req.query);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'Escribí al menos 2 letras para buscar un lugar.' });
    return;
  }
  try {
    const data: BusquedaDeLugares = { lugares: await buscarLugares(pedido.data.q) };
    res.json({ success: true, data });
  } catch (err) {
    falla(res, 'buscar', err);
  }
});

router.get('/:clave/hijos', async (req: Request, res: Response) => {
  const pedido = HijosQuerySchema.safeParse(req.query);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'La página tiene que ser un número desde 1.' });
    return;
  }
  try {
    const todos = await leerHijos(req.params.clave);
    if (todos === null) return noExiste(res);
    const { pagina } = pedido.data;
    const data: HijosDeLugar = {
      lugares: todos.slice((pagina - 1) * HIJOS_POR_PAGINA, pagina * HIJOS_POR_PAGINA),
      pagina,
      paginas: Math.max(1, Math.ceil(todos.length / HIJOS_POR_PAGINA)),
      total: todos.length,
    };
    res.json({ success: true, data });
  } catch (err) {
    falla(res, 'hijos', err);
  }
});

router.get('/:clave/reportes', async (req: Request, res: Response) => {
  const pedido = ReportesDeLugarQuerySchema.safeParse(req.query);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'El estado es abiertos, resueltos o todos, y la página, un número desde 1.' });
    return;
  }
  try {
    const data = await leerReportes(req.params.clave, pedido.data.estado, pedido.data.pagina);
    if (data === null) return noExiste(res);
    res.json({ success: true, data });
  } catch (err) {
    falla(res, 'reportes', err);
  }
});

router.get('/:clave', async (req: Request, res: Response) => {
  try {
    const data = await leerExpediente(req.params.clave);
    if (data === null) return noExiste(res);
    res.json({ success: true, data });
  } catch (err) {
    falla(res, 'expediente', err);
  }
});

export default router;
