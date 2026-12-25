import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma, Prisma } from '@delocalsoy/db';
import {
  BboxStringSchema,
  COMERCIO_SELLOS_HISTORIAL,
  COMERCIO_TRANSICIONES,
  ComercioAltaSchema,
  ComercioEdicionSchema,
  ComercioEstadoCambioSchema,
  ComercioHabilitacionCambioSchema,
  ComercioHabilitacionEstadoSchema,
  ComercioHistorialSchema,
  ComercioReclamoTitularSchema,
  ComercioTitularidadDesistimientoSchema,
  ComercioTitularidadRechazoSchema,
  ComercioTitularidadVerificacionSchema,
  RelayMensajeSchema,
  TAXONOMIA_CANONICA_DELOCALSOY,
  TAXONOMIA_DIRECTORIO_CANONICA,
} from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import { sinAutor } from '../lib/fila-publica.js';
import { enElRecuadro, puntoPublico, tieneLocalALaCalle } from '../lib/punto-publico.js';
import { armarOfertasPropias } from '../lib/ofertasPropias.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { esOtroReclamo, perdioLaCarrera, yaCambio } from '../lib/decision.js';
// WP-1.2 (Ola 1 — piloto del núcleo, ADR-094 D-AR-3): la función local de
// sello (sellarEvento), la de seudónimo y los createHash sueltos (hash de
// alta, hash de relay, hash del identificador de titularidad) pasan a
// nucleo/ (§3 de la especificación). registrar() escribe la fila y el sello
// en la MISMA transacción: sin sello no hay escritura acreditada y sin
// escritura no hay sello huérfano (R4/R15) — los deshacer a mano de este
// archivo se retiran.
import { hashContenido, registrar, seudonimo, transicionar } from '../nucleo/index.js';
/**
 * MARKET-CAP MK-1 (#243, sub-épica #152): Mercado de Proximidad — ruta del
 * dominio comercial. Diseño MK-0 ratificado por la DH (2026-10-17, traza #243).
 *
 * Opción A (lección #161): el comercio ES un activo (tipo local|prestador) +
 * ficha 1:1 comercio_ficha. Estado, visibilidad, consentimiento, procedencia,
 * pseudónimo y geometría viven en activos; aquí SOLO el dominio específico
 * del mercado (rubro, atributos, habilitación COMERCIAL, titularidad).
 * Multinodo desde día 1: el scope de nodo es activos.nodo_key.
 *
 * v1 SIN pagos (MK-5 = fase 2, ADR propio Ley 24.240/AFIP) y SIN PII de
 * contacto (decisión DH: relay por plataforma, Ley 25.326 minimización).
 * Frontera de dominio: la habilitación COMERCIAL vive en comercio_ficha; la
 * del prestador turístico (Ley 2400-T) vive en activos_operativa.habilitacion.
 *
 * Toda escritura queda sellada en events_raw (R4/R15): sin sello no hay
 * escritura acreditada (rollback). MK-0 §2.4 define comercio.ingestado y
 * comercio.estado_cambiado; los sellos de titularidad y de edición de
 * atributos son extensión mínima documentada (regla del repo: toda
 * escritura queda sellada, traza del PR).
 */

const router: Router = Router(); // anotación: TS2742 declaration emit (patrón activos.ts/auth.ts)

// Multinodo desde día 1 (decisión DH, traza #243): espeja ComercioNodoKeySchema
// sin importarlo — el contrato valida la forma; aquí se reconcilia 404/400.
const NODOS_VALIDOS: string[] = ['capital', 'caucete', 'iglesia'];

// WP-1.2: seudónimo y sello viven en nucleo/ (mismos formatos que las
// funciones locales de este archivo; el WP-1.1 lo acredita con pruebas de
// compatibilidad). La publicación al stream la hace registrar() después
// del commit, fail-open (ADR-032).

// @delocalsoy/db exporta el cliente sin los tipos generados (lección #151,
// TS7006): las formas de fila se declaran explícitamente aquí.
interface ComercioFichaRow {
  activo_id: string;
  rubro_id: string;
  rubro_rama: string | null;
  atributos: Record<string, unknown>;
  habilitacion: Record<string, unknown>;
  titularidad: Record<string, unknown>;
  local_a_la_calle_por?: string | null;
}

interface ActivoConFicha {
  id: string;
  tipo: string;
  titulo: string;
  descripcion: string | null;
  estado: string;
  nodo_key: string;
  subnodo_key: string | null;
  lat: number | null;
  lng: number | null;
  visibilidad: string;
  is_synthetic: boolean;
  created_by_hash: string;
  hash: string | null;
  created_at: Date | string;
  comercio_ficha: ComercioFichaRow | null;
}
// Resolución de rubro por CÓDIGO, nunca por nombre (ADR-035): primero el canon
// de 11 rubros ratificado por la DH (fixture lote 3A, traza #243), luego los
// códigos legados cat-* de la taxonomía agent.google. Código desconocido =>
// label null honesto (R15): la API nunca inventa una etiqueta de rubro.
function resolverRubro(rubroId: string): { id: string; rama: string | null; label: string | null } {
  const canon = TAXONOMIA_DIRECTORIO_CANONICA.find((c) => c.code === rubroId);
  if (canon) return { id: rubroId, rama: null, label: canon.name };
  const legada = TAXONOMIA_CANONICA_DELOCALSOY.find((c) => c.idCategoria === rubroId);
  if (legada) return { id: rubroId, rama: legada.rama, label: legada.nombre };
  return { id: rubroId, rama: null, label: null };
}

// Mapa a los 4 estados honestos de UI (ComercioFichaPublicaSchema): la
// habilitación 'verificada' acredita evidencia primaria completa (ADR-035)
// => verified; cualquier otro comercio aprobado ES validación comunitaria
// (la moderación ratifica el registro comunitario) => community_validated;
// 'propuesto' => pending; is_synthetic => synthetic_demo (R15, ADR-034).
function estadoEpistemico(activo: ActivoConFicha): 'verified' | 'community_validated' | 'pending' | 'synthetic_demo' {
  if (activo.is_synthetic) return 'synthetic_demo';
  if (activo.estado === 'propuesto') return 'pending';
  const habilitacion = activo.comercio_ficha?.habilitacion as { estado?: string } | undefined;
  if (habilitacion?.estado === 'verificada') return 'verified';
  return 'community_validated';
}

// Ficha pública (contrato ComercioFichaPublicaSchema + descripcion/nodo_key/
// lat/lng del activo para el mapa). Sin PII: v1 no tiene columnas de contacto.
// Titularidad pública (H1): el hash del reclamante NO sale en ninguna
// salida pública. La edición del titular sigue funcionando porque
// PATCH /:id lee la fila real, no esta proyección.
function titularidadPublica(titularidad: Record<string, unknown>): { estado: string } {
  return { estado: (titularidad.estado as string) ?? 'sin_reclamo' };
}

