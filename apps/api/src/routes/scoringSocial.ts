import { Router, type Request, type Response } from 'express';
import { FORMULA_SOCIAL } from '@delocalsoy/contracts';

/**
 * Plataforma Social León XIV — M1-S2 (#486, épica #459): scoring con
 * FÓRMULA PUBLICADA Y VERSIONADA (ADR-047). Sin fórmula pública no hay
 * puntaje (R15): esta ruta es la publicación ÚNICA de la fórmula que vive
 * en contracts (fuente de verdad versionada — diente anti-drift en
 * social-m1-s2-scoring.test.ts). Persona sobre algoritmo: la fórmula es
 * declarada (pesos explícitos que suman 1.0, reglas duras), jamás score
 * opaco ni ranking (R5/ADR-036). Todo cálculo que la consuma DEBE exigir
 * formula_version y gate k-anonimato ≥5 (ADR-069).
 *
 * GET /api/scoring-social/formula — lectura PÚBLICA anónima de la fórmula
 *                                   social v1 (C13 Índice de Acogida,
 *                                   reciprocidad — ADR-046).
 */
const router: Router = Router();

router.get('/formula', (_req: Request, res: Response) => {
  res.json({ success: true, data: FORMULA_SOCIAL });
});

export default router;
