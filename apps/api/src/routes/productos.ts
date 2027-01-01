import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { CAMPOS_DEL_TITULAR, ProductoAltaSchema, ProductoEdicionSchema, ProductoEstadoCambioSchema, ProductoFiltroSchema } from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { loQueNoSeGuarda, loQueNoSeManda, porQueEspera, type Freno } from '../lib/controlOferta.js';
import { exigirHabilitacion, respondioSinHabilitacion } from '../lib/comidaHabilitada.js';
import { perdioLaCarrera, responderQueCambio, yaCambio } from '../lib/decision.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 5 · Economía y Decisión,
// ADR-094 D-AR-3): la función local de sello, la de seudónimo y los
// createHash sueltos pasan a nucleo/ (§3 de la especificación).
// registrar() escribe la fila y el sello en la MISMA transacción: sin
// sello no hay escritura acreditada y sin escritura no hay sello
// huérfano (R4/R15) — el deshacer a mano de este archivo se retira.
import { seCorrigio } from '../lib/avisosDeContenido.js';
import { cambioParaGuardar, frenoAbierto, paraEscribir, turnoDeLaOferta, type CambioDeOferta } from '../lib/frenosDeOfertas.js';
import { tieneTitular } from '../lib/ofertasDelTitular.js';
import { leerUltima } from '../lib/marca.js';
import { ofertaPorId, ofertasALaVista, ofertasDelComercio } from '../lib/ofertasPublicas.js';
import { Rechazo, registrar, seudonimo } from '../nucleo/index.js';
import { esTitular } from '../lib/titular.js';
import { sinAutor } from '../lib/fila-publica.js';
import { altaDelTitular, edicionDelTitular } from './ofertasDelTitular.js';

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
    if (activo.comercio_ficha !== null) {
      const ofertas = await ofertasDelComercio(activo.id);
      res.json({ success: true, data: ofertas, count: ofertas.length });
      return;
    }
    const productos = await prisma.productos.findMany({
      where: { activo_id: activo.id, estado: { in: ['propuesto', 'aprobado'] } },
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
// 'propuesto' — nunca 'aprobado' por autodeclaración (moderación primero). Quién
// es titular lo dice la base, no el pedido: la suya sale en el momento (5.8).
router.post('/activos/:id/productos', requireJwt, async (req: Request, res: Response) => {
  const activoId = req.params.id;
  const usuario = res.locals.usuario as { id: string };
  try {
    if (await esTitular(usuario.id, activoId)) {
      const suyo = await prisma.activos.findUnique({ where: { id: activoId }, select: { id: true, nodo_key: true, subnodo_key: true } });
      if (suyo !== null) return await altaDelTitular(req, res, suyo);
    }
  } catch (err) {
    console.error('[productos] crear:', err instanceof Error ? err.name : 'error');
    res.status(500).json({ success: false, error: 'fallo al crear el producto' });
    return;
  }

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
  const { slug } = parsed;
  if (slug === undefined) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: [{ path: ['slug'], message: 'falta el slug' }] });
    return;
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
      if (noSeGuarda(res, [parsed.nombre, parsed.categoria, parsed.slug?.replace(/-/g, ' ')])) return;
      freno = porQueEspera({ nombre: parsed.nombre, categoria: parsed.categoria ?? null }, true);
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
            slug,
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
        if (esComercio && parsed.estado === 'aprobado') await exigirHabilitacion(tx, producto.activo_id, producto.tipo);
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
    if (respondioSinHabilitacion(res, err)) return;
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

// GET /api/productos — catálogo público de ofertas (MK-3b, decisión DH
// 2026-11-07): el vecino que busca un producto específico aterriza acá.
// DOBLE compuerta (ADR-036/R15): SOLO producto aprobado cuyo comercio padre
// (activo con comercio_ficha) está aprobado y público — propuesto, rechazado,
// archivado o restricted jamás salen. Los productos de activos NO comerciales
// (patrimonio, producción) siguen en GET /api/activos/:id/productos (VIG-005):
// esta superficie es la del Mercado de Proximidad. Filtros ?nodo ?subnodo
// ?rubro (por CÓDIGO) ?precio_max ?vigente ?q (LIKE simple por nombre);
// de a 100, con `siguiente` para pedir las que siguen (5.10). Público anónimo, sin PII.
// Lo que terminó no sale, con o sin ?vigente (5.8, §4): se lee por su enlace.
router.get('/productos', async (req: Request, res: Response) => {
  try {
    const parsedFiltros = ProductoFiltroSchema.safeParse(req.query);
    if (!parsedFiltros.success) {
      res.status(400).json({ success: false, error: 'filtros inválidos', details: parsedFiltros.error.issues });
      return;
    }
    const f = parsedFiltros.data;
    const desde = f.seguir === undefined ? undefined : leerUltima(f.seguir);
    if (desde === null) {
      res.status(400).json({ success: false, error: 'esa página no existe: empezá de nuevo' });
      return;
    }
    const { filas: data, siguiente } = await ofertasALaVista({ ...f, desde });
    res.json({ success: true, data, count: data.length, siguiente });
  } catch (err) {
    // AUD-06 (#100): el detalle queda en stdout del servidor, nunca en la respuesta.
    console.error('[productos] catálogo de ofertas:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener el catálogo de ofertas' });
  }
});

// GET /api/productos/:productoId — ficha pública de la oferta (MK-3b): el
// «producto específico buscado». 404 honesto y SIN eco (R15/ADR-036):
// inexistente, propuesto, archivado, commerce padre no aprobado/púbico o
// producto de activo sin ficha de mercado son indistinguibles desde afuera.
router.get('/productos/:productoId', async (req: Request, res: Response) => {
  const productoId = req.params.productoId;
  try {
    const oferta = await ofertaPorId(productoId);
    if (oferta === null) {
      res.status(404).json({ success: false, error: 'producto no encontrado' });
      return;
    }
    res.json({ success: true, data: oferta });
  } catch (err) {
    console.error('[productos] ficha de oferta:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener la oferta' });
  }
});

