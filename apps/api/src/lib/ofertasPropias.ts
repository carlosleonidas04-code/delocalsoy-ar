import { detectaPII } from './anti-pii.js';
import type { FrenoFila } from './frenosDeOfertas.js';

/**
 * Lectura de las ofertas de un comercio para quien las escribió (H26).
 * El vecino no pasa por acá: el catálogo público sigue mostrando solo
 * las aprobadas. El motivo sale del sello producto.estado_cambiado y
 * se descarta si trae un dato personal (Ley 25.326).
 */

export type ProductoParaLectura = {
  id: string;
  nombre: string;
  slug: string;
  estado: string;
  precio_centavos: number | null;
  vigencia_desde: Date | null;
  vigencia_hasta: Date | null;
};

export type SelloEstadoProducto = {
  occurred_at: string;
  payload: Record<string, unknown>;
};

export type OfertaPropia = {
  id: string;
  nombre: string;
  slug: string;
  estado: string;
  se_lee: string;
  motivo: string | null;
  precio_centavos: number | null;
  estado_vigencia: 'sin_vigencia' | 'programada' | 'vigente' | 'vencida' | null;
  /** Por qué no sale, o por qué espera el cambio. */
  freno: Pick<FrenoFila, 'causa' | 'palabra' | 'estado' | 'motivo' | 'cambio'> | null;
};

/** Los que todavía explican algo: los ya resueltos no. */
const EXPLICA = ['espera', 'a_corregir', 'pausada', 'sacada', 'no_se_publica'];

export function estadoVigenciaOferta(
  desde: Date | null,
  hasta: Date | null,
  ahora: number = Date.now(),
): 'sin_vigencia' | 'programada' | 'vigente' | 'vencida' {
  if (desde === null && hasta === null) return 'sin_vigencia';
  if (desde !== null && desde.getTime() > ahora) return 'programada';
  if (hasta !== null && hasta.getTime() < ahora) return 'vencida';
  return 'vigente';
}

function fechaCorta(isoDia: string): string | null {
  const partes = isoDia.split('-');
  if (partes.length !== 3) return null;
  const [anio, mes, dia] = partes;
  if (anio.length !== 4 || mes.length !== 2 || dia.length !== 2) return null;
  return dia + '/' + mes;
}

function seLee(estado: string, vigencia: OfertaPropia['estado_vigencia'], desde: Date | null): string {
  if (estado === 'propuesto') return 'En revisión · todavía no la ven los vecinos';
  if (estado === 'rechazado') return 'No aprobada';
  if (estado === 'archivado') return 'Retirada';
  if (estado === 'pausado') return 'En pausa · no la ven los vecinos';
  if (estado === 'aprobado') {
    if (vigencia === 'programada' && desde !== null) {
      const corta = fechaCorta(desde.toISOString().slice(0, 10));
      if (corta !== null) return 'Se verá desde el ' + corta;
    }
    if (vigencia === 'vencida') return 'Vencida · sigue visible marcada como vencida';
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
    const vigencia = producto.estado === 'aprobado' ? estadoVigenciaOferta(producto.vigencia_desde, producto.vigencia_hasta, ahora) : null;
    const sello = ultimo.get(producto.id);
    const muestraMotivo = ['rechazado', 'archivado', 'pausado'].includes(producto.estado);
    const motivo = muestraMotivo && sello !== undefined && sello.estado === producto.estado ? sello.motivo : null;
    const freno = deCada.get(producto.id);
    return {
      id: producto.id,
      nombre: producto.nombre,
      slug: producto.slug,
      estado: producto.estado,
      se_lee: seLee(producto.estado, vigencia, producto.vigencia_desde),
      motivo: freno !== undefined && muestraMotivo ? (freno.motivo ?? motivo) : motivo,
      precio_centavos: producto.precio_centavos,
      estado_vigencia: vigencia,
      freno:
        freno === undefined || !EXPLICA.includes(freno.estado)
          ? null
          : { causa: freno.causa, palabra: freno.palabra, estado: freno.estado, motivo: freno.motivo, cambio: freno.cambio },
    };
  });
}
