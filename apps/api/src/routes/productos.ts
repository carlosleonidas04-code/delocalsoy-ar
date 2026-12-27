import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { ProductoAltaSchema, ProductoEdicionSchema, ProductoEstadoCambioSchema, ProductoFiltroSchema, TAXONOMIA_CANONICA_DELOCALSOY, TAXONOMIA_DIRECTORIO_CANONICA } from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { loQueNoSeGuarda, loQueNoSeManda, porQueEspera, type Freno } from '../lib/controlOferta.js';
import { perdioLaCarrera, responderQueCambio, yaCambio } from '../lib/decision.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 5 · Economía y Decisión,
// ADR-094 D-AR-3): la función local de sello, la de seudónimo y los
// createHash sueltos pasan a nucleo/ (§3 de la especificación).
// registrar() escribe la fila y el sello en la MISMA transacción: sin
// sello no hay escritura acreditada y sin escritura no hay sello
// huérfano (R4/R15) — el deshacer a mano de este archivo se retira.
import { seCorrigio } from '../lib/avisosDeContenido.js';
import { cambioParaGuardar, frenoAbierto, paraEscribir, turnoDeLaOferta, type CambioDeOferta } from '../lib/frenosDeOfertas.js';
import { Rechazo, registrar, seudonimo } from '../nucleo/index.js';
import { frenoPuesto } from '../lib/frenosDePedidos.js';
import { esTitular } from '../lib/titular.js';
import { sinAutor } from '../lib/fila-publica.js';

/**
 * Dominio producción y turismo — NODO-VIG VIG-005 (NVIG-R7 #174, épica #167).
 *
 * "Producción visible, turista informado": catálogo de productos del
 * territorio (1:N con activos — Opción A ratificada por la DH 2026-10-14,
 * traza #174 comment 6160361362) y operativa del activo (1:1: horario,
 * temporada, capacidad, seguridad y habilitación). La semilla siembra 0
 * productos: solo se publica lo verificado (la producción por distrito queda
 * como vacío declarado).
 *
 * Alta ciudadana autenticada con moderación: el producto nace 'propuesto'
 * (la propuesta es registro comunitario, nunca publicada como verificado);
 * 'aprobado' lo publica la moderación (moderador|admin) y 'archivado' retira
 * del catálogo vivo sin borrar la historia — el sello producto.estado_cambiado
 * queda como única acreditación (events_raw, R4/R15). Autor = pseudónimo
 * sha256(usuario_id) truncado — sin PII (Ley 25.326, ADR-027).
 *
 * ADR-036: la visibilidad 'restricted' queda excluida de toda lectura pública,
 * sin excepción ratificada (traza #174): ni el catálogo ni la operativa
 * confirman su existencia — 404 sin eco. capacity_status 'unknown' se publica
 * tal cual (R15): nunca se inventa un aforo que las fuentes no verifican.
 */
const router: Router = Router();

// GET /api/activos/:id/productos — catálogo del activo (público anónimo).
// Visible: propuesto|aprobado (la propuesta es registro comunitario);
// rechazado|archivado nunca se publican. En un comercio, solo lo aprobado: una
// oferta que espera revisión todavía no se lee (5.13, §2).
router.get('/activos/:id/productos', async (req: Request, res: Response) => {
  try {
    const activo = await prisma.activos.findUnique({
      where: { id: req.params.id },
      include: { comercio_ficha: { select: { activo_id: true } } },
    });
    if (activo === null || activo.visibilidad === 'restricted') {
      // ADR-036 sin excepción ratificada: restricted ni siquiera confirma
      // existencia — 404 sin eco.
      res.status(404).json({ success: false, error: 'activo no encontrado' });
      return;
    }
    const productos = await prisma.productos.findMany({
      where: { activo_id: activo.id, estado: { in: activo.comercio_ficha === null ? ['propuesto', 'aprobado'] : ['aprobado'] } },
      orderBy: { created_at: 'desc' },
    });
    res.json({ success: true, data: productos.map(sinAutor), count: productos.length });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[productos] listar:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener los productos' });
  }
});

