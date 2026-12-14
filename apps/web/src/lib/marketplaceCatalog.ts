/**
 * Mercado de Proximidad y Catálogo de Productos Ofrecidos — DELocalSoy.AR
 *
 * Capa pura (sin DOM ni red):
 * - Preserva la vitrina MK-1 (#243): conserva todos los estados epistémicos reales
 *   (verified, community_validated, pending) con sus etiquetas honestas, sin
 *   excluir comercios por estado ni mezclar ejemplos sintéticos (R15).
 * - Cascada territorial Nodo -> Subnodo sobre el catálogo canónico de San Juan.
 * - 15 rubros completos de proximidad barrial y orden alfabético sin ranking.
 * - Detector anti-PII en textos y modelo de productos ofrecidos con estado
 *   inequívoco cuando vive solo en este dispositivo (R15).
 */

import { esOrigenSintetico, type ComercioItem } from './comercios';
import {
  NODOS_NAV_ITEMS,
  SUBNODOS_NAV_CATALOG,
  type NodoCanonicoId,
  type SubnodoNavItem,
} from './nodosSubnodosCatalog';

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
  slug: 'capital' | 'caucete' | 'iglesia';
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
  if (clean === 'capital' || clean === 'nodo-capital-san-juan') return 'nodo-capital-san-juan';
  if (clean === 'caucete' || clean === 'nodo-caucete-este') return 'nodo-caucete-este';
  if (clean === 'iglesia' || clean === 'nodo-valle-de-iglesia') return 'nodo-valle-de-iglesia';
  return null;
}

export function toNodoShortKey(nodoKeyOrId: string): 'capital' | 'caucete' | 'iglesia' | null {
  const canonico = toNodoCanonicoId(nodoKeyOrId);
  if (canonico === 'nodo-capital-san-juan') return 'capital';
  if (canonico === 'nodo-caucete-este') return 'caucete';
  if (canonico === 'nodo-valle-de-iglesia') return 'iglesia';
  return null;
}

