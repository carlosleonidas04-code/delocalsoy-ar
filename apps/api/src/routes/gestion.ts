import { Router, type Request, type Response } from 'express';
import { prisma, Prisma } from '@delocalsoy/db';
import { GestionComerciosQuerySchema, GestionPendientesQuerySchema, PENDIENTE_TIPOS } from '@delocalsoy/contracts';

import { requireJwt, requireRole } from '../lib/auth.js';
import { leerConfirmaciones } from '../lib/confirmaciones.js';
import { seudonimo } from '../nucleo/index.js';

/**
 * Bandeja de gestión (WP-2.12): lo que espera una decisión, junto y del más
 * antiguo al más nuevo, sin urgencias ni puntajes. Solo lectura: cada decisión
 * sigue en la ruta de lo que se decide, con su motivo y su sello.
 *
 * No devuelve hashes ni alias de personas. Lo de visibilidad 'restricted' no
 * entra (ADR-036), salvo lo que contaron de un lugar con ficha de patrimonio.
 * Nadie ve su propio pedido de sello, ni su testimonio, ni el lugar que propuso o
 * lo que contó de uno: no los puede decidir.
 */
const router: Router = Router();
const POR_PAGINA = 10;

// Lo que espera decisión, por tipo. Todas las partes tienen las mismas columnas.
const pendientes = (quienDecide: string) => Prisma.sql`
  SELECT 'reporte' AS tipo, r.id, COALESCE(c.label, 'Reporte') AS titulo, r.descripcion AS texto, r.estado,
         n.key AS nodo_key, r.subnodo_key, r.created_at AS entro, r.is_synthetic AS demostracion,
         NULL::text AS comercio, NULL::boolean AS evidencia_revisada,
         NULL::text AS prueba, NULL::text AS prueba_enlace, NULL::text AS nombra, NULL::text AS tambien
    FROM reportes r
    JOIN nodos n ON n.id = r.nodo_id
    LEFT JOIN categorias c ON c.nodo_id = r.nodo_id AND c.code = r.categoria
   WHERE r.estado IN ('received', 'evaluating', 'in_progress')
  UNION ALL
  SELECT CASE WHEN cf.activo_id IS NULL THEN 'recurso' ELSE 'comercio' END, a.id, a.titulo, a.descripcion, a.estado,
         a.nodo_key, a.subnodo_key, a.created_at, a.is_synthetic, NULL, NULL, NULL, NULL, NULL,
         -- De un lugar que propuso un vecino (3.8), qué dice que es y dónde queda.
         lp.que_es || '|' || lp.donde
    FROM activos a
    LEFT JOIN comercio_ficha cf ON cf.activo_id = a.id
    LEFT JOIN lugares_publicos lp ON lp.activo_id = a.id
   WHERE a.estado = 'propuesto' AND a.visibilidad <> 'restricted'
     AND (lp.activo_id IS NULL OR a.created_by_hash <> ${quienDecide})
  UNION ALL
  SELECT 'oferta', p.id, p.nombre, CASE WHEN cf.activo_id IS NULL THEN 'De ' || a.titulo END, p.estado,
         a.nodo_key, a.subnodo_key, p.created_at, a.is_synthetic, CASE WHEN cf.activo_id IS NOT NULL THEN a.titulo END, NULL, NULL, NULL, NULL, NULL
    FROM productos p
    JOIN activos a ON a.id = p.activo_id
    LEFT JOIN comercio_ficha cf ON cf.activo_id = a.id
   -- Las que frenó el control van en «Ofertas frenadas» (5.13).
   WHERE p.estado = 'propuesto' AND a.visibilidad <> 'restricted'
     AND NOT EXISTS (SELECT 1 FROM oferta_frenos f WHERE f.producto_id = p.id AND f.estado IN ('espera', 'a_corregir'))
  UNION ALL
  SELECT 'oportunidad', o.id, o.titulo, o.descripcion, o.estado,
         o.nodo_key, o.subnodo_key, o.created_at, false, NULL,
         COALESCE(o.evidencia ->> 'validationStatus', '') IN ('corroborated', 'reviewed'),
         o.evidencia ->> 'descripcion', o.evidencia ->> 'reference_url',
         -- Todo lo que se publica al validarla: también los nombres de sus conexiones.
         (SELECT string_agg(DISTINCT x ->> 'name', ', ')
            FROM (SELECT jsonb_array_elements(CASE jsonb_typeof(o.actores) WHEN 'array' THEN o.actores ELSE '[]'::jsonb END) AS x
                  UNION ALL SELECT unnest(ARRAY[k.actor_origen, k.actor_destino]) FROM oportunidad_conexiones k WHERE k.oportunidad_id = o.id) quienes
           WHERE x ->> 'name' <> ''),
         (SELECT string_agg(t, ', ')
            FROM (SELECT jsonb_array_elements_text(CASE jsonb_typeof(o.tags) WHEN 'array' THEN o.tags ELSE '[]'::jsonb END) AS t
                  UNION ALL SELECT o.territorial_context ->> c FROM unnest(ARRAY['service_area_name', 'landmark_id', 'corridor_id']) c) textos
           WHERE t <> '')
    FROM oportunidades o
   WHERE o.estado IN ('detected', 'under_review')
  UNION ALL
  SELECT 'ficha', f.id, COALESCE(ft.titulo, 'Espacio público'), f.respuestas -> 'usos_vitalidad' ->> 'observaciones', f.estado,
         f.nodo_key, NULL, f.created_at, COALESCE(ft.is_synthetic, false), NULL, NULL, NULL, NULL, NULL, NULL
    FROM fichas_valoracion f
    LEFT JOIN features ft ON ft.id = f.feature_id
   WHERE f.estado = 'testimonio'
  UNION ALL
  SELECT 'sello', s.id, s.organizacion_nombre, s.descripcion, s.estado,
         s.nodo_key, s.subnodo_key, s.created_at, false, NULL, NULL, NULL, NULL, NULL, NULL
    FROM sellos_ess s
   WHERE s.estado = 'solicitado' AND s.solicitante_hash <> ${quienDecide}
  UNION ALL
  -- Lo que contó un vecino de un lugar con ficha de patrimonio (3.7). La ficha
  -- se lee aunque su ubicación esté en reserva, así que el testimonio también.
  SELECT 'testimonio', o.id, a.titulo, o.nota, o.estado,
         a.nodo_key, a.subnodo_key, o.created_at, a.is_synthetic, NULL, NULL,
         o.evidencia ->> 'descripcion', o.evidencia ->> 'reference_url', NULL,
         concat_ws(' · ',
           (SELECT 'vio ' || string_agg(p.palabra, ', ' ORDER BY p.palabra)
              FROM (VALUES ('cornisas', 'cornisas'), ('grietas', 'grietas'), ('maderos', 'maderas'), ('muros', 'muros'), ('techos', 'techos')) p(clave, palabra)
             WHERE o.checklist ->> p.clave = 'true'),
           'el ' || substr(o.fecha_observacion, 9, 2) || '/' || substr(o.fecha_observacion, 6, 2) || '/' || left(o.fecha_observacion, 4))
    FROM patrimonio_observaciones o
    JOIN activos a ON a.id = o.activo_id
   WHERE o.estado = 'espera' AND o.created_by_hash <> ${quienDecide}
  UNION ALL
  -- Lo que un vecino sabe de un lugar que ya está (3.8). «tambien» dice de qué habla y si del lugar se muestra solo la zona.
  SELECT 'aporte', x.id, COALESCE(a.titulo, f.titulo), x.texto, x.estado,
         COALESCE(a.nodo_key, n.key), a.subnodo_key, x.creado_en, false, NULL, NULL, NULL, NULL, NULL,
         x.de_que || CASE WHEN a.visibilidad = 'generalized' THEN '|zona' ELSE '' END
    FROM lugar_aportes x
    LEFT JOIN activos a ON a.id = x.activo_id
    LEFT JOIN features f ON f.id = x.feature_id
    LEFT JOIN nodos n ON n.id = f.nodo_id
   WHERE x.estado = 'espera' AND x.created_by_hash <> ${quienDecide}
     AND (a.id IS NULL OR a.visibilidad <> 'restricted')`;

