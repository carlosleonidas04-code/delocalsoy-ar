/**
 * Mercado de Proximidad — DELocalSoy.AR
 *
 * Capa pura (sin DOM ni red):
 * - Preserva la vitrina MK-1 (#243): conserva todos los estados epistémicos reales
 *   (verified, community_validated, pending) con sus etiquetas honestas, sin
 *   excluir comercios por estado ni mezclar ejemplos sintéticos (R15).
 * - Cascada territorial Nodo -> Subnodo sobre el catálogo canónico de San Juan.
 *   WP-2.3a: los lugares llegan por parámetro (lib/catalogoLugares.ts), así el
 *   mercado y la cuenta, que está en la misma pantalla, abren sin esperarlos.
 * - 15 rubros completos de proximidad barrial y orden alfabético sin ranking.
 */

import { esOrigenSintetico, type ComercioItem } from './comercios';
import {
  NODOS_NAV_ITEMS,
  type NodoCanonicoId,
  type NodoNavItem,
  type SubnodoNavItem,
} from './departamentosNav';

export const MARKETPLACE_RUBROS_15 = [
  'Almacén y alimentos',
  'Panadería y elaborados',
  'Verdulería y agroecología',
  'Carnicería, fiambrería y granja',
  'Ferretería, electricidad y bazar',
  'Limpieza suelta e higiene',
  'Farmacia y salud',
  'Kiosco y despensa de cercanía',
  'Indumentaria, calzado y arreglos',
  'Bicicletería, telefonía y reparaciones',
  'Veterinaria, forrajería y mascotas',
  'Librería y papelería',
  'Gastronomía regional',
  'Semillas y vivero',
  'Cooperativa textil y lanas',
] as const;

export type MarketplaceRubro = (typeof MARKETPLACE_RUBROS_15)[number];
export const MARKETPLACE_CATEGORIAS = ['Todos', ...MARKETPLACE_RUBROS_15] as const;
export type MarketplaceCategoria = (typeof MARKETPLACE_CATEGORIAS)[number];

export interface NodoMercadoOption {
  slug: NodoNavItem['slug'];
  canonicoId: NodoCanonicoId;
  label: string;
  region: string;
}

export const NODOS_MERCADO_SELECTOR: readonly NodoMercadoOption[] = NODOS_NAV_ITEMS.map((n) => ({
  slug: n.slug,
  canonicoId: n.id,
  label: n.label,
  region: n.region,
}));

export function toNodoCanonicoId(nodoKeyOrId: string): NodoCanonicoId | null {
  const clean = nodoKeyOrId.trim().toLowerCase();
  return NODOS_NAV_ITEMS.find((n) => n.slug === clean || n.id === clean)?.id ?? null;
}

export function toNodoShortKey(nodoKeyOrId: string): NodoNavItem['slug'] | null {
  const canonico = toNodoCanonicoId(nodoKeyOrId);
  if (!canonico) return null;
  return NODOS_NAV_ITEMS.find((n) => n.id === canonico)?.slug ?? null;
}

export function getSubnodosParaMercado(
  nodoKeyOrId: string,
  lugares: readonly SubnodoNavItem[]
): readonly SubnodoNavItem[] {
  const canonico = toNodoCanonicoId(nodoKeyOrId);
  if (!canonico) return [];
  return lugares.filter((s) => s.nodoId === canonico);
}

