import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { CapacidadCudEnlaceSchema, CapacidadPerfilAltaSchema, CapacidadPerfilPatchSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 4 · Economía, ADR-094
// D-AR-3): la función local de sello, la de seudónimo y los createHash
// sueltos pasan a nucleo/ (§3 de la especificación). registrar() escribe
// la fila y el sello en la MISMA transacción: sin sello no hay escritura
// acreditada y sin escritura no hay sello huérfano (R4/R15) — el deshacer
// a mano de este archivo se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Plataforma Social León XIV — M5-S1 (#499, épica #459): dominio capacidades
 * (ADR-058) — perfiles de FORTALEZAS primero (patrón Ayho/ONCE).
 *
 * POST /api/capacidades/perfil           — alta con sesión: UN perfil por
 *                                          persona (re-post → 409), anti-PII
 *                                          server-side ANTES de persistir y
 *                                          sin eco (ADR-027), sello
 *                                          capacidades.perfil_declarado SIN
 *                                          PII, fila y sello en la misma
 *                                          transacción (WP-1.3).
 * GET  /api/capacidades/perfil/mi        — ficha del PROPIO perfil (solo el
 *                                          titular; el CUD aparece como
 *                                          booleano, jamás el documento).
 * PATCH /api/capacidades/perfil          — la persona actualiza SUS fortalezas,
 *                                          SUS ajustes preferidos y SU
 *                                          visibilidad (nunca default
 *                                          público, ADR-058); sello
 *                                          capacidades.perfil_actualizado,
 *                                          misma transacción (WP-1.3).
 * POST /api/capacidades/perfil/cud-enlace — CUD como referencia externa
 *                                          OPT-IN (federación D3/C15): se
 *                                          enlaza una fila de
 *                                          referencias_externas declarada por
 *                                          la MISMA persona; el documento
 *                                          jamás viaja ni se copia (DL-7) y
 *                                          el perfil funciona con o sin CUD.
 * GET  /api/capacidades/agregado         — agregado público k-anónimo por
 *                                          FORTALEZA (ADR-069: gate ≥5;
 *                                          debajo la fila NO se publica y se
 *                                          cuenta en insuficiente_datos —
 *                                          null ≠ 0, R15). Los ajustes
 *                                          preferidos y el CUD JAMÁS entran
 *                                          al agregado.
 *
 * Sin campo de limitaciones ni diagnóstico: el contrato .strict() los rechaza
 * por construcción (Ley 25.326). Sin FKs cross-dominio (ECO-1): titular_hash
 * es pseudónimo sha256(32). Sin geometría (patrón hogares, ADR-042).
 * La tabla NACE VACÍA (R15).
 */

const router: Router = Router();

const GATE_K = 5;

type PerfilRow = {
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  fortalezas: unknown;
  ajustes_preferidos: unknown;
  visibilidad_ajustes: string;
  descripcion: string | null;
  estado: string;
  cud_referencia_id: string | null;
  created_at: Date;
  updated_at: Date;
};

function filaMi(p: PerfilRow) {
  return {
    id: p.id,
    nodo_key: p.nodo_key,
    subnodo_key: p.subnodo_key,
    fortalezas: Array.isArray(p.fortalezas) ? (p.fortalezas as string[]) : [],
    ajustes_preferidos: Array.isArray(p.ajustes_preferidos) ? (p.ajustes_preferidos as string[]) : null,
    visibilidad_ajustes: p.visibilidad_ajustes,
    descripcion: p.descripcion,
    estado: p.estado,
    cud_enlazado: p.cud_referencia_id !== null,
    created_at: p.created_at.toISOString(),
    updated_at: p.updated_at.toISOString(),
  };
}

// POST /perfil — alta del propio perfil. Un perfil por persona: el hash de
// idempotencia es constante por titular, así el re-post cae por P2002 → 409
// (la actualización es PATCH, acto distinto y sellado).
router.post('/perfil', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof CapacidadPerfilAltaSchema>;
  try {
    parsed = CapacidadPerfilAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: nodo_key y fortalezas según contrato (M5-S1) — sin limitaciones, sin diagnóstico, sin CUD (ADR-058)', details: error.issues });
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
    const existente = (await prisma.capacidad_perfiles.findUnique({ where: { titular_hash: titular } })) as PerfilRow | null;
    if (existente) {
      res.status(409).json({ success: false, error: 'ya tienes un perfil de capacidades: actualizalo con PATCH /api/capacidades/perfil (un perfil por persona, ADR-058)' });
      return;
    }
    // Idempotencia por hash de contenido constante por titular
    // (nucleo.hashContenido), con el mismo texto que armaba la ruta —
    // cambia la composición y un re-post dejaría de caer por P2002.
    const hash = hashContenido('capacidades.perfil|' + titular);
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay perfil acreditado y sin perfil no hay sello huérfano
    // (R4/R15) — el deshacer manual se retira. El payload del sello es
    // NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = (await tx.capacidad_perfiles.create({
          data: {
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            fortalezas: parsed.fortalezas as unknown as object,
            ajustes_preferidos: parsed.ajustes_preferidos ? (parsed.ajustes_preferidos as unknown as object) : null,
            visibilidad_ajustes: parsed.visibilidad_ajustes ?? 'privado', // NUNCA default público (ADR-058)
            descripcion: parsed.descripcion ?? null,
            estado: 'activo',
            titular_hash: titular,
            created_by_hash: titular,
            hash,
          },
        })) as PerfilRow;
        return fila;
      },
      sello: (fila) => ({
        tipo: 'capacidades.perfil_declarado',
        payload: { perfil_id: fila.id, nodo_key: fila.nodo_key },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único del perfil es la compuerta de idempotencia: un P2002
      // (en el hash del dominio o del sello) es el reintento del mismo
      // perfil — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'ya tienes un perfil de capacidades (un perfil por persona, ADR-058)' });
      return;
    }
    const fila = r.fila as PerfilRow;

    res.status(201).json({ success: true, data: filaMi(fila) });
  } catch (err) {
    console.error('[capacidades] alta perfil:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar el perfil de capacidades' });
  }
});

