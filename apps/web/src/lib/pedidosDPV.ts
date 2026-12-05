/**
 * DELocalSoy.AR — Tablero 8: cliente puro del dominio «pedidos al DPV»
 * (mapa de las rutas, P1 ratificada por la DH el 5/12/2026, issue #775).
 *
 * Superficie contrastada contra main @ bbb3add4 (apps/api/src/routes/pedidos.ts):
 *   GET /api/pedidos?nodo=iglesia  (público) -> {success, data:{esperados_documento,
 *     presentados, respondidos, respondidos_en_plazo, respondidos_tardio,
 *     sin_respuesta, en_espera, fecha_corte, cobertura, fuente, pedidos[]}}
 *   GET /api/pedidos/:key          (público) -> {success, data:{key, nodo_key, bloque,
 *     tema, destinatario, fecha_presentacion, plazo_dias, estado, respondido_en,
 *     nota_respuesta, evidencia_cluster_keys, estado_efectivo, evidencia[],
 *     transiciones[]}}
 *
 * Decisión DH D8 (5/12/2026): la pantalla pública es SOLO del nodo Iglesia
 * (piloto) — el nodo va fijo en el código y DECLARADO en el título.
 * R15: 'sin_respuesta' es un estado DERIVADO por la API (plazo vencido sin
 * respuesta) — la UI lo muestra tal como llega, jamás lo calcula ni lo
 * inventa. La línea de tiempo es DERIVADA de los sellos (ADR-038): las
 * transiciones son la acreditación, no el estado puntual de la fila.
 */

/** Nodo con pantalla pública (D8: solo Iglesia, piloto). */
export const NODO_PEDIDOS = 'iglesia' as const;

/** Fila pública de un pedido (GET /api/pedidos → data.pedidos[]). */
export interface PedidoPublico {
  key: string;
  nodo_key: string;
  bloque: string;
  tema: string;
  destinatario: string;
  fecha_presentacion: string;
  plazo_dias: number;
  estado: string;
  respondido_en: string | null;
  nota_respuesta: string | null;
  estado_efectivo: string;
}

/** Tablero público del nodo (GET /api/pedidos?nodo= → data). */
export interface TableroPedidosDPV {
  esperados_documento: number;
  presentados: number;
  respondidos: number;
  respondidos_en_plazo: number;
  respondidos_tardio: number;
  sin_respuesta: number;
  en_espera: number;
  fecha_corte: string;
  cobertura: string;
  fuente: string;
  pedidos: PedidoPublico[];
}

/** Evidencia vecinal ampliada (features del cluster). */
export interface EvidenciaVecinal {
  cluster_key: string;
  titulo: string | null;
  estado: string | null;
}

/** Transición derivada de los sellos (ADR-038). */
export interface TransicionPedido {
  estado_nuevo: string;
  occurred_at: string;
}

/** Seguimiento público de un pedido (GET /api/pedidos/:key → data). */
export interface SeguimientoPedido extends PedidoPublico {
  evidencia: EvidenciaVecinal[];
  transiciones: TransicionPedido[];
}

/** Etiquetas en lenguaje de vecino (el estado llega de la API, R15). */
export const ETIQUETAS_ESTADO_PEDIDO: Record<string, string> = {
  presentado: 'Presentado (en espera de respuesta)',
  sin_respuesta: 'Sin respuesta: plazo vencido',
  respondido_en_plazo: 'Respondido en plazo',
  respondido_tardio: 'Respondido fuera de plazo',
};

export function etiquetaEstadoPedido(estado: string): string {
  return ETIQUETAS_ESTADO_PEDIDO[estado] ?? estado;
}

function comoTexto(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return '';
  return String(value);
}

function comoTextoNulo(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  return typeof value === 'string' ? value : String(value);
}

function comoNumero(value: unknown, porDefecto: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : porDefecto;
}

function dataDe(payload: unknown): Record<string, unknown> | null {
  if (payload === null || typeof payload !== 'object') return null;
  const data = (payload as { data?: unknown }).data;
  if (typeof data !== 'object' || data === null) return null;
  return data as Record<string, unknown>;
}

function filaPedido(r: Record<string, unknown>): PedidoPublico {
  return {
    key: comoTexto(r.key),
    nodo_key: comoTexto(r.nodo_key),
    bloque: comoTexto(r.bloque),
    tema: comoTexto(r.tema),
    destinatario: comoTexto(r.destinatario),
    fecha_presentacion: comoTexto(r.fecha_presentacion),
    plazo_dias: comoNumero(r.plazo_dias, 0),
    estado: comoTexto(r.estado),
    respondido_en: comoTextoNulo(r.respondido_en),
    nota_respuesta: comoTextoNulo(r.nota_respuesta),
    estado_efectivo: comoTexto(r.estado_efectivo),
  };
}

/** Normaliza GET /api/pedidos?nodo= (tablero público del nodo). */
export function normalizarTablero(payload: unknown): TableroPedidosDPV | null {
  const data = dataDe(payload);
  if (data === null) return null;
  const filas = Array.isArray(data.pedidos) ? (data.pedidos as Array<Record<string, unknown>>) : [];
  return {
    esperados_documento: comoNumero(data.esperados_documento, 0),
    presentados: comoNumero(data.presentados, 0),
    respondidos: comoNumero(data.respondidos, 0),
    respondidos_en_plazo: comoNumero(data.respondidos_en_plazo, 0),
    respondidos_tardio: comoNumero(data.respondidos_tardio, 0),
    sin_respuesta: comoNumero(data.sin_respuesta, 0),
    en_espera: comoNumero(data.en_espera, 0),
    fecha_corte: comoTexto(data.fecha_corte),
    cobertura: comoTexto(data.cobertura),
    fuente: comoTexto(data.fuente),
    pedidos: filas.map(filaPedido),
  };
}

/** Normaliza GET /api/pedidos/:key (seguimiento público). Sin data (404/500) → null honesto. */
export function normalizarPedidoDetalle(payload: unknown): SeguimientoPedido | null {
  const data = dataDe(payload);
  if (data === null) return null;
  const evidencia = Array.isArray(data.evidencia)
    ? (data.evidencia as Array<Record<string, unknown>>).map((e) => ({
        cluster_key: comoTexto(e.cluster_key),
        titulo: comoTextoNulo(e.titulo),
        estado: comoTextoNulo(e.estado),
      }))
    : [];
  const transiciones = Array.isArray(data.transiciones)
    ? (data.transiciones as Array<Record<string, unknown>>).map((t) => ({
        estado_nuevo: comoTexto(t.estado_nuevo),
        occurred_at: comoTexto(t.occurred_at),
      }))
    : [];
  return { ...filaPedido(data), evidencia, transiciones };
}
