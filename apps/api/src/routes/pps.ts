import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { ProyectoPpsAltaSchema, ProyectoPpsTransicionSchema, TRANSICIONES_PPS } from '@delocalsoy/contracts';
import { requireJwt, requireRole, type Rol } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 6 · Decisión y Señal, ADR-094
// D-AR-3): seudónimo, hashes y sello salen de nucleo/. registrar() escribe la
// fila y el sello en la MISMA transacción (R4/R15): el deshacer a mano se retira.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Dominio: PPS — OBJE-CAMPUS RFC-009 (#579, épica #531). Lado estudiante
 * sobre la red de convenios LIC-R9 (#456).
 *
 * GET   /api/pps      — lectura PÚBLICA honesta: filtros estado/convenio,
 *                       orden DECLARADO anti-ranking (cronológico por alta,
 *                       jamás score — R5/ADR-036), paginación limit/offset.
 * POST  /api/pps      — alta SOLO admin (curaduría institucional, patrón
 *                       /api/salud/agregados) con idempotencia sha256 → 409
 *                       y sello pps.proyecto_declarado SIN PII, en la misma
 *                       transacción que la ficha.
 * PATCH /api/pps/:id  — transición de estado SOLO admin según la matriz
 *                       DECLARADA (TRANSICIONES_PPS: estados, jamás puntajes)
 *                       con sello pps.estado_cambiado en la misma transacción.
 *
 * Institución = actor GENÉRICO; anti-PII (Ley 25.326/ADR-027) antes de
 * persistir, sin eco del valor. Sin convenio = 'sin_instrumento' honesto
 * (convenio_id null ≠ 0, R15). El corpus DLUI (perfiles de egreso, 160+240
 * h) entra como CONTENIDO declarado de la ficha, jamás como lógica (ECO-5).
 */
const router: Router = Router();

type ProyectoRow = {
  id: string;
  titulo: string;
  descripcion: string | null;
  convenio_id: string | null;
  institucion_nombre: string;
  institucion_rol: string;
  horas_declaradas: number | null;
  referencia_corpus: string | null;
  estado: string;
  creado_en: Date;
};

function filaPublica(p: ProyectoRow) {
  return {
    id: p.id,
    titulo: p.titulo,
    descripcion: p.descripcion,
    estado: p.estado,
    institucion: { nombre: p.institucion_nombre, rol: p.institucion_rol },
    convenio_id: p.convenio_id,
    horas_declaradas: p.horas_declaradas,
    referencia_corpus: p.referencia_corpus,
    creado_en: p.creado_en,
  };
}

// GET /api/pps — público. Orden DECLARADO anti-ranking: por fecha de alta, del más nuevo al más viejo.
router.get('/', async (req: Request, res: Response) => {
  const estado = typeof req.query.estado === 'string' ? req.query.estado : undefined;
  const convenioId = typeof req.query.convenio_id === 'string' ? req.query.convenio_id : undefined;
  const limitNum = Number(req.query.limit ?? 50);
  const offsetNum = Number(req.query.offset ?? 0);
  const limit = Number.isInteger(limitNum) && limitNum >= 1 && limitNum <= 100 ? limitNum : 50;
  const offset = Number.isInteger(offsetNum) && offsetNum >= 0 ? offsetNum : 0;
  try {
    const where: { estado?: string; convenio_id?: string | null } = {};
    if (estado !== undefined) {
      if (!['propuesto', 'en_curso', 'finalizado', 'suspendido'].includes(estado)) {
        res.status(400).json({ success: false, error: 'estado inválido: propuesto | en_curso | finalizado | suspendido' });
        return;
      }
      where.estado = estado;
    }
    if (convenioId !== undefined) {
      // 'sin_instrumento' filtra los proyectos SIN convenio (null ≠ 0, R15).
      where.convenio_id = convenioId === 'sin_instrumento' ? null : convenioId;
    }
    const proyectos = (await prisma.proyectos_pps.findMany({
      where,
      orderBy: [{ creado_en: 'desc' }, { id: 'desc' }],
      take: limit,
      skip: offset,
    })) as ProyectoRow[];
    const total = await prisma.proyectos_pps.count({ where });
    res.json({
      success: true,
      data: proyectos.map(filaPublica),
      count: proyectos.length,
      total,
      limit,
      offset,
      meta: { orden: 'creado_en desc — orden declarado por fecha de alta, jamás score (R5/ADR-036)' },
    });
  } catch (err) {
    console.error('[pps] lectura:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer los proyectos de práctica' });
  }
});