function fichaPublica(activo: ActivoConFicha) {
  const ficha = activo.comercio_ficha;
  return {
    id: activo.id,
    titulo: activo.titulo,
    descripcion: activo.descripcion,
    nodo_key: activo.nodo_key,
    subnodo_key: activo.subnodo_key ?? null,
    ...puntoPublico(activo),
    local_a_la_calle: tieneLocalALaCalle(ficha),
    rubro: resolverRubro(ficha?.rubro_id ?? ''),
    estado: activo.estado,
    habilitacion: ficha?.habilitacion ?? { estado: 'sin_dato' },
    titularidad: titularidadPublica((ficha?.titularidad ?? {}) as Record<string, unknown>),
    atributos: ficha?.atributos ?? {},
    estado_epistemico: estadoEpistemico(activo),
  };
}

// POST /api/comercios — alta ciudadana (requireJwt): activo tipo local|prestador
// + ficha 1:1 en transacción atómica (create anidado — sin ficha huérfana).
// Nace 'propuesto': la propuesta es registro comunitario, nunca publicada
// como verificado (R5b). Idempotencia por hash de alta (activos.hash @unique).
router.post('/', requireJwt, async (req: Request, res: Response) => {
  // Reconciliación 404/400 (MK-0 §2.5): el enum Zod respondería 400, pero el
  // diseño exige 404 para un nodo inexistente — el guard corre ANTES del parse.
  const nodoCrudo: unknown = (req.body as { nodo_key?: unknown } | undefined)?.nodo_key;
  if (typeof nodoCrudo === 'string' && !NODOS_VALIDOS.includes(nodoCrudo)) {
    res.status(404).json({ success: false, error: 'nodo no encontrado' });
    return;
  }

  let parsed: z.infer<typeof ComercioAltaSchema>;
  try {
    parsed = ComercioAltaSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII (ADR-020 cond. 1, Ley 25.326): sobre el texto de autoría humana
  // ANTES de persistir; rechazo con el patrón detectado, sin eco del valor.
  const contenido = JSON.stringify({ titulo: parsed.titulo, descripcion: parsed.descripcion ?? null });
  const pii = detectaPII(contenido);
  if (pii) {
    res.status(400).json({
      error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
    });
    return;
  }

  const usuario = res.locals.usuario as { id: string };
  const autor = seudonimo(usuario.id);

  // Robustez multinodo (R15): el enum del contrato acredita la forma; la tabla
  // acredita la existencia del nodo del vocabulario.
  const nodo = await prisma.nodos.findFirst({ where: { key: parsed.nodo_key } });
  if (!nodo) {
    res.status(404).json({ success: false, error: 'nodo no encontrado' });
    return;
  }

  // VIG-002 (patrón activos.ts): el subnodo declarado debe existir y
  // pertenecer al nodo_key declarado — el contexto no se acepta por confianza.
  if (parsed.subnodo_key !== undefined) {
    const subnodo = await prisma.subnodos.findFirst({
      where: { key: parsed.subnodo_key, nodo_key: parsed.nodo_key },
    });
    if (subnodo === null) {
      res.status(400).json({ success: false, error: 'subnodo_key inexistente o ajeno al nodo declarado' });
      return;
    }
  }

  const rubro = resolverRubro(parsed.rubro_id);

  // Idempotencia del alta (patrón oportunidades): mismo autor + tipo + título
  // + nodo = un solo comercio; el reintento re-entra por P2002 → 200.
  // WP-1.2: hash de contenido sin fecha (nucleo.hashContenido) con el mismo
  // texto que armaba la ruta.
  const hashAlta = hashContenido(
    'comercio|' + usuario.id + '|' + parsed.tipo + '|' + parsed.titulo + '|' + parsed.nodo_key,
  );

  try {
    // WP-1.2: alta anidada (activo + ficha 1:1) y sello en la misma
    // transacción (nucleo.registrar). Sello del sistema 'comercio.ingestado'
    // sin PII (R4/R15) — el texto del ciudadano vive solo en activos; el
    // sello lleva ids y códigos.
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
            visibilidad: 'public', // ADR-036: nace público; restricted es custodia (VIG-004)
            is_synthetic: false,
            created_by_hash: autor,
            hash: hashAlta,
            comercio_ficha: {
              create: {
                rubro_id: parsed.rubro_id,
                rubro_rama: rubro.rama,
                atributos: parsed.atributos as object,
                habilitacion: parsed.habilitacion as object,
                titularidad: { estado: 'sin_reclamo' },
              },
            },
          },
          include: { comercio_ficha: true },
        }),
      sello: (activo) => ({
        tipo: 'comercio.ingestado',
        payload: {
          comercio_id: activo.id,
          nodo_key: activo.nodo_key,
          subnodo_key: activo.subnodo_key ?? null,
          rubro_id: parsed.rubro_id,
          tipo: activo.tipo,
          created_by_hash: autor,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // P2002 en activos.hash = reintento idempotente del mismo alta: 200 con
      // el registro existente, nunca un duplicado silencioso (la transacción
      // se deshizo sola: nada quedó escrito dos veces).
      const existente = await prisma.activos.findUnique({
        where: { hash: hashAlta },
        include: { comercio_ficha: true },
      });
      if (existente) {
        // La ficha cruda lleva el seudónimo del titular, que puede ser otra persona.
        const { comercio_ficha: _ficha, ...activo } = existente;
        res.status(200).json({
          success: true,
          idempotente: true,
          data: { activo, ficha: fichaPublica(existente as ActivoConFicha) },
        });
        return;
      }
      res.status(409).json({ success: false, error: 'colisión de hash de alta' });
      return;
    }
    res.status(201).json({
      success: true,
      data: { activo: r.fila, ficha: fichaPublica(r.fila as ActivoConFicha) },
    });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[comercios] crear:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al crear el comercio' });
  }
});

