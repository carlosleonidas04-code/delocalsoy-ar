import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import {
  ActorSocialNodoSchema,
  ComisionDerogacionSchema,
  ComisionMandatoAltaSchema,
  ComisionResolucionAltaSchema,
} from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { xaddEventReference } from '@delocalsoy/redis';

/**
 * Plataforma Social León XIV — M3-S5 (#494, épica #459): comision_emisora
 * (ADR-057) — comisión emisora comunitaria por nodo con mandato ratificado
 * por la DH (extensión D4): gobernanza EJECUTORA, nunca legisladora
 * paralela (M7). Resoluciones numeradas y selladas sin PII; los saldos
 * individuales JAMÁS se tocan desde aquí (el ledger de reciprocidad es la
 * única fuente de verdad del saldo). El mandato nace
 * pendiente_ratificacion: la firma real es acto de la DH (ADR-031/044,
 * patrón referentes); la plataforma registra el acto, no lo sustituye.
 * Sin mandato RATIFICADO no hay resolución (409 honesto).
 */

type DocRow = {
  id: string;
  nodo_key: string;
  tipo: string;
  numero: number | null;
  titulo: string;
  contenido: string | null;
  estado: string;
  motivo_estado: string | null;
  ratificado_at: Date | null;
  created_at: Date;
};

function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

function filaDocumento(d: DocRow) {
  return {
    id: d.id,
    nodo_key: d.nodo_key,
    tipo: d.tipo,
    numero: d.numero,
    titulo: d.titulo,
    contenido: d.contenido,
    estado: d.estado,
    ratificado_at: d.ratificado_at ? d.ratificado_at.toISOString() : null,
    created_at: d.created_at.toISOString(),
  };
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

const router: Router = Router();

// POST /mandatos — registrar el mandato de la comisión emisora del nodo.
// Nace pendiente_ratificacion (R15, honesto): la firma real es acto de la
// DH (ADR-031/044); la plataforma registra el acto, no lo sustituye.
// Un solo mandato vigente por nodo: 409 si ya hay uno no derogado.
router.post('/mandatos', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ComisionMandatoAltaSchema>;
  try {
    parsed = ComisionMandatoAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: nodo_key y titulo según contrato (M3-S5)', details: error.issues });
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
    const existente = (await prisma.comision_emisoras.findFirst({
      where: { nodo_key: parsed.nodo_key, tipo: 'mandato', estado: { not: 'derogado' } },
    })) as DocRow | null;
    if (existente) {
      res.status(409).json({ success: false, error: 'el nodo ya tiene un mandato de comisión emisora no derogado (ADR-057)' });
      return;
    }
    const hash = createHash('sha256')
      .update('comision.mandato|' + parsed.nodo_key + '|' + parsed.titulo + '|' + autor)
      .digest('hex');
    const fila = await prisma.comision_emisoras.create({
      data: {
        nodo_key: parsed.nodo_key,
        tipo: 'mandato',
        numero: null,
        titulo: parsed.titulo,
        contenido: parsed.contenido ?? null,
        estado: 'pendiente_ratificacion',
        created_by_hash: autor,
        hash,
      },
    });

    try {
      await sellar('comision.mandato_registrado', { mandato_id: fila.id, nodo_key: fila.nodo_key, estado: fila.estado });
    } catch (err) {
      // Rollback honesto (R4/R15): sin sello no hay registro.
      await prisma.comision_emisoras.delete({ where: { id: fila.id } }).catch(() => undefined);
      console.error('[comision] sello mandato:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'fallo al sellar el mandato' });
      return;
    }

    res.status(201).json({ success: true, data: filaDocumento(fila as DocRow) });
  } catch (err: any) {
    if (err && err.code === 'P2002') {
      res.status(409).json({ success: false, error: 'mandato duplicado: la idempotencia (nodo|titulo|autor) ya está registrada' });
      return;
    }
    console.error('[comision] alta mandato:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al registrar el mandato' });
  }
});