// POST /api/activos/:id/productos — alta ciudadana (requireJwt): nace
// 'propuesto' — nunca 'aprobado' por autodeclaración (moderación primero).
router.post('/activos/:id/productos', requireJwt, async (req: Request, res: Response) => {
  const activoId = req.params.id;

  let parsed: z.infer<typeof ProductoAltaSchema>;
  try {
    parsed = ProductoAltaSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII (ADR-020 cond. 1, Ley 25.326): sobre el nombre y la categoría
  // ANTES de persistir; rechazo genérico, sin eco del valor.
  const contenido = JSON.stringify({ nombre: parsed.nombre, categoria: parsed.categoria ?? null });
  const pii = detectaPII(contenido);
  if (pii) {
    res.status(400).json({
      error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
    });
    return;
  }

  const usuario = res.locals.usuario as { id: string };
  const autor = seudonimo(usuario.id);

  try {
    const activo = await prisma.activos.findUnique({
      where: { id: activoId },
      include: { comercio_ficha: { select: { activo_id: true } } },
    });
    if (activo === null || activo.visibilidad === 'restricted') {
      res.status(404).json({ success: false, error: 'activo no encontrado' });
      return;
    }
    // 5.13: lo que no se guarda, y por qué tiene que mirarla una persona.
    const esComercio = activo.comercio_ficha !== null;
    let freno: Freno | null = null;
    if (esComercio) {
      if (noSeGuarda(res, [parsed.nombre, parsed.categoria, parsed.slug.replace(/-/g, ' ')])) return;
      const deTitular = await esTitular(usuario.id, activo.id);
      // Se le dice solo a quien es titular: la de otra persona espera, como siempre.
      if (deTitular && (await frenoPuesto(prisma, activo.id)) !== null) {
        res.status(409).json({ success: false, codigo: 'comercio_frenado', error: 'tu comercio está frenado: no puede publicar' });
        return;
      }
      freno = porQueEspera({ nombre: parsed.nombre, categoria: parsed.categoria ?? null }, !deTitular);
    }

    // WP-1.3: fila y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay propuesta acreditada y sin propuesta no hay sello huérfano
    // (R4/R15) — el deshacer manual se retira. Sello del sistema:
    // 'producto.propuesto' sin PII — el payload lleva ids, claves
    // territoriales y estados; el texto vive solo en la tabla productos.
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.productos.create({
          data: {
            activo_id: activo.id,
            slug: parsed.slug,
            nombre: parsed.nombre,
            categoria: parsed.categoria ?? undefined,
            // [] = sin_dato honesto (R15): la temporada se declara, no se deduce.
            temporada_meses: parsed.temporada_meses ?? [],
            estado: 'propuesto',
            procedencia: parsed.procedencia ?? undefined, // ADR-035: opcional para el ciudadano
            created_by_hash: autor,
            ...(freno === null ? {} : { frenos: { create: freno } }),
          },
        });
        return fila;
      },
      sello: (fila) => ({
        tipo: 'producto.propuesto',
        payload: {
          producto_id: fila.id,
          activo_id: activo.id,
          // El de un comercio dice el nombre, y el libro es público: espera a que se vea.
          slug: esComercio ? null : fila.slug,
          nodo_key: activo.nodo_key,
          subnodo_key: activo.subnodo_key ?? null,
          estado: fila.estado,
          created_by_hash: autor,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // Slug duplicado en el activo (@@unique([activo_id, slug])) — el P2002
      // de la fila o del sello es el reintento idempotente (decisión
      // A3/A4): mismo 409 de siempre.
      res.status(409).json({ success: false, error: 'ya existe un producto con ese slug en el activo' });
      return;
    }
    const producto = r.fila;

    res.status(201).json({ success: true, data: producto, ...(freno === null ? {} : { freno }) });
  } catch (err) {
    console.error('[productos] crear:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al crear el producto' });
  }
});

// PATCH /api/productos/:productoId/estado — moderación (moderador|admin):
// aprobado | rechazado | archivado. VIG-005: 'aprobado' hace al producto
// visible en ?producto= y ?mes= del mapa — sin sello no hay transición.
router.patch('/productos/:productoId/estado', requireJwt, requireRole('moderador', 'admin'), async (req: Request, res: Response) => {
  const productoId = req.params.productoId;

  let parsed: z.infer<typeof ProductoEstadoCambioSchema>;
  try {
    parsed = ProductoEstadoCambioSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII sobre el motivo (ADR-020 cond. 1): mismo criterio que activos.
  if (parsed.motivo != null) {
    const pii = detectaPII(parsed.motivo);
    if (pii) {
      res.status(400).json({
        error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
      });
      return;
    }
  }

  try {
    const producto = await prisma.productos.findUnique({ where: { id: productoId } });
    if (producto === null) {
      res.status(404).json({ success: false, error: 'producto no encontrado' });
      return;
    }
    // H8 (MARKET-CAP MK-3a #426): el activo declara el territorio del sello —
    // sin nodo_key el consumer vig003-kpi descarta la entrada y la aprobación
    // de un producto no dispara el recompute del nodo.
    const activoDelProducto = await prisma.activos.findUnique({
      where: { id: producto.activo_id },
      include: { comercio_ficha: { select: { activo_id: true } } },
    });
    if (activoDelProducto === null) {
      res.status(404).json({ success: false, error: 'producto no encontrado' });
      return;
    }
    if (producto.estado === parsed.estado) {
      res.status(409).json({ success: false, error: "el producto ya está en estado '" + parsed.estado + "'" });
      return;
    }

    if (yaCambio(res, parsed.desde, producto.estado)) return;
    // En un comercio, acá se decide solo la que espera y el control no frenó. Lo demás
    // guarda qué decidió la moderación, y va por «Ofertas frenadas» (5.13).
    const esComercio = activoDelProducto.comercio_ficha !== null;
    if (esComercio && (producto.estado !== 'propuesto' || (await frenoAbierto(prisma, productoId)) !== null)) {
      res.status(409).json({ success: false, codigo: 'ofertas_frenadas', error: 'esta oferta se decide en «Ofertas frenadas»' });
      return;
    }

    const quien = (res.locals.usuario as { id: string }).id;
    if (esComercio && (await esTitular(quien, producto.activo_id))) {
      res.status(403).json({ success: false, error: 'es de tu comercio: la tiene que mirar otra persona' });
      return;
    }
    const motivo = parsed.motivo ?? null;
    const que = esComercio && motivo !== null ? loQueNoSeManda(motivo) : null;
    if (que !== null) {
      res.status(400).json({ success: false, codigo: 'texto', error: 'el motivo tiene ' + que + ': escribilo sin eso' });
      return;
    }
    // Nunca se vio: por qué no sale lo lee solo el comercio, y no va al libro.
    const soloDelComercio = esComercio && parsed.estado !== 'aprobado';

    const moderadorHash = seudonimo(quien);
    // WP-1.3: transición y sello 'producto.estado_cambiado' en la misma
    // transacción (nucleo.registrar): sin sello no hay transición
    // acreditada y sin transición no hay sello huérfano (R4/R15) — el
    // revert manual se retira (update devuelve la fila actualizada). El
    // payload es NO-PII por construcción.
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDeLaOferta(tx, productoId);
        if (esComercio && (await frenoAbierto(tx, productoId)) !== null) throw new Rechazo(409, 'la oferta cambió mientras se decidía');
        const actualizado = await tx.productos.update({
          where: { id: productoId, estado: producto.estado },
          data: { estado: parsed.estado },
        });
        if (soloDelComercio) {
          await tx.oferta_frenos.create({
            data: { producto_id: productoId, causa: 'moderacion', estado: 'no_se_publica', motivo, decidido_por: quien, decidido_en: new Date() },
          });
        }
        return actualizado;
      },
      sello: () => ({
        tipo: 'producto.estado_cambiado',
        payload: {
          producto_id: productoId,
          activo_id: producto.activo_id,
          slug: esComercio ? null : producto.slug,
          // H8 (MK-3a #426): corrección aditiva del disparo — el sello declara
          // el territorio (mismo patrón que producto.propuesto).
          nodo_key: activoDelProducto.nodo_key,
          subnodo_key: activoDelProducto.subnodo_key ?? null,
          estado: parsed.estado,
          motivo: soloDelComercio ? null : motivo,
          moderador_hash: moderadorHash,
        },
      }),
    });
    if (r.estado === 'duplicado') {
      // La transición no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1)
      // — mismo 500 del catch externo, con la transacción deshecha.
      console.error('[productos] cambiar estado: P2002 inesperado en la transacción');
      res.status(500).json({ success: false, error: 'fallo al cambiar el estado' });
      return;
    }
    const actualizado = r.fila;

    res.json({ success: true, data: actualizado });
  } catch (err) {
    if (err instanceof Rechazo) {
      responderQueCambio(res);
      return;
    }
    if (perdioLaCarrera(res, err)) return;
    console.error('[productos] cambiar estado:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al cambiar el estado' });
  }
});