// GET /api/comercios — lectura pública y anónima (el mapa se sirve sin
// sesión): SOLO comercios aprobados y públicos (moderación primero; ADR-036:
// restricted nunca sale). Facetas ?rubro= (canon o legado cat-*) ?subnodo=
// ?habilitacion= (estado epistémico) ?nodo= ?bbox= (ST_Intersects sobre el
// índice GiST — rama cruda, patrón activos.ts). take 100: paginación v1 =
// recorte honesto declarado en MK-0 §2.5.
router.get('/', async (req: Request, res: Response) => {
  try {
    const rubroCrudo = typeof req.query.rubro === 'string' ? req.query.rubro : undefined;
    const subnodoCrudo = typeof req.query.subnodo === 'string' ? req.query.subnodo : undefined;
    const habilitacionCruda = typeof req.query.habilitacion === 'string' ? req.query.habilitacion : undefined;
    const nodoCrudo = typeof req.query.nodo === 'string' ? req.query.nodo : undefined;
    const bboxCrudo = typeof req.query.bbox === 'string' ? req.query.bbox : undefined;

    let rubro: string | undefined;
    if (rubroCrudo !== undefined) {
      // Mismo regex de forma que ComercioAltaSchema (código, no nombre)
      if (!/^[a-z][a-z0-9_-]*(\.[a-z0-9_-]+)?$/.test(rubroCrudo) || rubroCrudo.length > 60) {
        res.status(400).json({ success: false, error: 'rubro inválido' });
        return;
      }
      rubro = rubroCrudo;
    }

    let subnodo: string | undefined;
    if (subnodoCrudo !== undefined) {
      if (!/^[a-z0-9_]+$/.test(subnodoCrudo) || subnodoCrudo.length > 60) {
        res.status(400).json({ success: false, error: 'subnodo inválido' });
        return;
      }
      subnodo = subnodoCrudo;
    }

    let habilitacion: z.infer<typeof ComercioHabilitacionEstadoSchema> | undefined;
    if (habilitacionCruda !== undefined) {
      const parsedHab = ComercioHabilitacionEstadoSchema.safeParse(habilitacionCruda);
      if (!parsedHab.success) {
        res.status(400).json({ success: false, error: 'habilitación inválida', details: parsedHab.error.issues });
        return;
      }
      habilitacion = parsedHab.data;
    }

    let nodo: string | undefined;
    if (nodoCrudo !== undefined) {
      if (!NODOS_VALIDOS.includes(nodoCrudo)) {
        res.status(400).json({ success: false, error: 'nodo inválido' });
        return;
      }
      nodo = nodoCrudo;
    }

    if (bboxCrudo !== undefined) {
      // Rama cruda (patrón activos.ts): JOIN con comercio_ficha + recorte
      // espacial ST_Intersects sobre el índice GiST de activos.
      const parsedBbox = BboxStringSchema.safeParse(bboxCrudo);
      if (!parsedBbox.success) {
        res.status(400).json({ success: false, error: 'bbox inválido', details: parsedBbox.error.issues });
        return;
      }
      const rubroFiltro = rubro !== undefined ? Prisma.sql`AND cf.rubro_id = ${rubro}` : Prisma.empty;
      const subnodoFiltro = subnodo !== undefined ? Prisma.sql`AND a.subnodo_key = ${subnodo}` : Prisma.empty;
      const nodoFiltro = nodo !== undefined ? Prisma.sql`AND a.nodo_key = ${nodo}` : Prisma.empty;
      const habilitacionFiltro =
        habilitacion !== undefined ? Prisma.sql`AND cf.habilitacion ->> 'estado' = ${habilitacion}` : Prisma.empty;

      const filas = await prisma.$queryRaw`
        SELECT a.id, a.tipo, a.titulo, a.descripcion, a.estado, a.nodo_key, a.subnodo_key,
               a.lat, a.lng, a.visibilidad, a.is_synthetic, a.created_by_hash, a.hash, a.created_at,
               cf.rubro_id, cf.rubro_rama, cf.atributos, cf.habilitacion, cf.titularidad, cf.local_a_la_calle_por
        FROM activos a
          JOIN comercio_ficha cf ON cf.activo_id = a.id
        WHERE a.estado = 'aprobado' AND a.visibilidad = 'public'
          ${rubroFiltro} ${subnodoFiltro} ${nodoFiltro} ${habilitacionFiltro}
          AND ${enElRecuadro(parsedBbox.data.split(',').map(Number))}
        ORDER BY a.created_at DESC
        LIMIT 100`;

      const data = (filas as Array<Record<string, unknown>>).map((fila) => {
        const activo: ActivoConFicha = {
          id: String(fila.id),
          tipo: String(fila.tipo),
          titulo: String(fila.titulo),
          descripcion: fila.descripcion as string | null,
          estado: String(fila.estado),
          nodo_key: String(fila.nodo_key),
          subnodo_key: fila.subnodo_key as string | null,
          lat: fila.lat as number | null,
          lng: fila.lng as number | null,
          visibilidad: String(fila.visibilidad),
          is_synthetic: Boolean(fila.is_synthetic),
          created_by_hash: String(fila.created_by_hash),
          hash: fila.hash as string | null,
          created_at: fila.created_at as Date | string,
          comercio_ficha: {
            activo_id: String(fila.id),
            rubro_id: String(fila.rubro_id),
            rubro_rama: fila.rubro_rama as string | null,
            atributos: fila.atributos as Record<string, unknown>,
            habilitacion: fila.habilitacion as Record<string, unknown>,
            titularidad: fila.titularidad as Record<string, unknown>,
            local_a_la_calle_por: fila.local_a_la_calle_por as string | null,
          },
        };
        return fichaPublica(activo);
      });
      res.json({ success: true, data, count: data.length });
      return;
    }

    // Sin bbox: findMany con include (la ficha 1:1 viaja en la relación).
    const activos = await prisma.activos.findMany({
      where: {
        estado: 'aprobado', // solo lo aprobado se publica (moderación primero)
        visibilidad: 'public', // ADR-036: restricted nunca sale por lectura pública
        ...(nodo !== undefined ? { nodo_key: nodo } : {}),
        ...(subnodo !== undefined ? { subnodo_key: subnodo } : {}),
        ...(rubro !== undefined || habilitacion !== undefined
          ? {
              comercio_ficha: {
                ...(rubro !== undefined ? { rubro_id: rubro } : {}),
                ...(habilitacion !== undefined
                  ? { habilitacion: { path: ['estado'], equals: habilitacion } }
                  : {}),
              },
            }
          : {}),
      },
      include: { comercio_ficha: true },
      orderBy: { created_at: 'desc' },
      take: 100,
    });
    const data = (activos as ActivoConFicha[]).map((a: any) => fichaPublica(a));
    res.json({ success: true, data, count: data.length });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[comercios] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener comercios' });
  }
});