function normalizarTextoPlano(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Conserva todos los comercios reales (verified, community_validated, pending)
 * excluyendo únicamente las fichas de demostración sintética, en orden alfabético fijo.
 */
export function filtrarComerciosRealesMK1(comercios: readonly ComercioItem[]): ComercioItem[] {
  return comercios
    .filter((c) => !esOrigenSintetico(c))
    .sort((a, b) => a.titulo.localeCompare(b.titulo, 'es-AR'));
}

export function matchComercioConSubnodo(
  comercio: ComercioItem,
  subnodoId: string,
  lugares: readonly SubnodoNavItem[]
): boolean {
  if (subnodoId === 'all' || subnodoId === '') return true;
  const sub = lugares.find(
    (s) => s.id === subnodoId || s.matchIds.includes(subnodoId) || s.slug === subnodoId
  );
  if (!sub) return false;

  const subRaw = normalizarTextoPlano(comercio.subnodo_key ?? '');
  if (!subRaw) return false;

  if (subRaw === normalizarTextoPlano(sub.id) || subRaw === normalizarTextoPlano(sub.slug)) {
    return true;
  }
  if (sub.matchIds.some((m) => normalizarTextoPlano(m) === subRaw)) {
    return true;
  }
  return sub.matchKeywords.some((kw) => subRaw.includes(normalizarTextoPlano(kw)));
}

const RUBRO_KEYWORDS: Record<MarketplaceRubro, readonly string[]> = {
  'Almacén y alimentos': ['almacen', 'alimento', 'food_drink', 'comida', 'despensa'],
  'Panadería y elaborados': ['panader', 'panificado', 'elaborad', 'factur'],
  'Verdulería y agroecología': ['verduler', 'frut', 'agroecolog', 'huerta', 'local_production'],
  'Carnicería, fiambrería y granja': ['carnicer', 'fiambrer', 'granja', 'poller'],
  'Ferretería, electricidad y bazar': ['ferreter', 'electric', 'bazar', 'home_technical'],
  'Limpieza suelta e higiene': ['limpieza', 'higiene', 'suelto', 'suelta'],
  'Farmacia y salud': ['farmac', 'salud', 'health_wellness', 'herborist'],
  'Kiosco y despensa de cercanía': ['kiosco', 'despensa', 'retail', 'almacen'],
  'Indumentaria, calzado y arreglos': ['indumentaria', 'ropa', 'calzado', 'zapater', 'modista'],
  'Bicicletería, telefonía y reparaciones': ['biciclet', 'telefon', 'celular', 'reparac', 'service'],
  'Veterinaria, forrajería y mascotas': ['veterin', 'forraj', 'mascota', 'alimento balanceado'],
  'Librería y papelería': ['librer', 'papeler', 'fotocop', 'education_training'],
  'Gastronomía regional': ['gastron', 'empanad', 'comida', 'rotiser', 'food_drink'],
  'Semillas y vivero': ['semilla', 'vivero', 'planta', 'plantin'],
  'Cooperativa textil y lanas': ['textil', 'lana', 'tejido', 'cooperativa', 'social_economy'],
};

export function matchComercioConRubro(
  comercio: ComercioItem,
  categoria: MarketplaceCategoria
): boolean {
  if (categoria === 'Todos') return true;
  const labelNorm = normalizarTextoPlano(comercio.rubro.label ?? '');
  const catNorm = normalizarTextoPlano(categoria);
  if (labelNorm !== '' && (labelNorm === catNorm || labelNorm.includes(catNorm))) {
    return true;
  }

  const haystack = normalizarTextoPlano(
    `${comercio.rubro.id} ${comercio.rubro.label ?? ''} ${comercio.titulo} ${comercio.descripcion ?? ''}`
  );
  const kws = RUBRO_KEYWORDS[categoria] ?? [];
  return kws.some((kw) => haystack.includes(normalizarTextoPlano(kw)));
}

/**
 * Filtra comercios reales (sin excluir estados epistémicos) por Nodo, Subnodo,
 * rubro de proximidad y búsqueda libre, manteniendo orden alfabético.
 */
export function filtrarComerciosMarketplace(
  comercios: readonly ComercioItem[],
  filtros: {
    nodoKey: string;
    subnodoId: string;
    lugares: readonly SubnodoNavItem[];
    categoria: MarketplaceCategoria;
    busqueda: string;
  }
): ComercioItem[] {
  const reales = filtrarComerciosRealesMK1(comercios);
  const q = normalizarTextoPlano(filtros.busqueda);
  const nodoFiltroShort =
    filtros.nodoKey !== 'all' && filtros.nodoKey !== ''
      ? toNodoShortKey(filtros.nodoKey)
      : null;

  return reales.filter((c) => {
    if (nodoFiltroShort !== null && toNodoShortKey(c.nodo_key) !== nodoFiltroShort) {
      return false;
    }
    if (filtros.subnodoId !== 'all' && filtros.subnodoId !== '') {
      if (!matchComercioConSubnodo(c, filtros.subnodoId, filtros.lugares)) return false;
    }
    if (!matchComercioConRubro(c, filtros.categoria)) {
      return false;
    }
    if (q !== '') {
      const texto = normalizarTextoPlano(
        `${c.titulo} ${c.descripcion ?? ''} ${c.rubro.label ?? ''} ${c.subnodo_key ?? ''} ${c.nodo_key}`
      );
      if (!texto.includes(q)) return false;
    }
    return true;
  });
}

// ============================================================================
// Cuidado de datos personales en textos de catálogo (Ley 25.326 / ADR-027)
// ============================================================================

export const TEXTOS_MERCADO_PROXIMIDAD = {
  titulo: 'Mercado de Proximidad · Comercios de Barrio',
  sinResultadosFiltro:
    'Ningún comercio coincide con ese nodo, subnodo o rubro. Probá limpiar los filtros para ver todo el listado.',
  botonLimpiarFiltros: 'Limpiar filtros',
  botonMiComercio: 'Ir a Mi comercio',
} as const;
