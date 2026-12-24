import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import {
  MUTUAL_CREDIT,
  ReciprocidadAcreditacionAltaSchema,
  ReciprocidadGastoAltaSchema,
  ReciprocidadSumideroAltaSchema,
  ReciprocidadSumideroEstadoCambioSchema,
  ActorSocialNodoSchema,
  TOPE_SALDO_MAX_HORAS,
  TOPE_TRANSFERENCIA_FAMILIAR_MENSUAL_HORAS,
} from '@delocalsoy/contracts';
import { esGestion, requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 3 · Red y Economía, ADR-094
// D-AR-3): la función local de seudónimo, la de sello y los createHash
// sueltos pasan a nucleo/ (§3 de la especificación). registrar() escribe
// la fila y el sello en la MISMA transacción: sin sello no hay escritura
// acreditada y sin escritura no hay sello huérfano (R4/R15) — los
// deshaceres a mano de este archivo se retiran. El eslabonado del ledger
// (hash chain, ECO-9) se conserva: hash_previo/hash_propio se arman con
// nucleo.hashContenido, mismo texto que armaba la ruta.
import { hashContenido, Rechazo, registrar, seudonimo, turno, type Tx } from '../nucleo/index.js';

// Un solo turno para los dos libros: comparten el saldo, y cada fila eslabona con la anterior.
const TURNO_LIBROS = 'libros del banco de tiempo';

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
 *                                        SIN PII, fila y sello en la misma transacción
 *                                        (WP-1.3, R4/R15).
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

// WP-1.3: el seudónimo vive en nucleo/ (mismo formato que la función
// local de este archivo; el WP-1.1 lo acredita con pruebas de
// compatibilidad). La publicación al stream la hace registrar() después
// del commit, fail-open (ADR-032).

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
const PERIODO_DE_REVISION_MS = 30 * 24 * 60 * 60 * 1000;

async function verificarActividad(
  tx: Tx,
  actividad: string,
  actividadRef: string,
  titular: string,
): Promise<{ verificada: boolean; motivo: string | null }> {
  if (actividad === 'cuidado_vinculo') {
    const vinculo = await tx.cuidado_vinculos.findUnique({ where: { id: actividadRef } });
    if (!vinculo) {
      return { verificada: false, motivo: 'ADR-055: la actividad referida no existe — nunca se emite contra nada' };
    }
    if (vinculo.estado !== 'activo' || !vinculo.proxima_revision_at || vinculo.proxima_revision_at.getTime() <= Date.now()) {
      return { verificada: false, motivo: 'ADR-055: el cuidado_vinculo referido no está activo con revisión a 30 días vigente' };
    }
    if (titular !== vinculo.propuesto_por_hash && titular !== vinculo.aceptado_por_hash) {
      return { verificada: false, motivo: 'ADR-055: el cuidado_vinculo referido es de otras personas' };
    }
    // Cada persona acredita un vínculo una vez por período de revisión: sin
    // esto, el mismo cuidado sumaba horas de nuevo con solo cambiar el número.
    const inicioDelPeriodo = new Date(vinculo.proxima_revision_at.getTime() - PERIODO_DE_REVISION_MS);
    const yaAcreditado = await tx.tiempo_acreditaciones.count({
      where: { actividad, actividad_ref: actividadRef, titular_hash: titular, estado: 'registrada', created_at: { gte: inicioDelPeriodo } },
    });
    if (yaAcreditado > 0) {
      return { verificada: false, motivo: 'ADR-055: este cuidado_vinculo ya fue acreditado en el período de revisión vigente' };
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
    // Idempotencia honesta (payload|titular) — hash chain aparte (ECO-9).
    // WP-1.3: hashes de contenido sin fecha (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta: cambia la composición y una
    // acreditación repetida dejaría de eslabonar.
    const hash = hashContenido('reciprocidad.acreditacion|' + parsed.actividad + '|' + parsed.actividad_ref + '|' + String(parsed.horas) + '|' + titular);

    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay acreditación acreditada y sin acreditación no hay sello
    // huérfano (R4/R15) — el deshacer manual se retira. El payload del
    // sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        await turno(tx, TURNO_LIBROS);
        const verificacion = await verificarActividad(tx, parsed.actividad, parsed.actividad_ref, titular);
        let estado = verificacion.verificada ? 'registrada' : 'rechazada';
        let motivo = verificacion.motivo;
        // Tope de saldo (M3-S3 — #497, ADR-054): el saldo SIEMPRE se deriva del
        // ledger (nunca escritura directa); la emisión que excedería
        // tope_saldo_max (200 h) se rechaza con motivo visible (R15) — fila
        // append-only como cualquier otro rechazo.
        if (estado === 'registrada') {
          const saldoPrevio = await saldoDerivadoDe(tx, titular);
          if (saldoPrevio + parsed.horas > TOPE_SALDO_MAX_HORAS) {
            estado = 'rechazada';
            motivo = 'ADR-054: tope_saldo_max (' + TOPE_SALDO_MAX_HORAS + ' h) alcanzado — el saldo derivado del ledger no puede exceder el tope (una hora = una hora)';
          }
        }

        const previa = (await tx.tiempo_acreditaciones.findFirst({
          orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
        })) as AcreditacionRow | null;
        const hashPrevio = previa ? previa.hash_propio : null;
        const hashPropio = hashContenido((hashPrevio ?? GENESIS) + '|' + hash + '|' + titular);
        const fila = await tx.tiempo_acreditaciones.create({
          data: {
            created_at: new Date(),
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
        return fila;
      },
      sello: (fila) => ({
        tipo: (fila as AcreditacionRow).estado === 'registrada' ? 'reciprocidad.acreditacion_registrada' : 'reciprocidad.acreditacion_rechazada',
        payload: { acreditacion_id: fila.id, nodo_key: fila.nodo_key, actividad: fila.actividad, estado: fila.estado, titular_hash: titular },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único de la acreditación es la compuerta de idempotencia:
      // un P2002 (en el hash del dominio o del sello) es el reintento de
      // la misma acreditación — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'la acreditación ya fue registrada (idempotencia sha256)' });
      return;
    }
    const fila = r.fila as AcreditacionRow;

    res.status(201).json({ success: true, data: filaPropia(fila) });
  } catch (err) {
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
    const registradas = filas.filter((f: any) => f.estado === 'registrada').length;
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


// ─── M3-S2 (#498): tiempo_gastos — canje/intercambio con doble aceptación ───
// + transferencia familiar con tope mensual por hogar (ADR-056).
//
// POST /api/reciprocidad/gastos              — propuesta de gasto (doble
//                                        aceptación, parte 1: emisor).
//                                        transferencia_familiar exige ambos
//                                        hogares y respeta el tope mensual
//                                        por hogar (default 20 h, a
//                                        ratificar con piloto); las
//                                        propuestas en curso también
//                                        reservan cupo. Registro auditable
//                                        con hash chain (ECO-9) y sello sin
//                                        PII con rollback (R4/R15).
// POST /api/reciprocidad/gastos/:id/aceptar — parte 2: SOLO la contraparte
//                                        acepta (la doble aceptación jamás
//                                        es unilateral); el tope se
//                                        re-verifica al aceptar.
// POST /api/reciprocidad/gastos/:id/rechazar — parte 2 alternativa: rechazo
//                                        con motivo VISIBLE (R15).
// GET  /api/reciprocidad/gastos/mias         — solo filas donde el titular
//                                        es emisor o contraparte.
// GET  /api/reciprocidad/ledger/verificacion/gastos — público: integridad
//                                        del eslabonado SIN filas de
//                                        personas (k-anonimato ADR-069).

type GastoRow = {
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  tipo: string;
  horas: number;
  motivo: string;
  estado: string;
  motivo_rechazo: string | null;
  emisor_hash: string;
  contraparte_hash: string;
  hogar_origen_id: string | null;
  hogar_destino_id: string | null;
  decidido_at: Date | null;
  hash: string;
  hash_previo: string | null;
  hash_propio: string;
  created_at: Date;
};

function filaGastoPropia(g: GastoRow, titular: string) {
  return {
    id: g.id,
    nodo_key: g.nodo_key,
    subnodo_key: g.subnodo_key,
    tipo: g.tipo,
    horas: g.horas,
    motivo: g.motivo,
    estado: g.estado,
    motivo_rechazo: g.motivo_rechazo,
    soy_emisor: g.emisor_hash === titular,
    decidido_at: g.decidido_at,
    created_at: g.created_at,
  };
}

// WP-1.3: el sello del gasto vive en nucleo.registrar (mismo formato que
// selloGasto; el WP-1.1 lo acredita con pruebas de compatibilidad).

// Inicio del mes corriente: el tope mensual (ADR-056) se computa por mes
// calendario sobre propuestas + aceptadas (reserva honesta del cupo).
function inicioDeMes(): Date {
  const ahora = new Date();
  return new Date(ahora.getFullYear(), ahora.getMonth(), 1);
}

// excluirId: al aceptar, el gasto en decisión no se cuenta dos veces —
// su horas ya está incluida en la operación que se está validando.
async function horasTransferidasEnElMes(tx: Tx, hogarOrigenId: string, excluirId?: string): Promise<number> {
  const usadas = await tx.tiempo_gastos.aggregate({
    _sum: { horas: true },
    where: {
      tipo: 'transferencia_familiar',
      hogar_origen_id: hogarOrigenId,
      estado: { in: ['propuesta', 'aceptada'] },
      created_at: { gte: inicioDeMes() },
      ...(excluirId ? { id: { not: excluirId } } : {}),
    },
  });
  return usadas._sum.horas ?? 0;
}

router.post('/gastos', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ReciprocidadGastoAltaSchema>;
  try {
    parsed = ReciprocidadGastoAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: tipo, horas (1-24), contraparte y motivo (≥8) son obligatorios (ADR-056)', details: error.issues });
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
    const emisor = seudonimo(session.id);
    const contraparte = seudonimo(parsed.contraparte_id);
    if (contraparte === emisor) {
      res.status(400).json({ success: false, error: 'el gasto exige dos partes distintas: la contraparte no puede ser el emisor' });
      return;
    }
    const esTransferencia = parsed.tipo === 'transferencia_familiar';
    if (esTransferencia !== Boolean(parsed.hogar_origen_id) || esTransferencia !== Boolean(parsed.hogar_destino_id)) {
      res.status(400).json({ success: false, error: 'transferencia_familiar exige hogar_origen_id y hogar_destino_id; los demás tipos no los admiten (ADR-056)' });
      return;
    }
    if (esTransferencia) {
      const origen = await prisma.hogares.findUnique({ where: { id: parsed.hogar_origen_id as string } });
      const destino = await prisma.hogares.findUnique({ where: { id: parsed.hogar_destino_id as string } });
      if (!origen || !destino) {
        res.status(400).json({ success: false, error: 'ADR-056: el hogar origen o destino no existe — la transferencia familiar se registra solo entre hogares reales' });
        return;
      }
    }
    // WP-1.3: hashes de contenido sin fecha (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta (idempotencia y hash chain, ECO-9).
    const hash = hashContenido('reciprocidad.gasto|' + parsed.tipo + '|' + contraparte + '|' + String(parsed.horas) + '|' + parsed.motivo + '|' + emisor);

    // WP-1.3: fila y sello 'reciprocidad.gasto_propuesto' en la misma
    // transacción (nucleo.registrar): sin sello no hay propuesta acreditada
    // y sin propuesta no hay sello huérfano (R4/R15) — el deshacer manual
    // se retira. El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        await turno(tx, TURNO_LIBROS);
        if (esTransferencia) {
          const usadas = await horasTransferidasEnElMes(tx, parsed.hogar_origen_id as string);
          if (usadas + parsed.horas > TOPE_TRANSFERENCIA_FAMILIAR_MENSUAL_HORAS) {
            throw new Rechazo(400, 'ADR-056: tope mensual de transferencia familiar por hogar alcanzado (' + usadas + ' h usadas de ' + TOPE_TRANSFERENCIA_FAMILIAR_MENSUAL_HORAS + ' h — default propuesto, a ratificar con piloto)');
          }
        }
        const previa = (await tx.tiempo_gastos.findFirst({
          orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
        })) as GastoRow | null;
        const hashPrevio = previa ? previa.hash_propio : null;
        const hashPropio = hashContenido((hashPrevio ?? GENESIS) + '|' + hash + '|' + emisor);
        const fila = await tx.tiempo_gastos.create({
          data: {
            created_at: new Date(),
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            tipo: parsed.tipo,
            horas: parsed.horas,
            motivo: parsed.motivo,
            estado: 'propuesta',
            emisor_hash: emisor,
            contraparte_hash: contraparte,
            hogar_origen_id: parsed.hogar_origen_id ?? null,
            hogar_destino_id: parsed.hogar_destino_id ?? null,
            hash,
            hash_previo: hashPrevio,
            hash_propio: hashPropio,
          },
        });
        return fila;
      },
      sello: (fila) => ({
        tipo: 'reciprocidad.gasto_propuesto',
        payload: { gasto_id: fila.id, nodo_key: fila.nodo_key, tipo: fila.tipo, horas: fila.horas, estado: fila.estado, emisor_hash: emisor },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único del gasto es la compuerta de idempotencia: un P2002
      // (en el hash del dominio o del sello) es el reintento del mismo
      // gasto — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'el gasto ya fue propuesto (idempotencia sha256)' });
      return;
    }
    const fila = r.fila as GastoRow;
    res.status(201).json({ success: true, data: filaGastoPropia(fila, emisor) });
  } catch (err) {
    if (err instanceof Rechazo) {
      res.status(err.status).json({ success: false, error: err.message });
      return;
    }
    console.error('[reciprocidad] propuesta gasto:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al registrar la propuesta de gasto' });
  }
});

async function decidirGasto(req: Request, res: Response, decision: 'aceptada' | 'rechazada'): Promise<void> {
  try {
    const session = res.locals.usuario as { id: string };
    const titular = seudonimo(session.id);
    const id = String(req.params.id ?? '');
    const fila = (await prisma.tiempo_gastos.findUnique({ where: { id } })) as GastoRow | null;
    if (!fila) {
      res.status(404).json({ success: false, error: 'el gasto no existe' });
      return;
    }
    if (fila.contraparte_hash !== titular) {
      res.status(403).json({ success: false, error: 'la doble aceptación es bilateral: SOLO la contraparte puede decidir este gasto' });
      return;
    }
    if (fila.estado !== 'propuesta') {
      res.status(409).json({ success: false, error: 'el gasto ya fue decidido (' + fila.estado + ') — estado honesto, sin doble decisión' });
      return;
    }
    let motivoRechazo: string | null = null;
    if (decision === 'rechazada') {
      const motivo = typeof (req.body ?? {}).motivo === 'string' ? (req.body as { motivo: string }).motivo.trim() : '';
      if (motivo.length < 4 || motivo.length > 2000) {
        res.status(400).json({ success: false, error: 'el rechazo exige motivo visible (4-2000 caracteres) — R15: el rechazo se registra, jamás se oculta' });
        return;
      }
      const pii = detectaPII(motivo);
      if (pii !== null) {
        res.status(400).json({ success: false, error: 'motivo rechazado: contiene datos personales identificables (' + pii + ')' });
        return;
      }
      motivoRechazo = motivo;
    }
    const decididoAt = new Date();
    // WP-1.3: decisión y sello en la misma transacción (nucleo.registrar):
    // sin sello no hay decisión acreditada y sin decisión no hay sello
    // huérfano (R4/R15) — el revert manual se retira. El payload del sello
    // es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        await turno(tx, TURNO_LIBROS);
        const actual = await tx.tiempo_gastos.findUniqueOrThrow({ where: { id } });
        if (actual.estado !== 'propuesta') {
          throw new Rechazo(409, 'el gasto ya fue decidido (' + actual.estado + ') — estado honesto, sin doble decisión');
        }
        if (decision === 'aceptada' && actual.tipo === 'transferencia_familiar' && actual.hogar_origen_id !== null) {
          const usadas = await horasTransferidasEnElMes(tx, actual.hogar_origen_id, id);
          if (usadas + actual.horas > TOPE_TRANSFERENCIA_FAMILIAR_MENSUAL_HORAS) {
            throw new Rechazo(400, 'ADR-056: tope mensual de transferencia familiar por hogar alcanzado al aceptar (' + usadas + ' h usadas de ' + TOPE_TRANSFERENCIA_FAMILIAR_MENSUAL_HORAS + ' h)');
          }
        }
        const actualizada = await tx.tiempo_gastos.update({
          where: { id },
          data: { estado: decision, motivo_rechazo: motivoRechazo, decidido_at: decididoAt },
        });
        return actualizada;
      },
      sello: (actualizada) => ({
        tipo: decision === 'aceptada' ? 'reciprocidad.gasto_aceptado' : 'reciprocidad.gasto_rechazado',
        payload: { gasto_id: id, nodo_key: actualizada.nodo_key, tipo: actualizada.tipo, horas: actualizada.horas, estado: decision, emisor_hash: actualizada.emisor_hash },
      }),
    });
    if (r.estado === 'duplicado') {
      // La decisión no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del catch externo, con la transacción deshecha.
      console.error('[reciprocidad] decisión gasto: P2002 inesperado en la transición');
      res.status(500).json({ success: false, error: 'fallo al registrar la decisión del gasto' });
      return;
    }
    const actualizada = r.fila as GastoRow;
    res.json({ success: true, data: filaGastoPropia(actualizada, titular) });
  } catch (err) {
    if (err instanceof Rechazo) {
      res.status(err.status).json({ success: false, error: err.message });
      return;
    }
    console.error('[reciprocidad] decisión gasto:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al registrar la decisión del gasto' });
  }
}

router.post('/gastos/:id/aceptar', requireJwt, async (req: Request, res: Response) => {
  await decidirGasto(req, res, 'aceptada');
});

router.post('/gastos/:id/rechazar', requireJwt, async (req: Request, res: Response) => {
  await decidirGasto(req, res, 'rechazada');
});

// GET /gastos/mias — solo las filas donde el titular es emisor o contraparte
// (pseudónimos sha32); jamás gastos de terceros (k-anonimato ADR-069).
router.get('/gastos/mias', requireJwt, async (_req: Request, res: Response) => {
  try {
    const session = res.locals.usuario as { id: string };
    const titular = seudonimo(session.id);
    const filas = (await prisma.tiempo_gastos.findMany({
      where: { OR: [{ emisor_hash: titular }, { contraparte_hash: titular }] },
      orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
      take: 200,
    })) as GastoRow[];
    res.json({ success: true, data: filas.map((g: any) => filaGastoPropia(g, titular)), count: filas.length });
  } catch (err) {
    console.error('[reciprocidad] gastos mias:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer los gastos propios' });
  }
});

