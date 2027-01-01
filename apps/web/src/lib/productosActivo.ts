/**
 * DELocalSoy.AR — Tablero O1 (issue #783, mapa de las rutas P2): alta
 * ciudadana de producto de un activo (VIG-005 #174).
 *
 * POST /api/activos/{id}/productos con Bearer (requireJwt): el producto nace
 * 'propuesto' (autor = pseudónimo sha256 sin PII, Ley 25.326). validarAlta
 * es espejo EXACTO de ProductoAltaSchema (packages/contracts): slug kebab
 * 2-60, nombre 3-120, categoria opcional kebab-snake, temporada_meses 1-12.
 * Errores informados sin eco del valor (ADR-020), estados honestos R15:
 * 'propuesto' ≠ publicado — lo publica la moderación.
 */

export interface ProductoAlta {
  slug: string;
  nombre: string;
  categoria?: string;
  temporada_meses?: number[];
}

export interface ResultadoAltaProducto {
  ok: boolean;
  codigo:
    | 'ok'
    | 'credenciales'
    | 'permiso'
    | 'datos'
    | 'pii'
    | 'duplicado'
    | 'no_encontrado'
    | 'no_disponible';
  mensaje: string;
  producto: { id: string | null; slug: string | null; estado: string | null } | null;
}

export const AYUDA_SLUG =
  'minúsculas, números y guiones (ej.: miel-de-monte) — identifica la oferta en este activo';

const RE_SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RE_CATEGORIA = /^[a-z0-9_]+$/;

export function validarAltaProducto(input: unknown): { ok: boolean; errores: string[] } {
  const errores: string[] = [];
  if (input === null || typeof input !== 'object') return { ok: false, errores: ['datos inválidos'] };
  const p = input as Partial<ProductoAlta>;
  if (typeof p.slug !== 'string' || !RE_SLUG.test(p.slug.trim()) || p.slug.trim().length < 2 || p.slug.trim().length > 60) {
    errores.push('slug inválido: ' + AYUDA_SLUG);
  }
  if (typeof p.nombre !== 'string' || p.nombre.trim().length < 3 || p.nombre.trim().length > 120) {
    errores.push('el nombre debe tener entre 3 y 120 caracteres');
  }
  if (p.categoria !== undefined && (typeof p.categoria !== 'string' || !RE_CATEGORIA.test(p.categoria.trim()) || p.categoria.trim().length < 2 || p.categoria.trim().length > 40)) {
    errores.push('categoría inválida: minúsculas y guiones bajos (ej.: alimentos)');
  }
  if (p.temporada_meses !== undefined) {
    if (!Array.isArray(p.temporada_meses) || p.temporada_meses.length > 12 ||
        p.temporada_meses.some((m) => !Number.isInteger(m) || m < 1 || m > 12)) {
      errores.push('meses de temporada inválidos: cada mes es 1-12');
    }
  }
  return { ok: errores.length === 0, errores };
}

/** Mapa honesto de estados de la API. Los mensajes NUNCA incluyen el valor enviado. */
export function mensajeErrorAlta(status: number): string {
  switch (status) {
    case 201:
      return 'oferta registrada: quedó en revisión — la moderación la publica cuando la apruebe (todavía no es pública)';
    case 400:
      return 'la plataforma rechazó el alta: revisá los datos (y recordá que el texto es de la oferta, nunca de personas — Ley 25.326)';
    case 401:
      return 'tu sesión no está vigente — volvé a entrar y probá de nuevo';
    case 403:
      return 'tu cuenta no puede publicar ofertas — necesitás una cuenta vecina con sesión';
    case 404:
      return 'este activo no acepta ofertas (no existe o está en custodia restringida)';
    case 409:
      return 'ya existe una oferta con ese identificador en este activo — elegí otro';
    default:
      return 'el alta no se pudo registrar ahora: probá de nuevo más tarde';
  }
}

export function normalizarResultadoAlta(status: number, payload: unknown): ResultadoAltaProducto {
  const ok = status === 201;
  let producto: ResultadoAltaProducto['producto'] = null;
  if (ok && payload !== null && typeof payload === 'object') {
    const d = (payload as { data?: unknown }).data;
    if (d !== null && typeof d === 'object') {
      const p = d as Record<string, unknown>;
      producto = {
        id: typeof p.id === 'string' ? p.id : null,
        slug: typeof p.slug === 'string' ? p.slug : null,
        estado: typeof p.estado === 'string' ? p.estado : null,
      };
    }
  }
  const frenado = status === 409 && (payload as { codigo?: unknown } | null)?.codigo === 'comercio_frenado';
  if (frenado) return { ok, codigo: 'permiso', mensaje: 'Tu comercio está frenado y no puede publicar. En «Mi cuenta», «Qué se decidió sobre lo tuyo», leés por qué.', producto };
  // Solo lo contesta así el camino del titular: esta pantalla no le pide lo que hace falta (5.8).
  if (status === 400 && (payload as { codigo?: unknown } | null)?.codigo === 'datos') {
    return { ok, codigo: 'datos', mensaje: 'Este comercio es tuyo: cargá la oferta desde Más, «Mi comercio», «Mis ofertas». Ahí se publica en el momento.', producto };
  }
  return { ok, codigo: ok ? 'ok' : status === 401 ? 'credenciales' : status === 404 ? 'no_encontrado' : status === 409 ? 'duplicado' : status === 400 ? 'datos' : status === 403 ? 'permiso' : 'no_disponible', mensaje: mensajeErrorAlta(status), producto };
}
