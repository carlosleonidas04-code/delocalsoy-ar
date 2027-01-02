import { Router, type Request, type Response } from 'express';

import { medirAdopcion } from '../lib/adopcion.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import prisma from '../lib/prisma.js';

/**
 * Panel de adopción (9.4): las cinco medidas del piloto, para quien modera.
 * Solo lectura, sin sello y sin datos de personas.
 */
const router: Router = Router();

router.get('/adopcion', requireJwt, requireRole('moderador', 'admin'), async (_req: Request, res: Response) => {
  try {
    res.json({ success: true, data: await medirAdopcion(prisma) });
  } catch (err) {
    console.error('[gestion] adopcion:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al armar el panel de adopción' });
  }
});

export default router;
