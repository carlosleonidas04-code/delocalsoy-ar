import { detectaPII } from './anti-pii.js';
import { faltaEnLaOferta, type FaltaEnLaOferta } from '@delocalsoy/contracts';
import { prisma } from '@delocalsoy/db';
import { loQueCambia, type FrenoFila } from './frenosDeOfertas.js';
import { propia, type OfertaFila } from './ofertasDelTitular.js';
import { lasSinTerminar } from './promociones.js';

/**
 * Lectura de las ofertas de un comercio para quien las escribió (H26).
 * El vecino no pasa por acá: el catálogo público sigue mostrando solo
 * las aprobadas. El motivo sale del sello producto.estado_cambiado y
 * se descarta si trae un dato personal (Ley 25.326).
 */

/** Con las cuentas que hace la base: hasta cuándo se ofrece y si se puede pedir. */
export type ProductoParaLectura = OfertaFila & { termina_en: Date | null; hoy_confirmado: boolean; se_puede_pedir: boolean };

export type SelloEstadoProducto = {
  occurred_at: string;
  payload: Record<string, unknown>;
};

export type OfertaPropia = ReturnType<typeof propia> & {
  se_lee: string;
  motivo: string | null;
  termina_en: Date | null;
  hoy_confirmado: boolean;
  se_puede_pedir: boolean;
  /** La retiró quien vende: puede volver a publicarla. */
  retirada: boolean;
  /** Lo que hay que completar: la cargó otra persona, o es de antes. */
  falta: FaltaEnLaOferta[];
  estado_vigencia: 'sin_vigencia' | 'programada' | 'vigente' | 'vencida' | null;
  /** Por qué no sale, o por qué espera el cambio. */
  freno: (Pick<FrenoFila, 'causa' | 'palabra' | 'estado' | 'motivo'> & { cambio: ReturnType<typeof loQueCambia> }) | null;
};

/** Los que todavía explican algo: los ya resueltos no. */
const EXPLICA = ['espera', 'a_corregir', 'pausada', 'sacada', 'no_se_publica'];

export function estadoVigenciaOferta(
  desde: Date | null,
  termina: Date | null,
  ahora: number = Date.now(),
): 'sin_vigencia' | 'programada' | 'vigente' | 'vencida' {
  if (desde === null && termina === null) return 'sin_vigencia';
  if (termina !== null && termina.getTime() <= ahora) return 'vencida';
  // El día empieza a la medianoche de San Juan.
  if (desde !== null && desde.getTime() + 3 * 3_600_000 > ahora) return 'programada';
  return 'vigente';
}

function fechaCorta(isoDia: string): string | null {
  const partes = isoDia.split('-');
  if (partes.length !== 3) return null;
  const [anio, mes, dia] = partes;
  if (anio.length !== 4 || mes.length !== 2 || dia.length !== 2) return null;
  return dia + '/' + mes;
}

function seLee({ estado, vigencia_desde: desde, termina_en: termina }: ProductoParaLectura, vigencia: OfertaPropia['estado_vigencia']): string {
  if (estado === 'propuesto') return 'En revisión · todavía no la ven los vecinos';
  if (estado === 'rechazado') return 'No aprobada';
  if (estado === 'archivado') return 'Retirada';
  if (estado === 'pausado') return 'En pausa · no la ven los vecinos';
  if (estado === 'aprobado') {
    if (vigencia === 'programada' && desde !== null) {
      const corta = fechaCorta(desde.toISOString().slice(0, 10));
      if (corta !== null) return 'Se verá desde el ' + corta;
    }
    if (vigencia === 'vencida' && termina !== null) {
      // Un milisegundo antes: lo que vale hasta las 24 del 20 terminó el 20.
      return 'Terminó el ' + fechaCorta(new Date(termina.getTime() - 3 * 3_600_000 - 1).toISOString().slice(0, 10)) + ' · no sale en las listas';
    }
    return 'Visible para los vecinos';
  }
  return 'Sin dato';
}

export function motivoVisible(payload: Record<string, unknown> | null | undefined): string | null {
  const crudo = payload?.motivo;
  if (typeof crudo !== 'string') return null;
  const limpio = crudo.trim();
  if (limpio.length === 0) return null;
  if (detectaPII(limpio) !== null) return null;
  return limpio;
}

/**
 * El motivo que se muestra es el del último sello cuyo estado coincide
 * con el de la fila. Un rechazo viejo no se pega a una oferta que después
 * fue aprobada.
 */