// GET /api/comercios/:id — ficha pública del comercio: ficha + operativa
// (1:1, VIG-005) + productos aprobados (1:N) con count. 404 honesto y sin eco
// (R15/ADR-036): inexistente, sin ficha de mercado, restricted o fuera del
// ciclo público (rechazado/archivado) son indistinguibles desde afuera.
router.get('/:id', async (req: Request, res: Response) => {
  const id = req.params.id;
  try {
    const activo = await prisma.activos.findUnique({
      where: { id },
      include: { comercio_ficha: true, operativa: true, productos: true },
    });
    if (
      !activo ||
      !activo.comercio_ficha ||
      activo.visibilidad === 'restricted' ||
      !['propuesto', 'aprobado'].includes(activo.estado)
    ) {
      res.status(404).json({ success: false, error: 'comercio no encontrado' });
      return;
    }
    const productos = ((activo.productos ?? []) as Array<{ estado?: string }>)
      .filter((p) => p.estado === 'aprobado')
      .map(sinAutor);
    const operativa = activo.operativa ?? null;
    const ficha = fichaPublica(activo as ActivoConFicha);
    res.json({
      success: true,
      data: { ...ficha, operativa, productos, count_productos: productos.length },
    });
  } catch (err) {
    console.error('[comercios] ficha:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener el comercio' });
  }
});

