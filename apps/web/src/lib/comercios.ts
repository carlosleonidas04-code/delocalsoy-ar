// Mercado de Proximidad del nodo Capital (MARKET-CAP MK-1 #243, sub-épica #152).
// Normalización del directorio de comercios: ficha pública con estado honesto
// (4 estados epistémicos de UI), rubro por CÓDIGO (canon de 11 ratificado,
// TAXONOMIA_DIRECTORIO_CANONICA + legados cat-*) con label honesto (null =
// sin dato, R15: la UI nunca inventa una etiqueta de rubro), habilitación
// epistémica (ADR-035: 'verificada' SOLO con evidencia primaria completa;
// 'silencio_positivo' = ley 02-07-2026) y titularidad (reclamo verificado,
// identificador solo como hash — Ley 25.326).
// R15: nada se inventa — 0 es "el registro comunitario arranca vacío"
// (decisión DH: seed 0 comercios, patrón VIG-005), null ≠ 0, y lo sintético
// (estado_epistemico 'synthetic_demo') jamás se mezcla con lo real.
// v1 sin pagos (MK-5 = fase 2, ADR propio Ley 24.240) y sin PII de contacto
// (decisión DH: relay por plataforma, MK-4).

export type ComercioEstadoEpistemico =
  | 'verified'
  | 'community_validated'
  | 'pending'
  | 'synthetic_demo'
  | (string & {});

export type ComercioHabilitacionEstado =
  | 'verificada'
  | 'en_tramite'
  | 'silencio_positivo'
  | 'unknown'
  | 'sin_dato'
  | (string & {});

export type ComercioTitularidadEstado =
  | 'sin_reclamo'
  | 'reclamada'
  | 'verificada'
  | 'desistida'
  | (string & {});

export interface ComercioRubro {
  id: string;
  rama: string | null;
  label: string | null;
}

export interface ComercioItem {
  id: string;
  titulo: string;
  descripcion: string | null;
  nodo_key: string;
  subnodo_key: string | null;
  lat: number | null;
  lng: number | null;
  rubro: ComercioRubro;
  estado: string;
  habilitacion_estado: ComercioHabilitacionEstado;
  titularidad_estado: ComercioTitularidadEstado;
  estado_epistemico: ComercioEstadoEpistemico;
}

export interface ComercioProductoPublico {
  id: string;
  nombre: string | null;
  estado: string;
}

export interface ComercioDetalle {
  ficha: ComercioItem;
  operativa: Record<string, unknown> | null;
  productos: ComercioProductoPublico[];
  count_productos: number;
}

export interface ComerciosQuery {
  nodo?: string;
  rubro?: string;
  subnodo?: string;
  habilitacion?: string;
  bbox?: string;
}

export const ETIQUETAS_ESTADO_EPISTEMICO: Record<string, string> = {
  verified: 'Verificado',
  community_validated: 'Validado por la comunidad',
  pending: 'Pendiente de validación',
  synthetic_demo: 'Demo sintética',
};

export const ETIQUETAS_HABILITACION: Record<string, string> = {
  verificada: 'Habilitación verificada (evidencia primaria, ADR-035)',
  en_tramite: 'Habilitación en trámite',
  silencio_positivo: 'Silencio administrativo positivo (ley 02-07-2026)',
  unknown: 'Habilitación desconocida',
  sin_dato: 'Habilitación sin dato',
};

export const ETIQUETAS_TITULARIDAD: Record<string, string> = {
  sin_reclamo: 'Sin reclamo de titularidad',
  reclamada: 'Titularidad reclamada',
  verificada: 'Titularidad verificada',
  desistida: 'Reclamo desistido',
  rechazada: 'Reclamo rechazado por moderación',
};

export function etiquetaEstadoEpistemico(estado: string): string {
  return ETIQUETAS_ESTADO_EPISTEMICO[estado] ?? estado;
}

export function etiquetaHabilitacion(estado: string): string {
  return ETIQUETAS_HABILITACION[estado] ?? estado;
}

