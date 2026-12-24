import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { ApoyoLaboralAltaSchema, ApoyoLaboralEstadoCambioSchema, ApoyoLaboralRevisionSchema, ApoyoLaboralPreparadorSchema } from '@delocalsoy/contracts';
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
 * Plataforma Social León XIV — M5-S2 (#496, épica #459): apoyo_laboral —
 * empleo con apoyo (patrón Ayho/ONCE, ADR-059).
 *
 * POST /api/apoyo-laboral                 — la PERSONA con sesión declara su
 *                                           propia inserción laboral con
 *                                           apoyo (autodeterminación: nada
 *                                           sobre ella sin ella); nace
 *                                           'ofrecida' (R15); sello
 *                                           apoyo_laboral.ofrecida, fila y
 *                                           sello en la misma transacción
 *                                           (WP-1.3).
 * PATCH /api/apoyo-laboral/:id/estado     — matriz CERRADA: ofrecida →
 *                                           en_prueba → acompañada →
 *                                           consolidada, con
 *                                           con_apoyos_permanentes como
 *                                           FINAL DIGNO desde acompañada
 *                                           (el apoyo se sostiene, no se
 *                                           retira); SOLO el titular; sello
 *                                           apoyo_laboral.estado, misma
 *                                           transacción (WP-1.3).
 * PATCH /api/apoyo-laboral/:id/preparador — el preparador laboral (extensión
 *                                           de referentes R9/D4) se
 *                                           autodeclara acompañante con
 *                                           sesión: acompaña y valida
 *                                           revisiones, NUNCA decide el
 *                                           estado; sello
 *                                           apoyo_laboral.preparador.
 * PATCH /api/apoyo-laboral/:id/revision   — revisión periódica (cada 30
 *                                           días, espejo M4): titular O
 *                                           preparador; la vencida se
 *                                           COMPUTA en lectura y se expone,
 *                                           jamás se borra (ADR-038); sello
 *                                           apoyo_laboral.revision.
 * GET  /api/apoyo-laboral/cobertura       — cobertura pública honesta por
 *                                           nodo con gate k≥5 (ADR-069 — el
 *                                           agregado es sobre PERSONAS):
 *                                           «X de N» que nace honesta
 *                                           (DL-5); insumo C13.
 *
 * NO hay lectura individual ni catálogo público de inserciones: el detalle
 * del empleo de una persona jamás se lista (Ley 25.326/ECO-1) — solo la
 * cobertura agregada k≥5. El puesto y el payload pasan la compuerta
 * anti-PII sin eco (ADR-027). La tabla NACE VACÍA (R15).
 */

const router: Router = Router();

const TREINTA_DIAS_MS = 30 * 24 * 60 * 60 * 1000;

type ApoyoRow = {
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  puesto: string;
  actor_social_id: string | null;
  estado: string;
  preparador_hash: string | null;
  ultima_revision_at: Date | null;
  titular_hash: string;
  created_by_hash: string;
  created_at: Date;
};

// Matriz CERRADA (ADR-059): solo avance del ciclo; con_apoyos_permanentes es
// final digno alternativo desde acompañada (el apoyo se sostiene — R15).
const TRANSICIONES: Record<string, string[]> = {
  ofrecida: ['en_prueba'],
  en_prueba: ['acompañada'],
  acompañada: ['consolidada', 'con_apoyos_permanentes'],
};

// La revisión periódica corre mientras hay apoyo activo (espejo M4).
const REVISION_PERMITIDA: Record<string, boolean> = {
  en_prueba: true,
  acompañada: true,
  con_apoyos_permanentes: true,
};

function revisionEstado(ultima: Date | null): 'sin_revision' | 'vigente' | 'vencida' {
  if (ultima === null) return 'sin_revision'; // visible, jamás maquillado (R15: null ≠ 0)
  return Date.now() - ultima.getTime() > TREINTA_DIAS_MS ? 'vencida' : 'vigente'; // COMPUTADO en lectura (ADR-038)
}

function filaPublica(a: ApoyoRow) {
  return {
    id: a.id,
    nodo_key: a.nodo_key,
    subnodo_key: a.subnodo_key,
    puesto: a.puesto,
    actor_social_id: a.actor_social_id,
    estado: a.estado,
    revision_estado: revisionEstado(a.ultima_revision_at),
    ultima_revision_at: a.ultima_revision_at === null ? null : a.ultima_revision_at.toISOString(),
    created_at: a.created_at.toISOString(),
    // titular_hash, preparador_hash y created_by_hash JAMÁS se exponen
    // (Ley 25.326/ECO-1): no hay lectura individual pública de personas.
  };
}

// POST / — alta de la inserción laboral con apoyo (la persona con sesión,
// autodeterminación — ADR-059). Idempotencia por hash (titular|puesto|nodo).
router.post('/', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ApoyoLaboralAltaSchema>;
  try {
    parsed = ApoyoLaboralAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: nodo_key y puesto (2..120, anti-PII) según contrato (M5-S2)', details: error.issues });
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
    if (parsed.actor_social_id) {
      const actor = (await prisma.actores_sociales.findUnique({ where: { id: parsed.actor_social_id } })) as { id: string; tipo: string } | null;
      if (!actor) {
        res.status(404).json({ success: false, error: 'actor social no encontrado' });
        return;
      }
      if (actor.tipo === 'persona') {
        res.status(400).json({ success: false, error: 'el empleador registrado es una organización/institución/cooperativa — JAMÁS una persona (ADR-041)' });
        return;
      }
    }
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta — cambia la composición y una
    // inserción repetida dejaría de detectarse como duplicado.
    const hash = hashContenido('apoyo_laboral|' + titular + '|' + parsed.puesto + '|' + parsed.nodo_key);
    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay alta acreditada y sin alta no hay sello huérfano
    // (R4/R15) — el deshacer manual se retira. El payload del sello es
    // NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = (await tx.apoyo_laborales.create({
          data: {
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? null,
            puesto: parsed.puesto,
            actor_social_id: parsed.actor_social_id ?? null,
            estado: 'ofrecida',
            titular_hash: titular,
            created_by_hash: titular,
            hash,
          },
        })) as ApoyoRow;
        return fila;
      },
      sello: (fila) => ({
        tipo: 'apoyo_laboral.ofrecida',
        payload: { insercion_id: fila.id, nodo_key: fila.nodo_key },
      }),
    });
    if (r.estado === 'duplicado') {
      // El hash único de la inserción es la compuerta de idempotencia: un
      // P2002 (en el hash del dominio o del sello) es el reintento de la
      // misma inserción — mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'inserción duplicada: la idempotencia (titular|puesto|nodo) ya está registrada' });
      return;
    }
    const fila = r.fila as ApoyoRow;

    res.status(201).json({ success: true, data: filaPublica(fila) });
  } catch (err) {
    console.error('[apoyo-laboral] alta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar la inserción laboral con apoyo' });
  }
});