// ─── MARKET-CAP MK-3b (#426, sub-épica #152): ofertas del Mercado ───
// Decisiones ratificadas por la DH 2026-11-07: catálogo público de ofertas
// dentro de MK-3b mismo PR; faceta subnodo junto a las existentes; q = LIKE
// simple por nombre. PATCH de oferta: titular verificado del comercio padre
// o moderador|admin (patrón PATCH habilitación MK-2 #254).

/** 400 si el texto trae un dato, un enlace o una cuenta. Dice qué es, sin repetirlo. */
function noSeGuarda(res: Response, textos: Array<string | null | undefined>): boolean {
  const que = loQueNoSeGuarda(textos);
  if (que === null) return false;
  res.status(400).json({ success: false, codigo: 'texto', error: 'no se guardó: el texto tiene ' + que + '. Sacalo y probá de nuevo' });
  return true;
}

// Resolución de rubro por CÓDIGO (verbatim comercios.ts #248): canon de 11
// ratificado primero, legados cat-* después; código desconocido => label null
// honesto (R15) — la API nunca inventa una etiqueta de rubro.
function resolverRubro(rubroId: string): { id: string; rama: string | null; label: string | null } {
  const canon = TAXONOMIA_DIRECTORIO_CANONICA.find((c) => c.code === rubroId);
  if (canon) return { id: rubroId, rama: null, label: canon.name };
  const legada = TAXONOMIA_CANONICA_DELOCALSOY.find((c) => c.idCategoria === rubroId);
  if (legada) return { id: rubroId, rama: legada.rama, label: legada.nombre };
  return { id: rubroId, rama: null, label: null };
}

