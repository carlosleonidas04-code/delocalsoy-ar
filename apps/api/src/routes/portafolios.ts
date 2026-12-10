import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { EvidenciaPortafolioAltaSchema } from '@delocalsoy/contracts';
import { requireJwt, requireRole, type Rol } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';

/**
 * Dominio: portafolios — OBJE-CAMPUS RFC-002/007 (#573/#578, épica #531).
 *
 * La evidencia ciudadana REFERENCIA, jamás copia (DL-7, criterio
 * estructural #149): cada evidencia apunta a una superficie real de su
 * dominio (activo R5b, reporte CORE-005, ficha NODO-CAU) o declara
 * procedencia ADR-035 (fuente + fecha de corte, regla 13) si es externa.
 *
 * RFC-007 v1: UN portafolio por cuenta (slug 'principal') que nace con la
 * PRIMERA evidencia — no existen portafolios vacíos (alta con evidencia
 * obligatoria). El titular SIEMPRE se deriva de la sesión: portafolio_id
 * jamás viaja en el payload (nadie declara evidencias en el portafolio de
 * otro). Anti-PII (Ley 25.326/ADR-027): compuerta detectaPII antes de
 * persistir, sin eco del valor. Idempotencia sha256 (hash único) → 409.
 *
 * Sello 'portafolio.evidencia_declarada' en events_raw SIN PII: solo
 * {portafolio_id, tipo, ref_tipo, created_by_hash} — pseudónimo
 * sha256(usuario_id) truncado (patrón CORE-005 R2). Sin sello no hay
 * evidencia acreditada (R4/R15): rollback de la fila si el sello falla.
 *
 * Lectura pública pseudónima con k-anonimato compuertado (ADR-069: k≥5):
 * solo portafolios 'publicado' con ≥5 evidencias; jamás el titular, jamás
 * contacto. ANTI-RANKING INNEGOCIABLE: jamás rúbricas que puntúen personas
 * — la evaluación es transición de estados acreditada, sin score.
 */
const router: Router = Router();

const SLUG_PRINCIPAL = 'principal';

// La ruta es /mios: portafolio_id jamás viaja en el payload (anti-targeting).
const EvidenciaRutaSchema = EvidenciaPortafolioAltaSchema.omit({ portafolio_id: true });

// PATCH de estado/visibilidad: SOLO con confirmación explícita del titular
// (diseño ratificado #578: 'publicado' es decisión explícita de la cuenta).
const TransicionSchema = z
  .object({
    confirmacion: z.literal(true),
    estado: z.enum(['en_construccion', 'publicado', 'archivado']).optional(),
    visibilidad: z.enum(['privado', 'nodo', 'publico']).optional(),
  })
  .refine((v: any) => v.estado !== undefined || v.visibilidad !== undefined, { message: 'nada que cambiar' });

// Pseudónimo del titular: sha256(usuario_id) truncado — irreversible, sin PII.
function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

type PortafolioRow = { id: string; estado: string; visibilidad: string };

// DL-7: la superficie referida debe EXISTIR en su dominio real.
async function superficieExiste(refTipo: string, refKey: string): Promise<boolean> {
  if (refTipo === 'activo') return (await prisma.activos.findUnique({ where: { id: refKey } })) !== null;
  if (refTipo === 'reporte') return (await prisma.reportes.findUnique({ where: { id: refKey } })) !== null;
  if (refTipo === 'ficha_valoracion') {
    return (await prisma.fichas_valoracion.findUnique({ where: { id: refKey } })) !== null;
  }
  return false;
}

// GET /api/portafolios/mios — el portafolio del titular con estados honestos
// y conteo de evidencias. Sin portafolio → portafolio: null (honesto, R15:
// null ≠ 0 y ≠ ficha vacía).
router.get('/mios', requireJwt, async (req: Request, res: Response) => {
  const session = res.locals.usuario as { id: string; rol: Rol };
  // AUD-08 (#102): async handler con try/catch — Express 4 no atrapa promesas.
  try {
    const p = await prisma.portafolios.findUnique({
      where: { usuario_id_slug: { usuario_id: session.id, slug: SLUG_PRINCIPAL } },
      include: { _count: { select: { evidencias: true } } },
    });
    res.json({
      success: true,
      data: {
        portafolio: p
          ? {
              id: p.id,
              slug: p.slug,
              titulo: p.titulo,
              descripcion: p.descripcion,
              estado: p.estado,
              visibilidad: p.visibilidad,
              evidencias: p._count.evidencias,
              creado_en: p.creado_en,
            }
          : null,
      },
      meta: p
        ? undefined
        : { mensaje: 'todavía no hay portafolio: declará tu primera evidencia (alta con evidencia obligatoria — no existen portafolios vacíos)' },
    });
  } catch (error) {
    console.error('[portafolios] mios:', error instanceof Error ? error.message : String(error));
    res.status(500).json({ success: false, error: 'fallo al leer el portafolio' });
  }
});