// GET /api/gestion/pendientes?tipo=comercio,sello&pagina=1
router.get('/pendientes', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const consulta = GestionPendientesQuerySchema.safeParse(req.query);
  if (!consulta.success) {
    res.status(400).json({ success: false, error: 'consulta inválida', details: consulta.error.issues });
    return;
  }
  const { pagina, tipo = [...PENDIENTE_TIPOS] } = consulta.data;
  const todos = pendientes(seudonimo((res.locals.usuario as { id: string }).id));
  const elegidos = Prisma.sql`FROM (${todos}) t WHERE t.tipo IN (${Prisma.join(tipo)})`;
  try {
    const [data, [cuenta]] = (await Promise.all([
      prisma.$queryRaw`
        SELECT t.*, s.label AS lugar,
               EXISTS (SELECT 1 FROM productos p JOIN frenos_pedidos f ON f.activo_id = p.activo_id AND f.sacado_en IS NULL
                        WHERE t.tipo = 'oferta' AND p.id = t.id) AS comercio_frenado
          FROM (SELECT * ${elegidos} ORDER BY t.entro, t.id LIMIT ${POR_PAGINA} OFFSET ${(pagina - 1) * POR_PAGINA}) t
          LEFT JOIN subnodos s ON s.key = t.subnodo_key
         ORDER BY t.entro, t.id`,
      prisma.$queryRaw`SELECT count(*)::int AS total ${elegidos}`,
    ])) as [unknown[], [{ total: number }]];
    res.json({ success: true, data, total: cuenta.total, pagina, por_pagina: POR_PAGINA });
  } catch (err) {
    console.error('[gestion] pendientes:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener los pendientes' });
  }
});