// GET /perfil/mi — ficha del PROPIO perfil (solo el titular, sesión). 404
// honesto si no existe (R15: la ausencia se declara, jamás se maquilla).
router.get('/perfil/mi', requireJwt, async (_req: Request, res: Response) => {
  try {
    const session = res.locals.usuario as { id: string };
    const titular = seudonimo(session.id);
    const fila = (await prisma.capacidad_perfiles.findUnique({ where: { titular_hash: titular } })) as PerfilRow | null;
    if (!fila) {
      res.status(404).json({ success: false, error: 'todavía no declaraste tu perfil de capacidades' });
      return;
    }
    res.json({ success: true, data: filaMi(fila) });
  } catch (err) {
    console.error('[capacidades] mi perfil:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer tu perfil de capacidades' });
  }
});

// PATCH /perfil — la persona actualiza SU perfil: fortalezas, ajustes
// preferidos, visibilidad (nunca default público) y estado activo|pausado.
// La pausa es honesta: el perfil pausado sale del agregado, no se borra.
router.patch('/perfil', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof CapacidadPerfilPatchSchema>;
  try {
    parsed = CapacidadPerfilPatchSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos según contrato (M5-S1)', details: error.issues });
      return;
    }
    throw error;
  }

  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }

  const data: Record<string, unknown> = {};
  if (parsed.fortalezas !== undefined) data.fortalezas = parsed.fortalezas as unknown as object;
  if (parsed.ajustes_preferidos !== undefined) data.ajustes_preferidos = parsed.ajustes_preferidos === null ? null : (parsed.ajustes_preferidos as unknown as object);
  if (parsed.visibilidad_ajustes !== undefined) data.visibilidad_ajustes = parsed.visibilidad_ajustes;
  if (parsed.estado !== undefined) data.estado = parsed.estado;
  if (parsed.descripcion !== undefined) data.descripcion = parsed.descripcion;
  if (Object.keys(data).length === 0) {
    res.status(400).json({ success: false, error: 'no hay nada que actualizar: enviá al menos un campo del contrato' });
    return;
  }

  try {
    const session = res.locals.usuario as { id: string };
    const titular = seudonimo(session.id);
    const existente = (await prisma.capacidad_perfiles.findUnique({ where: { titular_hash: titular } })) as PerfilRow | null;
    if (!existente) {
      res.status(404).json({ success: false, error: 'todavía no declaraste tu perfil de capacidades' });
      return;
    }
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay actualización acreditada y sin actualización no hay
    // sello huérfano (R4/R15) — el restaurar manual se retira. El payload
    // del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = (await tx.capacidad_perfiles.update({ where: { id: existente.id }, data })) as PerfilRow;
        return actualizado;
      },
      sello: () => ({
        tipo: 'capacidades.perfil_actualizado',
        payload: { perfil_id: existente.id, nodo_key: existente.nodo_key },
      }),
    });
    if (r.estado === 'duplicado') {
      // El PATCH no declara hash propio: un P2002 acá es un error de base,
      // no un reintento idempotente (patrón patrimonio del lote 1) — mismo
      // 500 del catch externo, con la transacción deshecha.
      console.error('[capacidades] patch perfil: P2002 inesperado en la actualización');
      res.status(500).json({ success: false, error: 'fallo al actualizar el perfil de capacidades' });
      return;
    }
    const actualizado = r.fila as PerfilRow;

    res.json({ success: true, data: filaMi(actualizado) });
  } catch (err) {
    console.error('[capacidades] patch perfil:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al actualizar el perfil de capacidades' });
  }
});