// PATCH /:id/estado — matriz CERRADA (409 honesto si no); SOLO el titular
// (403 si no): autodeterminación — nada sobre ella sin ella (ADR-059).
router.patch('/:id/estado', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ApoyoLaboralEstadoCambioSchema>;
  try {
    parsed = ApoyoLaboralEstadoCambioSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: estado según contrato (M5-S2)', details: error.issues });
      return;
    }
    throw error;
  }

  try {
    const session = res.locals.usuario as { id: string };
    const titular = seudonimo(session.id);
    const existente = (await prisma.apoyo_laborales.findUnique({ where: { id: req.params.id } })) as ApoyoRow | null;
    if (!existente) {
      res.status(404).json({ success: false, error: 'inserción no encontrada' });
      return;
    }
    if (existente.titular_hash !== titular) {
      res.status(403).json({ success: false, error: 'solo la persona titular puede mover su ciclo de empleo con apoyo — el preparador acompaña, NUNCA decide (D4/ADR-059)' });
      return;
    }
    const destino = TRANSICIONES[existente.estado] ?? [];
    if (!destino.includes(parsed.estado)) {
      res.status(409).json({ success: false, error: 'transición no permitida por la matriz cerrada (ADR-059): ofrecida → en_prueba → acompañada → consolidada | con_apoyos_permanentes (final digno)' });
      return;
    }
    // WP-1.3: transición y sello 'apoyo_laboral.estado' en la misma
    // transacción (nucleo.registrar): sin sello no hay transición
    // acreditada y sin transición no hay sello huérfano (R4/R15) — el
    // revert manual y la re-lectura se retiran (update devuelve la fila
    // actualizada). El payload del sello es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = (await tx.apoyo_laborales.update({ where: { id: existente.id }, data: { estado: parsed.estado } })) as ApoyoRow;
        return actualizado;
      },
      sello: () => ({
        tipo: 'apoyo_laboral.estado',
        payload: { insercion_id: existente.id, nodo_key: existente.nodo_key, desde: existente.estado, hasta: parsed.estado },
      }),
    });
    if (r.estado === 'duplicado') {
      // La transición no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del catch externo, con la transacción deshecha.
      console.error('[apoyo-laboral] estado: P2002 inesperado en la transición');
      res.status(500).json({ success: false, error: 'fallo al cambiar el estado de la inserción' });
      return;
    }
    const actualizado = r.fila as ApoyoRow;
    res.json({ success: true, data: filaPublica(actualizado) });
  } catch (err) {
    console.error('[apoyo-laboral] estado:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al cambiar el estado de la inserción' });
  }
});

