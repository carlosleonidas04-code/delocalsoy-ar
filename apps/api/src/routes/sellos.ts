import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import {
  OportunidadEstadoPublicoFiltroSchema,
  SelloComprobarQuerySchema,
  SelloHistoriaQuerySchema,
  SellosQuerySchema,
} from '@delocalsoy/contracts';

import { selloPublico, TIPOS_SOLO_CONTEO } from '../lib/rastroPersona.js';
import { reportesSacados } from '../lib/reporteSacado.js';
import { lugaresEnReserva, sellosEnReservaDe } from '../lib/ubicacionReservada.js';

/**
 * Dominio sellos — ARTEFACTOS-ROLES AR4 (#403, épica #399): libro contable
 * público de events_raw para el auditor.
 *
 * Lectura anónima SOLO de los sellos YA emitidos (ADR-032: events_raw es
 * la única fuente de verdad, append-only e inmutable). La compuerta anti-PII
 * vive en la INGESTA (POST /api/events, ADR-020 cond. 1, Ley 25.326) y el
 * guard system.* (H-01), pero eso NO alcanza para la lectura: 55 tipos de
 * sello llevan un seudónimo estable de la persona (guarda
 * social-m5-s5-gates, diente 1) y el libro público permitía juntar los
 * reportes de una persona con su barrio declarado y sus horarios de sesión
 * (hallazgo de la auditoría del #1125, con cuenta de prueba). Capa 1
 * (decisión DH 23-dic-2026): esta respuesta se SANEA con
 * lib/rastroPersona.ts — ninguna clave de rastro viaja, y campos_ocultos
 * declara los NOMBRES de las que se ocultaron, sin valores (ADR-027).
 * Un sello con algo oculto sale con hash null y los de TIPOS_SOLO_CONTEO no
 * se listan (auditoría del #1127).
 * Ningún sello se reescribe y ningún hash cambia (ADR-032 intacto). El
 * auditor NO muta: sin POST, sin PATCH (spec A4 §4).
 *
 * El nodo vive en el payload del sello (events_raw no tiene columna nodo —
 * deuda ADR-030): el filtro ?nodo= consulta payload->nodo_key (mismo
 * patrón que reportes.ts). Paginación limit/offset con el total en el
 * header X-DELocalSoy-Total-Count (patrón #165).
 *
 * WP-2.18: /historia, /comprobar y /control responden la pantalla «Comprobar un
 * registro». Son lecturas públicas y tampoco dicen de quién es nada.
 */
const router: Router = Router();

// Filas tipadas de las lecturas: el cliente prisma se exporta `any` (patron
// mock de pruebas en lib/prisma), asi que la forma de las filas se declara
// explicita (mismo patron que reportes.ts - fix TS7006 del PR #151).
type SelloRow = {
  id: string;
  type: string;
  hash: string;
  payload: unknown;
  occurred_at: Date;
};
type TipoCountRow = { type: string; _count: { type: number } };

