import { NODOS_NAV_ITEMS, SUBNODOS_NAV_CATALOG, type SubnodoNavItem } from './nodosSubnodosCatalog';
import { esOrigenSintetico, type ComercioItem } from './comercios';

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

/** Mapeo canónico snake_case requerido por el servidor ([a-z0-9_]+, máx 40). */
export const RUBRO_TO_CATEGORIA_SLUG: Record<MarketplaceRubro, string> = {
  'Almacén y alimentos': 'almacen_alimentos',
  'Panadería y elaborados': 'panaderia_elaborados',
  'Verdulería y agroecología': 'verduleria_agroecologia',
  'Carnicería, fiambrería y granja': 'carniceria_granja',
  'Ferretería, electricidad y bazar': 'ferreteria_bazar',
  'Limpieza suelta e higiene': 'limpieza_higiene',
  'Farmacia y salud': 'farmacia_salud',
  'Kiosco y despensa de cercanía': 'kiosco_despensa',
  'Indumentaria, calzado y arreglos': 'indumentaria_calzado',
  'Bicicletería, telefonía y reparaciones': 'bicicleteria_reparaciones',
  'Veterinaria, forrajería y mascotas': 'veterinaria_mascotas',
  'Librería y papelería': 'libreria_papeleria',
  'Gastronomía regional': 'gastronomia_regional',
  'Semillas y vivero': 'semillas_vivero',
  'Cooperativa textil y lanas': 'cooperativa_textil',
};

export const MESES_CORTOS_AR = [
  { mes: 1, label: 'Ene' },
  { mes: 2, label: 'Feb' },
  { mes: 3, label: 'Mar' },
  { mes: 4, label: 'Abr' },
  { mes: 5, label: 'May' },
  { mes: 6, label: 'Jun' },
  { mes: 7, label: 'Jul' },
  { mes: 8, label: 'Ago' },
  { mes: 9, label: 'Sep' },
  { mes: 10, label: 'Oct' },
  { mes: 11, label: 'Nov' },
  { mes: 12, label: 'Dic' },
] as const;

export type NodoCanonicoId = (typeof NODOS_NAV_ITEMS)[number]['id'];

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
      return `Evitá incluir ${p.label} en los textos públicos del catálogo.`;
    }
  }
  return null;
}

// ============================================================================
// Precio tolerante en ARS (MP-3 / Slice 1) — centavos enteros exactos
// ============================================================================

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

export function formatearPrecioArsCentavos(
  centavos: number | null | undefined,
  sinCargo = false
): string {
  if (sinCargo) return 'Sin cargo';
  if (centavos === null || centavos === undefined || !Number.isFinite(centavos)) {
    return 'Sin precio cargado';
  }
  if (centavos === 0) return 'Sin cargo';
  return formatCentavosArs(Math.round(centavos));
}

/**
 * Entrada tolerante, almacenamiento exacto (MP-3): interpreta como lo escribe
 * una persona en Argentina y devuelve centavos enteros. Lo ambiguo («1,500»)
 * no se adivina: se pide corregir (R15).
 */
export function parsePrecioArs(raw: string): PrecioArsResultado {
  const s = raw.trim().replace(/^\$\s*/, '').replace(/\s+/g, '');
  if (s === '') {
    return {
      estado: 'vacio',
      centavos: null,
      mensaje: 'Vacío: se muestra «Sin precio cargado».',
    };
  }
  if (!/^[0-9.,]+$/.test(s)) {
    return { estado: 'error', centavos: null, mensaje: PRECIO_MENSAJE_FORMATO };
  }
  const tienePunto = s.includes('.');
  const tieneComa = s.includes(',');
  let pesos: number | null = null;
  if (tienePunto && tieneComa) {
    if (/^\d{1,3}(\.\d{3})*,\d{1,2}$/.test(s)) {
      pesos = Number(s.replace(/\./g, '').replace(',', '.'));
    }
  } else if (tieneComa) {
    if (/^\d+,\d{1,2}$/.test(s)) {
      pesos = Number(s.replace(',', '.'));
    }
  } else if (tienePunto) {
    if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      pesos = Number(s.replace(/\./g, ''));
    } else if (/^\d+\.\d{1,2}$/.test(s)) {
      pesos = Number(s);
    }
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
    return {
      estado: 'confirmar',
      centavos,
      mensaje: '¿Seguro? Parece un monto muy alto.',
    };
  }
  return {
    estado: 'ok',
    centavos,
    mensaje: `Se mostrará: ${formatCentavosArs(centavos)}`,
  };
}

export function parseOptionalPriceArs(raw: string): { valid: boolean; value: number | null } {
  const r = parsePrecioArs(raw);
  if (r.estado === 'vacio') return { valid: true, value: null };
  if (r.estado === 'ok') return { valid: true, value: r.centavos / 100 };
  return { valid: false, value: null };
}