// POST /mandatos/:id/ratificar — registrar el acto de ratificación de la
// DH (la firma real es externa, ADR-031/044). Doble decisión honesta:
// 409 si el mandato ya fue ratificado o derogado.
router.post('/mandatos/:id/ratificar', requireJwt, async (req: Request, res: Response) => {
  try {
    const existente = (await prisma.comision_emisoras.findUnique({ where: { id: req.params.id } })) as DocRow | null;
    if (!existente) {
      res.status(404).json({ success: false, error: 'mandato no encontrado' });
      return;
    }
    if (existente.tipo !== 'mandato' || existente.estado !== 'pendiente_ratificacion') {
      res.status(409).json({ success: false, error: 'el mandato no está pendiente de ratificación (doble decisión jamás unilateral, R15)' });
      return;
    }
    const ahora = new Date();
    const actualizado = await prisma.comision_emisoras.update({
      where: { id: existente.id },
      data: { estado: 'ratificado', ratificado_at: ahora },
    });

    try {
      await sellar('comision.mandato_ratificado', { mandato_id: existente.id, nodo_key: existente.nodo_key, ratificado_at: ahora.toISOString() });
    } catch (err) {
      await prisma.comision_emisoras.update({ where: { id: existente.id }, data: { estado: existente.estado, ratificado_at: existente.ratificado_at } }).catch(() => undefined);
      console.error('[comision] sello ratificación:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'fallo al sellar la ratificación' });
      return;
    }

    res.json({ success: true, data: filaDocumento(actualizado as DocRow) });
  } catch (err) {
    console.error('[comision] ratificar mandato:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al ratificar el mandato' });
  }
});

// POST /resoluciones — resolución numerada y sellada. SOLO con mandato
// RATIFICADO del nodo (409 honesto si no): gobernanza ejecutora, nunca
// legisladora paralela (ADR-057). Anti-PII; contenido institucional.
router.post('/resoluciones', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ComisionResolucionAltaSchema>;
  try {
    parsed = ComisionResolucionAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: nodo_key, titulo y contenido según contrato (M3-S5)', details: error.issues });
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
    const mandato = (await prisma.comision_emisoras.findFirst({
      where: { nodo_key: parsed.nodo_key, tipo: 'mandato', estado: 'ratificado' },
    })) as DocRow | null;
    if (!mandato) {
      res.status(409).json({ success: false, error: 'sin mandato ratificado: la comisión emisora no puede emitir resoluciones (gobernanza ejecutora, ADR-057)' });
      return;
    }
    const maximo = await prisma.comision_emisoras.aggregate({
      _max: { numero: true },
      where: { nodo_key: parsed.nodo_key, tipo: 'resolucion' },
    });
    const numero = (maximo._max.numero ?? 0) + 1;
    const hash = createHash('sha256')
      .update('comision.resolucion|' + parsed.nodo_key + '|' + parsed.titulo + '|' + autor)
      .digest('hex');
    const fila = await prisma.comision_emisoras.create({
      data: {
        nodo_key: parsed.nodo_key,
        tipo: 'resolucion',
        numero,
        titulo: parsed.titulo,
        contenido: parsed.contenido,
        estado: 'vigente',
        created_by_hash: autor,
        hash,
      },
    });

    try {
      await sellar('comision.resolucion_registrada', { resolucion_id: fila.id, nodo_key: fila.nodo_key, numero: fila.numero, estado: fila.estado });
    } catch (err) {
      await prisma.comision_emisoras.delete({ where: { id: fila.id } }).catch(() => undefined);
      console.error('[comision] sello resolución:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'fallo al sellar la resolución' });
      return;
    }

    res.status(201).json({ success: true, data: filaDocumento(fila as DocRow) });
  } catch (err: any) {
    if (err && err.code === 'P2002') {
      res.status(409).json({ success: false, error: 'resolución duplicada: la idempotencia (nodo|titulo|autor) ya está registrada' });
      return;
    }
    console.error('[comision] alta resolución:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al registrar la resolución' });
  }
});