// GET / — libro contable público: sellos YA emitidos ordenados por
// occurred_at desc, con filtros ?nodo= (payload->nodo_key) y ?type=
// (exacto) + paginación limit 1-200 (default 50) / offset. El total viaja
// en el header X-DELocalSoy-Total-Count (patrón #165) y también en el body.
router.get('/', async (req: Request, res: Response) => {
  let q: z.infer<typeof SellosQuerySchema>;
  try {
    q = SellosQuerySchema.parse(req.query);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  try {
    const where: Record<string, unknown> = { type: { notIn: TIPOS_SOLO_CONTEO } };
    if (q.nodo !== undefined) {
      where.payload = { path: ['nodo_key'], equals: q.nodo };
      where.id = { notIn: await sellosEnReservaDe(q.nodo) };
    }
    if (q.type !== undefined) {
      where.type = { equals: q.type, notIn: TIPOS_SOLO_CONTEO };
    }

    const [rows, total] = await Promise.all([
      prisma.events_raw.findMany({
        where,
        orderBy: { occurred_at: 'desc' },
        take: q.limit,
        skip: q.offset,
      }),
      prisma.events_raw.count({ where }),
    ]);

    const payloads = (rows as SelloRow[]).map((s) => s.payload);
    const [enReserva, sacados] = await Promise.all([lugaresEnReserva(payloads), reportesSacados(payloads)]);
    const data = (rows as SelloRow[]).map((s: any) => {
      // Capa 1 (DH 23-dic-2026, auditoría del #1125): el libro público no
      // publica rastro de persona — el payload se sanea y la respuesta
      // declara QUÉ claves se ocultaron (nombres, nunca valores).
      return {
        id: s.id,
        type: s.type,
        occurred_at: s.occurred_at.toISOString(),
        ...selloPublico(s, enReserva, sacados),
      };
    });

    res.setHeader('X-DELocalSoy-Total-Count', String(total));
    res.json({
      success: true,
      data,
      count: data.length,
      total,
      limit: q.limit,
      offset: q.offset,
      tipos_solo_conteo: TIPOS_SOLO_CONTEO,
    });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[sellos] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer el libro contable' });
  }
});

// GET /tipos — conteo de sellos por type para la vista de cobertura contra
// packages/contracts/sellos/: los tipos SIN documentar (p. ej.
// system.*) se exponen como hallazgo honesto — nunca se esconden (R15).
router.get('/tipos', async (_req: Request, res: Response) => {
  try {
    const grouped = (await prisma.events_raw.groupBy({
      by: ['type'],
      _count: { type: true },
      orderBy: { _count: { type: 'desc' } },
    })) as TipoCountRow[];

    const data = grouped.map((g: any) => ({ type: g.type, count: g._count.type }));
    res.json({
      success: true,
      data,
      count: data.length,
      total: data.reduce((acc: any, x: any) => acc + x.count, 0),
    });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[sellos] tipos:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al contar los sellos por tipo' });
  }
});

type EstadoControl = 'coincide' | 'no_coincide' | 'sin_control';

// GET /comprobar?huella= — WP-2.18: ¿existe un sello con esta huella y sigue
// igual que cuando se guardó? (ADR-096). Si el sello oculta algo de una persona
// responde lo mismo que si no existiera: decir «existe, pero no se muestra» le
// confirmaría de quién es a quien haya calculado la huella con el seudónimo.
router.get('/comprobar', async (req: Request, res: Response) => {
  const q = SelloComprobarQuerySchema.safeParse(req.query);
  if (!q.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: q.error.issues });
    return;
  }
  try {
    const filas = (await prisma.$queryRaw`
      SELECT e.type, e.hash, e.payload, e.occurred_at,
        CASE WHEN e.control IS NULL THEN 'sin_control'
             WHEN e.control = events_raw_control(e.id, e.type, e.hash, e.occurred_at, e.payload) THEN 'coincide'
             ELSE 'no_coincide' END AS control
      FROM events_raw e WHERE e.hash = ${q.data.huella}
    `) as (Omit<SelloRow, 'id'> & { control: EstadoControl })[];
    const sello = filas[0];
    if (
      sello === undefined ||
      TIPOS_SOLO_CONTEO.includes(sello.type) ||
      selloPublico(sello, await lugaresEnReserva([sello.payload]), await reportesSacados([sello.payload])).hash === null
    ) {
      res.status(404).json({ success: false, error: 'no hay un sello público con esa huella' });
      return;
    }
    res.json({
      success: true,
      data: { type: sello.type, occurred_at: sello.occurred_at.toISOString(), control: sello.control },
    });
  } catch (err) {
    console.error('[sellos] comprobar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al comprobar la huella' });
  }
});

interface PasoPublico {
  type: string;
  occurred_at: string;
  estado?: string;
  motivo?: string;
  cuantos?: number;
}

// Lista blanca: un tipo de sello nuevo no entra en una historia por omisión.
const PASOS = {
  reporte: { clave: 'reporte_id', tipos: ['reporte.recibido', 'reporte.corroborado', 'reporte.estado_cambiado'] },
  comercio: {
    clave: 'comercio_id',
    tipos: [
      'comercio.ingestado',
      'comercio.estado_cambiado',
      'comercio.titularidad_reclamada',
      'comercio.titularidad_verificada',
      'comercio.titularidad_rechazada',
      'comercio.titularidad_desistida',
      'comercio.habilitacion_actualizada',
      'comercio.atributos_editados',
    ],
  },
  oportunidad: {
    clave: 'oportunidad_id',
    tipos: ['oportunidad.propuesta', 'oportunidad.evidencia_validada', 'oportunidad.estado_cambiado'],
  },
} as const;
type Clase = keyof typeof PASOS;