// PATCH /api/comercios/:id/habilitacion — cambio de habilitación (DH §7.1
// y §7.3): titular verificado o moderador|admin; justificación pública
// ≥ 10 con anti-PII (ADR-038, ADR-020 cond. 1); sello + rollback (R4/R15).
router.patch('/:id/habilitacion', requireJwt, async (req: Request, res: Response) => {
  const id = req.params.id;
  const usuario = res.locals.usuario as { id: string; rol: string };

  let parsed: z.infer<typeof ComercioHabilitacionCambioSchema>;
  try {
    parsed = ComercioHabilitacionCambioSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII sobre la justificación pública ANTES de persistir (ADR-020).
  const pii = detectaPII(parsed.justificacion);
  if (pii) {
    res.status(400).json({
      error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
    });
    return;
  }

  try {
    const activo = await prisma.activos.findUnique({ where: { id }, include: { comercio_ficha: true } });
    if (!activo || !activo.comercio_ficha) {
      res.status(404).json({ success: false, error: 'comercio no encontrado' });
      return;
    }
    const ficha = activo.comercio_ficha as ComercioFichaRow;
    const titularidad = (ficha.titularidad ?? {}) as { estado?: string; reclamado_por_hash?: string };
    const esTitular = titularidad.estado === 'verificada' && titularidad.reclamado_por_hash === seudonimo(usuario.id);
    const esModeracion = usuario.rol === 'moderador' || usuario.rol === 'admin';
    if (!esTitular && !esModeracion) {
      res.status(403).json({ success: false, error: 'solo el titular verificado o moderación puede cambiar la habilitación' });
      return;
    }
    const anterior = ((ficha.habilitacion ?? {}) as { estado?: string }).estado ?? 'sin_dato';
    if (anterior === parsed.habilitacion.estado) {
      res.status(409).json({ success: false, error: 'la habilitación ya está en estado ' + anterior });
      return;
    }
    // WP-1.2: cambio y sello en la misma transacción (nucleo.registrar);
    // sin sello no hay cambio acreditado (R4/R15) y el deshacer a mano se
    // retira: si el sello falla, la transacción se deshace sola.
    const r = await registrar({
      escribir: (tx) =>
        tx.comercio_ficha.update({
          where: { activo_id: id },
          data: { habilitacion: parsed.habilitacion as object },
        }),
      sello: () => ({
        tipo: 'comercio.habilitacion_actualizada',
        payload: {
          comercio_id: id,
          estado_anterior: anterior,
          estado_nuevo: parsed.habilitacion.estado,
          fuente_key: parsed.habilitacion.fuente_key ?? null,
          justificacion: parsed.justificacion,
          actualizado_por_hash: seudonimo(usuario.id),
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // Esta escritura no declara hash propio: un P2002 acá es un error de
      // base, no un reintento. Nada quedó escrito (R15).
      console.error('[comercios] cambio de habilitación rechazado por única violada (P2002 inesperado)');
      res.status(500).json({ success: false, error: 'fallo al cambiar la habilitación' });
      return;
    }
    res.json({ success: true, data: { activo_id: id, habilitacion: parsed.habilitacion } });
  } catch (err) {
    console.error('[comercios] cambiar habilitación:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al cambiar la habilitación' });
  }
});

// Lección #151 (TS7006): @delocalsoy/db exporta el cliente sin los tipos
// generados — la fila de events_raw se declara explícitamente aquí.
interface SelloRow {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  occurred_at: Date;
}

// Entrada del historial antes del parse del contrato: la forma pública de cada
// sello expuesto (H1, DH §7.2). Anotación explícita (lección TS2345): flatMap
// sobre un switch con retornos heterogéneos colapsa la inferencia de U a la
// primera rama y rompe la asignabilidad de las demás.
interface HistorialEntrada {
  type: string;
  occurred_at: string;
  [campo: string]: unknown;
}


// GET /api/comercios/:id/ofertas — bandeja del titular (H26). El catálogo
// público sigue ocultando rechazado y archivado. Acá el titular verificado
// (o moderación) ve todos los estados y el motivo del sello, con las
// palabras del vecino. Sin hashes. Un motivo con dato personal no se eco.
router.get('/:id/ofertas', requireJwt, async (req: Request, res: Response) => {
  const id = req.params.id;
  const usuario = res.locals.usuario as { id: string; rol: string };
  try {
    const activo = await prisma.activos.findUnique({ where: { id }, include: { comercio_ficha: true } });
    if (!activo || !activo.comercio_ficha) {
      res.status(404).json({ success: false, error: 'comercio no encontrado' });
      return;
    }
    const titularidad = (activo.comercio_ficha.titularidad ?? {}) as { estado?: string; reclamado_por_hash?: string };
    const esTitular = titularidad.estado === 'verificada' && titularidad.reclamado_por_hash === seudonimo(usuario.id);
    const esModeracion = usuario.rol === 'moderador' || usuario.rol === 'admin';
    if (!esTitular && !esModeracion) {
      res.status(403).json({ success: false, error: 'solo el titular verificado o moderación puede ver las ofertas de este comercio' });
      return;
    }

    const productos = await prisma.productos.findMany({
      where: { activo_id: id },
      orderBy: { created_at: 'desc' },
    });
    const ids = productos.map((producto: { id: string }) => producto.id);
    const sellos = ids.length === 0
      ? []
      : ((await prisma.events_raw.findMany({
          where: {
            type: 'producto.estado_cambiado',
            OR: ids.map((productoId: string) => ({ payload: { path: ['producto_id'], equals: productoId } })),
          },
          orderBy: [{ occurred_at: 'asc' }, { id: 'asc' }],
        })) as SelloRow[]);

    const ofertas = armarOfertasPropias(
      productos.map((producto: {
        id: string;
        nombre: string;
        slug: string;
        estado: string;
        precio_centavos: number | null;
        vigencia_desde: Date | null;
        vigencia_hasta: Date | null;
      }) => ({
        id: producto.id,
        nombre: producto.nombre,
        slug: producto.slug,
        estado: producto.estado,
        precio_centavos: producto.precio_centavos ?? null,
        vigencia_desde: producto.vigencia_desde ?? null,
        vigencia_hasta: producto.vigencia_hasta ?? null,
      })),
      sellos.map((sello) => ({
        occurred_at: sello.occurred_at.toISOString(),
        payload: sello.payload,
      })),
    );
    res.json({ success: true, data: ofertas, count: ofertas.length });
  } catch (err) {
    console.error('[comercios] ofertas propias:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener las ofertas del comercio' });
  }
});

// GET /api/comercios/:id/historial — F-3: derivado 1:1 de los sellos en
// events_raw (ADR-032, append-only); guard idéntico al de GET /:id (H3).
router.get('/:id/historial', async (req: Request, res: Response) => {
  const id = req.params.id;
  try {
    const activo = await prisma.activos.findUnique({ where: { id }, include: { comercio_ficha: true } });
    if (
      !activo ||
      !activo.comercio_ficha ||
      activo.visibilidad === 'restricted' ||
      !['propuesto', 'aprobado'].includes(activo.estado)
    ) {
      res.status(404).json({ success: false, error: 'comercio no encontrado' });
      return;
    }
    const sellos = (await prisma.events_raw.findMany({
      where: {
        type: { in: [...COMERCIO_SELLOS_HISTORIAL] },
        payload: { path: ['comercio_id'], equals: id },
      },
      orderBy: [{ occurred_at: 'asc' }, { id: 'asc' }],
    })) as SelloRow[];
    const entries = sellos.flatMap((s): HistorialEntrada[] => {
      const p = s.payload as Record<string, unknown>;
      const occurred_at = s.occurred_at.toISOString();
      switch (s.type) {
        case 'comercio.ingestado':
          return [{ type: s.type, occurred_at }];
        case 'comercio.estado_cambiado':
          return [{ type: s.type, estado_anterior: p.estado_anterior, estado_nuevo: p.estado_nuevo, justificacion: p.justificacion, moderador_hash: p.moderador_hash, occurred_at }];
        case 'comercio.titularidad_reclamada':
          // SIN identificador_hash y SIN reclamado_por_hash (DH §7.2, H1).
          return [{ type: s.type, metodo: p.metodo, occurred_at }];
        case 'comercio.titularidad_verificada':
          return [{ type: s.type, metodo: p.metodo, ...(typeof p.motivo === 'string' ? { motivo: p.motivo } : {}), verificado_por_hash: p.verificado_por_hash, occurred_at }];
        case 'comercio.titularidad_rechazada':
          return [{ type: s.type, metodo: p.metodo, motivo: p.motivo, rechazado_por_hash: p.rechazado_por_hash, occurred_at }];
        case 'comercio.titularidad_desistida':
          // SIN desistido_por_hash en la salida pública.
          return [{ type: s.type, metodo: p.metodo ?? null, occurred_at }];
        case 'comercio.habilitacion_actualizada':
          return [{ type: s.type, estado_anterior: p.estado_anterior, estado_nuevo: p.estado_nuevo, fuente_key: p.fuente_key ?? null, justificacion: p.justificacion, actualizado_por_hash: p.actualizado_por_hash, occurred_at }];
        case 'comercio.atributos_editados':
          // SIN titular_hash: es el mismo seudónimo de sus reportes (ADR-027).
          return [{ type: s.type, occurred_at }];
        default:
          return []; // lista blanca: un sello futuro NO se expone por omisión (R15)
      }
    });
    res.json({ success: true, data: ComercioHistorialSchema.parse(entries) });
  } catch (err) {
    console.error('[comercios] historial:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener el historial' });
  }
});

// PATCH /api/comercios/:id/estado — moderación (R5b): solo moderador|admin.
// Matriz COMERCIO_TRANSICIONES sellada en el contrato (patrón CORE-005 R1):
// la transición inválida NO se negocia en la ruta. Justificación pública
// obligatoria (ADR-038, min 10) y anti-PII sobre ella (ADR-020 cond. 1).
router.patch('/:id/estado', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const id = req.params.id;

  let parsed: z.infer<typeof ComercioEstadoCambioSchema>;
  try {
    parsed = ComercioEstadoCambioSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII sobre la justificación pública ANTES de persistir (ADR-020).
  const pii = detectaPII(parsed.justificacion);
  if (pii) {
    res.status(400).json({
      error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
    });
    return;
  }

  try {
    const activo = await prisma.activos.findUnique({ where: { id }, include: { comercio_ficha: true } });
    if (!activo || !activo.comercio_ficha) {
      res.status(404).json({ success: false, error: 'comercio no encontrado' });
      return;
    }
    if (activo.estado === parsed.estado) {
      res.status(409).json({ success: false, error: "el comercio ya está en estado '" + parsed.estado + "'" });
      return;
    }
    if (yaCambio(res, parsed.desde, activo.estado)) return;
    if (!(COMERCIO_TRANSICIONES[activo.estado] ?? []).includes(parsed.estado)) {
      res.status(400).json({ success: false, error: 'transición inválida (matriz COMERCIO_TRANSICIONES, #243)' });
      return;
    }

    // WP-1.2: transición y sello en la misma transacción (nucleo.transicionar)
    // sobre la MISMA matriz del contrato; suma la actualización CONDICIONAL
    // (WP-1.1b): dos moderaciones simultáneas no pueden ganar las dos.
    const moderadorHash = seudonimo((res.locals.usuario as { id: string }).id);
    const t = await transicionar({
      matriz: COMERCIO_TRANSICIONES as Readonly<Record<string, readonly string[]>>,
      desde: activo.estado,
      hacia: parsed.estado,
      actualizar: async (tx) => {
        const upd = await tx.activos.updateMany({
          where: { id, estado: activo.estado },
          data: { estado: parsed.estado },
        });
        if (upd.count === 0) return null;
        return tx.activos.findUniqueOrThrow({ where: { id } });
      },
      sello: () => ({
        tipo: 'comercio.estado_cambiado',
        payload: {
          comercio_id: id,
          estado_anterior: activo.estado,
          estado_nuevo: parsed.estado,
          justificacion: parsed.justificacion,
          moderador_hash: moderadorHash,
        },
      }),
    });
    if (t.estado === 'transicion_invalida') {
      // Inalcanzable: la matriz se validó arriba con el mismo contrato.
      // Defensivo (R15).
      res.status(400).json({ success: false, error: 'transición inválida (matriz COMERCIO_TRANSICIONES, #243)' });
      return;
    }
    if (t.estado === 'conflicto') {
      res.status(409).json({
        success: false,
        error: "el comercio cambió de estado mientras se actualizaba (revisalo y volvé a intentar)",
      });
      return;
    }

    res.json({ success: true, data: t.fila });
  } catch (err) {
    console.error('[comercios] cambiar estado:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al cambiar el estado' });
  }
});

// POST /api/comercios/:id/titular — reclamo ciudadano o verificación de
// moderación (decisión DH: relay por plataforma, sin PII de contacto en v1).
// El identificador (expediente/cuit) es PII POR DISEÑO: no pasa el anti-PII
// de texto libre — se hashea ANTES de persistir y nunca sale en claro
// (Ley 25.326; solo su hash vive en el sello). El pseudónimo del reclamante
// vive en titularidad.reclamado_por_hash (hash, no PII) para que el titular
// verificado pueda editar (PATCH /:id) — extensión mínima documentada.
router.post('/:id/titular', requireJwt, async (req: Request, res: Response) => {
  const id = req.params.id;
  const usuario = res.locals.usuario as { id: string; rol: string };

  try {
    const activo = await prisma.activos.findUnique({ where: { id }, include: { comercio_ficha: true } });
    if (!activo || !activo.comercio_ficha) {
      res.status(404).json({ success: false, error: 'comercio no encontrado' });
      return;
    }
    const titularidad = ((activo.comercio_ficha as ComercioFichaRow).titularidad ?? {}) as {
      estado?: string;
      metodo?: string;
      reclamado_por_hash?: string;
    };

    // WP-2.12: se escribe solo si el reclamo sigue siendo el que se leyó. Dos
    // respuestas a la vez dan un solo cambio y un solo sello; la otra, 409.
    const elQueSeLeyo = {
      activo_id: id,
      titularidad: { equals: (activo.comercio_ficha as ComercioFichaRow).titularidad as object },
    };

    if (usuario.rol === 'moderador' || usuario.rol === 'admin') {
      // M-A (Hilo B): rechazo del reclamo con motivo público (ADR-038, min 10,
      // anti-PII ADR-020 cond. 1). Con accion:'rechazar' el cuerpo se valida
      // estricto (motivo corto → 400, jamás cae a verificar); sin accion =>
      // flujo de verificar de abajo (retrocompatible con el ratificado §7.4).
      const cuerpo = (req.body ?? {}) as { accion?: unknown };
      if (cuerpo.accion === 'rechazar') {
        const rechazo = ComercioTitularidadRechazoSchema.safeParse(req.body);
        if (!rechazo.success) {
          res.status(400).json({ success: false, error: 'datos inválidos', details: rechazo.error.issues });
          return;
        }
        if (titularidad.estado !== 'reclamada') {
          res.status(409).json({ success: false, error: 'la titularidad no está reclamada' });
          return;
        }
        if (await esOtroReclamo(res, rechazo.data.entro, id, activo.comercio_ficha.updated_at)) return;
        const piiRechazo = detectaPII(rechazo.data.motivo);
        if (piiRechazo) {
          res.status(400).json({
            error: 'payload rechazado: contiene datos personales identificables (' + piiRechazo + ') — ADR-020 cond. 1, Ley 25.326',
          });
          return;
        }
        const rechazadaAt = new Date().toISOString().slice(0, 10);
        const titularidadRechazada = {
          ...titularidad,
          estado: 'rechazada',
          motivo_rechazo: rechazo.data.motivo,
          rechazada_at: rechazadaAt,
        };
        // WP-1.2: cambio y sello en la misma transacción (nucleo.registrar);
        // sin sello no hay transición acreditada (R4/R15) y el deshacer a
        // mano se retira.
        const rRechazo = await registrar({
          escribir: (tx) =>
            tx.comercio_ficha.update({
              where: elQueSeLeyo,
              data: { titularidad: titularidadRechazada as object },
            }),
          sello: () => ({
            tipo: 'comercio.titularidad_rechazada',
            payload: {
              comercio_id: id,
              metodo: titularidad.metodo ?? null,
              motivo: rechazo.data.motivo,
              rechazado_por_hash: seudonimo(usuario.id),
            },
          }),
        });
        if (rRechazo.estado === 'duplicado') {
          // Sin hash propio en esta escritura: un P2002 acá es un error de
          // base, no un reintento (R15).
          throw new Error('[comercios] titularidad: rechazo rechazado por única violada (P2002 inesperado)');
        }
        res.json({ success: true, data: { activo_id: id, titularidad: { estado: 'rechazada' } } }); // respuesta saneada (H1)
        return;
      }

      // Verificación de moderación (R5b): la titularidad verificada habilita
      // la edición del titular (PATCH /:id abajo).
      if (titularidad.estado !== 'reclamada') {
        res.status(409).json({ success: false, error: 'la titularidad no está reclamada' });
        return;
      }
      // Con motivo público si viene de la bandeja (WP-2.12); sin cuerpo, como siempre.
      const verificar = cuerpo.accion === undefined ? null : ComercioTitularidadVerificacionSchema.safeParse(req.body);
      if (verificar !== null && !verificar.success) {
        res.status(400).json({ success: false, error: 'datos inválidos', details: verificar.error.issues });
        return;
      }
      if (await esOtroReclamo(res, verificar?.data.entro, id, activo.comercio_ficha.updated_at)) return;
      const motivo = verificar?.data.motivo;
      const piiMotivo = motivo === undefined ? null : detectaPII(motivo);
      if (piiMotivo) {
        res.status(400).json({
          error: 'payload rechazado: contiene datos personales identificables (' + piiMotivo + ') — ADR-020 cond. 1, Ley 25.326',
        });
        return;
      }
      const verificadoAt = new Date().toISOString().slice(0, 10);
      const titularidadNueva = { ...titularidad, estado: 'verificada', verificado_at: verificadoAt };
      const rVerificacion = await registrar({
        escribir: (tx) =>
          tx.comercio_ficha.update({
            where: elQueSeLeyo,
            data: { titularidad: titularidadNueva as object },
          }),
        sello: () => ({
          tipo: 'comercio.titularidad_verificada',
          payload: {
            comercio_id: id,
            metodo: titularidad.metodo ?? null,
            motivo: motivo ?? null,
            verificado_por_hash: seudonimo(usuario.id),
          },
        }),
      });
      if (rVerificacion.estado === 'duplicado') {
        throw new Error('[comercios] titularidad: verificación rechazada por única violada (P2002 inesperado)');
      }
      res.json({ success: true, data: { activo_id: id, titularidad: titularidadNueva } });
      return;
    }

    // Dentro del bloque ciudadano de POST /:id/titular, antes del reclamo:
    const desistimiento = ComercioTitularidadDesistimientoSchema.safeParse(req.body);
    if (desistimiento.success) {
      if (titularidad.estado !== 'reclamada' || titularidad.reclamado_por_hash !== seudonimo(usuario.id)) {
        res.status(403).json({ success: false, error: 'solo quién reclamó la titularidad puede desistir' });
        return;
      }
      const titularidadNueva = { estado: 'desistida', metodo: titularidad.metodo ?? null };
      const rDesisto = await registrar({
        escribir: (tx) =>
          tx.comercio_ficha.update({ where: elQueSeLeyo, data: { titularidad: titularidadNueva as object } }),
        sello: () => ({
          tipo: 'comercio.titularidad_desistida',
          payload: {
            comercio_id: id,
            metodo: titularidad.metodo ?? null,
            desistido_por_hash: seudonimo(usuario.id),
          },
        }),
      });
      if (rDesisto.estado === 'duplicado') {
        throw new Error('[comercios] titularidad: desistimiento rechazado por única violada (P2002 inesperado)');
      }
      res.json({ success: true, data: { activo_id: id, titularidad: { estado: 'desistida' } } }); // respuesta saneada (H1)
      return;
    }

    // Reclamo ciudadano: consentimiento explícito (ADR-027, nunca pre-marcado).
    let parsed: z.infer<typeof ComercioReclamoTitularSchema>;
    try {
      parsed = ComercioReclamoTitularSchema.parse(req.body);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
        return;
      }
      throw error;
    }
    if (titularidad.estado === 'reclamada' || titularidad.estado === 'verificada') {
      res.status(409).json({ success: false, error: 'la titularidad ya está reclamada o verificada' });
      return;
    }
    // El identificador NUNCA se persiste en claro — solo su hash en el sello.
    // WP-1.2: el createHash suelto pasa al núcleo; seudonimo() es la misma
    // fórmula (sha256 hex cortado a 32) sobre el identificador.
    const identificadorHash = seudonimo(parsed.identificador);
    const titularidadNueva = {
      ...titularidad,
      estado: 'reclamada',
      metodo: parsed.metodo,
      reclamado_por_hash: seudonimo(usuario.id),
    };
    const rReclamo = await registrar({
      escribir: (tx) =>
        tx.comercio_ficha.update({
          where: elQueSeLeyo,
          data: { titularidad: titularidadNueva as object },
        }),
      sello: () => ({
        tipo: 'comercio.titularidad_reclamada',
        payload: {
          comercio_id: id,
          metodo: parsed.metodo,
          reclamado_por_hash: seudonimo(usuario.id),
          identificador_hash: identificadorHash,
        },
      }),
    });
    if (rReclamo.estado === 'duplicado') {
      throw new Error('[comercios] titularidad: reclamo rechazado por única violada (P2002 inesperado)');
    }
    res.status(201).json({ success: true, data: { activo_id: id, titularidad: titularidadNueva } });
  } catch (err) {
    if (perdioLaCarrera(res, err)) return;
    console.error('[comercios] titularidad:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al procesar la titularidad' });
  }
});

