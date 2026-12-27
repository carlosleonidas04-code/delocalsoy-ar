import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import { DeQueLugarSchema } from '@delocalsoy/contracts';
import { frenosQueLeTocan, loQueSeLee } from '../lib/frenosDeLugar.js';

/** Si en un lugar están frenados los pedidos, y por qué (5.13, parte C). Lo lee cualquiera. */
const router: Router = Router();

// GET /api/mercado/frenos?lugar= — la clave de un departamento o de un lugar.
router.get('/', async (req: Request, res: Response) => {
  res.set('Cache-Control', 'no-store');
  const consulta = DeQueLugarSchema.safeParse(req.query);
  if (!consulta.success) {
    res.status(400).json({ success: false, error: 'falta el lugar' });
    return;
  }
  const { lugar } = consulta.data;
  try {
    const subnodo = (await prisma.subnodos.findUnique({ where: { key: lugar }, select: { nodo_key: true } })) as { nodo_key: string } | null;
    if (subnodo === null && (await prisma.nodos.count({ where: { key: lugar } })) === 0) {
      res.status(404).json({ success: false, error: 'lugar no encontrado' });
      return;
    }
    const frenos = await frenosQueLeTocan(prisma, subnodo?.nodo_key ?? lugar, subnodo === null ? null : lugar);
    res.json({ success: true, data: frenos.map(loQueSeLee) });
  } catch (err) {
    console.error('[mercado-frenos] lista:', err instanceof Error ? err.name : 'error');
    res.status(500).json({ success: false, error: 'fallo al leer los frenos' });
  }
});

export default router;
