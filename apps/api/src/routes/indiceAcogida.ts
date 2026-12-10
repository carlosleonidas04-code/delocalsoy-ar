import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { xaddEventReference } from '@delocalsoy/redis';
import {
  IndiceAcogidaCalculoSchema,
  IndiceAcogidaSubindicadorSchema,
  ActorSocialNodoSchema,
  NUCLEO_INDICE_CLAVES,
  NUCLEO_INDICE_PESOS,
} from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { auditarPrivacidad, K_ANON_MINIMO } from '../lib/kanon.js';

/**
 * Plataforma Social León XIV — M9-S1 (#508, épica #459): dominio
 * indiceAcogida — Índice de Acogida v1: núcleo de 5 + panel ampliado
 * (ADR-053/066). C13 · C1 kpi.ts · cruce RFC-035/LIC-R1.
 *
 * POST /api/indice-acogida/versiones  — cómputo con sesión: agrega una
 *   versión NUEVA por nodo (historia NUNCA sobrescrita, ADR-066); recompute
 *   idempotente del mismo día y mismo contenido → 409; sello
 *   indice_acogida.version_registrada.
 * GET /api/indice-acogida             — público: última versión por nodo +
 *   regla y cautela; sin versiones → vacío honesto (R15).
 * GET /api/indice-acogida/nodos/:nodo — público: historial completo de
 *   versiones del nodo (append-only visible, orden desc).
 *
 * La red se mide, NUNCA las personas: todo el índice es agregado con
 * k-anonimato ≥5 (ADR-069); subindicador con base < 5 personas distintas →
 * valor null + insuficiente_datos, JAMÁS 0 fabricado. Sin hashes ni filas por
 * persona en ninguna lectura (Ley 25.326/ECO-1).
 */

// M9-S4 (#511, épica #459): toda publicación agregada de este dominio pasa
// por el gate transversal lib/kanon.ts (ADR-069): k-anonimato ≥ 5
// (K_ANON_MINIMO, única fuente del umbral) y auditoria_privacidad
// anti-reidentificación sobre el payload AGREGADO antes de responder
// (bloqueada → insuficiente_datos, jamás 0, R15).
const router: Router = Router();

const DIAS_7 = 7 * 24 * 60 * 60 * 1000;
const DIAS_90 = 90 * 24 * 60 * 60 * 1000;

function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