export function etiquetaTitularidad(estado: string): string {
  return ETIQUETAS_TITULARIDAD[estado] ?? estado;
}

/**
 * Origen de un comercio: lo sintético jamás se mezcla con lo real (R15).
 * La ficha pública no expone is_synthetic: la señal honesta es el estado
 * epistémico 'synthetic_demo' (ComercioFichaPublicaSchema, #243) — en la
 * paridad sintética además el título lleva [SINTÉTICO].
 */
export function esOrigenSintetico(comercio: ComercioItem): boolean {
  return (
    comercio.estado_epistemico === 'synthetic_demo' ||
    comercio.titulo.startsWith('[SINTÉTICO]')
  );
}

/** Etiqueta dual de un comercio: estado honesto + origen (real o sintético). */
export function etiquetaDualComercio(comercio: ComercioItem): string {
  const estado = etiquetaEstadoEpistemico(comercio.estado_epistemico);
  return esOrigenSintetico(comercio) ? estado + ' · Sintético' : estado + ' · Real';
}

/**
 * Rubro honesto: label null = código sin etiqueta resuelta (R15) — la UI
 * muestra el código crudo antes que inventar una etiqueta.
 */
export function etiquetaRubro(comercio: ComercioItem): string {
  if (comercio.rubro.label !== null && comercio.rubro.label !== '') {
    return comercio.rubro.label;
  }
  return 'rubro sin dato (' + comercio.rubro.id + ')';
}

function extraerData(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload !== null && typeof payload === 'object') {
    const data = (payload as { data?: unknown }).data;
    if (Array.isArray(data)) return data;
  }
  return [];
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