// GET /api/gestion/comercios?q=&pagina=1: los publicados, por orden alfabético,
// para poder retirar uno. El directorio público corta en los 100 más nuevos.
router.get('/comercios', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const consulta = GestionComerciosQuerySchema.safeParse(req.query);
  if (!consulta.success) {
    res.status(400).json({ success: false, error: 'consulta inválida', details: consulta.error.issues });
    return;
  }
  const { pagina, q } = consulta.data;
  const where = {
    estado: 'aprobado',
    visibilidad: { not: 'restricted' },
    comercio_ficha: { isNot: null },
    ...(q === undefined ? {} : { titulo: { contains: q, mode: 'insensitive' as const } }),
  };
  try {
    const [filas, total] = await Promise.all([
      prisma.activos.findMany({
        where,
        select: { id: true, titulo: true, descripcion: true, estado: true, nodo_key: true, subnodo_key: true, created_at: true, is_synthetic: true },
        orderBy: [{ titulo: 'asc' }, { id: 'asc' }],
        take: POR_PAGINA,
        skip: (pagina - 1) * POR_PAGINA,
      }),
      prisma.activos.count({ where }),
    ]);
    const claves = filas.flatMap((f: { subnodo_key: string | null }) => (f.subnodo_key === null ? [] : [f.subnodo_key]));
    const lugares = await prisma.subnodos.findMany({ where: { key: { in: claves } }, select: { key: true, label: true } });
    const nombre = new Map<string, string>(lugares.map((l: { key: string; label: string }) => [l.key, l.label]));
    const data = filas.map(({ created_at, is_synthetic, descripcion, ...f }: any) => ({
      ...f,
      tipo: 'comercio',
      texto: descripcion,
      entro: created_at,
      demostracion: is_synthetic,
      lugar: nombre.get(f.subnodo_key) ?? null,
      comercio: null,
      evidencia_revisada: null,
      prueba: null,
      prueba_enlace: null,
      nombra: null,
      tambien: null,
    }));
    res.json({ success: true, data, total, pagina, por_pagina: POR_PAGINA });
  } catch (err) {
    console.error('[gestion] comercios:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener los comercios' });
  }
});

// GET /api/gestion/reportes/:id/confirmaciones (WP-3.4a): lo que contaron los
// vecinos, con las cantidades exactas. Nunca dice quién.
router.get('/reportes/:id/confirmaciones', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  try {
    res.json({ success: true, data: await leerConfirmaciones(req.params.id) });
  } catch (err) {
    console.error('[gestion] confirmaciones:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener las confirmaciones' });
  }
});

export default router;