export function armarOfertasPropias(
  productos: ProductoParaLectura[],
  sellos: SelloEstadoProducto[],
  frenos: FrenoFila[] = [],
  ahora: number = Date.now(),
): OfertaPropia[] {
  // Vienen del más viejo al más nuevo: gana el último.
  const deCada = new Map(frenos.map((f) => [f.producto_id, f]));
  const ultimo = new Map<string, { estado: string | null; motivo: string | null }>();
  const ordenados = [...sellos].sort((a, b) => (a.occurred_at < b.occurred_at ? -1 : a.occurred_at > b.occurred_at ? 1 : 0));
  for (const sello of ordenados) {
    const productoId = sello.payload.producto_id;
    if (typeof productoId !== 'string' || productoId.length === 0) continue;
    const estado = typeof sello.payload.estado === 'string' ? sello.payload.estado : null;
    ultimo.set(productoId, { estado, motivo: motivoVisible(sello.payload) });
  }

  return productos.map((producto) => {
    const vigencia = producto.estado === 'aprobado' ? estadoVigenciaOferta(producto.vigencia_desde, producto.termina_en, ahora) : null;
    const sello = ultimo.get(producto.id);
    const muestraMotivo = ['rechazado', 'archivado', 'pausado'].includes(producto.estado);
    const motivo = muestraMotivo && sello !== undefined && sello.estado === producto.estado ? sello.motivo : null;
    const freno = deCada.get(producto.id);
    return {
      ...propia(producto),
      se_lee: seLee(producto, vigencia),
      motivo: freno !== undefined && muestraMotivo ? (freno.motivo ?? motivo) : motivo,
      termina_en: producto.termina_en,
      hoy_confirmado: producto.hoy_confirmado,
      se_puede_pedir: producto.se_puede_pedir,
      retirada: producto.retirada_en !== null,
      falta: faltaEnLaOferta(producto),
      estado_vigencia: vigencia,
      freno:
        freno === undefined || !EXPLICA.includes(freno.estado)
          ? null
          : { causa: freno.causa, palabra: freno.palabra, estado: freno.estado, motivo: freno.motivo, cambio: loQueCambia(freno.cambio) },
    };
  });
}

/** Todas las de un comercio, en cualquier estado: las leen «Mis ofertas» y el resumen. */
export async function ofertasDeUnComercio(activoId: string) {
  // Las cuentas las hace la base. No se pide todo con «*»: la columna de buscar no la sabe leer Prisma.
  const [filas, cuentas] = (await Promise.all([
    prisma.productos.findMany({ where: { activo_id: activoId }, orderBy: [{ created_at: 'desc' }, { id: 'asc' }] }),
    prisma.$queryRaw`
      SELECT p."id", "oferta_termina_en"(p."vigencia_hasta", p."detalle") AS "termina_en",
             COALESCE(v."hoy_confirmado", false) AS "hoy_confirmado", COALESCE(v."se_puede_pedir", false) AS "se_puede_pedir"
        FROM "productos" p LEFT JOIN "ofertas_publicas" v ON v."id" = p."id"
       WHERE p."activo_id" = ${activoId}`,
  ])) as [OfertaFila[], Array<Omit<ProductoParaLectura, keyof OfertaFila> & { id: string }>];
  const cuentasDe = new Map(cuentas.map((c) => [c.id, c]));
  // Una que se cargó entre las dos lecturas todavía no tiene cuentas: sale en la próxima.
  const productos = filas.flatMap((f): ProductoParaLectura[] => (cuentasDe.has(f.id) ? [{ ...f, ...cuentasDe.get(f.id)! }] : []));
  const ids = productos.map((producto) => producto.id);
  const sellos = ids.length === 0
    ? []
    : ((await prisma.events_raw.findMany({
        where: {
          type: 'producto.estado_cambiado',
          OR: ids.map((productoId: string) => ({ payload: { path: ['producto_id'], equals: productoId } })),
        },
        orderBy: [{ occurred_at: 'asc' }, { id: 'asc' }],
      })) as Array<{ occurred_at: Date; payload: Record<string, unknown> }>);

  const frenos = (await prisma.oferta_frenos.findMany({
    where: { producto_id: { in: ids } },
    orderBy: { creado_en: 'asc' },
  })) as FrenoFila[];
  const ofertas = armarOfertasPropias(
    productos,
    sellos.map((sello) => ({
      occurred_at: sello.occurred_at.toISOString(),
      payload: sello.payload,
    })),
    frenos,
  );
  // Lo que hay que corregir de una que se sigue viendo: no tiene freno que lo diga.
  const pedidos = (await prisma.casos_de_contenido.findMany({
    where: { objeto_tipo: 'oferta', objeto_id: { in: ids }, estado: 'a_corregir' },
    select: { objeto_id: true, motivo: true },
  })) as Array<{ objeto_id: string; motivo: string | null }>;
  const promociones = await lasSinTerminar(ids);
  const pedidoDe = new Map(pedidos.map((p) => [p.objeto_id, p.motivo]));
  return ofertas.map((o) => ({ ...o, pedido: pedidoDe.get(o.id) ?? null, promocion: promociones.get(o.id) ?? null }));
}
