import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { MUTUAL_CREDIT, ReciprocidadAcreditacionAltaSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { xaddEventReference } from '@delocalsoy/redis';

/**
 * Plataforma Social León XIV — M3-S1 (#493, épica #459): dominio
 * reciprocidad — banco de tiempo fase 1 (ADR-054/055).
 *
 * POST /api/reciprocidad/acreditaciones        — emisión con sesión SOLO
 *                                        contra actividad verificada (ADR-055:
 *                                        enum cerrado, evidencia obligatoria
 *                                        a nivel contrato; hoy cuidado_vinculo
 *                                        activo con revisión a 30 días
 *                                        vigente — los demás motivos quedan a
 *                                        la espera de sus dominios, fase 2
 *                                        congelada tras mutual_credit=false,
 *                                        ADR-054). Ledger INMUTABLE
 *                                        append-only con hash chain (ECO-9):
 *                                        el rechazo NO se oculta — fila con
 *                                        motivo visible (R15). Anti-PII sin
 *                                        eco (ADR-027), idempotencia sha256 →
 *                                        409, sellos
 *                                        reciprocidad.acreditacion_registrada /
 *                                        reciprocidad.acreditacion_rechazada
 *                                        SIN PII + rollback (R4/R15).
 * GET  /api/reciprocidad/acreditaciones/mias — solo el titular (pseudónimo
 *                                        sha32): jamás saldos de otras
 *                                        personas (k-anonimato ADR-069
 *                                        llega con los saldos M3-S3).
 * GET  /api/reciprocidad/ledger/verificacion — público: integridad del
 *                                        eslabonado (hash chain) SIN filas
 *                                        de personas: conteos honestos,
 *                                        cadena_integra y último hash.
 *
 * ADR-054: fase 1 banco de tiempo PURO — una hora = una hora (sin interés ni
 * prima de oficio); conversión horas→dinero prohibida. Sin FKs cross-dominio
 * (ECO-1): actividad_ref es referencia lógica, titular_hash es pseudónimo.
 */
const router: Router = Router();

const GENESIS = 'GENESIS-RECIPROCIDAD';

function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

type AcreditacionRow = {
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  actividad: string;
  actividad_ref: string;
  horas: number;
  estado: string;
  motivo_rechazo: string | null;
  titular_hash: string;
  hash_previo: string | null;
  hash_propio: string;
  created_at: Date;
};

function filaPropia(a: AcreditacionRow) {
  return {
    id: a.id,
    nodo_key: a.nodo_key,
    subnodo_key: a.subnodo_key,
    actividad: a.actividad,
    actividad_ref: a.actividad_ref,
    horas: a.horas,
    estado: a.estado,
    motivo_rechazo: a.motivo_rechazo,
    created_at: a.created_at,
  };
}

// Verificación de actividad (ADR-055): el enum es cerrado, pero SOLO se
// acredita contra un respaldo VERIFICABLE. En fase 1, cuidado_vinculo es el
// único dominio aterrizado con revisión vigente comprobable; los demás
// motivos de la enum quedan a la espera de sus dominios (M2/M6) y se
// rechazan con motivo visible — jamás emitir contra nada.
async function verificarActividad(
  actividad: string,
  actividadRef: string,
): Promise<{ verificada: boolean; motivo: string | null }> {
  if (actividad === 'cuidado_vinculo') {
    const vinculo = await prisma.cuidado_vinculos.findUnique({ where: { id: actividadRef } });
    if (!vinculo) {
      return { verificada: false, motivo: 'ADR-055: la actividad referida no existe — nunca se emite contra nada' };
    }
    if (vinculo.estado !== 'activo' || !vinculo.proxima_revision_at || vinculo.proxima_revision_at.getTime() <= Date.now()) {
      return { verificada: false, motivo: 'ADR-055: el cuidado_vinculo referido no está activo con revisión a 30 días vigente' };
    }
    return { verificada: true, motivo: null };
  }
  return { verificada: false, motivo: 'ADR-054: respaldo del dominio sin aterrizar en fase 1 (mutual_credit=false; los dominios de respaldo aterrizan en slices posteriores)' };
}

router.post('/acreditaciones', requireJwt, async (req: Request, res: Response) => {
  if (MUTUAL_CREDIT) {
    res.status(409).json({ success: false, error: 'fase 2 congelada (ADR-054): la fase 1 no emite contra mutual credit' });
    return;
  }
  let parsed: z.infer<typeof ReciprocidadAcreditacionAltaSchema>;
  try {
    parsed = ReciprocidadAcreditacionAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: la evidencia es obligatoria a nivel contrato (ADR-055)', details: error.issues });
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
    const titular = seudonimo(session.id);
    const verificacion = await verificarActividad(parsed.actividad, parsed.actividad_ref);
    const estado = verificacion.verificada ? 'registrada' : 'rechazada';
    const motivo = verificacion.motivo;

    const previa = (await prisma.tiempo_acreditaciones.findFirst({
      orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
    })) as AcreditacionRow | null;
    const hashPrevio = previa ? previa.hash_propio : null;

    // Idempotencia honesta (payload|titular) — hash chain aparte (ECO-9).
    const hash = createHash('sha256')
      .update('reciprocidad.acreditacion|' + parsed.actividad + '|' + parsed.actividad_ref + '|' + String(parsed.horas) + '|' + titular)
      .digest('hex');
    const hashPropio = createHash('sha256')
      .update((hashPrevio ?? GENESIS) + '|' + hash + '|' + titular)
      .digest('hex');

    const fila = await prisma.tiempo_acreditaciones.create({
      data: {
        nodo_key: parsed.nodo_key,
        subnodo_key: parsed.subnodo_key ?? null,
        actividad: parsed.actividad,
        actividad_ref: parsed.actividad_ref,
        horas: parsed.horas,
        evidencia: parsed.evidencia,
        estado,
        motivo_rechazo: motivo,
        titular_hash: titular,
        created_by_hash: titular,
        hash,
        hash_previo: hashPrevio,
        hash_propio: hashPropio,
      },
    });

    const occurredAt = new Date();
    const tipoSello = estado === 'registrada' ? 'reciprocidad.acreditacion_registrada' : 'reciprocidad.acreditacion_rechazada';
    const payloadSello = { acreditacion_id: fila.id, nodo_key: fila.nodo_key, actividad: fila.actividad, estado: fila.estado, titular_hash: titular };
    try {
      const event = await prisma.events_raw.create({
        data: {
          type: tipoSello,
          payload: payloadSello as object,
          hash: createHash('sha256').update(tipoSello + '|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello)).digest('hex'),
          occurred_at: occurredAt,
        },
      });
      await xaddEventReference('events:raw', { event_id: event.id, type: event.type, hash: event.hash, occurred_at: event.occurred_at.toISOString() });
    } catch (err) {
      // Rollback honesto (R4/R15): sin sello no hay acreditación acreditada.
      await prisma.tiempo_acreditaciones.delete({ where: { id: fila.id } }).catch(() => undefined);
      console.error('[reciprocidad] sello acreditación:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'no se pudo sellar la acreditación del banco de tiempo' });
      return;
    }

    res.status(201).json({ success: true, data: filaPropia(fila as AcreditacionRow) });
  } catch (err) {
    if ((err as { code?: string })?.code === 'P2002') {
      res.status(409).json({ success: false, error: 'la acreditación ya fue registrada (idempotencia sha256)' });
      return;
    }
    console.error('[reciprocidad] emisión:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al emitir la acreditación del banco de tiempo' });
  }
});

// GET /acreditaciones/mias — SOLO el titular: la fila propia es del titular
// (pseudónimo sha32); los saldos de otras personas jamás se exponen
// individualmente (k-anonimato ADR-069 llega con los saldos M3-S3).
router.get('/acreditaciones/mias', requireJwt, async (_req: Request, res: Response) => {
  try {
    const session = res.locals.usuario as { id: string };
    const titular = seudonimo(session.id);
    const filas = (await prisma.tiempo_acreditaciones.findMany({
      where: { titular_hash: titular },
      orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
      take: 200,
    })) as AcreditacionRow[];
    res.json({ success: true, data: filas.map(filaPropia), count: filas.length });
  } catch (err) {
    console.error('[reciprocidad] mias:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer las acreditaciones propias' });
  }
});

// GET /ledger/verificacion — público: integridad del eslabonado (hash chain,
// ECO-9) SIN exponer filas de personas: la verificación es de ENLACE
// (hash_previo === hash_propio de la fila anterior); la recomputación
// criptográfica completa llega con el recompute de saldos (M3-S3).
router.get('/ledger/verificacion', async (_req: Request, res: Response) => {
  try {
    const filas = (await prisma.tiempo_acreditaciones.findMany({
      orderBy: [{ created_at: 'asc' }, { id: 'asc' }],
      take: 10000,
    })) as AcreditacionRow[];
    let cadenaIntegra = true;
    for (let i = 1; i < filas.length; i++) {
      if (filas[i].hash_previo !== filas[i - 1].hash_propio) {
        cadenaIntegra = false;
        break;
      }
    }
    const registradas = filas.filter((f) => f.estado === 'registrada').length;
    res.json({
      success: true,
      data: {
        total_filas: filas.length,
        registradas,
        rechazadas: filas.length - registradas,
        cadena_integra: cadenaIntegra,
        ultimo_hash: filas.length > 0 ? filas[filas.length - 1].hash_propio : null,
      },
    });
  } catch (err) {
    console.error('[reciprocidad] verificacion ledger:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al verificar el ledger de acreditaciones' });
  }
});

export default router;