export function getSubnodosParaMercado(nodoKeyOrId: string): readonly SubnodoNavItem[] {
  const canonico = toNodoCanonicoId(nodoKeyOrId);
  if (!canonico) return [];
  return SUBNODOS_NAV_CATALOG.filter((s) => s.nodoId === canonico);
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

export function matchComercioConSubnodo(comercio: ComercioItem, subnodoId: string): boolean {
  if (subnodoId === 'all' || subnodoId === '') return true;
  const sub = SUBNODOS_NAV_CATALOG.find(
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
      if (!matchComercioConSubnodo(c, filtros.subnodoId)) return false;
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

const TEXT_PII_PATTERNS: ReadonlyArray<{ label: string; regex: RegExp }> = [
  { label: 'CUIL o CUIT', regex: /\b(?:20|23|24|27|30|33|34)-?\d{8}-?\d\b/ },
  {
    label: 'documento',
    regex: /\b(?:dni|documento)\s*[:#-]?\s*\d{7,8}\b|\b\d{2}\.\d{3}\.\d{3}\b/i,
  },
  {
    label: 'correo electrónico',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/,
  },
  {
    label: 'teléfono',
    regex:
      /\b(?:\+?54\s*(?:9\s*)?)?(?:0?(?:264|11|351|261)\s*)?(?:15\s*)?\d{3,4}[-\s]?\d{4}\b/,
  },
];

export function detectarDatoPersonalTexto(texto: string): string | null {
  for (const p of TEXT_PII_PATTERNS) {
    if (p.regex.test(texto)) {
      return `Evitá incluir ${p.label} en las descripciones públicas del catálogo.`;
    }
  }
  return null;
}

// ============================================================================
// Productos Ofrecidos del Comerciante (4 Bloques de Atributos + Honestidad R15)
// ============================================================================

export const PRODUCT_UNIDADES_VENTA = [
  { id: 'unidad', label: 'Por unidad' },
  { id: 'kg', label: 'Por kilogramo (kg)' },
  { id: 'gramo', label: 'Por gramo / fracción (g)' },
  { id: 'litro', label: 'Por litro (L)' },
  { id: 'docena', label: 'Por docena' },
  { id: 'pack', label: 'Pack / Caja / Bolsa' },
  { id: 'metro', label: 'Por metro' },
  { id: 'servicio', label: 'Servicio / Arreglo' },
] as const;

export type ProductUnidadVenta = (typeof PRODUCT_UNIDADES_VENTA)[number]['id'];

export const PRODUCT_CONDICIONES = [
  { id: 'nuevo', label: 'Nuevo' },
  { id: 'elaboracion_dia', label: 'Elaboración del día / fresco' },
  { id: 'artesanal', label: 'Artesanal / producción regional' },
  { id: 'reacondicionado', label: 'Reacondicionado / reparado' },
  { id: 'usado', label: 'Usado en buen estado' },
] as const;

export type ProductCondicion = (typeof PRODUCT_CONDICIONES)[number]['id'];

export const PRODUCT_DISPONIBILIDAD_ESTADOS = [
  { id: 'disponible', label: 'Disponible' },
  { id: 'bajo_stock', label: 'Últimas unidades' },
  { id: 'sin_stock', label: 'Sin stock' },
  { id: 'a_pedido', label: 'A pedido / por encargo' },
] as const;

export type ProductDisponibilidadEstado =
  (typeof PRODUCT_DISPONIBILIDAD_ESTADOS)[number]['id'];

export const PRODUCT_ESTADOS_PUBLICACION = [
  { id: 'borrador', label: 'Borrador en este dispositivo (no publicado)' },
  { id: 'en_revision', label: 'Listo para revisar (solo en este dispositivo)' },
  { id: 'publicado', label: 'Publicado en servidor' },
  { id: 'pausado', label: 'Pausado' },
] as const;

export type ProductEstadoPublicacion =
  (typeof PRODUCT_ESTADOS_PUBLICACION)[number]['id'];

export const MESES_CORTOS_AR = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
] as const;

export interface ProductVariantItem {
  id: string;
  etiqueta: string;
  sku?: string;
  precioOpcionalArs?: number | null;
  stockCantidad: number;
}

export interface ProductSpecItem {
  clave: string;
  valor: string;
}

export interface ProductPhotoItem {
  id: string;
  url: string;
  alt: string;
  esPrincipal: boolean;
  storageMode?: 'server' | 'local_device';
}

export interface MerchantProductDoc {
  id: string;
  comercioId: string;
  comercioNombre: string;
  nodoKey: string;
  subnodoId?: string;
  subnodoNombre?: string;
  nombre: string;
  categoria: MarketplaceRubro;
  sku?: string;
  marca?: string;
  origenLocal?: string;
  activoId?: string;
  activoTitulo?: string;
  condicion: ProductCondicion;
  descripcion?: string;
  estadoPublicacion: ProductEstadoPublicacion;
  precioOpcionalArs: number | null;
  precioPromocionalArs: number | null;
  precioNota?: string;
  unidadVenta: ProductUnidadVenta;
  stockCantidad: number;
  stockUmbralBajo: number;
  disponibilidadEstado: ProductDisponibilidadEstado;
  pesoVolumenTexto?: string;
  dimensionesTexto?: string;
  variantes: ProductVariantItem[];
  retiroEnLocal: boolean;
  envioBarrial: boolean;
  costoEnvioOpcionalArs: number | null;
  demoraEntrega?: string;
  zonaEntregaDetalle?: string;
  especificaciones: ProductSpecItem[];
  loteOTemporada?: string;
  temporadaMeses: number[];
  fotos: ProductPhotoItem[];
  syncMode: 'api' | 'local_device';
  createdAtMs: number;
  updatedAtMs: number;
}

export function formatPriceArs(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Precio a consultar';
  }
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export type PrecioArsResultado =
  | { estado: 'vacio'; centavos: null; mensaje: string }
  | { estado: 'ok'; centavos: number; mensaje: string }
  | { estado: 'cero'; centavos: 0; mensaje: string }
  | { estado: 'confirmar'; centavos: number; mensaje: string }
  | { estado: 'error'; centavos: null; mensaje: string };

const PRECIO_MAXIMO_SIN_CONFIRMAR_ARS = 100_000_000;
const PRECIO_MENSAJE_FORMATO = 'Escribilo así: 1500 o 1.500,50';

/** Formatea centavos enteros como los escribe un vecino: «$ 1.500» o «$ 1.500,50». */
export function formatCentavosArs(centavos: number): string {
  const enteros = Math.floor(centavos / 100);
  const resto = centavos % 100;
  const miles = String(enteros).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$ ${miles}${resto > 0 ? `,${String(resto).padStart(2, '0')}` : ''}`;
}

/**
 * Entrada tolerante, almacenamiento exacto (diseño §4.6): interpreta como lo
 * escribe una persona en Argentina y devuelve centavos enteros. Lo ambiguo
 * («1,500») no se adivina: se pide corregir (R15).
 */
export function parsePrecioArs(raw: string): PrecioArsResultado {
  const s = raw.trim().replace(/^\$\s*/, '').replace(/\s+/g, '');
  if (s === '') {
    return { estado: 'vacio', centavos: null, mensaje: 'Vacío: se muestra «Precio a consultar».' };
  }
  if (!/^[0-9.,]+$/.test(s)) {
    return { estado: 'error', centavos: null, mensaje: PRECIO_MENSAJE_FORMATO };
  }
  const tienePunto = s.includes('.');
  const tieneComa = s.includes(',');
  let pesos: number | null = null;
  if (tienePunto && tieneComa) {
    if (/^\d{1,3}(\.\d{3})*,\d{1,2}$/.test(s)) pesos = Number(s.replace(/\./g, '').replace(',', '.'));
  } else if (tieneComa) {
    if (/^\d+,\d{1,2}$/.test(s)) pesos = Number(s.replace(',', '.'));
  } else if (tienePunto) {
    if (/^\d{1,3}(\.\d{3})+$/.test(s)) pesos = Number(s.replace(/\./g, ''));
    else if (/^\d+\.\d{1,2}$/.test(s)) pesos = Number(s);
  } else {
    pesos = Number(s);
  }
  if (pesos === null || !Number.isFinite(pesos)) {
    return { estado: 'error', centavos: null, mensaje: PRECIO_MENSAJE_FORMATO };
  }
  const centavos = Math.round(pesos * 100);
  if (centavos === 0) {
    return { estado: 'cero', centavos: 0, mensaje: '¿Es gratis? Marcá «Sin cargo».' };
  }
  if (pesos > PRECIO_MAXIMO_SIN_CONFIRMAR_ARS) {
    return { estado: 'confirmar', centavos, mensaje: '¿Seguro? Parece un monto muy alto.' };
  }
  return { estado: 'ok', centavos, mensaje: `Se mostrará: ${formatCentavosArs(centavos)}` };
}

/**
 * Compatibilidad: devuelve pesos. Solo los precios claros son válidos; «0»,
 * montos muy altos y entradas ambiguas se rechazan para que no se guarde
 * en silencio algo distinto de lo que la persona quiso escribir.
 */
export function parseOptionalPriceArs(raw: string): { valid: boolean; value: number | null } {
  const r = parsePrecioArs(raw);
  if (r.estado === 'vacio') return { valid: true, value: null };
  if (r.estado === 'ok') return { valid: true, value: r.centavos / 100 };
  return { valid: false, value: null };
}

/**
 * Lo que la pantalla puede guardar. El cero y el monto enorme no pasan
 * en silencio: hace falta «Sin cargo» o la confirmación explícita.
 */
export function precioOpcionalDesdeTexto(
  raw: string,
  opciones: { sinCargo?: boolean; montoConfirmado?: boolean } = {},
): { valid: boolean; value: number | null; mensaje: string } {
  const r = parsePrecioArs(raw);
  if (r.estado === 'vacio') return { valid: true, value: null, mensaje: '' };
  if (r.estado === 'ok') return { valid: true, value: r.centavos / 100, mensaje: r.mensaje };
  if (r.estado === 'cero' && opciones.sinCargo) {
    return { valid: true, value: 0, mensaje: r.mensaje };
  }
  if (r.estado === 'confirmar' && opciones.montoConfirmado) {
    return { valid: true, value: r.centavos / 100, mensaje: r.mensaje };
  }
  return { valid: false, value: null, mensaje: r.mensaje };
}

export function deriveAvailabilityFromStock(
  stockCantidad: number,
  stockUmbralBajo: number,
  currentState: ProductDisponibilidadEstado
): ProductDisponibilidadEstado {
  if (currentState === 'a_pedido' && stockCantidad === 0) {
    return 'a_pedido';
  }
  if (stockCantidad <= 0) return 'sin_stock';
  if (stockUmbralBajo > 0 && stockCantidad <= stockUmbralBajo) return 'bajo_stock';
  return 'disponible';
}

export function getUnidadLabel(unit: ProductUnidadVenta): string {
  return PRODUCT_UNIDADES_VENTA.find((u) => u.id === unit)?.label ?? 'Por unidad';
}

export function getCondicionLabel(cond: ProductCondicion): string {
  return PRODUCT_CONDICIONES.find((c) => c.id === cond)?.label ?? 'Nuevo';
}

export function getDisponibilidadLabel(disp: ProductDisponibilidadEstado): string {
  return PRODUCT_DISPONIBILIDAD_ESTADOS.find((d) => d.id === disp)?.label ?? 'Disponible';
}

export function getPublicacionLabel(estado: ProductEstadoPublicacion): string {
  return (
    PRODUCT_ESTADOS_PUBLICACION.find((e) => e.id === estado)?.label ??
    'Borrador en este dispositivo (no publicado)'
  );
}

/**
 * R15: un producto guardado únicamente en el dispositivo jamás puede mostrarse
 * como «publicado» en la interfaz ni inducir a error al comerciante.
 */
export function getEstadoPublicacionVisible(
  prod: Pick<MerchantProductDoc, 'estadoPublicacion' | 'syncMode'>
): string {
  if (prod.syncMode !== 'api') {
    return 'En este dispositivo, no publicado';
  }
  return getPublicacionLabel(prod.estadoPublicacion);
}

export function validateMerchantProductInput(input: {
  nombre: string;
  precioOpcionalArs: number | null;
  precioPromocionalArs: number | null;
  retiroEnLocal: boolean;
  envioBarrial: boolean;
  descripcion?: string;
  sku?: string;
  marca?: string;
  origenLocal?: string;
  precioNota?: string;
  loteOTemporada?: string;
}): string | null {
  const cleanNombre = input.nombre.trim();
  if (cleanNombre.length < 3 || cleanNombre.length > 120) {
    return 'El nombre del producto debe tener entre 3 y 120 caracteres.';
  }
  if (input.precioOpcionalArs !== null && input.precioOpcionalArs < 0) {
    return 'El precio opcional debe ser un monto positivo o quedar vacío.';
  }
  if (input.precioPromocionalArs !== null && input.precioPromocionalArs < 0) {
    return 'El precio promocional debe ser positivo o quedar vacío.';
  }
  if (
    input.precioOpcionalArs !== null &&
    input.precioPromocionalArs !== null &&
    input.precioPromocionalArs >= input.precioOpcionalArs
  ) {
    return 'El precio promocional debe ser menor al precio habitual.';
  }
  if (!input.retiroEnLocal && !input.envioBarrial) {
    return 'Indicá al menos una forma de entrega: retiro en local o envío barrial.';
  }
  return detectarDatoPersonalTexto(
    [
      cleanNombre,
      input.descripcion ?? '',
      input.sku ?? '',
      input.marca ?? '',
      input.origenLocal ?? '',
      input.precioNota ?? '',
      input.loteOTemporada ?? '',
    ].join(' ')
  );
}

export const TEXTOS_MERCADO_PROXIMIDAD = {
  titulo: 'Mercado de Proximidad · Comercios de Barrio',
  sinResultadosFiltro:
    'Ningún comercio coincide con ese nodo, subnodo o rubro. Probá limpiar los filtros para ver todo el listado.',
  botonLimpiarFiltros: 'Limpiar filtros',
  botonProductosPanel: 'Preparar catálogo de productos (borrador)',
} as const;

export const TEXTOS_PRODUCTOS_STUDIO = {
  titulo: 'Gestión de productos ofrecidos',
  subtitulo:
    'Panel independiente del comerciante para preparar precios opcionales, stock visible, fotos desde cámara o galería y características completas, sin comparador de precios.',
  avisoSoloDispositivo:
    'En este dispositivo, no publicado: el servidor del catálogo de productos todavía no está conectado en esta versión. Todo lo que guardes acá queda únicamente como borrador local en este navegador y no es visible para los vecinos.',
  sinSesion:
    'Iniciá sesión con tu cuenta de comerciante para vincular tu comercio. Mientras el servidor de productos no esté conectado, las fichas quedan guardadas solo en este dispositivo (no publicadas).',
} as const;