// PATCH /:id/preparador — el preparador laboral (extensión referentes R9/D4)
// se autodeclara acompañante con sesión: acompaña y valida revisiones, NUNCA
// decide el estado. Nota honesta v0: sin padrón ratificado aún — el
// autodeclarado queda SELLADO (traza); cuando el padrón R9 gane el rol
// preparador, se exigirá ratificación.
router.patch('/:id/preparador', requireJwt, async (req: Request, res: Response) => {
  try {
    ApoyoLaboralPreparadorSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: cuerpo vacío según contrato (M5-S2)', details: (error as z.ZodError).issues });
      return;
    }
    throw error;
  }

  try {
    const session = res.locals.usuario as { id: string };
    const quien = seudonimo(session.id);
    const existente = (await prisma.apoyo_laborales.findUnique({ where: { id: req.params.id } })) as ApoyoRow | null;
    if (!existente) {
      res.status(404).json({ success: false, error: 'inserción no encontrada' });
      return;
    }
    if (existente.preparador_hash !== null && existente.preparador_hash !== quien && existente.titular_hash !== quien) {
      res.status(403).json({ success: false, error: 'solo la persona titular o el preparador actual pueden cambiar el acompañamiento' });
      return;
    }
    if (existente.preparador_hash === quien) {
      res.status(409).json({ success: false, error: 'ese preparador ya acompaña esta inserción' });
      return;
    }
    // WP-1.3: fila y sello 'apoyo_laboral.preparador' en la misma
    // transacción (nucleo.registrar): sin sello no hay acompañamiento
    // acreditado y sin acompañamiento no hay sello huérfano (R4/R15) — el
    // revert manual y la re-lectura se retiran. El payload del sello es
    // NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = (await tx.apoyo_laborales.update({ where: { id: existente.id }, data: { preparador_hash: quien } })) as ApoyoRow;
        return actualizado;
      },
      sello: () => ({
        tipo: 'apoyo_laboral.preparador',
        payload: { insercion_id: existente.id, nodo_key: existente.nodo_key },
      }),
    });
    if (r.estado === 'duplicado') {
      // El acompañamiento no declara hash propio: un P2002 acá es un error
      // de base, no un reintento idempotente (patrón patrimonio del lote
      // 1) — mismo 500 del catch externo, con la transacción deshecha.
      console.error('[apoyo-laboral] preparador: P2002 inesperado en la transición');
      res.status(500).json({ success: false, error: 'fallo al declarar el acompañamiento del preparador' });
      return;
    }
    const actualizado = r.fila as ApoyoRow;
    res.json({ success: true, data: filaPublica(actualizado) });
  } catch (err) {
    console.error('[apoyo-laboral] preparador:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar el acompañamiento del preparador' });
  }
});