// POST /resoluciones/:id/derogar — derogación con motivo visible (R15):
// el documento queda en el libro, jamás se borra.
router.post('/resoluciones/:id/derogar', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ComisionDerogacionSchema>;
  try {
    parsed = ComisionDerogacionSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: motivo (4..300) según contrato', details: error.issues });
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
    const existente = (await prisma.comision_emisoras.findUnique({ where: { id: req.params.id } })) as DocRow | null;
    if (!existente) {
      res.status(404).json({ success: false, error: 'resolución no encontrada' });
      return;
    }
    if (existente.tipo !== 'resolucion' || existente.estado !== 'vigente') {
      res.status(409).json({ success: false, error: 'la resolución no está vigente' });
      return;
    }
    const actualizado = await prisma.comision_emisoras.update({
      where: { id: existente.id },
      data: { estado: 'derogada', motivo_estado: parsed.motivo },
    });

    try {
      await sellar('comision.resolucion_derogada', { resolucion_id: existente.id, nodo_key: existente.nodo_key, numero: existente.numero, motivo: parsed.motivo });
    } catch (err) {
      await prisma.comision_emisoras.update({ where: { id: existente.id }, data: { estado: existente.estado, motivo_estado: existente.motivo_estado } }).catch(() => undefined);
      console.error('[comision] sello derogación:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'fallo al sellar la derogación' });
      return;
    }

    res.json({ success: true, data: filaDocumento(actualizado as DocRow) });
  } catch (err) {
    console.error('[comision] derogar resolución:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al derogar la resolución' });
  }
});

// GET /documentos — libro público de la comisión: numeración, tipo y
// estado sin PII. Sin created_by_hash (jamás expuesto). Filtro honesto
// por nodo (400 si el nodo no existe, R5).
router.get('/documentos', async (req: Request, res: Response) => {
  const nodoQ = typeof req.query.nodo_key === 'string' ? req.query.nodo_key : null;
  if (nodoQ !== null) {
    const filtro = ActorSocialNodoSchema.safeParse(nodoQ);
    if (!filtro.success) {
      res.status(400).json({ success: false, error: 'nodo_key inválido: debe ser capital | caucete | iglesia' });
      return;
    }
  }
  try {
    const filas = (await prisma.comision_emisoras.findMany({
      where: nodoQ !== null ? { nodo_key: nodoQ as 'capital' | 'caucete' | 'iglesia' } : {},
      orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
      take: 200,
    })) as DocRow[];
    res.json({ success: true, data: filas.map(filaDocumento) });
  } catch (err) {
    console.error('[comision] libro documentos:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer el libro de la comisión' });
  }
});

// GET /cobertura — mapa honesto por nodo: mandato (sin_mandato |
// pendiente_ratificacion | ratificado), resoluciones vigentes y
// puede_emitir_resoluciones. Sin PII; null ≠ 0 (R15).
router.get('/cobertura', async (_req: Request, res: Response) => {
  try {
    const nodos: Array<'capital' | 'caucete' | 'iglesia'> = ['capital', 'caucete', 'iglesia'];
    const data = [];
    for (const nodo of nodos) {
      const mandato = (await prisma.comision_emisoras.findFirst({
        where: { nodo_key: nodo, tipo: 'mandato', estado: { not: 'derogado' } },
        orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
      })) as DocRow | null;
      const vigentes = await prisma.comision_emisoras.count({
        where: { nodo_key: nodo, tipo: 'resolucion', estado: 'vigente' },
      });
      data.push({
        nodo_key: nodo,
        mandato: mandato ? mandato.estado : 'sin_mandato',
        resoluciones_vigentes: vigentes,
        puede_emitir_resoluciones: mandato ? mandato.estado === 'ratificado' : false,
      });
    }
    res.json({ success: true, data: { nodos: data } });
  } catch (err) {
    console.error('[comision] cobertura:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al derivar la cobertura de comisiones' });
  }
});

export default router;

