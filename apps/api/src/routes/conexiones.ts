import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { ConexionPropuestaSchema } from '@delocalsoy/contracts';
import { esGestion, requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 3 · Red y Economía, ADR-094
// D-AR-3): la función local de seudónimo y los createHash sueltos pasan
// a nucleo/ (§3 de la especificación). registrar() escribe la fila y el
// sello en la MISMA transacción: sin sello no hay escritura acreditada
// y sin escritura no hay sello huérfano (R4/R15) — el deshacer a mano
// de este archivo se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Plataforma Social León XIV — M1-S1 (#487, épica #459): conexiones
 * (ADR-046) — C12 Bloque 9 + C13 Índice de Acogida (reciprocidad).
 *
 * GET  /api/conexiones            — lectura PÚBLICA honesta: orden
 *                                  cronológico anti-ranking (R5/ADR-036) y
 *                                  estado_lectura COMPUTADO en lectura
 *                                  (propuesta | aceptada | expirada >30
 *                                  días — ADR-038: el vencido se expone,
 *                                  jamás se borra).
 * GET  /api/conexiones/sugerencias — reglas VERSIONADAS y transparentes
 *                                  (persona sobre algoritmo: reglas duras
 *                                  declaradas, jamás score — R5/ADR-036).
 * POST /api/conexiones            — PASO 1 con sesión: la propuesta nace
 *                                  'propuesta' (R15); idempotencia par_hash
 *                                  → 409 (un vínculo por par); en v1 SOLO
 *                                  actores no-persona (el vínculo entre
 *                                  personas pasa por mediación bilateral,
 *                                  ADR-041).
 * POST /api/conexiones/:id/aceptar — PASO 2 con sesión: la aceptación es
 *                                  SIEMPRE humana y bilateral; el sistema
 *                                  registra el acto y sella el pseudónimo
 *                                  de quien acepta — la decisión vive en
 *                                  las personas, jamás en el matching.
 *
 * Anti-PII server-side sin eco (Ley 25.326/ADR-027). Sellos
 * social.conexion_propuesta / social.conexion_aceptada SIN PII, fila y sello
 * en la misma transacción (WP-1.3, R4/R15). La tabla NACE VACÍA (R15).
 */
const router: Router = Router();

// WP-1.3: el seudónimo vive en nucleo/ (mismo formato que la función
// local de este archivo; el WP-1.1 lo acredita con pruebas de
// compatibilidad). La publicación al stream la hace registrar() después
// del commit, fail-open (ADR-032).

const DIAS_EXPIRACION = 30;
const REGLAS_VERSION = 'v1';

// Reglas v1 — TRANSPARENTES por construcción: duras, declaradas, sin score
// (persona sobre algoritmo: el matching sugiere, jamás decide — ADR-046).
const REGLAS_SUGERENCIA: string[] = [
  'R1: ambos actores del par son del MISMO nodo (proximidad territorial)',
  'R2: ningún actor del par es persona — el vínculo entre personas es mediación bilateral (ADR-041)',
  'R3: el par NO tiene ya una conexión (propuesta o aceptada) — un vínculo por par',
  'R4: orden cronológico por antigüedad del actor — jamás score ni ranking (R5/ADR-036)',
];

const DIAS = 86400000;

// estado_lectura COMPUTADO en lectura (ADR-038): la expiración deriva, no se
// persiste — jamás se borra ni se maquilla.
function estadoLectura(c: { estado: string; created_at: Date }): 'propuesta' | 'aceptada' | 'expirada' {
  if (c.estado === 'aceptada') return 'aceptada';
  return Date.now() - c.created_at.getTime() > DIAS_EXPIRACION * DIAS ? 'expirada' : 'propuesta';
}

// Par ordenado e irreversible: A→B y B→A son el mismo vínculo. WP-1.3:
// sha256 de contenido sin fecha (nucleo.hashContenido), mismo texto.
function parHash(a: string, b: string): string {
  return hashContenido([a, b].sort().join('|'));
}

type ConexionRow = {
  id: string;
  actor_a_id: string;
  actor_b_id: string;
  origen: string;
  estado: string;
  descripcion: string | null;
  aceptada_en: Date | null;
  created_at: Date;
};

type ActorRow = {
  id: string;
  tipo: string;
  nombre_publico: string | null;
  nodo_key: string;
  created_at: Date;
};

function filaPublica(c: ConexionRow) {
  return {
    id: c.id,
    actor_a_id: c.actor_a_id,
    actor_b_id: c.actor_b_id,
    origen: c.origen,
    estado: c.estado,
    estado_lectura: estadoLectura(c),
    descripcion: c.descripcion,
    aceptada_en: c.aceptada_en,
    created_at: c.created_at,
  };
}

// GET /sugerencias — reglas versionadas y transparentes. Público.
router.get('/sugerencias', async (_req: Request, res: Response) => {
  try {
    const actores = (await prisma.actores_sociales.findMany({
      where: { tipo: { not: 'persona' } },
      orderBy: { created_at: 'asc' },
      take: 100,
    })) as ActorRow[];
    const existentes = (await prisma.conexiones.findMany({ select: { par_hash: true }, take: 1000 })) as { par_hash: string }[];
    const yaVinculados = new Set(existentes.map((c: any) => c.par_hash));
    const pares: Array<{ actor_a: { id: string; nombre_publico: string | null; tipo: string; nodo_key: string }; actor_b: { id: string; nombre_publico: string | null; tipo: string; nodo_key: string }; reglas: string[] }> = [];
    for (let i = 0; i < actores.length && pares.length < 20; i++) {
      for (let j = i + 1; j < actores.length && pares.length < 20; j++) {
        const a = actores[i];
        const b = actores[j];
        if (a.nodo_key !== b.nodo_key) continue;
        if (yaVinculados.has(parHash(a.id, b.id))) continue;
        pares.push({
          actor_a: { id: a.id, nombre_publico: a.nombre_publico, tipo: a.tipo, nodo_key: a.nodo_key },
          actor_b: { id: b.id, nombre_publico: b.nombre_publico, tipo: b.tipo, nodo_key: b.nodo_key },
          reglas: REGLAS_SUGERENCIA,
        });
      }
    }
    res.json({ success: true, data: { reglas_version: REGLAS_VERSION, reglas: REGLAS_SUGERENCIA, pares }, count: pares.length });
  } catch (err) {
    console.error('[conexiones] sugerencias:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al calcular sugerencias de conexión' });
  }
});