// POST /api/pps — SOLO admin. Idempotencia sha256 → 409 + sello con rollback.
router.post('/', requireJwt, requireRole('admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ProyectoPpsAltaSchema>;
  try {
    parsed = ProyectoPpsAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII ANTES de persistir (ADR-027/Ley 25.326): la institución es un
  // actor GENÉRICO — un email/DNI/teléfono en la ficha es rechazo, sin eco.
  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }

  try {
    const session = res.locals.usuario as { id: string; rol: Rol };
    if (parsed.convenio_id !== undefined) {
      // La ficha se declara sobre la red de convenios REAL (R15).
      const convenio = await prisma.convenios.findUnique({ where: { id: parsed.convenio_id } });
      if (convenio === null) {
        res.status(400).json({ success: false, error: 'el convenio referido no existe en la red declarada (R15)' });
        return;
      }
    }

    const autor = seudonimo(session.id);
    // Idempotencia por contenido: el texto es el mismo de siempre.
    const hash = hashContenido(
      'pps.proyecto_declarado|' +
        JSON.stringify({
          titulo: parsed.titulo,
          descripcion: parsed.descripcion ?? null,
          convenio_id: parsed.convenio_id ?? null,
          institucion: parsed.institucion,
          horas_declaradas: parsed.horas_declaradas ?? null,
          referencia_corpus: parsed.referencia_corpus ?? null,
        }) +
        '|' +
        autor,
    );

    const r = await registrar({
      escribir: async (tx) => (await tx.proyectos_pps.create({
        data: {
          titulo: parsed.titulo,
          descripcion: parsed.descripcion ?? null,
          convenio_id: parsed.convenio_id ?? null,
          institucion_nombre: parsed.institucion.nombre,
          institucion_rol: parsed.institucion.rol,
          horas_declaradas: parsed.horas_declaradas ?? null,
          referencia_corpus: parsed.referencia_corpus ?? null,
          estado: 'propuesto',
          created_by_hash: autor,
          hash,
        },
      })) as ProyectoRow,
      // Sello SIN PII: {proyecto_id, institucion_rol, estado, created_by_hash}.
      sello: (fila) => ({
        tipo: 'pps.proyecto_declarado',
        payload: { proyecto_id: fila.id, institucion_rol: fila.institucion_rol, estado: fila.estado, created_by_hash: autor },
      }),
    });
    if (r.estado === 'duplicado') {
      res.status(409).json({ success: false, error: 'el proyecto ya fue declarado (idempotencia sha256)' });
      return;
    }

    res.status(201).json({ success: true, data: filaPublica(r.fila) });
  } catch (err) {
    console.error('[pps] alta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar el proyecto de práctica' });
  }
});

// PATCH /api/pps/:id — SOLO admin. Transiciones según la matriz DECLARADA
// (TRANSICIONES_PPS) con sello pps.estado_cambiado. Anti-ranking:
// estados, jamás puntajes — la evaluación de PPS está fuera de alcance v1.
router.patch('/:id', requireJwt, requireRole('admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ProyectoPpsTransicionSchema>;
  try {
    parsed = ProyectoPpsTransicionSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }
  try {
    const session = res.locals.usuario as { id: string; rol: Rol };
    const proyecto = (await prisma.proyectos_pps.findUnique({ where: { id: String(req.params.id ?? '') } })) as ProyectoRow | null;
    if (proyecto === null) {
      res.status(404).json({ success: false, error: 'proyecto no encontrado' });
      return;
    }
    const permitidos = TRANSICIONES_PPS[proyecto.estado] ?? [];
    if (!permitidos.includes(parsed.estado)) {
      res.status(409).json({
        success: false,
        error: 'transición no declarada en la matriz de estados PPS (desde ' + proyecto.estado + ' hacia ' + parsed.estado + ') — anti-ranking: estados, jamás puntajes',
      });
      return;
    }
    const r = await registrar({
      escribir: (tx) => tx.proyectos_pps.update({ where: { id: proyecto.id }, data: { estado: parsed.estado } }),
      sello: () => ({
        tipo: 'pps.estado_cambiado',
        payload: { proyecto_id: proyecto.id, desde: proyecto.estado, hacia: parsed.estado, created_by_hash: seudonimo(session.id) },
      }),
    });
    // Sin hash propio: un P2002 acá es un error de base, no un reintento.
    if (r.estado === 'duplicado') throw new Error('P2002 inesperado en la transición de estado');

    res.json({ success: true, data: { id: proyecto.id, estado: parsed.estado, desde: proyecto.estado } });
  } catch (err) {
    console.error('[pps] transición:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al actualizar el proyecto de práctica' });
  }
});

export default router;
