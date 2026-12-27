import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma, Prisma } from '@delocalsoy/db';
import {
  ActivoAltaSchema,
  ActivoCapitalN1Schema,
  ActivoEstadoCambioSchema,
  ActivoEstadoSchema,
  ActivoTipoSchema,
  BboxStringSchema,
  SanJuanNodeSlugSchema,
} from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { yaCambio } from '../lib/decision.js';
import { huellaDecidida } from '../lib/lugaresPublicados.js';
// WP-1.2 (Ola 1 — piloto del núcleo, ADR-094 D-AR-3): la función local de
// sello, la de seudónimo y los createHash sueltos pasan a nucleo/ (§3 de la
// especificación). registrar() escribe la fila y el sello en la MISMA
// transacción: sin sello no hay escritura acreditada y sin escritura no hay
// sello huérfano (R4/R15) — el deshacer a mano de este archivo se retira.
import { registrar, seudonimo, transicionar } from '../nucleo/index.js';
import { sinAutor } from '../lib/fila-publica.js';
import { enElRecuadro, FICHA_CON_PUNTO, PUNTO_A_LA_VISTA, puntoPublico } from '../lib/punto-publico.js';

/**
 * Dominio activos — CORE-004 R5b (#87): escritura ciudadana verificada.
 *
 * Flujo: ciudadano autenticado propone (POST, estado 'propuesto') →
 * moderación decide (PATCH /:id/estado, moderador|admin) → visible en el
 * mapa público (GET anónimo, con recorte espacial bbox sobre PostGIS).
 *
 * Pseudonimización (Ley 25.326, ADR-027): el autor nunca queda identificado —
 * created_by_hash = sha256(usuario_id) truncado. El título/descripción pasan
 * el anti-PII compartido ANTES de persistir (ADR-020 cond. 1, mismo criterio
 * que la ingesta de eventos).
 *
 * Sello en events_raw (R4/R15): toda escritura queda acreditada en la fuente
 * de verdad con un evento 'activo.*' sin PII. Si el sello falla, la escritura
 * se revierte — nunca un estado persistido sin su evento.
 *
 * VIG-002 (NVIG-R2 #169, épica #167 — Opción A ratificada por la DH
 * 2026-10-13: extender el dominio, no duplicarlo): tipos multimodales
 * (local | prestador | experiencia | observacion), contexto subnodo validado
 * contra subnodos, clasificaciones N1→N3 con fuente (taxonomía VIG-000),
 * procedencia ADR-035 y visibilidad ADR-036 — restricted queda excluido de
 * toda lectura pública (la custodia se profundiza en VIG-004). El estado
 * 'archivado' (PATCH de moderación) retira del catálogo vivo. "Verificado"
 * = aprobado + procedencia trazable, nunca un sello extra (R15).
 */
const router: Router = Router();

// WP-1.2: seudónimo y sello viven en nucleo/ (mismos formatos que las
// funciones locales de este archivo; el WP-1.1 lo acredita con pruebas de
// compatibilidad). La publicación al stream la hace registrar() después
// del commit, fail-open (ADR-032).

