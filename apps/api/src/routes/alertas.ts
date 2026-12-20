import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { AlertaRedAltaSchema, AlertaRedEstadoCambioSchema, ActorSocialNodoSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { auditarPrivacidad } from '../lib/kanon.js';
// WP-1.2 (Ola 1 — piloto del núcleo, ADR-094 D-AR-3): la función local de
// sello (sellar), la de seudónimo y el createHash de idempotencia pasan a
// nucleo/ (§3 de la especificación). registrar() escribe la fila y el sello
// en la MISMA transacción — hoy el sello de esta ruta podía fallar con la
// señal ya persistida; eso queda deshecho automático (R4/R15).
import { hashContenido, registrar, seudonimo, transicionar } from '../nucleo/index.js';

/**
 * Plataforma Social León XIV — M8-S4 (#526, épica #459): alertas_red (ADR-078):
 * detección de vacíos de la red → señales SOLO a referentes, con
 * atención/descarte CON ACTA. La IA NUNCA decide sobre personas (ni
 * matching, ni adjudicaciones, ni saldos) y no delibera ni modera (M7):
 * toda transición es HUMANA y deja acta visible. C13 Índice de Acogida ·
 * C12 Bloque 9.
 *
 * POST  /api/alertas          — registrar señal de vacío con sesión;
 *   idempotencia 409; sello alertas.registrada.
 * PATCH /api/alertas/:id/estado — atender o descartar CON ACTA (contrato:
 *   resolución numerada + resumen ≥20); SOLO quien registró (403); sello
 *   alertas.estado.
 * GET   /api/alertas          — público: señales con acta visible, solo
 *   agregados (sin datos de personas); gate M9-S4.
 *
 * Anti-PII (ADR-027/Ley 25.326); tablas NACEN VACÍAS (R15).
 */

const router: Router = Router();

// WP-1.2: seudónimo y sello viven en nucleo/ (mismos formatos que las
// funciones locales de este archivo; el WP-1.1 lo acredita con pruebas de
// compatibilidad). La publicación al stream la hace registrar() después
// del commit, fail-open (ADR-032).

function parseO400<T>(schema: z.ZodType<T>, req: Request, res: Response): T | null {
  try {
    return schema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return null;
    }
    throw error;
  }
}

// POST /alertas — registrar señal de vacío de la red con sesión
router.post('/alertas', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(AlertaRedAltaSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'señal rechazada: contiene datos personales identificables (' + pii + ') — las alertas son de la RED, jamás de personas (ADR-078)' });
    return;
  }
  try {
    const session = res.locals.usuario as { id: string };
    // WP-1.2: hash de contenido sin fecha (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una señal
    // repetida dejaría de detectarse como duplicada.
    const hash = hashContenido('social.alerta|' + parsed.nodo_key + '|' + parsed.vacio + '|' + parsed.descripcion);
    const existente = await prisma.alertas_red.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'señal ya registrada en el nodo (idempotencia)' });
      return;
    }
    const r = await registrar({
      escribir: (tx) =>
        tx.alertas_red.create({
          data: {
            nodo_key: parsed.nodo_key,
            vacio: parsed.vacio,
            descripcion: parsed.descripcion,
            referencia_metrica: parsed.referencia_metrica ?? null,
            registrada_por_hash: seudonimo(session.id),
            hash,
          },
        }),
      sello: (fila) => ({
        tipo: 'alertas.registrada',
        payload: { alerta_id: fila.id, nodo_key: fila.nodo_key, vacio: fila.vacio },
      }),
    });
    if (r.estado === 'duplicado') {
      // Carrera con el findUnique de arriba (la misma señal entró dos
      // veces a la vez): mismo 409 de idempotencia, nada escrito dos veces.
      res.status(409).json({ success: false, error: 'señal ya registrada en el nodo (idempotencia)' });
      return;
    }
    res.status(201).json({ success: true, data: { alerta_id: r.fila.id, estado: r.fila.estado } });
  } catch (error) {
    throw error;
  }
});