// Fila explícita (lección #151 TS7006): @delocalsoy/db exporta el cliente sin
// los tipos generados — la forma del producto con su comercio padre se
// declara explícitamente aquí.
interface ProductoConPadre {
  id: string;
  activo_id: string;
  slug: string;
  nombre: string;
  categoria: string | null;
  temporada_meses: unknown;
  estado: string;
  precio_centavos: number | null;
  vigencia_desde: Date | null;
  vigencia_hasta: Date | null;
  created_at: Date;
  activo: {
    id: string;
    titulo: string;
    estado: string;
    nodo_key: string;
    subnodo_key: string | null;
    visibilidad: string;
    comercio_ficha: {
      rubro_id: string;
      rubro_rama: string | null;
      habilitacion: Record<string, unknown>;
      titularidad: Record<string, unknown>;
    } | null;
  };
}

// Estado de vigencia DERIVADO en lectura (RFC-027: caducidad declarada, no
// silenciosa): sin ventana = 'sin_vigencia' (siempre visible, null honesto,
// R15); ventana futura = 'programada'; ventana vencida = 'vencida' — la
// oferta vencida SIGUE publicada con su estado derivado, jamás desaparece.
function estadoVigencia(
  desde: Date | null,
  hasta: Date | null
): 'sin_vigencia' | 'programada' | 'vigente' | 'vencida' {
  if (desde === null && hasta === null) return 'sin_vigencia';
  const ahora = Date.now();
  if (desde !== null && desde.getTime() > ahora) return 'programada';
  if (hasta !== null && hasta.getTime() < ahora) return 'vencida';
  return 'vigente';
}

// Oferta pública (MK-3b): producto + resumen del comercio padre. Sin PII por
// construcción (v1 sin datos de contacto — decisión DH: relay MK-4). El
// estado de vigencia se deriva en la lectura; el precio viaja en centavos
// AR enteros, jamás formateado como float.
function ofertaPublica(p: ProductoConPadre) {
  return {
    id: p.id,
    activo_id: p.activo_id,
    slug: p.slug,
    nombre: p.nombre,
    categoria: p.categoria,
    temporada_meses: p.temporada_meses,
    estado: p.estado,
    precio_centavos: p.precio_centavos,
    vigencia_desde: p.vigencia_desde === null ? null : p.vigencia_desde.toISOString().slice(0, 10),
    vigencia_hasta: p.vigencia_hasta === null ? null : p.vigencia_hasta.toISOString().slice(0, 10),
    estado_vigencia: estadoVigencia(p.vigencia_desde, p.vigencia_hasta),
    comercio: {
      id: p.activo.id,
      titulo: p.activo.titulo,
      nodo_key: p.activo.nodo_key,
      subnodo_key: p.activo.subnodo_key,
      rubro: p.activo.comercio_ficha === null ? null : resolverRubro(p.activo.comercio_ficha.rubro_id),
    },
  };
}