// PATCH /api/comercios/:id — edición de atributos SOLO por el titular
// verificado. 403 sin eco del motivo (Ley 25.326): no se revela si existe un
// reclamo ni de quién. Sello 'comercio.atributos_editados' = extensión mínima
// documentada del MK-0 §2.4 (regla del repo: toda escritura queda sellada).
router.patch('/:id', requireJwt, async (req: Request, res: Response) => {
  const id = req.params.id;
  const usuario = res.locals.usuario as { id: string };

  const parsedBody = ComercioEdicionSchema.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: parsedBody.error.issues });
    return;
  }

  try {
    const activo = await prisma.activos.findUnique({ where: { id }, include: { comercio_ficha: true } });
    if (!activo || !activo.comercio_ficha) {
      res.status(404).json({ success: false, error: 'comercio no encontrado' });
      return;
    }
    const ficha = activo.comercio_ficha as ComercioFichaRow;
    const titularidad = (ficha.titularidad ?? {}) as { estado?: string; reclamado_por_hash?: string };
    if (titularidad.estado !== 'verificada' || titularidad.reclamado_por_hash !== seudonimo(usuario.id)) {
      res.status(403).json({ success: false, error: 'solo el titular verificado puede editar la ficha' });
      return;
    }
    const { atributos, local_a_la_calle } = parsedBody.data;
    const local_a_la_calle_por =
      local_a_la_calle === undefined ? ficha.local_a_la_calle_por : local_a_la_calle ? seudonimo(usuario.id) : null;
    // WP-1.2: edición y sello en la misma transacción (nucleo.registrar);
    // el deshacer a mano se retira (R4/R15).
    const rEdicion = await registrar({
      escribir: (tx) => 
        tx.comercio_ficha.update({
          where: { activo_id: id },
          data: {
            ...(atributos === undefined ? {} : { atributos: atributos as object }),
            ...(local_a_la_calle === undefined ? {} : { local_a_la_calle_por }),
          },
        }),
      sello: () => ({
        tipo: 'comercio.atributos_editados',
        payload: {
          comercio_id: id,
          titular_hash: seudonimo(usuario.id),
        },
      }),
    });
    if (rEdicion.estado === 'duplicado') {
      throw new Error('[comercios] edición de atributos rechazada por única violada (P2002 inesperado)');
    }
    // El punto que quedó a la vista: con la marca puesta puede seguir en null, si nadie lo cargó.
    const punto = puntoPublico({ ...activo, comercio_ficha: { titularidad: ficha.titularidad, local_a_la_calle_por } });
    res.json({ success: true, data: { activo_id: id, atributos, local_a_la_calle, ...punto } });
  } catch (err) {
    console.error('[comercios] editar atributos:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al editar la ficha' });
  }
});