// PATCH /alertas/:id/estado — atender o descartar CON ACTA; SOLO quien registró
router.patch('/alertas/:id/estado', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(AlertaRedEstadoCambioSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(parsed.acta.resumen);
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'acta rechazada: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const { id } = req.params;
    const alerta = await prisma.alertas_red.findUnique({ where: { id } });
    if (alerta === null) {
      res.status(404).json({ success: false, error: 'alerta no encontrada' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    if (alerta.registrada_por_hash !== seudonimo(session.id)) {
      res.status(403).json({ success: false, error: 'solo quien registró la señal gestiona su cierre (la transición es HUMANA y deja acta, ADR-078)' });
      return;
    }
    if (alerta.estado !== 'abierta') {
      res.status(409).json({ success: false, error: 'la señal ya fue cerrada con acta (transición no permitida)' });
      return;
    }
    // WP-1.2: cierre y sello en la misma transacción (nucleo.transicionar)
    // con actualización CONDICIONAL (WP-1.1b): solo cierra si la señal sigue
    // 'abierta' — dos cierres simultáneos no pueden ganar los dos.
    const t = await transicionar({
      matriz: { abierta: ['atendida', 'descartada'] } as Readonly<Record<string, readonly string[]>>,
      desde: 'abierta',
      hacia: parsed.estado,
      actualizar: async (tx) => {
        const upd = await tx.alertas_red.updateMany({
          where: { id, estado: 'abierta' },
          data: {
            estado: parsed.estado,
            acta_resolucion: parsed.acta.resolucion_numero,
            acta_resumen: parsed.acta.resumen,
          },
        });
        if (upd.count === 0) return null;
        return tx.alertas_red.findUniqueOrThrow({ where: { id } });
      },
      sello: (fila) => ({
        tipo: 'alertas.estado',
        payload: { alerta_id: id, estado: fila.estado, acta: fila.acta_resolucion },
      }),
    });
    if (t.estado === 'transicion_invalida') {
      // Inalcanzable: el contrato ya acota parsed.estado a atendida |
      // descartada y el estado de origen se controló arriba. Defensivo (R15).
      console.error('[alertas] transición no modelada: abierta →', parsed.estado);
      res.status(500).json({ success: false, error: 'fallo al cambiar el estado de la señal' });
      return;
    }
    if (t.estado === 'conflicto') {
      res.status(409).json({ success: false, error: 'la señal ya fue cerrada con acta (transición no permitida)' });
      return;
    }
    res.status(200).json({ success: true, data: { alerta_id: id, estado: t.fila.estado, acta_visible: true } });
  } catch (error) {
    throw error;
  }
});

// GET /alertas — público: señales con acta visible, solo agregados de la RED
router.get('/alertas', async (req: Request, res: Response) => {
  try {
    const nodo = ActorSocialNodoSchema.safeParse(req.query.nodo);
    const alertas = await prisma.alertas_red.findMany({
      where: nodo.success ? { nodo_key: nodo.data } : {},
      orderBy: { created_at: 'desc' }, // orden cronológico DECLARADO (R5/ADR-036)
    });
    const abiertas = alertas.filter((a: any) => a.estado === 'abierta').length;
    const datos = alertas.map((a: any) => ({
      alerta_id: a.id,
      nodo_key: a.nodo_key,
      vacio: a.vacio,
      descripcion: a.descripcion,
      referencia_metrica: a.referencia_metrica, // C13: referencia a agregados k≥5, jamás datos de personas
      estado: a.estado,
      acta: a.estado === 'abierta' ? null : { resolucion_numero: a.acta_resolucion, resumen: a.acta_resumen }, // null = señal abierta, honesto (R15)
    }));
    const auditoria = auditarPrivacidad(datos);
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        resumen_red: { total: alertas.length, abiertas, cerradas: alertas.length - abiertas }, // conteo de la RED, no de personas
        alertas: datos,
        regla: 'M8-S4 #526 (ADR-078): detección de vacíos de la red → alertas_red SOLO a referentes, con atención/descarte CON ACTA (resolución numerada + resumen visible). La IA NUNCA decide sobre personas (ni matching, ni adjudicaciones, ni saldos) y no delibera ni modera (M7): toda transición es HUMANA y deja acta visible.',
        cautela: 'Las señales son de la RED, jamás de personas: sin datos individuales ni sensibles (Ley 25.326); referencia a métricas solo vía agregados k≥5 (C13/ADR-069, insuficiente_datos nunca 0). Vacío honesto sin señales (R15); orden cronológico anti-ranking (R5/ADR-036).',
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