// GET /api/productos — catálogo público de ofertas (MK-3b, decisión DH
// 2026-11-07): el vecino que busca un producto específico aterriza acá.
// DOBLE compuerta (ADR-036/R15): SOLO producto aprobado cuyo comercio padre
// (activo con comercio_ficha) está aprobado y público — propuesto, rechazado,
// archivado o restricted jamás salen. Los productos de activos NO comerciales
// (patrimonio, producción) siguen en GET /api/activos/:id/productos (VIG-005):
// esta superficie es la del Mercado de Proximidad. Filtros ?nodo ?subnodo
// ?rubro (por CÓDIGO) ?precio_max ?vigente ?q (LIKE simple por nombre);
// take 100: paginación v1 declarada (MK-0 §2.5). Público anónimo, sin PII.
router.get('/productos', async (req: Request, res: Response) => {
  try {
    const parsedFiltros = ProductoFiltroSchema.safeParse(req.query);
    if (!parsedFiltros.success) {
      res.status(400).json({ success: false, error: 'filtros inválidos', details: parsedFiltros.error.issues });
      return;
    }
    const f = parsedFiltros.data;
    const ahora = new Date();
    // Filtro del comercio padre: aprobado + público (ADR-036) + CON ficha de
    // mercado (la oferta del Mercado pertenece a un comercio) + facetas.
    const filtroActivo: Record<string, unknown> = {
      estado: 'aprobado',
      visibilidad: 'public',
      NOT: [{ comercio_ficha: null }],
      ...(f.nodo !== undefined ? { nodo_key: f.nodo } : {}),
      ...(f.subnodo !== undefined ? { subnodo_key: f.subnodo } : {}),
      ...(f.rubro !== undefined ? { comercio_ficha: { rubro_id: f.rubro } } : {}),
    };
    const where: Record<string, unknown> = {
      estado: 'aprobado',
      activo: filtroActivo,
      ...(f.q !== undefined ? { nombre: { contains: f.q, mode: 'insensitive' } } : {}),
      ...(f.precio_max !== undefined ? { precio_centavos: { lte: f.precio_max } } : {}),
    };
    if (f.vigente === 'true') {
      // vigente = visible HOY: excluye SOLO la ventana vencida (RFC-027) —
      // la programada y la sin vigencia siguen (null ≠ vencida, R15).
      where.OR = [{ vigencia_hasta: null }, { vigencia_hasta: { gte: ahora } }];
    }
    const productos = await prisma.productos.findMany({
      where: where as never,
      include: { activo: { include: { comercio_ficha: true } } },
      orderBy: { created_at: 'desc' },
      take: 100,
    });
    const data = (productos as unknown as ProductoConPadre[]).map(ofertaPublica);
    res.json({ success: true, data, count: data.length });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[productos] catálogo de ofertas:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener el catálogo de ofertas' });
  }
});

const CAMPOS_DE_OFERTA = ['nombre', 'categoria', 'temporada_meses', 'precio_centavos', 'vigencia_desde', 'vigencia_hasta'] as const;

// GET /api/productos/:productoId — ficha pública de la oferta (MK-3b): el
// «producto específico buscado». 404 honesto y SIN eco (R15/ADR-036):
// inexistente, propuesto, archivado, commerce padre no aprobado/púbico o
// producto de activo sin ficha de mercado son indistinguibles desde afuera.
router.get('/productos/:productoId', async (req: Request, res: Response) => {
  const productoId = req.params.productoId;
  try {
    const producto = await prisma.productos.findUnique({
      where: { id: productoId },
      include: { activo: { include: { comercio_ficha: true } } },
    });
    const p = producto as unknown as ProductoConPadre | null;
    if (
      p === null ||
      p.estado !== 'aprobado' ||
      p.activo.estado !== 'aprobado' ||
      p.activo.visibilidad !== 'public' ||
      p.activo.comercio_ficha === null
    ) {
      res.status(404).json({ success: false, error: 'producto no encontrado' });
      return;
    }
    res.json({ success: true, data: ofertaPublica(p) });
  } catch (err) {
    console.error('[productos] ficha de oferta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener la oferta' });
  }
});

