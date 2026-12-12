/**
 * Mercado de Proximidad y Catálogo de Productos Ofrecidos — DELocalSoy.AR
 *
 * Capa pura (sin DOM ni red):
 * - Exclusión estricta de comercios no verificados (estado 'verified' real únicamente).
 * - Cascada territorial Nodo -> Subnodo sobre el catálogo canónico de San Juan.
 * - 15 rubros completos de proximidad barrial y búsqueda sin ranking.
 * - Normalización y consentimiento expreso de WhatsApp comercial.
 * - Modelo completo de productos ofrecidos (precios opcionales, stock, fotos del
 *   dispositivo, variantes, entrega, condición/marca/origen/SKU y especificaciones).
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

export type MarketplaceMotivo =
  | 'consulta_disponibilidad'
  | 'horarios_atencion'
  | 'encargo_retiro'
  | 'consulta_comunitaria';

export const MARKETPLACE_MOTIVO_LABELS: Record<MarketplaceMotivo, string> = {
  consulta_disponibilidad: 'Consultar disponibilidad',
  horarios_atencion: 'Horarios de atención o visita',
  encargo_retiro: 'Acordar encargo o retiro',
  consulta_comunitaria: 'Consulta comunitaria',
};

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
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Excluye del listado público cualquier comercio sin verificación real o
 * de demostración. Orden alfabético fijo (sin ranking).
 */
export function filtrarComerciosVerificados(comercios: readonly ComercioItem[]): ComercioItem[] {
  return comercios
    .filter((c) => !esOrigenSintetico(c) && c.estado_epistemico === 'verified')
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

export function filtrarComerciosMarketplace(
  comercios: readonly ComercioItem[],
  filtros: {
    nodoKey: string;
    subnodoId: string;
    categoria: MarketplaceCategoria;
    busqueda: string;
  }
): ComercioItem[] {
  const verificados = filtrarComerciosVerificados(comercios);
  const q = normalizarTextoPlano(filtros.busqueda);
  const nodoFiltroShort =
    filtros.nodoKey !== 'all' && filtros.nodoKey !== ''
      ? toNodoShortKey(filtros.nodoKey)
      : null;

  return verificados.filter((c) => {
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
// WhatsApp opt-in y cuidado de datos personales en mensajes internos
// ============================================================================

export function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    const trimmed = digits.replace(/^0+/, '');
    if (trimmed.length === 10) return `549${trimmed}`;
    return trimmed;
  }
  if (digits.length === 10) {
    return `549${digits}`;
  }
  if (digits.startsWith('54') && digits.length === 12 && !digits.startsWith('549')) {
    return `549${digits.slice(2)}`;
  }
  return digits;
}

export function isValidWhatsAppDigits(digits: string): boolean {
  return /^[1-9][0-9]{9,14}$/.test(digits);
}

export function formatWhatsAppDisplay(digits?: string): string {
  if (!digits) return '';
  if (digits.startsWith('549') && digits.length >= 13) {
    const area = digits.slice(3, 6);
    const body = digits.slice(6);
    return `+54 9 ${area} ${body}`;
  }
  return `+${digits}`;
}

export function buildSafeWhatsAppUrl(
  digits: string | undefined,
  comercioNombre: string,
  subnodoNombre?: string
): string | null {
  if (!digits) return null;
  const clean = digits.replace(/\D/g, '');
  if (!isValidWhatsAppDigits(clean)) return null;
  const lugar = subnodoNombre ? ` (${subnodoNombre})` : '';
  const message = `Hola ${comercioNombre}${lugar}, te escribo desde el Mercado de Proximidad de DELocalSoy.AR.`;
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

const CHAT_PII_PATTERNS: ReadonlyArray<{ label: string; regex: RegExp }> = [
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
  for (const p of CHAT_PII_PATTERNS) {
    if (p.regex.test(texto)) {
      return `Evitá incluir ${p.label} dentro del chat interno; para contacto telefónico usá el botón oficial de WhatsApp si el comercio lo habilitó.`;
    }
  }
  return null;
}

// ============================================================================
// Productos Ofrecidos del Comerciante (4 Bloques de Atributos)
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
  { id: 'borrador', label: 'Borrador privado' },
  { id: 'en_revision', label: 'En revisión comunitaria' },
  { id: 'publicado', label: 'Activo en catálogo' },
  { id: 'pausado', label: 'Pausado temporalmente' },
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

export function parseOptionalPriceArs(raw: string): { valid: boolean; value: number | null } {
  const cleaned = raw.trim().replace(',', '.');
  if (!cleaned) return { valid: true, value: null };
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) {
    return { valid: false, value: null };
  }
  return { valid: true, value: Math.round(num * 100) / 100 };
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
  return PRODUCT_ESTADOS_PUBLICACION.find((e) => e.id === estado)?.label ?? 'Borrador privado';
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
  const pii = detectarDatoPersonalTexto(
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
  return pii;
}

export const TEXTOS_MERCADO_PROXIMIDAD = {
  titulo: 'Mercado de Proximidad · Comercios de Barrio',
  intro:
    'Mostramos únicamente comercios reales verificados por nodo y subnodo. Excluimos fichas de prueba o sin verificación. Podés comunicarte por chat interno ida y vuelta o por WhatsApp si el comercio lo habilitó.',
  sinVerificados:
    'Todavía no hay comercios reales verificados publicados en este marketplace. Cuando un comercio complete su verificación aparecerá acá en orden alfabético.',
  sinResultadosFiltro:
    'No encontramos comercios verificados para ese nodo, subnodo o rubro. Probá ampliar el filtro.',
  botonRegistrar: 'Registrar o acreditar comercio',
  botonProductosPanel: 'Ir al panel de productos ofrecidos',
} as const;

export const TEXTOS_PRODUCTOS_STUDIO = {
  titulo: 'Gestión de productos ofrecidos',
  subtitulo:
    'Panel independiente del comerciante para administrar precios opcionales, stock disponible, fotos desde cámara o galería y características completas, sin comparador de precios.',
  sinSesion:
    'Iniciá sesión con tu cuenta de comerciante para cargar y actualizar los productos ofrecidos, sus cantidades, precios opcionales y fotografías.',
} as const;