// GET /ledger/verificacion/gastos — público: integridad del eslabonado del
// ledger de gastos (hash chain, ECO-9) SIN exponer filas de personas.
router.get('/ledger/verificacion/gastos', async (_req: Request, res: Response) => {
  try {
    const filas = (await prisma.tiempo_gastos.findMany({
      orderBy: [{ created_at: 'asc' }, { id: 'asc' }],
      take: 10000,
    })) as GastoRow[];
    let cadenaIntegra = true;
    for (let i = 1; i < filas.length; i++) {
      if (filas[i].hash_previo !== filas[i - 1].hash_propio) {
        cadenaIntegra = false;
        break;
      }
    }
    const propuestas = filas.filter((f: any) => f.estado === 'propuesta').length;
    const aceptadas = filas.filter((f: any) => f.estado === 'aceptada').length;
    const rechazadas = filas.filter((f: any) => f.estado === 'rechazada').length;
    res.json({
      success: true,
      data: {
        total_filas: filas.length,
        propuestas,
        aceptadas,
        rechazadas,
        cadena_integra: cadenaIntegra,
        ultimo_hash: filas.length > 0 ? filas[filas.length - 1].hash_propio : null,
      },
    });
  } catch (err) {
    console.error('[reciprocidad] verificacion gastos:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al verificar el ledger de gastos' });
  }
});


