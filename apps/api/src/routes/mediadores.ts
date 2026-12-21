import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { MediadorAltaSchema } from '@delocalsoy/contracts';
import { requireJwt, requireRole } from '../lib/auth.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 2 · Territorio y Red, ADR-094
// D-AR-3): la función local de sello pasa a nucleo/ (§3 de la especificación).
// registrar() escribe la fila y el sello en la MISMA transacción: sin sello
// no hay escritura acreditada y sin escritura no hay sello huérfano (R4/R15)
// — el deshacer a mano de este archivo se retira.
import { registrar } from '../nucleo/index.js';

/**
 * Dominio mediadores — NODO-VIG-3 VIG-011 (#378, épica #377): AMC —
 * boca única de reporte territorial del nodo Iglesia.
 *
 * Registro comunitario de mediadores: vecinos con aval (asamblea |
 * comision_vecinal — comunitario, no gubernamental, R15) que cargan las
 * planillas papel y los mensajes del número único de WhatsApp de la
 * asamblea (SIN bot — la ingesta es humana). El alias público es un
 * slug: NO hay nombre ni contacto en la tabla (ADR-027, Ley 25.326) —
 * la devolución al vecino va por el canal de origen con el mediador.
 *
 * Nace VACÍO (R15): la asamblea aún no ratificó mediadores — ninguna fila
 * se siembra; sin registro no hay canal papel|whatsapp (el contrato de
 * alta AMC valida mediador_ref contra esta tabla).
 *
 * Sello en events_raw (R4/R15): 'mediador.registrado' sin PII — si el
 * sello falla, el registro se revierte (nunca una fila sin evento).
 */
const router: Router = Router();

// WP-1.3: el sello vive en nucleo/ (mismo formato que la función local de
// este archivo; el WP-1.1 lo acredita con pruebas de compatibilidad). La
// publicación al stream la hace registrar() después del commit, fail-open
// (ADR-032).

// POST /api/mediadores — registro SOLO admin: la DH ratifica el aval; la
// carga operativa (planillas/WhatsApp del número único de la asamblea)
// queda asociada a este alias por mediador_ref en el alta AMC.
router.post('/', requireJwt, requireRole('admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof MediadorAltaSchema>;
  try {
    parsed = MediadorAltaSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  try {
    // WP-1.3: alta y sello 'mediador.registrado' en la misma transacción
    // (nucleo.registrar): sin sello no hay registro acreditado y sin
    // registro no hay sello huérfano (R4/R15) — el rollback a mano se
    // retira. El payload del sello es NO-PII por construcción: alias
    // público y claves de procedencia; el detalle vive en mediadores.
    const r = await registrar({
      escribir: (tx) =>
        tx.mediadores.create({
          data: {
            nodo_key: parsed.nodo_key,
            key: parsed.key,
            label: parsed.label,
            aval: parsed.aval,
            aval_estado: 'vigente',
          },
        }),
      sello: (mediador) => ({
        tipo: 'mediador.registrado',
        payload: {
          mediador_id: mediador.id,
          key: mediador.key,
          nodo_key: mediador.nodo_key,
          aval: mediador.aval,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera con el alias comunitario único (P2002 en key): mismo 409
      // honesto, nada escrito dos veces (la transacción se deshizo sola).
      res.status(409).json({ success: false, error: 'ya existe un mediador con ese alias comunitario' });
      return;
    }
    const mediador = r.fila;

    res.status(201).json({
      success: true,
      data: {
        key: mediador.key,
        label: mediador.label,
        aval: mediador.aval,
        aval_estado: mediador.aval_estado,
        nodo_key: mediador.nodo_key,
      },
    });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[mediadores] crear:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al registrar el mediador' });
  }
});

// GET /api/mediadores?nodo=iglesia — lectura pública de vigentes, sin PII
// (alias + rol visible + aval; nunca nombre ni contacto).
router.get('/', async (_req: Request, res: Response) => {
  try {
    const nodo = typeof _req.query.nodo === 'string' ? _req.query.nodo : undefined;
    const rows = (await prisma.mediadores.findMany({
      where: { aval_estado: 'vigente', ...(nodo !== undefined ? { nodo_key: nodo } : {}) },
      orderBy: { key: 'asc' },
    })) as { key: string; label: string; aval: string; nodo_key: string }[];
    res.json({
      success: true,
      data: rows.map((m: any) => ({ key: m.key, label: m.label, aval: m.aval, nodo_key: m.nodo_key })),
      count: rows.length,
    });
  } catch (err) {
    console.error('[mediadores] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al listar los mediadores' });
  }
});

export default router;