// PATCH /api/productos/:productoId — edición de la oferta. El titular cambia la
// suya sin explicar por qué (5.8, D-MA-1). La moderación no edita lo que publicó un
// comercio con titular, porque lo publicado lo obliga a él (ley 24.240, art. 8):
// pide un cambio, pausa o saca. Sí corrige lo que cargó otra persona y los
// productos que no son de un comercio, con justificación pública de 10 letras
// (ADR-038) y su sello en la misma transacción (WP-1.3).
router.patch('/productos/:productoId', requireJwt, async (req: Request, res: Response) => {
  const productoId = req.params.productoId;
  const usuario = res.locals.usuario as { id: string; rol: string };
  try {
    const producto = await prisma.productos.findUnique({
      where: { id: productoId },
      include: { activo: { include: { comercio_ficha: { select: { activo_id: true } } } } },
    });
    if (producto === null) {
      res.status(404).json({ success: false, error: 'producto no encontrado' });
      return;
    }
    const activo = producto.activo as { id: string; nodo_key: string; subnodo_key: string | null; comercio_ficha: object | null };
    const esComercio = activo.comercio_ficha !== null;
    if (esComercio && (await esTitular(usuario.id, activo.id))) return await edicionDelTitular(req, res, activo);
    const modera = usuario.rol === 'moderador' || usuario.rol === 'admin';
    if (!modera || (esComercio && (producto.tipo !== null || (await tieneTitular(activo.id))))) {
      res.status(403).json({ success: false, error: 'solo el titular del comercio puede cambiar esta oferta' });
      return;
    }

    const leido = ProductoEdicionSchema.safeParse(req.body);
    if (!leido.success) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: leido.error.issues });
      return;
    }
    const { justificacion, version: _version, ...pedido } = leido.data;
    const ajeno = Object.keys(pedido).find((c) => c in CAMPOS_DEL_TITULAR);
    if (justificacion === undefined || ajeno !== undefined) {
      const [campo, message] = ajeno === undefined ? ['justificacion', 'el cambio exige una justificación pública'] : [ajeno, 'esto lo completa quien es titular'];
      res.status(400).json({ success: false, error: 'datos inválidos', details: [{ path: [campo], message }] });
      return;
    }
    // Sobre el nombre y la justificación, antes de guardar y sin repetir el valor (ADR-020 cond. 1).
    const pii = detectaPII(JSON.stringify({ nombre: pedido.nombre ?? null, justificacion }));
    if (pii) {
      res.status(400).json({ error: 'payload rechazado: contiene datos personales identificables (' + pii + ') — ADR-020 cond. 1, Ley 25.326' });
      return;
    }
    if (esComercio && noSeGuarda(res, [pedido.nombre, pedido.categoria, justificacion])) return;

    const cambio = Object.fromEntries(Object.entries(pedido).filter(([, v]) => v !== undefined)) as CambioDeOferta;
    const campos = Object.keys(cambio);
    const control: { freno: Freno | null; espera: boolean } = { freno: null, espera: false };
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDeLaOferta(tx, productoId);
        const antes = await tx.productos.findUniqueOrThrow({ where: { id: productoId } });
        const texto = { nombre: cambio.nombre ?? antes.nombre, categoria: cambio.categoria ?? antes.categoria };
        const elMismo = texto.nombre === antes.nombre && texto.categoria === antes.categoria;
        const escribir = async () => {
          if (!elMismo) await seCorrigio(tx, productoId);
          return tx.productos.update({ where: { id: productoId }, data: paraEscribir(cambio) });
        };
        const seVe = antes.estado === 'aprobado';
        if (!esComercio || (!seVe && antes.estado !== 'propuesto') || (seVe && elMismo)) return escribir();

        // También lo que escribe quien modera pasa por el control, y lo decide otra lista.
        const abierto = await frenoAbierto(tx, productoId);
        const freno = porQueEspera(texto, abierto?.causa === 'otra_persona');
        if (freno === null) {
          if (abierto !== null) await tx.oferta_frenos.update({ where: { id: abierto.id }, data: { estado: 'corregida', decidido_en: new Date() } });
          return escribir();
        }
        control.freno = freno;
        control.espera = seVe;
        const fila = { ...freno, cambio: cambioParaGuardar(seVe ? cambio : null), estado: 'espera', motivo: null, decidido_por: null, decidido_en: null };
        if (abierto === null) await tx.oferta_frenos.create({ data: { ...fila, producto_id: productoId } });
        else await tx.oferta_frenos.update({ where: { id: abierto.id }, data: fila });
        return seVe ? antes : escribir();
      },
      sello: () =>
        control.espera
          ? { tipo: 'producto.frenado', payload: { producto_id: productoId, activo_id: activo.id, causa: control.freno?.causa, accion: 'espera' } }
          : {
              tipo: 'producto.atributos_editados',
              payload: {
                producto_id: productoId,
                activo_id: activo.id,
                slug: esComercio ? null : producto.slug,
                // H8 (MK-3a #426): el sello declara el territorio.
                nodo_key: activo.nodo_key,
                subnodo_key: activo.subnodo_key ?? null,
                campos_editados: campos,
                justificacion,
                actualizado_por_hash: seudonimo(usuario.id),
              },
            },
    });
    // La edición no declara hash propio: un P2002 acá es un error de base.
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: r.fila, campos_editados: control.espera ? [] : campos, ...(control.freno === null ? {} : { freno: control.freno }) });
  } catch (err) {
    console.error('[productos] editar oferta:', err instanceof Error ? err.name : 'error');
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