// ─── M3-S3 (#497): tiempo_saldos — derivado del ledger, jamás escrito ───
//
// saldo(titular) = horas acreditadas (registradas) + horas recibidas como
// contraparte (gastos aceptados) − horas gastadas como emisor (gastos
// aceptados). Una hora = una hora (sin interés ni prima de oficio, ADR-054);
// conversión horas→dinero prohibida. Los saldos por persona NUNCA son
// públicos: el agregado público exige k≥5 (ADR-069) y debajo es
// insuficiente_datos (null honesto, jamás 0 — R15).

async function saldoDerivadoDe(tx: Tx, titular: string): Promise<number> {
  const acred = await tx.tiempo_acreditaciones.aggregate({
    _sum: { horas: true },
    where: { titular_hash: titular, estado: 'registrada' },
  });
  const gastadas = await tx.tiempo_gastos.aggregate({
    _sum: { horas: true },
    where: { emisor_hash: titular, estado: 'aceptada' },
  });
  const recibidas = await tx.tiempo_gastos.aggregate({
    _sum: { horas: true },
    where: { contraparte_hash: titular, estado: 'aceptada' },
  });
  return (acred._sum.horas ?? 0) + (recibidas._sum.horas ?? 0) - (gastadas._sum.horas ?? 0);
}