// PATCH /api/productos/:productoId — edición de la oferta (MK-3b): titular
// verificado del comercio padre o moderador|admin — la API es la compuerta
// (403 real sin eco, Ley 25.326). Para productos de activos SIN ficha de
// mercado no existe titular: solo moderación puede editarlos (frontera
// declarada, R15 — no se inventa un titular que no existe). Justificación
// pública >=10 con anti-PII (ADR-038, ADR-020 cond. 1); precio en centavos
// AR ENTEROS jamás float (MK-3 D2); sello producto.atributos_editados en la
// MISMA transacción (WP-1.3): sin sello no hay edición acreditada.
router.patch('/productos/:productoId', requireJwt, async (req: Request, res: Response) => {
  const productoId = req.params.productoId;
  const usuario = res.locals.usuario as { id: string; rol: string };

  let parsed: z.infer<typeof ProductoEdicionSchema>;
  try {
    parsed = ProductoEdicionSchema.parse(req.body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  // Anti-PII sobre el nombre y la justificación ANTES de persistir (ADR-020
  // cond. 1); rechazo genérico, sin eco del valor.
  const contenido = JSON.stringify({ nombre: parsed.nombre ?? null, justificacion: parsed.justificacion });
  const pii = detectaPII(contenido);
  if (pii) {
    res.status(400).json({
      error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326',
    });
    return;
  }

  try {
    const producto = await prisma.productos.findUnique({
      where: { id: productoId },
      include: { activo: { include: { comercio_ficha: true } } },
    });
    if (producto === null) {
      res.status(404).json({ success: false, error: 'producto no encontrado' });
      return;
    }
    const activo = (producto as unknown as { activo: ProductoConPadre['activo'] }).activo;
    const esModeracion = usuario.rol === 'moderador' || usuario.rol === 'admin';
    if (!esModeracion && !(await esTitular(usuario.id, producto.activo_id))) {
      res.status(403).json({ success: false, error: 'solo el titular verificado del comercio o moderación puede editar la oferta' });
      return;
    }

    // Edición PARCIAL: solo los campos presentes viajan; null limpia el campo
    // declarado (sin precio / sin ventana de vigencia — R15).
    const { justificacion, ...pedido } = parsed;
    const cambio: CambioDeOferta = Object.fromEntries(Object.entries(pedido).filter(([, v]) => v !== undefined));
    const campos = CAMPOS_DE_OFERTA.filter((c) => cambio[c] !== undefined);
    const esComercio = activo.comercio_ficha !== null;
    if (esComercio && noSeGuarda(res, [parsed.nombre, parsed.categoria, parsed.justificacion])) return;
    const deTitular = esComercio && (await esTitular(usuario.id, producto.activo_id));
    // Qué encontró el control, y si la versión de antes sigue a la vista.
    const control: { freno: Freno | null; espera: boolean } = { freno: null, espera: false };

    // WP-1.3: edición y sello en la misma transacción (nucleo.registrar): sin
    // sello no hay edición acreditada (R4/R15). El payload es NO-PII por
    // construcción.
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDeLaOferta(tx, productoId);
        const antes = await tx.productos.findUniqueOrThrow({ where: { id: productoId } });
        const escribir = async (c: CambioDeOferta) => {
          const otroTexto = (c.nombre ?? antes.nombre) !== antes.nombre || (c.categoria ?? antes.categoria) !== antes.categoria;
          if (otroTexto) await seCorrigio(tx, productoId);
          return tx.productos.update({ where: { id: productoId }, data: paraEscribir(c) });
        };
        // Lo que ya no se ve ni espera vuelve a pasar por el control al publicarse otra vez (5.8).
        if (!esComercio || !['aprobado', 'propuesto'].includes(antes.estado)) return escribir(cambio);

        const abierto = await frenoAbierto(tx, productoId);
        const seVe = antes.estado === 'aprobado';
        const pendiente = seVe ? (abierto?.cambio ?? {}) : {};
        if (seVe && cambio.nombre === undefined && cambio.categoria === undefined) {
          // El texto no cambia: no hay nada que mirar. Si otro cambio espera, estos campos ya no van con él.
          if (abierto !== null) {
            const queda = Object.fromEntries(Object.entries(pendiente).filter(([c]) => cambio[c as keyof CambioDeOferta] === undefined));
            await tx.oferta_frenos.update({ where: { id: abierto.id }, data: { cambio: cambioParaGuardar(queda) } });
          }
          return escribir(cambio);
        }

        const junto = { ...pendiente, ...cambio };
        const texto = { nombre: junto.nombre ?? antes.nombre, categoria: junto.categoria ?? antes.categoria };
        const elMismo = seVe && texto.nombre === antes.nombre && texto.categoria === antes.categoria;
        // Que la cargó otra persona se resuelve cuando la edita el titular.
        // Con el comercio frenado, cambiarle el nombre a una que se ve sería publicar otra.
        const frenado = !elMismo && seVe && deTitular && (await frenoPuesto(tx, producto.activo_id)) !== null;
        const freno: Freno | null = elMismo
          ? null
          : (porQueEspera(texto, abierto?.causa === 'otra_persona' && !deTitular) ?? (frenado ? { causa: 'comercio_frenado', palabra: null } : null));
        if (freno === null) {
          if (abierto !== null) await tx.oferta_frenos.update({ where: { id: abierto.id }, data: { estado: 'corregida', decidido_en: new Date() } });
          return escribir(junto);
        }
        control.freno = freno;
        control.espera = seVe;
        const fila = { ...freno, cambio: cambioParaGuardar(seVe ? junto : null), estado: 'espera', motivo: null, decidido_por: null, decidido_en: null };
        if (abierto === null) await tx.oferta_frenos.create({ data: { ...fila, producto_id: productoId } });
        else await tx.oferta_frenos.update({ where: { id: abierto.id }, data: fila });
        // Si ya se ve, sigue como estaba: el cambio se aplica al aprobarse.
        return seVe ? antes : escribir(cambio);
      },
      sello: () =>
        control.espera
          ? { tipo: 'producto.frenado', payload: { producto_id: productoId, activo_id: producto.activo_id, causa: control.freno?.causa, accion: 'espera' } }
          : {
              tipo: 'producto.atributos_editados',
              payload: {
                producto_id: productoId,
                activo_id: producto.activo_id,
                slug: esComercio ? null : producto.slug,
                // H8 (MK-3a #426): el sello declara el territorio — mismo patrón que
                // producto.estado_cambiado / producto.propuesto.
                nodo_key: activo.nodo_key,
                subnodo_key: activo.subnodo_key ?? null,
                campos_editados: campos,
                justificacion,
                actualizado_por_hash: seudonimo(usuario.id),
              },
            },
    });
    if (r.estado === 'duplicado') {
      // La edición no declara hash propio: un P2002 acá es un error de
      // base, no un reintento idempotente (patrón patrimonio del lote 1)
      // — mismo 500 del catch externo, con la transacción deshecha.
      console.error('[productos] editar oferta: P2002 inesperado en la transacción');
      res.status(500).json({ success: false, error: 'fallo al editar la oferta' });
      return;
    }
    const actualizado = r.fila;
    res.json({ success: true, data: actualizado, campos_editados: control.espera ? [] : campos, ...(control.freno === null ? {} : { freno: control.freno }) });
  } catch (err) {
    console.error('[productos] editar oferta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al editar la oferta' });
  }
});