// ── MK-4a (#427, épica #422): relay por plataforma + bandeja del titular ──
// Canal ÚNICO de contacto (decisión DH MK-0, Ley 25.326): jamás PII de
// contacto; el mensaje ya es texto anti-PII de punta a punta. El sello
// comercio.relay_recibido vive SOLO en el libro contable (decisión DH
// 2026-11-07): NO entra a COMERCIO_SELLOS_HISTORIAL (F-3 queda en 8 sellos).

// Vacío honesto (null ≠ 0, R15). take 100 = recorte honesto declarado (MK-0 §2.5).
const mensajesDe = (comercioId: string) =>
  prisma.comercio_relay.findMany({
    where: { comercio_id: comercioId },
    orderBy: { created_at: 'asc' },
    take: 100,
    select: { id: true, mensaje: true, creado_por_hash: true, created_at: true },
  });

// GET /api/comercios/relay/mios — bandeja UNIFICADA del titular (decisión DH:
// ambas formas): los comercios que el usuario reclamó, con sus mensajes. Los
// textos se leen SOLO con la titularidad verificada (ADR-095 §7, reemplaza a
// #427): reclamar no prueba nada. Con el reclamo se ve cuántos esperan; con el
// reclamo rechazado, ni eso. 404 sin eco para restricted/fuera del ciclo
// público — la bandeja archivada no se publica.
router.get('/relay/mios', requireJwt, async (req: Request, res: Response) => {
  const usuario = res.locals.usuario as { id: string };
  try {
    const autor = seudonimo(usuario.id);
    const fichas = await prisma.comercio_ficha.findMany({
      where: { titularidad: { path: ['reclamado_por_hash'], equals: autor } },
      select: { activo_id: true, titularidad: true },
    });
    const bandejas: Array<Record<string, unknown>> = [];
    for (const ficha of fichas) {
      const activo = await prisma.activos.findUnique({
        where: { id: ficha.activo_id },
        select: { id: true, titulo: true, estado: true, visibilidad: true, nodo_key: true, subnodo_key: true },
      });
      // 404 sin eco (ADR-036): restricted o fuera del ciclo público no tienen
      // bandeja publicable — el titular ya no puede operar el canal público.
      if (!activo || activo.visibilidad === 'restricted' || !['propuesto', 'aprobado'].includes(activo.estado)) continue;
      const titularidad = (ficha.titularidad ?? {}) as { estado?: string };
      const mensajes = titularidad.estado === 'verificada' ? await mensajesDe(activo.id) : [];
      const enEspera =
        titularidad.estado === 'reclamada' ? await prisma.comercio_relay.count({ where: { comercio_id: activo.id } }) : 0;
      bandejas.push({
        comercio_id: activo.id,
        titulo: activo.titulo,
        nodo_key: activo.nodo_key,
        subnodo_key: activo.subnodo_key ?? null,
        titularidad_estado: titularidad.estado ?? null,
        mensajes,
        count: mensajes.length + enEspera,
      });
    }
    res.json({ success: true, data: bandejas, count: bandejas.length });
  } catch (err) {
    console.error('[comercios] bandeja unificada:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer la bandeja' });
  }
});