// GET /saldos/mi-saldo — SOLO el saldo propio, derivado en lectura del
// ledger (nunca escritura directa). El titular jamás ve saldos de terceros.
router.get('/saldos/mi-saldo', requireJwt, async (_req: Request, res: Response) => {
  try {
    const session = res.locals.usuario as { id: string };
    const titular = seudonimo(session.id);
    const acred = await prisma.tiempo_acreditaciones.aggregate({
      _sum: { horas: true },
      where: { titular_hash: titular, estado: 'registrada' },
    });
    const gastadas = await prisma.tiempo_gastos.aggregate({
      _sum: { horas: true },
      where: { emisor_hash: titular, estado: 'aceptada' },
    });
    const recibidas = await prisma.tiempo_gastos.aggregate({
      _sum: { horas: true },
      where: { contraparte_hash: titular, estado: 'aceptada' },
    });
    const horasAcreditadas = acred._sum.horas ?? 0;
    const horasGastadas = gastadas._sum.horas ?? 0;
    const horasRecibidas = recibidas._sum.horas ?? 0;
    const saldo = horasAcreditadas + horasRecibidas - horasGastadas;
    res.json({
      success: true,
      data: {
        horas_acreditadas: horasAcreditadas,
        horas_recibidas: horasRecibidas,
        horas_gastadas: horasGastadas,
        saldo,
        tope_saldo_max: TOPE_SALDO_MAX_HORAS,
        excede_tope: saldo > TOPE_SALDO_MAX_HORAS,
      },
    });
  } catch (err) {
    console.error('[reciprocidad] mi-saldo:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al derivar el saldo propio' });
  }
});