async function sellar(tipoSello: string, payloadSello: Record<string, unknown>): Promise<void> {
  const occurredAt = new Date();
  const event = await prisma.events_raw.create({
    data: {
      type: tipoSello,
      payload: payloadSello as object,
      hash: createHash('sha256').update(tipoSello + '|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello)).digest('hex'),
      occurred_at: occurredAt,
    },
  });
  await xaddEventReference('events:raw', { event_id: event.id, type: event.type, hash: event.hash, occurred_at: event.occurred_at.toISOString() });
}

function subindicador(clave: string, valor: number | null, base: number, suficiente: boolean, nota: string) {
  return { clave, valor, base, insuficiente_datos: !suficiente, nota };
}

async function calcularIndice(nodoKey: string): Promise<{ nucleo: unknown[]; panel: unknown[]; indiceValor: number | null; fuenteNota: string }> {
  const ahora = Date.now();

  // N1 respuesta_7d — respuestas de la demanda ancla institucional dentro de 7 días (M2)
  const anclas = await prisma.mercado_anclas.findMany({ where: { nodo_key: nodoKey }, select: { id: true, created_at: true } });
  const anclaCreado = new Map<string, Date>(anclas.map((a: { id: string; created_at: Date }) => [a.id, a.created_at]));
  const respuestas = anclas.length
    ? await prisma.mercado_anclas_respuestas.findMany({
        where: { ancla_id: { in: anclas.map((a: { id: string }) => a.id) } },
        select: { ancla_id: true, respondedor_hash: true, created_at: true },
      })
    : [];
  const dentro7 = respuestas.filter((r: { ancla_id: string; created_at: Date }) => {
    const c = anclaCreado.get(r.ancla_id);
    return c !== undefined && r.created_at.getTime() - c.getTime() <= DIAS_7;
  }).length;
  const respondedores = new Set(respuestas.map((r: { respondedor_hash: string }) => r.respondedor_hash)).size;
  const n1Suficiente = respuestas.length > 0 && respondedores >= K_ANON_MINIMO;
  const n1 = subindicador(
    'respuesta_7d',
    n1Suficiente ? dentro7 / respuestas.length : null,
    respuestas.length,
    n1Suficiente,
    'Respuestas de la demanda ancla institucional (M2) dentro de 7 días. Fuente: mercado_anclas + mercado_anclas_respuestas.',
  );

  // N2 sostenimiento_3m — participaciones de voluntariado con ≥90 días y aún activas (M6)
  const partes = await prisma.voluntariado_participaciones.findMany({
    where: { nodo_key: nodoKey },
    select: { persona_hash: true, estado: true, created_at: true },
  });
  const viejas = partes.filter((p: { created_at: Date }) => ahora - p.created_at.getTime() >= DIAS_90);
  const personasViejas = new Set(viejas.map((p: { persona_hash: string }) => p.persona_hash)).size;
  const activasViejas = viejas.filter((p: { estado: string }) => p.estado === 'activa').length;
  const n2Suficiente = viejas.length > 0 && personasViejas >= K_ANON_MINIMO;
  const n2 = subindicador(
    'sostenimiento_3m',
    n2Suficiente ? activasViejas / viejas.length : null,
    viejas.length,
    n2Suficiente,
    'Participaciones (M6) con al menos 90 días de antigüedad que siguen activas. Fuente: voluntariado_participaciones.',
  );

  // N3 reciprocidad — horas gastadas sobre horas acreditadas en el ledger M3
  const acred = await prisma.tiempo_acreditaciones.aggregate({
    where: { nodo_key: nodoKey, estado: 'registrada' },
    _sum: { horas: true },
    _count: true,
  });
  const titularesAcred = await prisma.tiempo_acreditaciones.groupBy({
    by: ['titular_hash'],
    where: { nodo_key: nodoKey, estado: 'registrada' },
  });
  const gastos = await prisma.tiempo_gastos.aggregate({
    where: { nodo_key: nodoKey, estado: 'aceptada' },
    _sum: { horas: true },
  });
  const horasAcreditadas = acred._sum.horas ?? 0;
  const horasGastadas = gastos._sum.horas ?? 0;
  const n3Suficiente = (acred._count ?? 0) >= K_ANON_MINIMO && titularesAcred.length >= K_ANON_MINIMO && horasAcreditadas > 0;
  const n3 = subindicador(
    'reciprocidad',
    n3Suficiente ? Math.min(1, horasGastadas / horasAcreditadas) : null,
    acred._count ?? 0,
    n3Suficiente,
    'Horas gastadas sobre horas acreditadas en el ledger M3 (reciprocidad real). Fuente: tiempo_acreditaciones + tiempo_gastos.',
  );

  // N4 cobertura — denominador asambleario aún sin definir: null honesto, JAMÁS 0 (R15)
  const inserciones = await prisma.apoyo_laborales.count({ where: { nodo_key: nodoKey } });
  const n4 = subindicador(
    'cobertura',
    null,
    inserciones,
    false,
    'Cobertura: el denominador se define en asamblea con datos reales (pendiente, ADR-053/066) — null honesto mientras tanto, JAMÁS 0 fabricado. Base declarada: inserciones M5 registradas.',
  );

  // N5 federacion_activa — sin registro de federaciones aún: null honesto (R15)
  const n5 = subindicador(
    'federacion_activa',
    null,
    0,
    false,
    'Federación activa: aún sin registro de federaciones en el sistema — null honesto hasta que exista la fuente (R15).',
  );

  const nucleo = [n1, n2, n3, n4, n5];
  const claves = NUCLEO_INDICE_CLAVES as readonly string[];
  const enOrden = [n1, n2, n3, n4, n5];
  const todosComputables = enOrden.every((s: { valor: number | null }) => s.valor !== null);
  const indiceValor = todosComputables
    ? enOrden.reduce((acc: number, s: { clave: string; valor: number | null }, i: number) => acc + (s.valor as number) * (NUCLEO_INDICE_PESOS as Record<string, number>)[claves[i]], 0)
    : null;

  // Panel ampliado SIN pesos (ADR-066): valores brutos, pesos recién en asamblea
  const p1 = subindicador(
    'P1_rezago_reciprocidad',
    n3Suficiente ? Math.max(0, 1 - Math.min(1, horasGastadas / horasAcreditadas)) : null,
    acred._count ?? 0,
    n3Suficiente,
    'Rezago de reciprocidad (M3): proporción de horas acreditadas aún sin gastar. Fuente: ledger M3.',
  );
  const sostenidas = await prisma.apoyo_laborales.findMany({
    where: { nodo_key: nodoKey, created_at: { lte: new Date(ahora - DIAS_90) } },
    select: { titular_hash: true },
  });
  const titularesSostenidas = new Set(sostenidas.map((s: { titular_hash: string }) => s.titular_hash)).size;
  const p2Suficiente = sostenidas.length > 0 && titularesSostenidas >= K_ANON_MINIMO;
  const p2 = subindicador(
    'P2_inserciones_sostenidas',
    p2Suficiente ? sostenidas.length : null,
    sostenidas.length,
    p2Suficiente,
    'Inserciones sostenidas (M5): inserciones con al menos 90 días de antigüedad. Fuente: apoyo_laborales.',
  );
  const anclasAdjudicadas = await prisma.mercado_anclas.count({ where: { nodo_key: nodoKey, estado: 'adjudicada' } });
  const p3 = subindicador(
    'P3_anclas_adjudicadas',
    anclasAdjudicadas,
    anclasAdjudicadas,
    true,
    'Anclas institucionales adjudicadas (M2): recurso institucional con conteo honesto — el 0 es dato honesto (DL-5), sin gate k≥5 (precedente ciclos).',
  );
  const panel = [p1, p2, p3];

  const fuenteNota =
    'Fórmula publicada en contracts (NUCLEO_INDICE_PESOS: 20% c/u, ADR-053). Panel SIN pesos: llegan con la primera asamblea con datos reales (ADR-066). Subindicadores null honesto mientras su fuente no exista o su base sea < 5 personas distintas (ADR-069).';

  return { nucleo, panel, indiceValor, fuenteNota };
}

// POST /versiones — cómputo con sesión: agrega una versión nueva (historia
// nunca sobrescrita); recompute idempotente del mismo día y mismo contenido → 409.
router.post('/versiones', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof IndiceAcogidaCalculoSchema>;
  try {
    parsed = IndiceAcogidaCalculoSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }
  try {
    const session = res.locals.usuario as { id: string };
    const computedBy = seudonimo(session.id);

    const { nucleo, panel, indiceValor, fuenteNota } = await calcularIndice(parsed.nodo_key);
    const fecha = new Date().toISOString().slice(0, 10);
    const contenidoHash = createHash('sha256')
      .update(parsed.nodo_key + '|' + fecha + '|' + JSON.stringify(nucleo) + '|' + JSON.stringify(panel))
      .digest('hex');
    const hash = createHash('sha256').update('social.indice_version|' + contenidoHash).digest('hex');

    const existente = await prisma.indice_acogida_versiones.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe una versión con este contenido para hoy (recompute idempotente, ADR-053)' });
      return;
    }

    const ultima = await prisma.indice_acogida_versiones.findFirst({
      where: { nodo_key: parsed.nodo_key },
      orderBy: { version: 'desc' },
      select: { version: true },
    });
    const version = (ultima?.version ?? 0) + 1;

    const fila = await prisma.indice_acogida_versiones.create({
      data: {
        nodo_key: parsed.nodo_key,
        version,
        nucleo: nucleo as object,
        panel: panel as object,
        indice_valor: indiceValor,
        fuente_nota: fuenteNota,
        computed_by_hash: computedBy,
        hash,
      },
    });

    await sellar('indice_acogida.version_registrada', { nodo_key: parsed.nodo_key, version, indice_valor: indiceValor });

    res.status(201).json({ success: true, data: { nodo_key: fila.nodo_key, version: fila.version, nucleo, panel, indice_valor: fila.indice_valor, computed_at: fila.created_at.toISOString(), fuente_nota: fila.fuente_nota } });
  } catch (error) {
    throw error;
  }
});