function comoNumeroNulo(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * Normaliza GET /api/comercios (MARKET-CAP MK-1 #243): la API solo devuelve
 * comercios aprobados y públicos (moderación primero; ADR-036: restricted
 * nunca sale). La normalización re-verifica la forma sin maquetar estado
 * alguno (defensa en profundidad, R15).
 */
export function normalizarComercios(payload: unknown): ComercioItem[] {
  return extraerData(payload)
    .map((c): ComercioItem | null => {
      if (typeof c !== 'object' || c === null) return null;
      const r = c as Record<string, unknown>;
      const rubro = (r.rubro ?? {}) as Record<string, unknown>;
      const habilitacion = (r.habilitacion ?? {}) as Record<string, unknown>;
      // MK-2 (H1, §9.3.4): la API expone titularidadPublica { estado } — el
      // mapper proyecta SOLO el estado; ningún hash del reclamante viaja
      // (DH §7.2, Ley 25.326).
      const titularidad = (r.titularidad ?? {}) as Record<string, unknown>;
      return {
        id: comoTexto(r.id),
        titulo: comoTexto(r.titulo),
        descripcion: comoTextoNulo(r.descripcion),
        nodo_key: comoTexto(r.nodo_key),
        subnodo_key: comoTextoNulo(r.subnodo_key),
        lat: comoNumeroNulo(r.lat),
        lng: comoNumeroNulo(r.lng),
        rubro: {
          id: comoTexto(rubro.id),
          rama: comoTextoNulo(rubro.rama),
          label: comoTextoNulo(rubro.label),
        },
        estado: comoTexto(r.estado),
        habilitacion_estado: comoTexto(habilitacion.estado) as ComercioHabilitacionEstado,
        titularidad_estado: comoTexto(titularidad.estado) as ComercioTitularidadEstado,
        estado_epistemico: comoTexto(r.estado_epistemico) as ComercioEstadoEpistemico,
      };
    })
    .filter((c): c is ComercioItem => c !== null);
}

/**
 * Normaliza GET /api/comercios/:id: ficha + operativa (VIG-005) + productos
 * aprobados con count. operativa null es honesto (sin ficha operativa,
 * null ≠ 0); los productos se declaran tal como llegan (la API ya filtra a
 * aprobados).
 */
export function normalizarComercioDetalle(payload: unknown): ComercioDetalle {
  const origen =
    payload !== null && typeof payload === 'object'
      ? (payload as { data?: unknown }).data
      : payload;
  const r = (origen ?? {}) as Record<string, unknown>;
  const ficha = normalizarComercios({ data: [r] })[0] ?? null;
  if (ficha === null) {
    throw new Error('Respuesta malformada de la ficha de comercio: sin datos normalizables');
  }
  const productosCrudos = Array.isArray(r.productos) ? (r.productos as unknown[]) : [];
  const productos = productosCrudos
    .map((p): ComercioProductoPublico | null => {
      if (typeof p !== 'object' || p === null) return null;
      const pr = p as Record<string, unknown>;
      return {
        id: comoTexto(pr.id),
        nombre: comoTextoNulo(pr.nombre),
        estado: comoTexto(pr.estado),
      };
    })
    .filter((p): p is ComercioProductoPublico => p !== null);
  const operativa =
    r.operativa !== null && typeof r.operativa === 'object'
      ? (r.operativa as Record<string, unknown>)
      : null;
  return {
    ficha,
    operativa,
    productos,
    count_productos:
      typeof r.count_productos === 'number' ? r.count_productos : productos.length,
  };
}

/**
 * Nota honesta del directorio: 0 = el registro comunitario arranca vacío
 * (decisión DH: seed 0 comercios, patrón VIG-005 — R15, nunca maquetado).
 */
export function notaComercios(count: number): string {
  return count === 0
    ? 'Comercios publicados: 0 (el registro comunitario arranca vacío — decisión DH seed 0, patrón VIG-005, R15)'
    : 'Comercios publicados: ' + String(count);
}

// ─── MARKET-CAP MK-2 (#254, sub-épica #152): historial público F-3. ───
// Bitácora derivada 1:1 de los sellos comercio.* en events_raw (ADR-032,
// append-only: el historial es inmutable porque el registro no muta —
// JAMÁS una tabla mutable). Espejo de la lista blanca
// COMERCIO_SELLOS_HISTORIAL de contracts (#254): 7 variantes con forma
// distinta; identificador_hash y reclamado_por_hash JAMÁS viajan (DH §7.2,
// H1, Ley 25.326). `sintetico` declara el origen de cada entrada: false =
// sello real servido por la API; la paridad sintética marca true y la UI la
// etiqueta [SINTÉTICO] (R15: la demo se declara SIEMPRE, nunca se disfraza
// de registro real).

export type ComercioHistorialEntrada =
  | { type: 'comercio.ingestado'; occurred_at: string; sintetico: boolean }
  | {
      type: 'comercio.estado_cambiado';
      estado_anterior: string;
      estado_nuevo: string;
      justificacion: string;
      moderador_hash: string;
      occurred_at: string;
      sintetico: boolean;
    }
  | { type: 'comercio.titularidad_reclamada'; metodo: string; occurred_at: string; sintetico: boolean }
  | {
      type: 'comercio.titularidad_verificada';
      metodo: string;
      verificado_por_hash: string;
      occurred_at: string;
      sintetico: boolean;
    }
  | { type: 'comercio.titular_cambiado'; occurred_at: string; sintetico: boolean }
  | { type: 'comercio.titularidad_desistida'; metodo: string | null; occurred_at: string; sintetico: boolean }
  | {
      type: 'comercio.titularidad_rechazada';
      metodo: string | null;
      motivo: string;
      rechazado_por_hash: string;
      occurred_at: string;
      sintetico: boolean;
    }
  | {
      type: 'comercio.habilitacion_actualizada';
      estado_anterior: string;
      estado_nuevo: string;
      fuente_key: string | null;
      justificacion: string;
      actualizado_por_hash: string;
      occurred_at: string;
      sintetico: boolean;
    }
  | { type: 'comercio.atributos_editados'; occurred_at: string; sintetico: boolean };

export const ETIQUETAS_SELLO_HISTORIAL: Record<string, string> = {
  'comercio.ingestado': 'Alta del comercio (ingesta)',
  'comercio.estado_cambiado': 'Cambio de estado de la ficha',
  'comercio.titularidad_reclamada': 'Titularidad reclamada',
  'comercio.titularidad_verificada': 'Titularidad verificada',
  'comercio.titularidad_rechazada': 'Reclamo de titularidad rechazado',
  'comercio.titularidad_desistida': 'Reclamo de titularidad desistido',
  'comercio.titular_cambiado': 'Cambio de titular',
  'comercio.habilitacion_actualizada': 'Habilitación actualizada',
  'comercio.atributos_editados': 'Atributos editados por el titular',
};

export function etiquetaSelloHistorial(type: string): string {
  return ETIQUETAS_SELLO_HISTORIAL[type] ?? 'sello desconocido (' + type + ')';
}

/**
 * Normaliza GET /api/comercios/:id/historial (MK-2 F-3, #254): re-verifica
 * la forma de cada entrada por sello (defensa en profundidad — la API ya
 * valida la salida con ComercioHistorialSchema, contracts #254). Lista
 * blanca espejo: un sello futuro o una entrada malformada NO se expone
 * (R15, no expuesto por omisión). Las entradas reales declaran
 * sintetico: false — el origen es explícito, nunca implícito.
 */
export function normalizarComercioHistorial(payload: unknown): ComercioHistorialEntrada[] {
  const entradas: ComercioHistorialEntrada[] = [];
  for (const e of extraerData(payload)) {
    if (typeof e !== 'object' || e === null) continue;
    const r = e as Record<string, unknown>;
    const occurred_at = comoTexto(r.occurred_at);
    if (occurred_at === '') continue;
    switch (r.type) {
      case 'comercio.ingestado':
        entradas.push({ type: 'comercio.ingestado', occurred_at, sintetico: false });
        break;
      case 'comercio.estado_cambiado':
        entradas.push({
          type: 'comercio.estado_cambiado',
          estado_anterior: comoTexto(r.estado_anterior),
          estado_nuevo: comoTexto(r.estado_nuevo),
          justificacion: comoTexto(r.justificacion),
          moderador_hash: comoTexto(r.moderador_hash),
          occurred_at,
          sintetico: false,
        });
        break;
      case 'comercio.titularidad_reclamada':
        entradas.push({
          type: 'comercio.titularidad_reclamada',
          metodo: comoTexto(r.metodo),
          occurred_at,
          sintetico: false,
        });
        break;
      case 'comercio.titularidad_verificada':
        entradas.push({
          type: 'comercio.titularidad_verificada',
          metodo: comoTexto(r.metodo),
          verificado_por_hash: comoTexto(r.verificado_por_hash),
          occurred_at,
          sintetico: false,
        });
        break;
      case 'comercio.titularidad_rechazada':
        entradas.push({
          type: 'comercio.titularidad_rechazada',
          metodo: comoTextoNulo(r.metodo),
          motivo: comoTexto(r.motivo),
          rechazado_por_hash: comoTexto(r.rechazado_por_hash),
          occurred_at,
          sintetico: false,
        });
        break;
      case 'comercio.titular_cambiado':
        entradas.push({ type: 'comercio.titular_cambiado', occurred_at, sintetico: false });
        break;
      case 'comercio.titularidad_desistida':
        entradas.push({
          type: 'comercio.titularidad_desistida',
          metodo: comoTextoNulo(r.metodo),
          occurred_at,
          sintetico: false,
        });
        break;
      case 'comercio.habilitacion_actualizada':
        entradas.push({
          type: 'comercio.habilitacion_actualizada',
          estado_anterior: comoTexto(r.estado_anterior),
          estado_nuevo: comoTexto(r.estado_nuevo),
          fuente_key: comoTextoNulo(r.fuente_key),
          justificacion: comoTexto(r.justificacion),
          actualizado_por_hash: comoTexto(r.actualizado_por_hash),
          occurred_at,
          sintetico: false,
        });
        break;
      case 'comercio.atributos_editados':
        entradas.push({
          type: 'comercio.atributos_editados',
          occurred_at,
          sintetico: false,
        });
        break;
      default:
        break; // lista blanca: un sello futuro NO se expone por omisión (R15)
    }
  }
  return entradas;
}

// ─── MARKET-CAP MK-3c (#426, épica #422): descubribilidad ética + accesibilidad. ───
// Adoptables C1–C4 del canvas delocalsoy-a2-comercio v0.2 ratificados por la
// DH 2026-11-07. Frontend puro SIN cambio de API (R9 no aplicable, OpenAPI
// v7.42.0 intacto) y SIN sello nuevo (la matriz de sellos no se toca).

/**
 * C3 — mapeo honesto rubro canon → subtipo schema.org/LocalBusiness. Solo
 * subtipos reales con contraparte razonable; sin contraparte (o legado cat-*)
 * → LocalBusiness genérico, JAMÁS inventado: la discrepancia entre marcado y
 * contenido visible es violación de política de los buscadores.
 */
export const SCHEMA_ORG_RUBRO: Record<string, string> = {
  food_drink: 'FoodEstablishment',
  retail: 'Store',
  professional_services: 'ProfessionalService',
  home_technical: 'HomeAndConstructionBusiness',
  health_wellness: 'HealthAndBeautyBusiness',
  culture_leisure: 'EntertainmentBusiness',
  education_training: 'LocalBusiness',
  local_production: 'LocalBusiness',
  social_economy: 'LocalBusiness',
  spaces_rentals: 'LocalBusiness',
  institutions_organizations: 'LocalBusiness',
};

/**
 * C3 — JSON-LD honesto de la ficha pública (MK-3c, EV-096): SOLO campos que
 * la ficha ya publica. Reglas duras (ratificadas C3): JAMÁS telephone/address
 * (la ficha no publica contacto directo — Ley 25.326; el canal es el relay,
 * MK-4), JAMÁS aggregateRating/review (sin estrellas v1, decisión DH —
 * fabricar confianza estructurada es peor que no tenerla), geo SOLO si existe
 * punto público (ADR-036), openingHoursSpecification se omite (el contrato
 * MK-1 no tiene horario — sin dato no hay campo, R15) y url se omite (la
 * ficha no tiene URL canónica ratificada — no se inventa dominio, R15).
 */
export function jsonLdComercio(comercio: ComercioItem): Record<string, unknown> {
  const nodo: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': SCHEMA_ORG_RUBRO[comercio.rubro.id] ?? 'LocalBusiness',
    name: comercio.titulo,
  };
  if (comercio.lat !== null && comercio.lng !== null) {
    nodo.geo = {
      '@type': 'GeoCoordinates',
      latitude: comercio.lat,
      longitude: comercio.lng,
    };
  }
  return nodo;
}

/** Facetas del directorio que viven en la URL (C2 — botón atrás restaura). */
export interface FacetasDirectorio {
  nodo?: string;
  rubro?: string;
  subnodo?: string;
  habilitacion?: string;
}

/**
 * C2 — parsea las facetas del query string ('?nodo=capital&rubro=food_drink')
 * SIN dependencias: valores vacíos o desconocidos se omiten (la validación
 * real vive en validarBusquedaComercio — la URL es estado, no compuerta).
 */
export function facetasDesdeQuery(qs: string): FacetasDirectorio {
  const facetas: FacetasDirectorio = {};
  const params = new URLSearchParams(qs);
  for (const clave of ['nodo', 'rubro', 'subnodo', 'habilitacion'] as const) {
    const valor = params.get(clave);
    if (valor !== null && valor !== '') {
      facetas[clave] = valor;
    }
  }
  return facetas;
}

/**
 * C2 — serializa las facetas a query string ('' cuando no hay facetas
 * activas). Redondo con facetasDesdeQuery.
 */
export function queryDesdeFacetas(f: FacetasDirectorio): string {
  const params = new URLSearchParams();
  for (const clave of ['nodo', 'rubro', 'subnodo', 'habilitacion'] as const) {
    const valor = f[clave];
    if (valor !== undefined && valor !== '') {
      params.set(clave, valor);
    }
  }
  const qs = params.toString();
  return qs === '' ? '' : '?' + qs;
}
