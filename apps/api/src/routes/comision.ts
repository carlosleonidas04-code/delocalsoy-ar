import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import {
  ActorSocialNodoSchema,
  ComisionDerogacionSchema,
  ComisionMandatoAltaSchema,
  ComisionResolucionAltaSchema,
} from '@delocalsoy/contracts';
import { requireJwt, requireRole } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 5 · Economía y Decisión,
// ADR-094 D-AR-3): la función local de sello, la de seudónimo y los
// createHash sueltos pasan a nucleo/ (§3 de la especificación).
// registrar() escribe la fila y el sello en la MISMA transacción: sin
// sello no hay escritura acreditada y sin escritura no hay sello
// huérfano (R4/R15) — el deshacer a mano de este archivo se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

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
  created_by_hash: string;
  created_at: Date;
};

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

const router: Router = Router();

// Por la comisión de un nodo habla quien registró su mandato, una vez
// ratificado; la administración puede hacerlo en su lugar.
const hablaPorLaComision = (usuario: { id: string; rol: string }, mandato: DocRow | null): boolean =>
  usuario.rol === 'admin' || mandato?.created_by_hash === seudonimo(usuario.id);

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
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y un mandato
    // repetido dejaría de caer por P2002.
    const hash = hashContenido('comision.mandato|' + parsed.nodo_key + '|' + parsed.titulo + '|' + autor);
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay mandato acreditado y sin mandato no hay sello huérfano
    // (R4/R15) — el deshacer manual se retira. El payload del sello es
    // NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = (await tx.comision_emisoras.create({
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
        })) as DocRow;
        return fila;
      },
      sello: (fila) => ({
        tipo: 'comision.mandato_registrado',
        payload: { mandato_id: fila.id, nodo_key: fila.nodo_key, estado: fila.estado },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único del mandato es la compuerta de idempotencia: un
      // P2002 (en el hash del dominio o del sello) es el reintento del
      // mismo mandato — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'mandato duplicado: la idempotencia (nodo|titulo|autor) ya está registrada' });
      return;
    }
    const fila = r.fila as DocRow;

    res.status(201).json({ success: true, data: filaDocumento(fila) });
  } catch (err) {
    console.error('[comision] alta mandato:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al registrar el mandato' });
  }
});

// POST /mandatos/:id/ratificar — registrar el acto de ratificación de la
// DH (la firma real es externa, ADR-031/044). SOLO administración, igual que
// en referentes: quien propone un mandato no lo ratifica. Doble decisión honesta:
// 409 si el mandato ya fue ratificado o derogado.
router.post('/mandatos/:id/ratificar', requireJwt, requireRole('admin'), async (req: Request, res: Response) => {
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
    // WP-1.3: ratificación y sello 'comision.mandato_ratificado' en la
    // misma transacción (nucleo.registrar): sin sello no hay ratificación
    // acreditada y sin ratificación no hay sello huérfano (R4/R15) — el
    // revert manual se retira (update devuelve la fila actualizada). El
    // payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = (await tx.comision_emisoras.update({
          where: { id: existente.id },
          data: { estado: 'ratificado', ratificado_at: ahora },
        })) as DocRow;
        return actualizado;
      },
      sello: () => ({
        tipo: 'comision.mandato_ratificado',
        payload: { mandato_id: existente.id, nodo_key: existente.nodo_key, ratificado_at: ahora.toISOString() },
      }),
    });
    if (r.estado === 'duplicado') {
      // La ratificación no declara hash propio: un P2002 acá es un error
      // de base, no un reintento idempotente (patrón patrimonio del lote
      // 1) — mismo 500 del catch externo, con la transacción deshecha.
      console.error('[comision] ratificar: P2002 inesperado en la transacción');
      res.status(500).json({ success: false, error: 'fallo al ratificar el mandato' });
      return;
    }
    const actualizado = r.fila as DocRow;
    res.json({ success: true, data: filaDocumento(actualizado) });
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
    const session = res.locals.usuario as { id: string; rol: string };
    const autor = seudonimo(session.id);
    const mandato = (await prisma.comision_emisoras.findFirst({
      where: { nodo_key: parsed.nodo_key, tipo: 'mandato', estado: 'ratificado' },
    })) as DocRow | null;
    if (!mandato) {
      res.status(409).json({ success: false, error: 'sin mandato ratificado: la comisión emisora no puede emitir resoluciones (gobernanza ejecutora, ADR-057)' });
      return;
    }
    if (!hablaPorLaComision(session, mandato)) {
      res.status(403).json({ success: false, error: 'solo la comisión del nodo puede emitir sus resoluciones' });
      return;
    }
    const maximo = await prisma.comision_emisoras.aggregate({
      _max: { numero: true },
      where: { nodo_key: parsed.nodo_key, tipo: 'resolucion' },
    });
    const numero = (maximo._max.numero ?? 0) + 1;
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // resolución repetida dejaría de caer por P2002.
    const hash = hashContenido('comision.resolucion|' + parsed.nodo_key + '|' + parsed.titulo + '|' + autor);
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay resolución acreditada y sin resolución no hay sello
    // huérfano (R4/R15) — el deshacer manual se retira. El payload del
    // sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = (await tx.comision_emisoras.create({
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
        })) as DocRow;
        return fila;
      },
      sello: (fila) => ({
        tipo: 'comision.resolucion_registrada',
        payload: { resolucion_id: fila.id, nodo_key: fila.nodo_key, numero: fila.numero, estado: fila.estado },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único de la resolución es la compuerta de idempotencia: un
      // P2002 (en el hash del dominio o del sello) es el reintento de la
      // misma resolución — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'resolución duplicada: la idempotencia (nodo|titulo|autor) ya está registrada' });
      return;
    }
    const fila = r.fila as DocRow;

    res.status(201).json({ success: true, data: filaDocumento(fila) });
  } catch (err) {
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
    const mandato = (await prisma.comision_emisoras.findFirst({
      where: { nodo_key: existente.nodo_key, tipo: 'mandato', estado: 'ratificado' },
    })) as DocRow | null;
    if (!hablaPorLaComision(res.locals.usuario as { id: string; rol: string }, mandato)) {
      res.status(403).json({ success: false, error: 'solo la comisión del nodo puede derogar sus resoluciones' });
      return;
    }
    if (existente.tipo !== 'resolucion' || existente.estado !== 'vigente') {
      res.status(409).json({ success: false, error: 'la resolución no está vigente' });
      return;
    }
    // WP-1.3: derogación y sello 'comision.resolucion_derogada' en la
    // misma transacción (nucleo.registrar): sin sello no hay derogación
    // acreditada y sin derogación no hay sello huérfano (R4/R15) — el
    // revert manual se retira (update devuelve la fila actualizada). El
    // payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = (await tx.comision_emisoras.update({
          where: { id: existente.id },
          data: { estado: 'derogada', motivo_estado: parsed.motivo },
        })) as DocRow;
        return actualizado;
      },
      sello: () => ({
        tipo: 'comision.resolucion_derogada',
        payload: { resolucion_id: existente.id, nodo_key: existente.nodo_key, numero: existente.numero, motivo: parsed.motivo },
      }),
    });
    if (r.estado === 'duplicado') {
      // La derogación no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1)
      // — mismo 500 del catch externo, con la transacción deshecha.
      console.error('[comision] derogar: P2002 inesperado en la transacción');
      res.status(500).json({ success: false, error: 'fallo al derogar la resolución' });
      return;
    }
    const actualizado = r.fila as DocRow;
    res.json({ success: true, data: filaDocumento(actualizado) });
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