// POST /api/portafolios/mios/evidencias — alta de evidencia (DL-7) con
// compuertas: anti-PII → 400, DL-7 superficie real → 400, procedencia
// obligatoria para externo → 400, idempotencia sha256 → 409. El portafolio
// nace con la primera evidencia (declarado → en_construccion).
router.post('/mios/evidencias', requireJwt, requireRole('ciudadano', 'moderador', 'admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof EvidenciaRutaSchema>;
  try {
    parsed = EvidenciaRutaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII ANTES de persistir (ADR-027/Ley 25.326): rechazo sin eco del valor.
  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }

  // Compuerta dura: evidencia externa SIN procedencia → 400 (ADR-035, regla 13).
  if (parsed.ref_tipo === 'externo' && parsed.procedencia === undefined) {
    res.status(400).json({ success: false, error: 'la evidencia externa exige procedencia declarada: fuente + fecha de corte (ADR-035, regla 13)' });
    return;
  }

  // DL-7: la evidencia REFERENCIA superficies reales, jamás copia.
  if (parsed.ref_tipo !== 'externo') {
    if (!parsed.ref_key || !(await superficieExiste(parsed.ref_tipo, parsed.ref_key))) {
      res.status(400).json({ success: false, error: 'la evidencia REFERENCIA, jamás copia (DL-7): la superficie referida no existe en su dominio' });
      return;
    }
  }

  try {
    const session = res.locals.usuario as { id: string; rol: Rol };
    const autor = seudonimo(session.id);
    let portafolio = (await prisma.portafolios.findUnique({
      where: { usuario_id_slug: { usuario_id: session.id, slug: SLUG_PRINCIPAL } },
    })) as PortafolioRow | null;
    if (portafolio === null) {
      // Alta del portafolio CON la primera evidencia: no existen vacíos.
      const hashAlta = createHash('sha256').update('portafolio|' + session.id).digest('hex');
      portafolio = (await prisma.portafolios.create({
        data: {
          usuario_id: session.id,
          slug: SLUG_PRINCIPAL,
          titulo: 'Portafolio principal',
          estado: 'en_construccion',
          visibilidad: 'privado',
          hash: hashAlta,
        },
      })) as PortafolioRow;
    }

    // Idempotencia sha256 (hash único en portafolio_evidencias): el mismo
    // payload del mismo titular → 409, jamás duplicado silencioso.
    const hash = createHash('sha256')
      .update(
        'portafolio.evidencia_declarada|' +
          JSON.stringify({
            tipo: parsed.tipo,
            ref_tipo: parsed.ref_tipo,
            ref_key: parsed.ref_key ?? null,
            titulo: parsed.titulo,
            nota: parsed.nota ?? null,
            procedencia: parsed.procedencia ?? null,
          }) +
          '|' +
          autor,
      )
      .digest('hex');

    const evidencia = await prisma.portafolio_evidencias.create({
      data: {
        portafolio_id: portafolio.id,
        tipo: parsed.tipo,
        ref_tipo: parsed.ref_tipo,
        ref_key: parsed.ref_key ?? null,
        titulo: parsed.titulo,
        nota: parsed.nota ?? null,
        procedencia: parsed.procedencia ?? undefined,
        created_by_hash: autor,
        hash,
      },
    });

    // Transición de estado del contrato: la primera evidencia saca al
    // portafolio de 'declarado' (en_construccion). Nunca hacia atrás aquí.
    let estadoAnterior: string | null = null;
    if (portafolio.estado === 'declarado') {
      estadoAnterior = 'declarado';
      await prisma.portafolios.update({ where: { id: portafolio.id }, data: { estado: 'en_construccion' } });
    }

    // Sello en events_raw SIN PII: {portafolio_id, tipo, ref_tipo, created_by_hash}.
    const occurredAt = new Date();
    const payloadSello = { portafolio_id: portafolio.id, tipo: parsed.tipo, ref_tipo: parsed.ref_tipo, created_by_hash: autor };
    try {
      await prisma.events_raw.create({
        data: {
          type: 'portafolio.evidencia_declarada',
          payload: payloadSello as object,
          hash: createHash('sha256')
            .update('portafolio.evidencia_declarada|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello))
            .digest('hex'),
          occurred_at: occurredAt,
        },
      });
    } catch (err) {
      // Rollback honesto (R4/R15): sin sello no hay evidencia acreditada —
      // la fila vuelve atrás (y la transición de estado también).
      await prisma.portafolio_evidencias.delete({ where: { id: evidencia.id } }).catch(() => undefined);
      if (estadoAnterior !== null) {
        await prisma.portafolios.update({ where: { id: portafolio.id }, data: { estado: estadoAnterior } }).catch(() => undefined);
      }
      console.error('[portafolios] sello evidencia:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'no se pudo sellar la evidencia declarada' });
      return;
    }

    const total = await prisma.portafolio_evidencias.count({ where: { portafolio_id: portafolio.id } });
    const estadoFinal = estadoAnterior !== null ? 'en_construccion' : portafolio.estado;
    res.status(201).json({
      success: true,
      data: {
        evidencia: {
          id: evidencia.id,
          tipo: evidencia.tipo,
          ref_tipo: evidencia.ref_tipo,
          titulo: evidencia.titulo,
          creado_en: evidencia.creado_en,
        },
        portafolio: { id: portafolio.id, estado: estadoFinal, evidencias: total },
      },
    });
  } catch (err) {
    if ((err as { code?: string })?.code === 'P2002') {
      res.status(409).json({ success: false, error: 'la evidencia ya fue declarada (idempotencia sha256)' });
      return;
    }
    console.error('[portafolios] evidencias:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar la evidencia' });
  }
});

// PATCH /api/portafolios/mios — transición de estado/visibilidad del
// contrato, SOLO con confirmación explícita del titular ('publicado' es
// decisión de la cuenta, jamás automática). Archivado es terminal sin
// borrado (ADR-038).
//
// Sin sello propio en v1 (diseño ratificado #578: el único sello nuevo del
// slice es portafolio.evidencia_declarada, matriz 46→47). La transición
// queda acreditada por la columna estado + confirmación explícita; un
// sello de transición es decisión DH pendiente (R15: no se especula).
router.patch('/mios', requireJwt, requireRole('ciudadano', 'moderador', 'admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof TransicionSchema>;
  try {
    parsed = TransicionSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: la transición exige confirmación explícita del titular', details: error.issues });
      return;
    }
    throw error;
  }
  try {
    const session = res.locals.usuario as { id: string; rol: Rol };
    const portafolio = await prisma.portafolios.findUnique({
      where: { usuario_id_slug: { usuario_id: session.id, slug: SLUG_PRINCIPAL } },
    });
    if (portafolio === null) {
      res.status(404).json({ success: false, error: 'todavía no hay portafolio: declará tu primera evidencia' });
      return;
    }
    if (portafolio.estado === 'archivado') {
      res.status(409).json({ success: false, error: 'el portafolio está archivado: estado terminal sin borrado (ADR-038)' });
      return;
    }
    const data: { estado?: string; visibilidad?: string } = {};
    if (parsed.estado !== undefined) data.estado = parsed.estado;
    if (parsed.visibilidad !== undefined) data.visibilidad = parsed.visibilidad;
    const actualizado = await prisma.portafolios.update({ where: { id: portafolio.id }, data });
    res.json({
      success: true,
      data: { id: actualizado.id, estado: actualizado.estado, visibilidad: actualizado.visibilidad },
      meta: { confirmacion: 'transición explícita del titular registrada' },
    });
  } catch (err) {
    console.error('[portafolios] transición:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al actualizar el portafolio' });
  }
});