// GET /saldos/resumen — público: agregado por nodo con compuerta k≥5
// (ADR-069): los totales de un nodo con menos de 5 personas con saldo ≠ 0
// se exponen como insuficiente_datos con null (null ≠ 0 — R15). Jamás filas
// de personas: solo conteos y sumas por nodo.
router.get('/saldos/resumen', async (_req: Request, res: Response) => {
  try {
    const acred = (await prisma.tiempo_acreditaciones.findMany({
      where: { estado: 'registrada' },
      select: { nodo_key: true, titular_hash: true, horas: true },
      take: 50000,
    })) as Array<{ nodo_key: string; titular_hash: string; horas: number }>;
    const gastos = (await prisma.tiempo_gastos.findMany({
      where: { estado: 'aceptada' },
      select: { nodo_key: true, emisor_hash: true, contraparte_hash: true, horas: true },
      take: 50000,
    })) as Array<{ nodo_key: string; emisor_hash: string; contraparte_hash: string; horas: number }>;
    const saldoPorPersona = new Map<string, { nodo: string; saldo: number; acred: number; gastadas: number }>();
    const bump = (nodo: string, hash: string, dSaldo: number, dAcred: number, dGast: number) => {
      const k = nodo + '|' + hash;
      const prev = saldoPorPersona.get(k) ?? { nodo, saldo: 0, acred: 0, gastadas: 0 };
      prev.saldo += dSaldo;
      prev.acred += dAcred;
      prev.gastadas += dGast;
      saldoPorPersona.set(k, prev);
    };
    for (const a of acred) {
      bump(a.nodo_key, a.titular_hash, a.horas, a.horas, 0);
    }
    for (const g of gastos) {
      bump(g.nodo_key, g.emisor_hash, -g.horas, 0, g.horas);
      bump(g.nodo_key, g.contraparte_hash, g.horas, 0, 0);
    }
    const porNodo = new Map<string, { personas: number; acred: number; gastadas: number; saldo: number }>();
    for (const v of saldoPorPersona.values()) {
      const acc = porNodo.get(v.nodo) ?? { personas: 0, acred: 0, gastadas: 0, saldo: 0 };
      if (v.saldo !== 0) acc.personas += 1;
      acc.acred += v.acred;
      acc.gastadas += v.gastadas;
      acc.saldo += v.saldo;
      porNodo.set(v.nodo, acc);
    }
    const nodos = ['capital', 'caucete', 'iglesia'];
    const data = nodos.map((nodo) => {
      const acc = porNodo.get(nodo) ?? { personas: 0, acred: 0, gastadas: 0, saldo: 0 };
      const suficiente = acc.personas >= 5;
      return {
        nodo_key: nodo,
        insuficiente_datos: !suficiente,
        total_personas_saldo: acc.personas,
        horas_acreditadas_total: suficiente ? acc.acred : null,
        horas_gastadas_total: suficiente ? acc.gastadas : null,
        saldo_total: suficiente ? acc.saldo : null,
      };
    });
    res.json({ success: true, data: { tope_saldo_max: TOPE_SALDO_MAX_HORAS, por_nodo: data } });
  } catch (err) {
    console.error('[reciprocidad] resumen saldos:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al derivar el resumen de saldos' });
  }
});