// GET /api/operativa/:activoId — operativa del activo (público anónimo):
// horario, temporada, capacidad, seguridad y habilitación honesta.
// capacity_status 'unknown' (R15) se publica tal cual — el turista informado
// decide con el dato real, no con un aforo inventado.
router.get('/operativa/:activoId', async (req: Request, res: Response) => {
  try {
    const activo = await prisma.activos.findUnique({ where: { id: req.params.activoId } });
    if (activo === null || activo.visibilidad === 'restricted') {
      res.status(404).json({ success: false, error: 'activo no encontrado' });
      return;
    }
    const operativa = await prisma.activos_operativa.findUnique({ where: { activo_id: activo.id } });
    if (operativa === null) {
      res.status(404).json({ success: false, error: 'el activo no tiene operativa publicada' });
      return;
    }
    res.json({
      success: true,
      data: {
        activo_id: activo.id,
        titulo: activo.titulo,
        tipo: activo.tipo,
        nodo_key: activo.nodo_key,
        subnodo_key: activo.subnodo_key,
        horario: operativa.horario,
        temporada_meses: operativa.temporada_meses,
        capacity_status: operativa.capacity_status,
        capacidad_plazas: operativa.capacidad_plazas,
        seguridad: operativa.seguridad,
        habilitacion: operativa.habilitacion,
        procedencia: operativa.procedencia,
      },
    });
  } catch (err) {
    console.error('[operativa] ficha:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener la operativa' });
  }
});

export default router;