// POST /perfil/cud-enlace — CUD como referencia externa OPT-IN (federación
// D3/C15): la persona enlaza una fila de referencias_externas declarada por
// ELLA MISMA (403 si es ajena — el CUD de otra persona jamás se toca); el
// documento jamás viaja ni se copia (DL-7) y el perfil funciona con o sin
// CUD. El id del enlace jamás sale por ninguna lectura pública.
router.post('/perfil/cud-enlace', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof CapacidadCudEnlaceSchema>;
  try {
    parsed = CapacidadCudEnlaceSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: referencia_externa_id según contrato (M5-S1)', details: error.issues });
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
    const perfil = (await prisma.capacidad_perfiles.findUnique({ where: { titular_hash: titular } })) as PerfilRow | null;
    if (!perfil) {
      res.status(404).json({ success: false, error: 'todavía no declaraste tu perfil de capacidades' });
      return;
    }
    const referencia = (await prisma.referencias_externas.findUnique({ where: { id: parsed.referencia_externa_id } })) as { id: string; created_by_hash: string } | null;
    if (!referencia) {
      res.status(404).json({ success: false, error: 'referencia externa no encontrada' });
      return;
    }
    if (referencia.created_by_hash !== titular) {
      res.status(403).json({ success: false, error: 'solo podés enlazar una referencia externa declarada por vos (federación D3/C15: el CUD es de la persona, jamás de otra)' });
      return;
    }
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay enlace acreditado y sin enlace no hay sello huérfano
    // (R4/R15) — el deshacer manual y la re-lectura se retiran (update
    // devuelve la fila actualizada). El payload del sello es NO-PII por
    // construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = (await tx.capacidad_perfiles.update({ where: { id: perfil.id }, data: { cud_referencia_id: referencia.id } })) as PerfilRow;
        return actualizado;
      },
      sello: () => ({
        tipo: 'capacidades.cud_enlazado',
        payload: { perfil_id: perfil.id, referencia_id: referencia.id },
      }),
    });
    if (r.estado === 'duplicado') {
      // El enlace no declara hash propio: un P2002 acá es un error de base,
      // no un reintento idempotente (patrón patrimonio del lote 1) — mismo
      // 500 del catch externo, con la transacción deshecha.
      console.error('[capacidades] enlace CUD: P2002 inesperado en el enlace');
      res.status(500).json({ success: false, error: 'fallo al enlazar la referencia del CUD' });
      return;
    }
    const actualizado = r.fila as PerfilRow;
    res.json({ success: true, data: filaMi(actualizado) });
  } catch (err) {
    console.error('[capacidades] enlace CUD:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al enlazar la referencia del CUD' });
  }
});

// GET /agregado — público k-anónimo por FORTALEZA (ADR-069: gate ≥5 → debajo,
// insuficiente_datos; jamás 0 maquillado, R15). El perfil individual JAMÁS se
// lista; ajustes preferidos y CUD jamás entran al agregado (Ley 25.326).
// Orden alfabético anti-ranking (R5/ADR-036). Insumo honesto para el Índice
// de Acogida (C13) — la fórmula v0 ratificada (ADR-053) no se toca.
router.get('/agregado', async (_req: Request, res: Response) => {
  try {
    const rows = (await prisma.capacidad_perfiles.findMany({
      where: { estado: 'activo' },
      select: { fortalezas: true },
      take: 5000,
    })) as Array<{ fortalezas: unknown }>;
    const conteo = new Map<string, number>();
    let total = 0;
    for (const r of rows) {
      total += 1;
      const fortalezas = Array.isArray(r.fortalezas) ? (r.fortalezas as string[]) : [];
      for (const f of fortalezas) conteo.set(f, (conteo.get(f) ?? 0) + 1);
    }
    const por_fortaleza: Array<{ fortaleza: string; perfiles: number }> = [];
    let insuficiente = 0;
    for (const [fortaleza, n] of conteo) {
      if (n >= GATE_K) por_fortaleza.push({ fortaleza, perfiles: n });
      else insuficiente += 1; // fortaleza bajo el gate: se declara, jamás se publica
    }
    por_fortaleza.sort((a: any, b: any) => a.fortaleza.localeCompare(b.fortaleza)); // alfabético anti-ranking (R5/ADR-036)
    res.json({ success: true, data: { total, por_fortaleza, insuficiente_datos: insuficiente } });
  } catch (err) {
    console.error('[capacidades] agregado:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al calcular el agregado de perfiles de capacidades' });
  }
});

export default router;
