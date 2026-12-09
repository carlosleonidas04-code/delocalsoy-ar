/**
 * DELocalSoy.AR — Tablero O2 (issue #784, mapa de las rutas P2): ficha
 * pública de la oferta y su edición (MK-3b #426).
 *
 * GET /api/productos/{productoId}: ficha pública con comercio padre y
 * estado_vigencia DERIVADO en lectura (404 sin eco ADR-036/R15: inexistente,
 * propuesto, archivado, comercio no aprobado/público o producto de activo
 * sin ficha de mercado son indistinguibles desde afuera).
 *
 * PATCH /api/productos/{productoId}: edición PARCIAL por campos presentes
 * (precio en centavos AR ENTEROS jamás float — MK-3 D2; vigencia YYYY-MM-DD
 * o null limpia el campo; justificación pública ≥10 — ADR-038). Espejo
 * EXACTO de ProductoEdicionSchema; errores sin eco del valor (ADR-020).
 * Frontera R15 declarada: para productos de activos SIN ficha de mercado no
 * existe titular — solo moderación.
 */

export interface OfertaFicha {
  id: string;
  nombre: string | null;
  estado: string | null;
  categoria: string | null;
  precio_centavos: number | null;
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

export interface ResultadoEdicion {
  ok: boolean;
  codigo: 'ok' | 'credenciales' | 'permiso' | 'datos' | 'pii' | 'no_encontrado' | 'no_disponible';
  mensaje: string;
  campos_editados: string[];
}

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

/** precio_centavos: centavos AR ENTEROS — un float se rechaza en el cliente (MK-3 D2). */
export function precioEnteroValido(v: unknown): boolean {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0;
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
    vigencia_desde: comoTexto(d.vigencia_desde),
    vigencia_hasta: comoTexto(d.vigencia_hasta),
    comercio,
  };
}

export interface EdicionOferta {
  nombre?: string;
  categoria?: string;
  temporada_meses?: number[];
  precio_centavos?: number | null;
  vigencia_desde?: string | null;
  vigencia_hasta?: string | null;
  justificacion: string;
}

const RE_CATEGORIA = /^[a-z0-9_]+$/;
const RE_FECHA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Espejo de ProductoEdicionSchema: edición PARCIAL por campos presentes,
 * PATCH vacío inválido (R15), justificación pública ≥10 (ADR-038),
 * precio en centavos enteros, ventana desde ≤ hasta.
 */
export function validarEdicionOferta(input: unknown): { ok: boolean; errores: string[] } {
  const errores: string[] = [];
  if (input === null || typeof input !== 'object') return { ok: false, errores: ['datos inválidos'] };
  const e = input as Partial<EdicionOferta>;
  const campos = [e.nombre, e.categoria, e.temporada_meses, e.precio_centavos, e.vigencia_desde, e.vigencia_hasta];
  if (campos.every((c) => c === undefined)) errores.push('no hay nada para editar: completá al menos un campo');
  if (e.nombre !== undefined && (typeof e.nombre !== 'string' || e.nombre.trim().length < 3 || e.nombre.trim().length > 120)) {
    errores.push('el nombre debe tener entre 3 y 120 caracteres');
  }
  if (e.categoria !== undefined && (typeof e.categoria !== 'string' || !RE_CATEGORIA.test(e.categoria.trim()) || e.categoria.trim().length < 2 || e.categoria.trim().length > 40)) {
    errores.push('categoría inválida: minúsculas y guiones bajos');
  }
  if (e.temporada_meses !== undefined) {
    if (!Array.isArray(e.temporada_meses) || e.temporada_meses.length > 12 || e.temporada_meses.some((m) => !Number.isInteger(m) || m < 1 || m > 12)) {
      errores.push('meses de temporada inválidos: cada mes es 1-12');
    }
  }
  if (e.precio_centavos !== undefined && !precioEnteroValido(e.precio_centavos)) {
    errores.push('precio inválido: centavos AR enteros (sin decimales)');
  }
  for (const f of ['vigencia_desde', 'vigencia_hasta'] as const) {
    const v = e[f];
    if (v !== undefined && v !== null && (typeof v !== 'string' || !RE_FECHA.test(v))) {
      errores.push('fecha de vigencia inválida: formato AAAA-MM-DD');
    }
  }
  if (
    typeof e.vigencia_desde === 'string' &&
    typeof e.vigencia_hasta === 'string' &&
    e.vigencia_desde > e.vigencia_hasta
  ) {
    errores.push('ventana de vigencia invertida: el inicio es después del fin');
  }
  if (typeof e.justificacion !== 'string' || e.justificacion.trim().length < 10 || e.justificacion.trim().length > 500) {
    errores.push('el cambio exige justificación pública (mínimo 10 caracteres, máximo 500)');
  }
  return { ok: errores.length === 0, errores };
}

/** Mapa honesto del PATCH. Los mensajes NUNCA incluyen el valor enviado. */
export function mensajeErrorEdicion(status: number): string {
  switch (status) {
    case 200:
      return 'oferta actualizada';
    case 400:
      return 'la plataforma rechazó la edición: revisá los campos (el texto es de la oferta, nunca de personas — Ley 25.326)';
    case 401:
      return 'tu sesión no está vigente — volvé a entrar y probá de nuevo';
    case 403:
      return 'tu cuenta no puede editar esta oferta';
    case 404:
      return 'esta oferta ya no está disponible';
    default:
      return 'la edición no se pudo registrar ahora: probá de nuevo más tarde';
  }
}

export function camposEditadosDe(payload: unknown): string[] {
  const d = extraerData(payload);
  if (d === null) return [];
  const c = d.campos_editados;
  return Array.isArray(c) ? c.filter((x): x is string => typeof x === 'string') : [];
}