// GET / — público: última versión por nodo (historia intacta en el detalle)
router.get('/', async (_req: Request, res: Response) => {
  try {
    const todas = await prisma.indice_acogida_versiones.findMany({ orderBy: [{ nodo_key: 'asc' }, { version: 'desc' }] });
    const ultimaPorNodo = new Map<string, (typeof todas)[number]>();
    for (const v of todas) {
      if (!ultimaPorNodo.has(v.nodo_key)) ultimaPorNodo.set(v.nodo_key, v);
    }
    const porNodo = Array.from(ultimaPorNodo.values()).map((v: any) => ({
      nodo_key: v.nodo_key,
      version: v.version,
      nucleo: v.nucleo,
      panel: v.panel,
      indice_valor: v.indice_valor,
      computed_at: v.created_at.toISOString(),
      fuente_nota: v.fuente_nota,
    }));
    const auditoria = auditarPrivacidad(porNodo);
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        por_nodo: porNodo,
        regla: 'Índice de Acogida v1 (ADR-053/066): núcleo de 5 subindicadores con 20% c/u — fórmula PUBLICADA en contracts — más panel ampliado P1..P3 SIN pesos mezclados: los pesos del panel llegan con la primera asamblea con datos reales. Cada cómputo agrega una versión nueva: la historia NUNCA se sobrescribe.',
        cautela: 'k-anonimato ≥5 (ADR-069): subindicador con base < 5 personas distintas → valor null + insuficiente_datos, JAMÁS 0 fabricado. La red se mide, nunca las personas: sin datos individuales ni hashes (Ley 25.326/ECO-1). Vacío = sin versiones computadas aún (honesto, R15).',
      },
    });
  } catch (error) {
    throw error;
  }
});

// GET /nodos/:nodo — público: historial completo de versiones (append-only)
router.get('/nodos/:nodo', async (req: Request, res: Response) => {
  try {
    const nodo = ActorSocialNodoSchema.safeParse(req.params.nodo);
    if (!nodo.success) {
      res.status(400).json({ success: false, error: 'nodo desconocido' });
      return;
    }
    const versiones = await prisma.indice_acogida_versiones.findMany({
      where: { nodo_key: nodo.data },
      orderBy: { version: 'desc' },
    });
    const auditoria = auditarPrivacidad(versiones);
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        nodo_key: nodo.data,
        versiones: versiones.map((v: any) => ({
          version: v.version,
          nucleo: v.nucleo,
          panel: v.panel,
          indice_valor: v.indice_valor,
          computed_at: v.created_at.toISOString(),
          fuente_nota: v.fuente_nota,
        })),
        regla: 'Historia NUNCA sobrescrita (ADR-066): todas las versiones computadas quedan visibles, de la más nueva a la más vieja.',
        cautela: 'Solo agregados con k-anonimato ≥5 por subindicador (ADR-069); sin datos individuales (Ley 25.326/ECO-1).',
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