// ─── M3-S4 (#495, épica #459): tiempo_sumideros ───
// Catálogo de canje desde el día uno (anti-rezago de reciprocidad IJCCR,
// conexión C13 Índice de Acogida): sin sumideros el banco de tiempo
// rezaga — se acumula y se congela. Estado honesto (R15): el agotamiento
// se DECLARA con motivo visible, jamás se oculta ni se borra. Regla de
// activación: subnodo sin ≥2 sumideros activos no se activa
// (GET /sumideros/cobertura). El catálogo NO es un agregado sobre
// personas: la compuerta k≥5 (ADR-069) no le aplica; PII prohibido en
// nombre/descripcion/motivo (ADR-027) y publicado_por_hash JAMÁS se
// expone en lectura pública.

type SumideroRow = {
  publicado_por_hash: string;
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  estado: string;
  motivo_estado: string | null;
};

router.post('/sumideros', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ReciprocidadSumideroAltaSchema>;
  try {
    parsed = ReciprocidadSumideroAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: nodo_key, nombre y campos opcionales según contrato (M3-S4)', details: error.issues });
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
    const publicador = seudonimo(session.id);
    // Idempotencia honesta (nodo|subnodo|nombre|publicador) → 409.
    // WP-1.3: hash de contenido sin fecha (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta.
    const hash = hashContenido('reciprocidad.sumidero|' + parsed.nodo_key + '|' + (parsed.subnodo_key ?? '') + '|' + parsed.nombre + '|' + publicador);

    // WP-1.3: alta y sello 'reciprocidad.sumidero_publicado' en la misma
    // transacción (nucleo.registrar): sin sello no hay alta acreditada y sin
    // alta no hay sello huérfano (R4/R15) — el deshacer manual se retira.
    // El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: (tx) =>
        tx.tiempo_sumideros.create({
          data: {
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            nombre: parsed.nombre,
            descripcion: parsed.descripcion ?? null,
            costo_horas: parsed.costo_horas ?? null,
            estado: 'activo',
            publicado_por_hash: publicador,
            hash,
          },
        }),
      sello: (fila) => ({
        tipo: 'reciprocidad.sumidero_publicado',
        payload: { sumidero_id: fila.id, nodo_key: fila.nodo_key, subnodo_key: fila.subnodo_key, estado: fila.estado },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único (nodo|subnodo|nombre|publicador) es la compuerta de
      // idempotencia: un P2002 (en el hash del dominio o del sello) es el
      // reintento del mismo sumidero — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'sumidero duplicado: la idempotencia (nodo|subnodo|nombre|publicador) ya está registrada' });
      return;
    }
    const fila = r.fila;

    res.status(201).json({ success: true, data: { id: fila.id, nodo_key: fila.nodo_key, subnodo_key: fila.subnodo_key, nombre: fila.nombre, descripcion: fila.descripcion, costo_horas: fila.costo_horas, estado: fila.estado } });
  } catch (err) {
    console.error('[reciprocidad] alta sumidero:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al registrar el sumidero' });
  }
});