// GET /api/portafolios/:id — lectura pública pseudónima con k-anonimato
// compuertado (ADR-069: k≥5): solo 'publicado' con visibilidad ≠ privado y
// ≥5 evidencias; caso contrario 404 HONESTO (no se revela si existe pero
// está privado o sin k). Jamás el titular (ni siquiera su pseudónimo),
// jamás contacto. Sin rúbricas ni score (anti-ranking innegociable).
router.get('/:id', async (req: Request, res: Response) => {
  const id = String(req.params.id ?? '');
  try {
    const p = await prisma.portafolios.findUnique({
      where: { id },
      include: { evidencias: { orderBy: { creado_en: 'asc' } } },
    });
    const publicable = p !== null && p.estado === 'publicado' && p.visibilidad !== 'privado' && p.evidencias.length >= 5;
    if (!publicable || p === null) {
      res.status(404).json({ success: false, error: 'no publicado o sin el k-anonimato mínimo (ADR-069: k≥5)' });
      return;
    }
    res.json({
      success: true,
      data: {
        slug: p.slug,
        titulo: p.titulo,
        descripcion: p.descripcion,
        k: p.evidencias.length,
        evidencias: p.evidencias.map((e: { tipo: string; ref_tipo: string; titulo: string; nota: string | null; procedencia: unknown; creado_en: Date }) => ({
          tipo: e.tipo,
          ref_tipo: e.ref_tipo,
          titulo: e.titulo,
          nota: e.nota,
          procedencia: e.procedencia,
          creado_en: e.creado_en,
        })),
      },
      meta: { compuerta: 'ADR-069 k≥5 — lectura pseudónima, sin titular' },
    });
  } catch (err) {
    console.error('[portafolios] lectura pública:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer el portafolio público' });
  }
});

export default router;