// POST /api/activos — propuesta ciudadana (requireJwt): todo usuario con
// sesión puede proponer; el activo nace 'propuesto', nunca 'aprobado'.
router.post('/', requireJwt, async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ActivoAltaSchema>;
  try {
    parsed = ActivoAltaSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII (ADR-020 cond. 1, Ley 25.326): sobre el contenido de autoría
  // humana ANTES de persistir; rechazo genérico, sin eco del valor.
  const contenido = JSON.stringify({
    tipo: parsed.tipo,
    titulo: parsed.titulo,
    descripcion: parsed.descripcion ?? null,
  });
  const pii = detectaPII(contenido);
  if (pii) {
    res.status(400).json({
      error: `payload rechazado: contiene datos personales identificables (${pii}) — ADR-020 cond. 1, Ley 25.326`,
    });
    return;
  }

  const usuario = res.locals.usuario as { id: string };
  const autor = seudonimo(usuario.id);

  // VIG-002: el subnodo declarado debe existir y pertenecer al nodo_key
  // declarado — el contexto territorial no se acepta por confianza.
  if (parsed.subnodo_key !== undefined) {
    const subnodo = await prisma.subnodos.findFirst({
      where: { key: parsed.subnodo_key, nodo_key: parsed.nodo_key },
    });
    if (subnodo === null) {
      res.status(400).json({ success: false, error: 'subnodo_key inexistente o ajeno al nodo declarado' });
      return;
    }
  }

  try {
    // WP-1.2: alta y sello 'activo.propuesto' en la misma transacción
    // (nucleo.registrar). El payload del sello es NO-PII por construcción:
    // ids y estados; el texto del ciudadano vive solo en la tabla activos.
    const r = await registrar({
      escribir: (tx) =>
        tx.activos.create({
          data: {
            tipo: parsed.tipo,
            titulo: parsed.titulo,
            descripcion: parsed.descripcion ?? undefined,
            estado: 'propuesto',
            nodo_key: parsed.nodo_key,
            subnodo_key: parsed.subnodo_key ?? undefined,
            lat: parsed.lat,
            lng: parsed.lng,
            visibilidad: 'public', // ADR-036: nace público; restricted es decisión de custodia (VIG-004)
            procedencia: parsed.procedencia ?? undefined, // ADR-035: opcional para el ciudadano
            consentimiento: parsed.consentimiento ?? undefined, // granular, Ley 25.326
            is_synthetic: false, // la propuesta ciudadana es registro comunitario real
            created_by_hash: autor,
            // Clasificaciones N1→N3 (VIG-002): create anidado = atómico — sin
            // activo huérfano si una clasificación falla.
            ...(parsed.clasificaciones !== undefined
              ? {
                  clasificaciones: {
                    create: parsed.clasificaciones.map((c: any) => ({
                      n1: c.n1,
                      n2: c.n2,
                      n3: c.n3 ?? '',
                      is_primary: c.is_primary,
                      source: c.source,
                    })),
                  },
                }
              : {}),
          },
        }),
      sello: (activo) => ({
        tipo: 'activo.propuesto',
        payload: {
          activo_id: activo.id,
          tipo: activo.tipo,
          nodo_key: activo.nodo_key,
          subnodo_key: activo.subnodo_key ?? null,
          estado: activo.estado,
          created_by_hash: autor,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // Esta ruta no declara hash de idempotencia (no hay único violable en
      // el alta de activos): un P2002 acá es un error de base, no un
      // reintento. Nada quedó escrito (la transacción se deshizo sola).
      console.error('[activos] alta rechazada por única violada (P2002 inesperado)');
      res.status(500).json({ success: false, error: 'fallo al crear el activo' });
      return;
    }
    res.status(201).json({ success: true, data: r.fila });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[activos] crear:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al crear el activo' });
  }
});

// GET /api/activos — lectura pública y anónima (el mapa se sirve sin sesión).
// Filtros opcionales ?estado= ?nodo= ?tipo= ?subnodo= ?n1= (capital N1 de la
// taxonomía VIG-000, vía clasificaciones); ?bbox= recorta con ST_Intersects
// sobre el índice GiST (mismo patrón que /api/territorios). ADR-036: la
// visibilidad 'restricted' queda excluida de toda lectura pública. Lo que propuso
// un vecino en «Sumar un lugar que falta» (WP-3.8) sale recién aprobado.
router.get('/', async (req: Request, res: Response) => {
  try {
    const estadoCrudo = typeof req.query.estado === 'string' ? req.query.estado : undefined;
    const nodoCrudo = typeof req.query.nodo === 'string' ? req.query.nodo : undefined;
    const bboxCrudo = typeof req.query.bbox === 'string' ? req.query.bbox : undefined;
    const tipoCrudo = typeof req.query.tipo === 'string' ? req.query.tipo : undefined;
    const subnodoCrudo = typeof req.query.subnodo === 'string' ? req.query.subnodo : undefined;
    const n1Crudo = typeof req.query.n1 === 'string' ? req.query.n1 : undefined;
    const productoCrudo = typeof req.query.producto === 'string' ? req.query.producto : undefined;
    const mesCrudo = typeof req.query.mes === 'string' ? req.query.mes : undefined;

    let estado: z.infer<typeof ActivoEstadoSchema> | undefined;
    if (estadoCrudo !== undefined) {
      const parsedEstado = ActivoEstadoSchema.safeParse(estadoCrudo);
      if (!parsedEstado.success) {
        res.status(400).json({ success: false, error: 'estado inválido', details: parsedEstado.error.issues });
        return;
      }
      estado = parsedEstado.data;
    }

    let nodo: z.infer<typeof SanJuanNodeSlugSchema> | undefined;
    if (nodoCrudo !== undefined) {
      const parsedNodo = SanJuanNodeSlugSchema.safeParse(nodoCrudo);
      if (!parsedNodo.success) {
        res.status(400).json({ success: false, error: 'nodo inválido', details: parsedNodo.error.issues });
        return;
      }
      nodo = parsedNodo.data;
    }

    // VIG-002: filtros multimodales de la lectura pública.
    let tipo: z.infer<typeof ActivoTipoSchema> | undefined;
    if (tipoCrudo !== undefined) {
      const parsedTipo = ActivoTipoSchema.safeParse(tipoCrudo);
      if (!parsedTipo.success) {
        res.status(400).json({ success: false, error: 'tipo inválido', details: parsedTipo.error.issues });
        return;
      }
      tipo = parsedTipo.data;
    }

    let subnodo: string | undefined;
    if (subnodoCrudo !== undefined) {
      if (!/^[a-z0-9_]+$/.test(subnodoCrudo) || subnodoCrudo.length > 60) {
        res.status(400).json({ success: false, error: 'subnodo inválido' });
        return;
      }
      subnodo = subnodoCrudo;
    }

    let n1: z.infer<typeof ActivoCapitalN1Schema> | undefined;
    if (n1Crudo !== undefined) {
      const parsedN1 = ActivoCapitalN1Schema.safeParse(n1Crudo);
      if (!parsedN1.success) {
        res.status(400).json({ success: false, error: 'n1 inválido', details: parsedN1.error.issues });
        return;
      }
      n1 = parsedN1.data;
    }

    // VIG-005 (NVIG-R7 #174): filtros de producción y turismo.
    let producto: string | undefined;
    if (productoCrudo !== undefined) {
      if (!/^[a-z0-9-]+$/.test(productoCrudo) || productoCrudo.length > 60) {
        res.status(400).json({ success: false, error: 'producto inválido' });
        return;
      }
      producto = productoCrudo;
    }

    let mes: number | undefined;
    if (mesCrudo !== undefined) {
      const parsedMes = Number(mesCrudo);
      if (!Number.isInteger(parsedMes) || parsedMes < 1 || parsedMes > 12) {
        res.status(400).json({ success: false, error: 'mes inválido' });
        return;
      }
      mes = parsedMes;
    }

    if (bboxCrudo !== undefined || producto !== undefined || mes !== undefined) {
      // VIG-005: la rama cruda se activa con cualquiera de los filtros
      // espacial/temporales; el bbox solo se valida y siembra si vino.
      let bboxFiltro = Prisma.empty;
      if (bboxCrudo !== undefined) {
        const parsedBbox = BboxStringSchema.safeParse(bboxCrudo);
        if (!parsedBbox.success) {
          res.status(400).json({ success: false, error: 'bbox inválido', details: parsedBbox.error.issues });
          return;
        }
        bboxFiltro = Prisma.sql`AND ${enElRecuadro(parsedBbox.data.split(',').map(Number))}`;
      }
      const estadoFiltro = estado !== undefined ? Prisma.sql`AND a.estado = ${estado}` : Prisma.empty;
      const nodoFiltro = nodo !== undefined ? Prisma.sql`AND a.nodo_key = ${nodo}` : Prisma.empty;
      const tipoFiltro = tipo !== undefined ? Prisma.sql`AND a.tipo = ${tipo}` : Prisma.empty;
      const subnodoFiltro = subnodo !== undefined ? Prisma.sql`AND a.subnodo_key = ${subnodo}` : Prisma.empty;
      const n1Join =
        n1 !== undefined
          ? Prisma.sql`JOIN activos_clasificaciones ac ON ac.activo_id = a.id AND ac.n1 = ${n1}`
          : Prisma.empty;
      // VIG-005: ?producto= — JOIN por slug de producto APROBADO (la
      // propuesta 'propuesto' no altera el mapa: moderación primero).
      const productoJoin =
        producto !== undefined
          ? Prisma.sql`JOIN productos pr ON pr.activo_id = a.id AND pr.slug = ${producto} AND pr.estado = 'aprobado'`
          : Prisma.empty;
      // VIG-005: ?mes= — temporada del activo por operativa O producto
      // aprobado (jsonb @>): [] = sin_dato, no matchea (R15 honesto).
      const mesJson = mes !== undefined ? '[' + mes + ']' : undefined;
      const temporadaFiltro =
        mes !== undefined
          ? Prisma.sql`AND (EXISTS (SELECT 1 FROM activos_operativa o WHERE o.activo_id = a.id AND o.temporada_meses @> ${mesJson}::jsonb) OR EXISTS (SELECT 1 FROM productos pr2 WHERE pr2.activo_id = a.id AND pr2.estado = 'aprobado' AND pr2.temporada_meses @> ${mesJson}::jsonb))`
          : Prisma.empty;

      const data = await prisma.$queryRaw`
        SELECT a.id, a.tipo, a.titulo, a.descripcion, a.estado, a.nodo_key, a.subnodo_key,
               CASE WHEN ${PUNTO_A_LA_VISTA} THEN a.lat END AS lat, CASE WHEN ${PUNTO_A_LA_VISTA} THEN a.lng END AS lng,
               a.visibilidad, a.is_synthetic, a.procedencia,
               a.created_at, a.updated_at,
               CASE WHEN ${PUNTO_A_LA_VISTA} THEN ST_AsGeoJSON(a.geom)::json END AS geometry
        FROM activos a
          LEFT JOIN comercio_ficha cf ON cf.activo_id = a.id
          ${n1Join}
          ${productoJoin}
        WHERE a.visibilidad <> 'restricted'
          AND (a.estado = 'aprobado' OR NOT EXISTS (SELECT 1 FROM lugares_publicos lp WHERE lp.activo_id = a.id))
          ${bboxFiltro} ${estadoFiltro} ${nodoFiltro} ${tipoFiltro} ${subnodoFiltro} ${temporadaFiltro}
        ORDER BY a.created_at DESC
        LIMIT 100`;

      res.json({ success: true, data, count: (data as unknown[]).length });
      return;
    }

    const data = await prisma.activos.findMany({
      where: {
        // ADR-036: restricted nunca sale por la lectura pública (custodia VIG-004)
        visibilidad: { not: 'restricted' },
        OR: [{ estado: 'aprobado' }, { lugar_publico: { is: null } }],
        ...(estado !== undefined ? { estado } : {}),
        ...(nodo !== undefined ? { nodo_key: nodo } : {}),
        ...(tipo !== undefined ? { tipo } : {}),
        ...(subnodo !== undefined ? { subnodo_key: subnodo } : {}),
        ...(n1 !== undefined ? { clasificaciones: { some: { n1 } } } : {}),
      },
      include: { comercio_ficha: FICHA_CON_PUNTO },
      orderBy: { created_at: 'desc' },
      take: 100,
    });

    const publicos = data.map(({ comercio_ficha, ...activo }: any) => ({
      ...sinAutor(activo),
      ...puntoPublico({ ...activo, comercio_ficha }),
    }));
    res.json({ success: true, data: publicos, count: publicos.length });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[activos] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener activos' });
  }
});

// PATCH /api/activos/:id/estado — moderación (R5b): solo moderador|admin.
// El ciudadano propone; la comunidad ratifica a través de sus moderadores.
// VIG-002: 'archivado' retira del catálogo vivo sin borrar la historia — el
// sello activo.estado_cambiado queda como única acreditación (events_raw).
router.patch('/:id/estado', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const id = req.params.id;

  let parsed: z.infer<typeof ActivoEstadoCambioSchema>;
  try {
    parsed = ActivoEstadoCambioSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII sobre el motivo (ADR-020 cond. 1): mismo criterio que la ingesta.
  if (parsed.motivo != null) {
    const pii = detectaPII(parsed.motivo);
    if (pii) {
      res.status(400).json({
        error: `payload rechazado: contiene datos personales identificables (${pii}) — ADR-020 cond. 1, Ley 25.326`,
      });
      return;
    }
  }

  try {
    const existente = await prisma.activos.findUnique({ where: { id } });
    if (!existente) {
      res.status(404).json({ success: false, error: 'activo no encontrado' });
      return;
    }
    if (existente.estado === parsed.estado) {
      res.status(409).json({ success: false, error: `el activo ya está en estado '${parsed.estado}'` });
      return;
    }

    // Un lugar que propuso un vecino (WP-3.8): lee el motivo, y no lo decide quien lo propuso.
    const propuesta = (await prisma.lugares_publicos.findUnique({ where: { activo_id: id }, select: { hash: true } })) as { hash: string } | null;
    const deVecino = propuesta !== null;
    if (deVecino && existente.created_by_hash === seudonimo((res.locals.usuario as { id: string }).id)) {
      res.status(403).json({ success: false, error: 'es un lugar que propusiste: lo tiene que mirar otra persona del equipo' });
      return;
    }
    if (deVecino && (parsed.motivo ?? '').length < 10) {
      res.status(400).json({ success: false, error: 'el motivo necesita al menos 10 caracteres: lo lee quien propuso el lugar' });
      return;
    }

    if (yaCambio(res, parsed.desde, existente.estado)) return;

    // WP-1.2: cambio de estado y sello en la misma transacción
    // (nucleo.transicionar). La matriz replica la regla de HOY: cualquier
    // estado a cualquier otro estado distinto (el mismo estado ya se
    // rechazó arriba con 409); transicionar suma la actualización
    // CONDICIONAL (WP-1.1b): dos moderaciones simultáneas no pueden ganar
    // las dos — la que llega segundo recibe conflicto, sin sello.
    const moderadorHash = seudonimo((res.locals.usuario as { id: string }).id);
    const t = await transicionar({
      matriz: {
        propuesto: ['aprobado', 'rechazado', 'archivado'],
        aprobado: ['propuesto', 'rechazado', 'archivado'],
        rechazado: ['propuesto', 'aprobado', 'archivado'],
        archivado: ['propuesto', 'aprobado', 'rechazado'],
      } as Readonly<Record<string, readonly string[]>>,
      desde: existente.estado,
      hacia: parsed.estado,
      actualizar: async (tx) => {
        const upd = await tx.activos.updateMany({
          where: { id, estado: existente.estado },
          data: { estado: parsed.estado },
        });
        if (upd.count === 0) return null;
        if (propuesta !== null) {
          await tx.lugares_publicos.update({
            where: { activo_id: id },
            data: { motivo: parsed.motivo, decidido_en: new Date(), hash: huellaDecidida(propuesta.hash, id) },
          });
        }
        return tx.activos.findUniqueOrThrow({ where: { id } });
      },
      sello: () => ({
        tipo: 'activo.estado_cambiado',
        payload: {
          activo_id: id,
          estado: parsed.estado,
          motivo: parsed.motivo ?? null,
          moderador_hash: moderadorHash,
        },
      }),
    });
    if (t.estado === 'transicion_invalida') {
      // Inalcanzable: la matriz de arriba permite todo cambio entre estados
      // distintos y el mismo estado se rechazó antes (409). Defensivo (R15).
      console.error('[activos] transición no modelada:', existente.estado, '→', parsed.estado);
      res.status(500).json({ success: false, error: 'fallo al cambiar el estado' });
      return;
    }
    if (t.estado === 'conflicto') {
      res.status(409).json({
        success: false,
        error: `el activo ya no está en estado '${existente.estado}' (cambio concurrente)`,
      });
      return;
    }

    res.json({ success: true, data: t.fila });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[activos] cambiar estado:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al cambiar el estado' });
  }
});

export default router;