// GET /sumideros — catálogo público del destino de canje. Sin PII: jamás
// expone publicado_por_hash. Filtro honesto por nodo (400 si el nodo no
// existe — R5: los errores son visibles, jamás []).
router.get('/sumideros', async (req: Request, res: Response) => {
  const nodoQ = typeof req.query.nodo_key === 'string' ? req.query.nodo_key : null;
  if (nodoQ !== null) {
    const filtro = ActorSocialNodoSchema.safeParse(nodoQ);
    if (!filtro.success) {
      res.status(400).json({ success: false, error: 'nodo_key inválido: debe ser capital | caucete | iglesia' });
      return;
    }
  }
  try {
    const filas = (await prisma.tiempo_sumideros.findMany({
      where: nodoQ !== null ? { nodo_key: nodoQ as 'capital' | 'caucete' | 'iglesia' } : {},
      orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
      take: 200,
    })) as Array<{ id: string; nodo_key: string; subnodo_key: string | null; nombre: string; descripcion: string | null; costo_horas: number | null; estado: string; updated_at: Date }>;
    res.json({
      success: true,
      data: filas.map((f: any) => ({
        id: f.id,
        nodo_key: f.nodo_key,
        subnodo_key: f.subnodo_key,
        nombre: f.nombre,
        descripcion: f.descripcion,
        costo_horas: f.costo_horas,
        estado: f.estado,
        actualizado_en: f.updated_at.toISOString(),
      })),
    });
  } catch (err) {
    console.error('[reciprocidad] catálogo sumideros:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer el catálogo de sumideros' });
  }
});

