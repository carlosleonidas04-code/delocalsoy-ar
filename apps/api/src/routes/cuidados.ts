import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { CuidadoPerfilAltaSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { xaddEventReference } from '@delocalsoy/redis';

/**
 * Plataforma Social León XIV — M4-S1 (#491, épica #459): dominio cuidados
 * (ADR-050/D10) + perfil funcional SIN diagnóstico (ADR-051/D11).
 *
 * POST /api/cuidados/perfil           — alta con sesión, anti-PII server-side
 *                                       (ADR-027) ANTES de persistir y sin eco,
 *                                       idempotencia sha256 → 409, sello
 *                                       social.perfil_cuidados_declarado SIN PII
 *                                       + rollback (R4/R15).
 * GET  /api/cuidados/perfil/agregado  — agregado público k-anónimo por categoría
 *                                       de apoyo (ADR-069: gate ≥5; debajo la
 *                                       fila NO se publica y se cuenta en
 *                                       insuficiente_datos — null ≠ 0, R15).
 *
 * ADR-051: el perfil funcional NUNCA lleva diagnóstico ni datos de salud
 * (Ley 25.326: dato sensible): el contrato .strict() rechaza campos ajenos
 * y el enum de categorías es cerrado y funcional. Sin FKs cross-dominio
 * (ECO-1): titular_hash es pseudónimo sha256(32), jamás FK a usuarios.
 * Sin geometría: solo nodo/subnodo textual (patrón hogares, ADR-042).
 */
const router: Router = Router();

const GATE_K = 5;

function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

router.post('/perfil', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof CuidadoPerfilAltaSchema>;
  try {
    parsed = CuidadoPerfilAltaSchema.parse(req.body ?? {});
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
    const titular = seudonimo(session.id);
    const hash = createHash('sha256')
      .update(
        'social.perfil_cuidados_declarado|' +
          JSON.stringify({
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            categorias_apoyo: parsed.categorias_apoyo,
            descripcion: parsed.descripcion ?? null,
          }) +
          '|' +
          titular,
      )
      .digest('hex');

    const perfil = await prisma.cuidado_perfiles.create({
      data: {
        nodo_key: parsed.nodo_key,
        subnodo_key: parsed.subnodo_key ?? null,
        categorias_apoyo: parsed.categorias_apoyo as unknown as object,
        descripcion: parsed.descripcion ?? null,
        estado: 'activo',
        titular_hash: titular,
        created_by_hash: titular,
        hash,
      },
    });

    const occurredAt = new Date();
    const payloadSello = { perfil_id: perfil.id, nodo_key: perfil.nodo_key, subnodo_key: perfil.subnodo_key, created_by_hash: titular };
    try {
      const event = await prisma.events_raw.create({
        data: {
          type: 'social.perfil_cuidados_declarado',
          payload: payloadSello as object,
          hash: createHash('sha256').update('social.perfil_cuidados_declarado|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello)).digest('hex'),
          occurred_at: occurredAt,
        },
      });
      // Referencia al stream (ADR-032, fail-open): events_raw sigue siendo la única fuente de verdad.
      await xaddEventReference('events:raw', {
        event_id: event.id,
        type: event.type,
        hash: event.hash,
        occurred_at: event.occurred_at.toISOString(),
      });
    } catch (err) {
      // Rollback honesto (R4/R15): sin sello no hay perfil acreditado.
      await prisma.cuidado_perfiles.delete({ where: { id: perfil.id } }).catch(() => undefined);
      console.error('[cuidados] sello alta perfil:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'no se pudo sellar el perfil de cuidados' });
      return;
    }

    res.status(201).json({ success: true, data: { id: perfil.id, nodo_key: perfil.nodo_key, subnodo_key: perfil.subnodo_key, estado: perfil.estado, created_at: perfil.created_at } });
  } catch (err) {
    if ((err as { code?: string })?.code === 'P2002') {
      res.status(409).json({ success: false, error: 'el perfil ya fue declarado (idempotencia sha256)' });
      return;
    }
    console.error('[cuidados] alta perfil:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar el perfil de cuidados' });
  }
});

// GET /perfil/agregado — público k-anónimo por categoría (ADR-069: gate ≥5 →
// debajo, insuficiente_datos; jamás 0 maquillado, R15). El perfil individual
// JAMÁS se lista: la demanda de cuidados no se expone persona por persona.
// Orden alfabético anti-ranking (R5/ADR-036).
router.get('/perfil/agregado', async (_req: Request, res: Response) => {
  try {
    const rows = (await prisma.cuidado_perfiles.findMany({
      where: { estado: 'activo' },
      select: { categorias_apoyo: true },
      take: 5000,
    })) as Array<{ categorias_apoyo: unknown }>;
    const conteo = new Map<string, number>();
    let total = 0;
    for (const r of rows) {
      total += 1;
      const cats = Array.isArray(r.categorias_apoyo) ? (r.categorias_apoyo as string[]) : [];
      for (const c of cats) conteo.set(c, (conteo.get(c) ?? 0) + 1);
    }
    const por_categoria: Array<{ categoria: string; perfiles: number }> = [];
    let insuficiente = 0;
    for (const [categoria, n] of conteo) {
      if (n >= GATE_K) por_categoria.push({ categoria, perfiles: n });
      else insuficiente += 1; // categoría bajo el gate: se declara, jamás se publica
    }
    por_categoria.sort((a, b) => a.categoria.localeCompare(b.categoria)); // alfabético anti-ranking (R5/ADR-036)
    res.json({ success: true, data: { total, por_categoria, insuficiente_datos: insuficiente } });
  } catch (err) {
    console.error('[cuidados] agregado perfil:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al calcular el agregado de perfiles de cuidados' });
  }
});

export default router;