// POST /api/comercios/:id/relay — mensaje del canal único (requireJwt):
// 202 Accepted (asíncrono honesto: el envío no promete lectura). Compuerta de
// canal (decisión DH 2026-11-07): cursa con titularidad reclamada O verificada
// — sin titular reclamado el relay NO cursa (409): no existe canal alternativo
// con PII de reemplazo. 404 sin eco (ADR-036). Anti-PII ANTES de persistir
// (ADR-020 cond. 1). Idempotencia por hash → 200. Sello + rollback (R4/R15).
router.post('/:id/relay', requireJwt, async (req: Request, res: Response) => {
  const id = req.params.id;
  const usuario = res.locals.usuario as { id: string };

  let parsed: z.infer<typeof RelayMensajeSchema>;
  try {
    parsed = RelayMensajeSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII (ADR-020 cond. 1): sin eco del valor rechazado.
  const pii = detectaPII(parsed.mensaje);
  if (pii) {
    res.status(400).json({
      error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
    });
    return;
  }

  try {
    const activo = await prisma.activos.findUnique({ where: { id }, include: { comercio_ficha: true } });
    if (
      !activo ||
      !activo.comercio_ficha ||
      activo.visibilidad === 'restricted' ||
      !['propuesto', 'aprobado'].includes(activo.estado)
    ) {
      res.status(404).json({ success: false, error: 'comercio no encontrado' });
      return;
    }
    const titularidad = ((activo.comercio_ficha as ComercioFichaRow).titularidad ?? {}) as { estado?: string };
    if (titularidad.estado !== 'reclamada' && titularidad.estado !== 'verificada') {
      res.status(409).json({
        success: false,
        error: 'el comercio no tiene titular reclamado: no existe canal alternativo con PII de reemplazo',
      });
      return;
    }

    const autor = seudonimo(usuario.id);
    // WP-1.2: hash de contenido sin fecha (nucleo.hashContenido) con el mismo
    // texto que armaba la ruta.
    const hashRelay = hashContenido('relay|' + usuario.id + '|' + id + '|' + parsed.mensaje);

    // Relay y sello en la misma transacción (nucleo.registrar). Sello del
    // sistema sin PII (R4/R15): el texto vive en comercio_relay; el sello
    // lleva ids y códigos. Solo libro contable (decisión DH).
    const rRelay = await registrar({
      escribir: (tx) =>
        tx.comercio_relay.create({
          data: { comercio_id: id, mensaje: parsed.mensaje, creado_por_hash: autor, hash: hashRelay },
        }),
      sello: (relay) => ({
        tipo: 'comercio.relay_recibido',
        payload: {
          comercio_id: id,
          nodo_key: activo.nodo_key,
          subnodo_key: activo.subnodo_key ?? null,
          relay_id: relay.id,
          creado_por_hash: autor,
        },
      }),
    });
    if (rRelay.estado === 'duplicado') {
      // P2002 en comercio_relay.hash = reintento idempotente: 200, nunca
      // duplicado (la transacción se deshizo sola).
      res.status(200).json({ success: true, idempotente: true, data: { estado: 'aceptado' } });
      return;
    }
    res.status(202).json({ success: true, data: { relay_id: rRelay.fila.id, estado: 'aceptado' } });
  } catch (err) {
    console.error('[comercios] relay:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al enviar el relay' });
  }
});

// GET /api/comercios/:id/relay — bandeja del titular POR comercio: SOLO quien
// reclamó (reclamado_por_hash == seudonimo(usuario.id)) y ya fue verificado
// (ADR-095 §7). 403 sin eco del motivo (Ley 25.326: no se revela si existe
// titular ni quién).
router.get('/:id/relay', requireJwt, async (req: Request, res: Response) => {
  const id = req.params.id;
  const usuario = res.locals.usuario as { id: string };
  try {
    const activo = await prisma.activos.findUnique({ where: { id }, include: { comercio_ficha: true } });
    if (!activo || !activo.comercio_ficha) {
      res.status(404).json({ success: false, error: 'comercio no encontrado' });
      return;
    }
    const titularidad = ((activo.comercio_ficha as ComercioFichaRow).titularidad ?? {}) as {
      estado?: string;
      reclamado_por_hash?: string;
    };
    const esTitular =
      titularidad.estado === 'verificada' && titularidad.reclamado_por_hash === seudonimo(usuario.id);
    if (!esTitular) {
      res.status(403).json({ success: false, error: 'solo el titular puede leer la bandeja' });
      return;
    }
    const mensajes = await mensajesDe(id);
    res.json({ success: true, data: mensajes, count: mensajes.length });
  } catch (err) {
    console.error('[comercios] bandeja:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al leer la bandeja' });
  }
});

export default router;