// PATCH /sumideros/:id/estado — transición honesta activo | agotado |
// retirado con motivo visible (R15). El agotamiento se DECLARA: el
// catálogo queda auditable, jamás se borra. Con sesión: la escritura
// jamás es anónima.
router.patch('/sumideros/:id/estado', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ReciprocidadSumideroEstadoCambioSchema>;
  try {
    parsed = ReciprocidadSumideroEstadoCambioSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: estado (activo | agotado | retirado) y motivo (4..300) según contrato', details: error.issues });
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
    const existente = (await prisma.tiempo_sumideros.findUnique({ where: { id: req.params.id } })) as SumideroRow | null;
    if (!existente) {
      res.status(404).json({ success: false, error: 'sumidero no encontrado' });
      return;
    }
    const usuario = res.locals.usuario as { id: string; rol: string };
    if (existente.publicado_por_hash !== seudonimo(usuario.id) && !esGestion(usuario)) {
      res.status(403).json({ success: false, error: 'solo quien publicó el sumidero o la moderación puede cambiar su estado' });
      return;
    }
    // WP-1.3: transición y sello 'reciprocidad.sumidero_estado' en la misma
    // transacción (nucleo.registrar): sin sello no hay transición acreditada
    // y sin transición no hay sello huérfano (R4/R15) — el revert manual se
    // retira. El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = await tx.tiempo_sumideros.update({
          where: { id: existente.id },
          data: { estado: parsed.estado, motivo_estado: parsed.motivo },
        });
        return actualizado;
      },
      sello: (actualizado) => ({
        tipo: 'reciprocidad.sumidero_estado',
        payload: { sumidero_id: existente.id, estado_previo: existente.estado, estado: actualizado.estado, motivo: parsed.motivo },
      }),
    });
    if (r.estado === 'duplicado') {
      // La transición no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del catch externo, con la transacción deshecha.
      console.error('[reciprocidad] transición sumidero: P2002 inesperado en la transición');
      res.status(500).json({ success: false, error: 'fallo al actualizar el estado del sumidero' });
      return;
    }
    const actualizado = r.fila;

    res.json({ success: true, data: { id: actualizado.id, estado: actualizado.estado, motivo_estado: actualizado.motivo_estado } });
  } catch (err) {
    console.error('[reciprocidad] transición sumidero:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al actualizar el estado del sumidero' });
  }
});

// GET /sumideros/cobertura — regla de activación honesta por subnodo
// (anti-rezago IJCCR, C13): un subnodo sin ≥2 sumideros ACTIVOS no se
// activa. Agregado sobre recursos del catálogo, no sobre personas: la
// compuerta k≥5 (ADR-069) no le aplica y no expone ni un pseudónimo.
router.get('/sumideros/cobertura', async (_req: Request, res: Response) => {
  try {
    const filas = (await prisma.tiempo_sumideros.findMany({
      select: { nodo_key: true, subnodo_key: true, estado: true },
    })) as Array<{ nodo_key: string; subnodo_key: string | null; estado: string }>;
    const mapa = new Map<string, { nodo_key: string; subnodo_key: string | null; activos: number }>();
    for (const f of filas) {
      const clave = f.nodo_key + '|' + (f.subnodo_key ?? '');
      const actual = mapa.get(clave) ?? { nodo_key: f.nodo_key, subnodo_key: f.subnodo_key, activos: 0 };
      if (f.estado === 'activo') actual.activos += 1;
      mapa.set(clave, actual);
    }
    const porSubnodo = Array.from(mapa.values())
      .sort((a: any, b: any) => (a.nodo_key + (a.subnodo_key ?? '')).localeCompare(b.nodo_key + (b.subnodo_key ?? '')))
      .map((v: any) => ({ nodo_key: v.nodo_key, subnodo_key: v.subnodo_key, sumideros_activos: v.activos, cumple_minimo: v.activos >= 2 }));
    res.json({
      success: true,
      data: {
        minimo_sumideros: 2,
        regla: 'un subnodo sin ≥2 sumideros activos no se activa (anti-rezago de reciprocidad IJCCR, ADR-054/C13)',
        por_subnodo: porSubnodo,
      },
    });
  } catch (err) {
    console.error('[reciprocidad] cobertura sumideros:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al derivar la cobertura de sumideros' });
  }
});


export default router;