// PATCH /:id/revision — revisión periódica (cada 30 días, espejo M4):
// titular O preparador; solo mientras hay apoyo activo (409 en ofrecida o
// consolidada). La vencida se COMPUTA en lectura y se expone (ADR-038).
router.patch('/:id/revision', requireJwt, async (req: Request, res: Response) => {
  try {
    ApoyoLaboralRevisionSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos: cuerpo vacío según contrato (M5-S2)', details: (error as z.ZodError).issues });
      return;
    }
    throw error;
  }

  try {
    const session = res.locals.usuario as { id: string };
    const quien = seudonimo(session.id);
    const existente = (await prisma.apoyo_laborales.findUnique({ where: { id: req.params.id } })) as ApoyoRow | null;
    if (!existente) {
      res.status(404).json({ success: false, error: 'inserción no encontrada' });
      return;
    }
    if (existente.titular_hash !== quien && existente.preparador_hash !== quien) {
      res.status(403).json({ success: false, error: 'solo la persona titular o su preparador laboral pueden registrar la revisión' });
      return;
    }
    if (!REVISION_PERMITIDA[existente.estado]) {
      res.status(409).json({ success: false, error: 'la revisión periódica corre mientras hay apoyo activo: en_prueba, acompañada o con_apoyos_permanentes (ADR-059)' });
      return;
    }
    const ahora = new Date();
    // WP-1.3: fila y sello 'apoyo_laboral.revision' en la misma transacción
    // (nucleo.registrar): sin sello no hay revisión acreditada y sin
    // revisión no hay sello huérfano (R4/R15) — el revert manual y la
    // re-lectura se retiran. El payload del sello es NO-PII por
    // construcción.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = (await tx.apoyo_laborales.update({ where: { id: existente.id }, data: { ultima_revision_at: ahora } })) as ApoyoRow;
        return actualizado;
      },
      sello: () => ({
        tipo: 'apoyo_laboral.revision',
        payload: { insercion_id: existente.id, nodo_key: existente.nodo_key },
      }),
    });
    if (r.estado === 'duplicado') {
      // La revisión no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del catch externo, con la transacción deshecha.
      console.error('[apoyo-laboral] revisión: P2002 inesperado en la transición');
      res.status(500).json({ success: false, error: 'fallo al registrar la revisión' });
      return;
    }
    const actualizado = r.fila as ApoyoRow;
    res.json({ success: true, data: filaPublica(actualizado) });
  } catch (err) {
    console.error('[apoyo-laboral] revisión:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al registrar la revisión' });
  }
});

// GET /cobertura — cobertura pública honesta por nodo (DL-5) con gate k≥5
// (ADR-069: el agregado es sobre PERSONAS — precedente capacidades M5-S1).
// La «X de N» nace honesta: los nodos con < 5 inserciones se declaran
// insuficientes, jamás maquillados (R15). revision_vencidas = inserciones
// con apoyo activo cuya revisión venció (espejo M4, ADR-038). Insumo C13.
router.get('/cobertura', async (_req: Request, res: Response) => {
  try {
    const rows = (await prisma.apoyo_laborales.findMany({
      select: { nodo_key: true, estado: true, ultima_revision_at: true },
      take: 5000,
    })) as Array<{ nodo_key: string; estado: string; ultima_revision_at: Date | null }>;
    const porNodo = new Map<string, Array<{ estado: string; ultima_revision_at: Date | null }>>();
    for (const r of rows) {
      const lista = porNodo.get(r.nodo_key) ?? [];
      lista.push({ estado: r.estado, ultima_revision_at: r.ultima_revision_at });
      porNodo.set(r.nodo_key, lista);
    }
    const nodos = ['capital', 'caucete', 'iglesia'];
    let insuficientes = 0;
    const data = nodos.map((nodo_key) => {
      const lista = porNodo.get(nodo_key) ?? [];
      if (lista.length < 5) {
        insuficientes += 1;
        return { nodo_key, inserciones: lista.length, por_estado: null, revision_vencidas: null }; // k≥5 ADR-069: insuficiente honesto (R15)
      }
      const porEstado: Record<string, number> = {};
      let vencidas = 0;
      for (const r of lista) {
        porEstado[r.estado] = (porEstado[r.estado] ?? 0) + 1;
        if (REVISION_PERMITIDA[r.estado] && revisionEstado(r.ultima_revision_at) === 'vencida') vencidas += 1;
      }
      return { nodo_key, inserciones: lista.length, por_estado: porEstado, revision_vencidas: vencidas };
    });
    res.json({ success: true, data: { por_nodo: data, insuficiente_datos: insuficientes } });
  } catch (err) {
    console.error('[apoyo-laboral] cobertura:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al calcular la cobertura de apoyo laboral' });
  }
});

export default router;
