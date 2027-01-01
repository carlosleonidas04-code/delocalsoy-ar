/**
 * DELocalSoy.AR — Tablero O2 (issue #784, mapa de las rutas P2): ficha
 * pública de la oferta (MK-3b #426).
 *
 * GET /api/productos/{productoId}: ficha pública con comercio padre y
 * estado_vigencia DERIVADO en lectura (404 sin eco ADR-036/R15: inexistente,
 * propuesto, archivado, comercio no aprobado/público o producto de activo
 * sin ficha de mercado son indistinguibles desde afuera).
 *
 * Se cambia desde «Mis ofertas» (5.8, parte B).
 */

import { promocionDe, type PromocionALaVista } from './promociones';

export interface OfertaFicha {
  id: string;
  nombre: string | null;
  estado: string | null;
  categoria: string | null;
  precio_centavos: number | null;
  promocion: PromocionALaVista | null;
  vigencia_desde: string | null;
  vigencia_hasta: string | null;
  comercio: {
    id: string | null;
    titulo: string | null;
    nodo_key: string | null;
    subnodo_key: string | null;
    rubro: string | null;
  } | null;
}

export type EstadoVigencia = 'sin_vigencia' | 'programada' | 'vigente' | 'vencida';

export const ETIQUETAS_ESTADO_VIGENCIA: Record<EstadoVigencia, string> = {
  sin_vigencia: 'sin ventana de vigencia declarada',
  programada: 'programada (arranca más adelante)',
  vigente: 'vigente',
  vencida: 'vencida',
};

function comoTexto(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v : null;
}

function comoNumero(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function extraerData(payload: unknown): Record<string, unknown> | null {
  if (payload === null || typeof payload !== 'object') return null;
  const base = payload as { success?: unknown; data?: unknown };
  if (base.success === false) return null;
  const d = base.data;
  return d !== null && typeof d === 'object' ? (d as Record<string, unknown>) : null;
}

export function derivarEstadoVigencia(desde: string | null, hasta: string | null, hoy: string): EstadoVigencia {
  if (desde === null && hasta === null) return 'sin_vigencia';
  if (desde !== null && desde > hoy) return 'programada';
  if (hasta !== null && hasta < hoy) return 'vencida';
  return 'vigente';
}

export function normalizarOferta(payload: unknown): OfertaFicha | null {
  const d = extraerData(payload);
  if (d === null) return null;
  const id = comoTexto(d.id);
  if (id === null) return null;
  const comercioRaw = d.comercio;
  let comercio: OfertaFicha['comercio'] = null;
  if (comercioRaw !== null && typeof comercioRaw === 'object') {
    const c = comercioRaw as Record<string, unknown>;
    comercio = {
      id: comoTexto(c.id),
      titulo: comoTexto(c.titulo),
      nodo_key: comoTexto(c.nodo_key),
      subnodo_key: comoTexto(c.subnodo_key),
      rubro: comoTexto(c.rubro),
    };
  }
  return {
    id,
    nombre: comoTexto(d.nombre),
    estado: comoTexto(d.estado),
    categoria: comoTexto(d.categoria),
    precio_centavos: comoNumero(d.precio_centavos),
    promocion: promocionDe(d),
    vigencia_desde: comoTexto(d.vigencia_desde),
    vigencia_hasta: comoTexto(d.vigencia_hasta),
    comercio,
  };
}