export function formatPriceArs(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Sin precio cargado';
  }
  return formatCentavosArs(Math.round(value * 100));
}

export function slugificarNombreProducto(nombre: string): string {
  const base = nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
  if (base.length >= 2) return base;
  return 'oferta-local';
}

// ============================================================================
// Validación accesible v1 (D-MK-1, D-MK-2, MP-6)
// ============================================================================

export type MerchantOfferOutboxState =
  | 'local_draft'
  | 'sending'
  | 'sent'
  | 'retry_error'
  | 'conflict';

export interface MerchantOfferOutboxItem {
  id: string;
  accountKey: string;
  idempotencyKey: string;
  baseVersionStamp: number;
  outboxState: MerchantOfferOutboxState;
  syncMode: 'local_device' | 'api';
  serverProductoId?: string;
  lastError?: string;
  comercioId: string;
  comercioNombre: string;
  nodoKey: string;
  subnodoId?: string;
  subnodoNombre?: string;
  activoId?: string;
  activoTitulo?: string;
  nombre: string;
  categoria: MarketplaceRubro;
  descripcion: string;
  precioCentavos: number | null;
  sinCargo: boolean;
  vigenciaDesde?: string;
  vigenciaHasta?: string;
  temporadaMeses: number[];
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ProductFieldError {
  fieldId: string;
  label: string;
  message: string;
}

export interface ValidateOfferV1Input {
  comercioNombre?: string;
  nodoKey?: string;
  nombre: string;
  descripcion?: string;
  precioTexto: string;
  sinCargo?: boolean;
  confirmarMontoAlto?: boolean;
  vigenciaDesde?: string;
  vigenciaHasta?: string;
}

export function validateProductOfferV1(input: ValidateOfferV1Input): {
  valid: boolean;
  precioCentavos: number | null;
  errors: ProductFieldError[];
} {
  const errors: ProductFieldError[] = [];
  const cleanName = input.nombre.trim();

  if (input.comercioNombre !== undefined && input.comercioNombre.trim().length < 3) {
    errors.push({
      fieldId: 'prod-draft-comercio-nombre',
      label: 'Nombre del comercio',
      message: 'Elegí un comercio administrado o escribí al menos 3 letras del local.',
    });
  }

  if (input.nodoKey !== undefined && input.nodoKey.trim() === '') {
    errors.push({
      fieldId: 'prod-draft-nodo',
      label: 'Nodo territorial',
      message: 'Elegí el nodo al que pertenece tu comercio antes de guardar.',
    });
  }

  if (cleanName.length < 3 || cleanName.length > 120) {
    errors.push({
      fieldId: 'prod-nombre',
      label: 'Nombre de la oferta',
      message: 'El nombre de la oferta debe tener entre 3 y 120 caracteres.',
    });
  }

  let precioCentavos: number | null = null;
  if (input.sinCargo) {
    precioCentavos = 0;
  } else {
    const parsed = parsePrecioArs(input.precioTexto);
    if (parsed.estado === 'error') {
      errors.push({
        fieldId: 'prod-precio',
        label: 'Precio en ARS (opcional)',
        message: parsed.mensaje,
      });
    } else if (parsed.estado === 'cero') {
      errors.push({
        fieldId: 'prod-precio',
        label: 'Precio en ARS (opcional)',
        message: 'Si la oferta no tiene costo, marcá la casilla «Sin cargo».',
      });
    } else if (parsed.estado === 'confirmar' && !input.confirmarMontoAlto) {
      errors.push({
        fieldId: 'prod-precio-confirmar',
        label: 'Confirmar monto alto',
        message: 'Confirmá que el monto ingresado es correcto antes de guardar.',
      });
    } else if (parsed.estado === 'ok' || parsed.estado === 'confirmar') {
      precioCentavos = parsed.centavos;
    }
  }

  if (input.vigenciaDesde && input.vigenciaHasta && input.vigenciaHasta < input.vigenciaDesde) {
    errors.push({
      fieldId: 'prod-vigencia-hasta',
      label: 'Vigencia hasta',
      message: 'La fecha «Hasta» no puede ser anterior a la fecha «Desde».',
    });
  }

  const piiMsg = detectarDatoPersonalTexto(`${cleanName} ${input.descripcion ?? ''}`);
  if (piiMsg) {
    errors.push({
      fieldId: 'prod-desc',
      label: 'Descripción breve',
      message: piiMsg,
    });
  }

  return {
    valid: errors.length === 0,
    precioCentavos,
    errors,
  };
}

// ============================================================================
// Gobernanza MP-1: Reportes ciudadanos con umbral (>= 3) sin auto-takedown
// ============================================================================

export const REPORT_THRESHOLD_MODERACION = 3;

export const REPORTE_OFERTA_MOTIVOS = [
  { id: 'precio_enganoso', label: 'Precio desactualizado o confuso' },
  { id: 'informacion_incorrecta', label: 'Datos del comercio u oferta incorrectos' },
  { id: 'producto_prohibido', label: 'Artículo no permitido en proximidad' },
  { id: 'datos_personales', label: 'Contiene teléfonos o datos personales' },
] as const;

export type ReporteOfertaMotivo = (typeof REPORTE_OFERTA_MOTIVOS)[number]['id'];

export interface ReporteOfertaRegistro {
  objetivoId: string;
  tipo: 'oferta' | 'comercio';
  reporterKey: string;
  motivo: ReporteOfertaMotivo;
  detalle?: string;
  createdAtIso: string;
}

export interface ReporteUmbralResumen {
  totalReportes: number;
  entraColaPriorizada: boolean;
  ocultaAutomaticamente: false;
  yaReportadoPorCuenta: boolean;
}

export function evaluarUmbralReportes(
  registros: readonly ReporteOfertaRegistro[],
  objetivoId: string,
  reporterKey: string
): ReporteUmbralResumen {
  const unicos = new Map<string, ReporteOfertaRegistro>();
  for (const r of registros) {
    if (r.objetivoId === objetivoId) {
      unicos.set(r.reporterKey, r);
    }
  }
  const totalReportes = unicos.size;
  return {
    totalReportes,
    entraColaPriorizada: totalReportes >= REPORT_THRESHOLD_MODERACION,
    ocultaAutomaticamente: false, // MP-1: jamás se oculta automáticamente sin revisión humana
    yaReportadoPorCuenta: unicos.has(reporterKey),
  };
}

// ============================================================================
// Textos públicos unificados (OP-R1: lenguaje de vecino, cero siglas técnicas)
// ============================================================================

export const TEXTOS_MERCADO_PROXIMIDAD = {
  titulo: 'Mercado de Proximidad · Comercios de Barrio',
  sinResultadosFiltro:
    'Ningún comercio coincide con ese nodo, subnodo o rubro. Probá limpiar los filtros para ver todo el listado.',
  botonLimpiarFiltros: 'Limpiar filtros',
  botonProductosPanel: 'Gestionar ofertas de mi comercio',
} as const;

export const TEXTOS_PRODUCTOS_STUDIO = {
  titulo: 'Ofertas de mi comercio',
  subtitulo:
    'Panel del comerciante en el catálogo unificado de proximidad: cargá nombre, categoría, precio opcional en pesos argentinos, vigencia y temporada. Sin stock numérico ni comparador de precios.',
  avisoSoloDispositivo:
    'En este dispositivo, sin publicar: las ofertas guardadas como borrador local permanecen solo en este navegador y no son visibles para los vecinos hasta enviarlas a revisión con tu comercio verificado.',
  sinSesion:
    'Iniciá sesión con tu cuenta para enviar propuestas de ofertas al catálogo territorial. Mientras no inicies sesión, podés preparar borradores únicamente en este dispositivo.',
  avisoTitularPendiente:
    'Tu comercio todavía está pendiente de verificación. Podés ir armando borradores en este dispositivo, y una vez acreditada la titularidad podrás enviarlos a revisión del catálogo.',
  avisoFotosPausadas:
    'Carga de fotos pausada en esta versión: por privacidad territorial, la subida de imágenes se habilitará cuando el servidor elimine automáticamente los datos de ubicación antes de publicarlas.',
} as const;

// ============================================================================
// Compatibilidad heredada de helpers puros de estado (si algún módulo los consulta)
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
  { id: 'en_revision', label: 'Enviado para revisión comunitaria' },
  { id: 'publicado', label: 'Publicado en servidor' },
  { id: 'pausado', label: 'Pausado temporalmente' },
] as const;

export type ProductEstadoPublicacion =
  (typeof PRODUCT_ESTADOS_PUBLICACION)[number]['id'];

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

export function getPublicacionLabel(estado: ProductEstadoPublicacion): string {
  return (
    PRODUCT_ESTADOS_PUBLICACION.find((e) => e.id === estado)?.label ??
    'Borrador en este dispositivo (no publicado)'
  );
}

export function getEstadoPublicacionVisible(prod: {
  estadoPublicacion: ProductEstadoPublicacion;
  syncMode: 'local_device' | 'api';
}): string {
  if (prod.syncMode !== 'api') {
    return 'En este dispositivo, no publicado';
  }
  return getPublicacionLabel(prod.estadoPublicacion);
}