// GET / — público. Orden DECLARADO anti-ranking: cronológico por alta.
router.get('/', async (req: Request, res: Response) => {
  try {
    const estado = typeof req.query.estado === 'string' ? req.query.estado : undefined;
    const where: Record<string, unknown> = {};
    if (estado === 'propuesta' || estado === 'aceptada') where.estado = estado;
    const rows = (await prisma.conexiones.findMany({
      where,
      orderBy: { created_at: 'asc' },
      take: 200,
    })) as ConexionRow[];
    res.json({ success: true, data: rows.map(filaPublica), count: rows.length });
  } catch (err) {
    console.error('[conexiones] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al listar las conexiones' });
  }
});

// POST / — PASO 1: propuesta con sesión. El matching jamás decide: la
// conexión nace de una persona que propone, la contraparte decidirá (paso 2).
router.post('/', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ConexionPropuestaSchema>;
  try {
    parsed = ConexionPropuestaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  if (parsed.actor_a_id === parsed.actor_b_id) {
    res.status(400).json({ success: false, error: 'un actor no puede conectarse consigo mismo' });
    return;
  }

  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }

  try {
    const [actorA, actorB] = (await Promise.all([
      prisma.actores_sociales.findUnique({ where: { id: parsed.actor_a_id } }),
      prisma.actores_sociales.findUnique({ where: { id: parsed.actor_b_id } }),
    ])) as (ActorRow | null)[];
    if (actorA === null || actorB === null) {
      res.status(404).json({ success: false, error: 'actor no encontrado' });
      return;
    }
    // Regla v1 transparente: solo actores no-persona (ADR-041: el vínculo
    // entre personas es mediación bilateral, jamás matching).
    if (actorA.tipo === 'persona' || actorB.tipo === 'persona') {
      res.status(400).json({ success: false, error: 'las conexiones v1 SOLO vinculan actores no-persona: el vínculo entre personas pasa por mediación bilateral (ADR-041)' });
      return;
    }

    const session = res.locals.usuario as { id: string };
    const autor = seudonimo(session.id);
    const par = parHash(actorA.id, actorB.id);
    // Idempotencia por hash de contenido (nucleo.hashContenido), con el
    // mismo texto que armaba la ruta: par|autor.
    const hash = hashContenido('social.conexion_propuesta|' + par + '|' + autor);

    // WP-1.3: alta y sello 'social.conexion_propuesta' en la misma
    // transacción (nucleo.registrar), SIN PII en el sello (ADR-045): sin
    // sello no hay propuesta acreditada y sin propuesta no hay sello
    // huérfano (R4/R15) — la fila ya no nace suelta con deshacer a mano.
    const r = await registrar({
      escribir: async (tx) => {
        const conexion = (await tx.conexiones.create({
          data: {
            actor_a_id: actorA.id,
            actor_b_id: actorB.id,
            par_hash: par,
            origen: 'directa',
            estado: 'propuesta',
            descripcion: parsed.descripcion ?? null,
            propuesta_por_hash: autor,
            hash,
          },
        })) as ConexionRow;
        return conexion;
      },
      sello: (conexion) => ({
        tipo: 'social.conexion_propuesta',
        payload: {
          conexion_id: conexion.id,
          par_hash: par,
          nodo_key: actorA.nodo_key,
          origen: 'directa',
          estado: conexion.estado,
          propuesta_por_hash: autor,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // par_hash único = un vínculo por par: un P2002 (en el par o en el
      // hash del sello) es el reintento del mismo vínculo — mismo 409.
      res.status(409).json({ success: false, error: 'el par ya tiene una conexión (un vínculo por par — idempotencia)' });
      return;
    }
    const conexion = r.fila;

    res.status(201).json({ success: true, data: filaPublica(conexion) });
  } catch (err) {
    console.error('[conexiones] propuesta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al proponer la conexión' });
  }
});

// POST /:id/aceptar — PASO 2: la aceptación es SIEMPRE humana y bilateral
// (ADR-046). El sistema registra el acto y sella el pseudónimo de quien
// acepta; la decisión vive en las personas, jamás en el matching.
router.post('/:id/aceptar', requireJwt, async (req: Request, res: Response) => {
  try {
    const conexion = await prisma.conexiones.findUnique({ where: { id: req.params.id } });
    if (conexion === null) {
      res.status(404).json({ success: false, error: 'conexión no encontrada' });
      return;
    }
    if ((conexion as ConexionRow).estado === 'aceptada') {
      res.status(409).json({ success: false, error: 'la conexión ya fue aceptada (acto ya sellado)' });
      return;
    }

    const usuario = res.locals.usuario as { id: string; rol: string };
    const aceptadorHash = seudonimo(usuario.id);
    if (conexion.propuesta_por_hash === aceptadorHash) {
      res.status(409).json({ success: false, error: 'quien propuso la conexión no puede aceptarla: la aceptación es de la otra parte (ADR-046)' });
      return;
    }
    // Acepta quien registró uno de los dos actores; la moderación, cuando los
    // dos los registró la misma persona.
    const propios = await prisma.actores_sociales.count({
      where: { id: { in: [conexion.actor_a_id, conexion.actor_b_id] }, created_by_hash: aceptadorHash },
    });
    if (propios === 0 && !esGestion(usuario)) {
      res.status(403).json({ success: false, error: 'solo una de las partes de la conexión puede aceptarla' });
      return;
    }
    // WP-1.3: aceptación y sello 'social.conexion_aceptada' en la misma
    // transacción (nucleo.registrar), SIN PII en el sello (ADR-045): sin
    // sello no hay aceptación acreditada y sin aceptación no hay sello
    // huérfano (R4/R15) — el revert manual se retira.
    const r = await registrar({
      escribir: async (tx) => {
        const actualizado = (await tx.conexiones.update({
          where: { id: conexion.id },
          data: {
            estado: 'aceptada',
            aceptada_por_hash: aceptadorHash,
            aceptada_en: new Date(),
          },
        })) as ConexionRow;
        return actualizado;
      },
      sello: (actualizado) => ({
        tipo: 'social.conexion_aceptada',
        payload: {
          conexion_id: actualizado.id,
          par_hash: parHash(actualizado.actor_a_id, actualizado.actor_b_id),
          estado: actualizado.estado,
          aceptada_por_hash: aceptadorHash,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // La aceptación no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1) —
      // mismo 500 del catch externo, con la transacción deshecha.
      console.error('[conexiones] aceptar: P2002 inesperado en la transición');
      res.status(500).json({ success: false, error: 'fallo al aceptar la conexión' });
      return;
    }
    const actualizado = r.fila;

    res.json({ success: true, data: filaPublica(actualizado) });
  } catch (err) {
    console.error('[conexiones] aceptar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al aceptar la conexión' });
  }
});

export default router;
