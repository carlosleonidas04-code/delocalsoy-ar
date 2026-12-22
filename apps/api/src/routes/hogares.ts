import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { HogarAltaSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 3 · Red y Economía, ADR-094
// D-AR-3): la función local de seudónimo y los createHash sueltos pasan
// a nucleo/ (§3 de la especificación). registrar() escribe la fila y el
// sello en la MISMA transacción: sin sello no hay escritura acreditada
// y sin escritura no hay sello huérfano (R4/R15) — el deshacer a mano
// de este archivo se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Plataforma Social León XIV — M0-S1 (#482, épica #459): hogares SIN geometría
 * exacta (ADR-042/D2). El contrato .strict() rechaza lat/lng por construcción
 * (Ley 25.326 / R15); solo ubicación textual del vocabulario de zonas.
 *
 * POST /api/hogares           — alta con sesión, anti-PII, idempotencia → 409,
 *                               sello social.hogar_declarado sin PII, fila y sello en la misma transacción (WP-1.3).
 * GET  /api/hogares/agregado  — agregado público k-anónimo por subnodo
 *                               (ADR-069: gate ≥5; debajo la fila NO se publica
 *                               y se cuenta en insuficiente_datos — null ≠ 0,
 *                               R15). El domicilio individual JAMÁS se lista.
 */
const router: Router = Router();

// WP-1.3: el seudónimo vive en nucleo/ (mismo formato que la función
// local de este archivo; el WP-1.1 lo acredita con pruebas de
// compatibilidad). La publicación al stream la hace registrar() después
// del commit, fail-open (ADR-032).

const GATE_K = 5;

router.post('/', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof HogarAltaSchema>;
  try {
    parsed = HogarAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }

  try {
    const session = res.locals.usuario as { id: string };
    const autor = seudonimo(session.id);
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y un hogar
    // repetido dejaría de detectarse como duplicado.
    const hash = hashContenido(
      'social.hogar_declarado|' +
        JSON.stringify({
          nodo_key: parsed.nodo_key,
          subnodo_key: parsed.subnodo_key ?? null,
          ubicacion_referencia: parsed.ubicacion_referencia ?? null,
          composicion: parsed.composicion ?? null,
        }) +
        '|' +
        autor,
    );

    // WP-1.3: alta y sello 'social.hogar_declarado' en la misma transacción
    // (nucleo.registrar): sin sello no hay hogar acreditado y sin hogar no
    // hay sello huérfano (R4/R15) — el deshacer manual se retira. El payload
    // del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: (tx) =>
        tx.hogares.create({
          data: {
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            ubicacion_referencia: parsed.ubicacion_referencia ?? null,
            composicion: (parsed.composicion ?? undefined) as object | undefined,
            created_by_hash: autor,
            hash,
          },
        }),
      sello: (hogar) => ({
        tipo: 'social.hogar_declarado',
        payload: { hogar_id: hogar.id, nodo_key: hogar.nodo_key, subnodo_key: hogar.subnodo_key, created_by_hash: autor },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único del hogar es la compuerta de idempotencia: un P2002
      // (en el hash del dominio o del sello) es el reintento del mismo
      // hogar — mismo 409 de siempre, nada escrito dos veces.
      res.status(409).json({ success: false, error: 'el hogar ya fue declarado (idempotencia sha256)' });
      return;
    }
    const hogar = r.fila;

    res.status(201).json({ success: true, data: { id: hogar.id, nodo_key: hogar.nodo_key, subnodo_key: hogar.subnodo_key, created_at: hogar.created_at } });
  } catch (err) {
    console.error('[hogares] alta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar el hogar' });
  }
});

// GET /agregado — público k-anónimo por subnodo (ADR-069: gate ≥5 → si no,
// insuficiente_datos; jamás 0 maquillado, R15). Sin listado individual jamás.
router.get('/agregado', async (_req: Request, res: Response) => {
  try {
    const rows = await prisma.hogares.groupBy({
      by: ['nodo_key', 'subnodo_key'],
      _count: { _all: true },
    });
    const por_subnodo: Array<{ nodo_key: string; subnodo_key: string; hogares: number }> = [];
    let insuficiente = 0;
    let total = 0;
    for (const r of rows) {
      const n = r._count._all;
      total += n;
      if (r.subnodo_key) {
        if (n >= GATE_K) {
          por_subnodo.push({ nodo_key: r.nodo_key, subnodo_key: r.subnodo_key, hogares: n });
        } else {
          insuficiente += 1; // subnodo bajo el gate: se declara, jamás se publica
        }
      }
    }
    res.json({ success: true, data: { total, por_subnodo, insuficiente_datos: insuficiente } });
  } catch (err) {
    console.error('[hogares] agregado:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al calcular el agregado de hogares' });
  }
});

export default router;