/** De quién es el código, solo si cualquiera puede ver esa cosa. */
async function buscarPorCodigo(codigo: string): Promise<{ clase: Clase; titulo: string | null } | null> {
  // Las tres juntas: si se cortara en la primera, un reporte descartado
  // contestaría más rápido que un código que no existe.
  const [reporte, activo, ficha] = await Promise.all([
    prisma.reportes.findUnique({ where: { id: codigo } }),
    prisma.activos.findUnique({ where: { id: codigo }, include: { comercio_ficha: true } }),
    prisma.oportunidades.findUnique({ where: { id: codigo } }),
  ]);
  if (reporte !== null) {
    if (reporte.estado === 'descartado') return null;
    const categoria = await prisma.categorias.findFirst({
      where: { nodo_id: reporte.nodo_id, code: reporte.categoria },
    });
    return { clase: 'reporte', titulo: categoria?.label ?? null };
  }
  if (activo !== null) {
    const seVe =
      activo.comercio_ficha !== null &&
      activo.visibilidad !== 'restricted' &&
      ['propuesto', 'aprobado'].includes(activo.estado);
    return seVe ? { clase: 'comercio', titulo: activo.titulo } : null;
  }
  return ficha !== null && OportunidadEstadoPublicoFiltroSchema.safeParse(ficha.estado).success
    ? { clase: 'oportunidad', titulo: ficha.titulo }
    : null;
}

const textoDe = (...valores: unknown[]): string | undefined =>
  valores.find((v): v is string => typeof v === 'string' && v.trim() !== '');

// GET /historia?codigo= — WP-2.18: los pasos de un reporte, un comercio o una
// ficha, sin decir quién hizo cada uno. Las confirmaciones van juntas, con la
// fecha de la última. Lo que no es público responde 404, igual que lo que no existe.
router.get('/historia', async (req: Request, res: Response) => {
  const q = SelloHistoriaQuerySchema.safeParse(req.query);
  if (!q.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: q.error.issues });
    return;
  }
  const { codigo } = q.data;
  try {
    const cosa = await buscarPorCodigo(codigo);
    if (cosa === null) {
      res.status(404).json({ success: false, error: 'código no encontrado' });
      return;
    }
    const { clave, tipos } = PASOS[cosa.clase];
    const sellos = (await prisma.events_raw.findMany({
      where: { type: { in: [...tipos] }, payload: { path: [clave], equals: codigo } },
      orderBy: [{ occurred_at: 'asc' }, { id: 'asc' }],
    })) as SelloRow[];

    const pasos: PasoPublico[] = [];
    const confirmaciones = sellos.filter((s) => s.type === 'reporte.corroborado');
    for (const s of sellos) {
      const occurred_at = s.occurred_at.toISOString();
      if (s.type === 'reporte.corroborado') {
        if (s === confirmaciones[confirmaciones.length - 1]) {
          pasos.push({ type: s.type, occurred_at, cuantos: confirmaciones.length });
        }
        continue;
      }
      const p = (s.payload ?? {}) as Record<string, unknown>;
      const cambio = s.type.endsWith('.estado_cambiado') || s.type === 'comercio.habilitacion_actualizada';
      pasos.push({
        type: s.type,
        occurred_at,
        estado: cambio ? textoDe(p.estado_nuevo, p.estado) : undefined,
        motivo: textoDe(p.justificacion, p.motivo),
      });
    }
    res.json({ success: true, data: { codigo, ...cosa, pasos } });
  } catch (err) {
    console.error('[sellos] historia:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer la historia' });
  }
});

interface ControlDelRegistro {
  guardados: number;
  controlados: number;
  no_coinciden: number;
  controlado_en: string;
}
const CADA_CUANTO_SE_CONTROLA_MS = 10 * 60 * 1000;
let ultimoControl: { hecho: number; resultado: Promise<ControlDelRegistro> } | null = null;

async function controlarTodo(): Promise<ControlDelRegistro> {
  const [fila] = (await prisma.$queryRaw`
    SELECT count(*)::int AS guardados,
           count(e.control)::int AS controlados,
           (count(*) FILTER (WHERE e.control <> events_raw_control(e.id, e.type, e.hash, e.occurred_at, e.payload)))::int AS no_coinciden
    FROM events_raw e
  `) as Omit<ControlDelRegistro, 'controlado_en'>[];
  return { ...fila, controlado_en: new Date().toISOString() };
}

// GET /control — WP-2.18: vuelve a calcular el control de todos los sellos
// (ADR-096). Recorre la tabla entera, así que se hace a lo sumo cada 10 minutos
// y quienes lo piden mientras tanto comparten el mismo resultado.
router.get('/control', async (_req: Request, res: Response) => {
  if (ultimoControl === null || Date.now() - ultimoControl.hecho > CADA_CUANTO_SE_CONTROLA_MS) {
    ultimoControl = { hecho: Date.now(), resultado: controlarTodo() };
  }
  const este = ultimoControl;
  try {
    res.json({ success: true, data: await este.resultado });
  } catch (err) {
    if (ultimoControl === este) ultimoControl = null;
    console.error('[sellos] control:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al controlar el registro' });
  }
});

export default router;
