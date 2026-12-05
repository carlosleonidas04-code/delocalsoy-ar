/**
 * DELocalSoy.AR — Tablero 9: cliente puro del dominio «patrimonio»
 * (mapa de las rutas, P1 ratificada por la DH el 5/12/2026, issue #778).
 *
 * Superficie contrastada contra main @ 335e884 (apps/api/src/routes/patrimonio.ts
 * y apps/api/src/routes/activos.ts):
 *   GET /api/activos?estado=aprobado&nodo=      (público) -> {success, data[], count}
 *   GET /api/patrimonio/:activoId               (público) -> {success, data:{...}}
 *   GET /api/patrimonio/:activoId/observaciones (público) -> {success, data[], count,
 *     estado_conservacion_global: null, estado_conservacion_nota}
 *   POST /api/patrimonio/:activoId/observaciones (sesión) -> {success, data:
 *     {observacion_id, activo_id, duplicada}}
 *
 * R15 / ADR-036: la ficha pública NUNCA trae sensible ni sensible_nota y
 * omite lat/lng propias del activo cuando su visibilidad es restricted —
 * solo el punto público de acceso. La bandeja SIEMPRE declara
 * estado_conservacion_global: null — sin informe técnico oficial no existe
 * estado verificado. La observación es TESTIMONIO, jamás diagnóstico: un
 * checklist en false «no lo observó», no «está sano».
 * ADR-027 / Ley 25.326: el observador queda como hash del servidor
 * (created_by_hash) — la UI jamás muestra ni pide nombre.
 */

/** Nodos con pantalla pública (vocabulario real del repo, patrón lib/miCuenta.ts). */
export const NODOS_PATRIMONIO = ['capital', 'caucete', 'iglesia'] as const;
export type NodoPatrimonio = (typeof NODOS_PATRIMONIO)[number];

/** Activo público del nodo (GET /api/activos → data[]). */
export interface ActivoPublico {
  id: string;
  titulo: string;
  tipo: string;
  estado: string;
  nodo_key: string;
  subnodo_key: string | null;
}

/** Regla de acceso publicable (PatrimonioReglaSchema). */
export interface ReglaAccesoPatrimonio {
  regla: string;
  fuente: string;
}

/** Ficha patrimonial pública (GET /api/patrimonio/:activoId → data). */
export interface FichaPatrimonio {
  activo_id: string;
  titulo: string;
  tipo: string;
  estado: string;
  nodo_key: string;
  subnodo_key: string | null;
  visibilidad: string;
  proteccion_nivel: string;
  proteccion_norma: string;
  conservacion_estado: string | null;
  acceso_lat: number | null;
  acceso_lng: number | null;
  reglas_acceso: ReglaAccesoPatrimonio[];
  sensible_status: string;
  consentimientos: {
    vigentes: number;
    revocados: number;
    alcances: string[];
    nota: string;
  };
}

/** Evidencia del testimonio (PatrimonioObservacionEvidenciaSchema). */
export interface EvidenciaObservacion {
  evidence_type: string;
  descripcion: string;
  reference_url: string | null;
}

/** Checklist de la observación (PatrimonioObservacionChecklistSchema, VIG-009 R1). */
export interface ChecklistObservacion {
  grietas: boolean;
  cornisas: boolean;
  techos: boolean;
  maderos: boolean;
  muros: boolean;
}

/** Fila pública de una observación (GET …/observaciones → data[]). */
export interface ObservacionPatrimonio {
  id: string;
  fecha_observacion: string;
  checklist: ChecklistObservacion;
  nota: string | null;
  evidencia: EvidenciaObservacion;
  created_by_hash: string;
  created_at: string;
}

/** Bandeja pública de observaciones (GET …/observaciones). */
export interface BandejaObservaciones {
  observaciones: ObservacionPatrimonio[];
  count: number;
  estado_conservacion_global: null;
  estado_conservacion_nota: string;
}

/** Respuesta del alta de una observación (POST …/observaciones → data). */
export interface AltaObservacion {
  observacion_id: string;
  activo_id: string;
  duplicada: boolean;
}

/** Etiquetas en lenguaje de vecino (el valor llega de la API, R15). */
export const ETIQUETAS_NIVEL_PROTECCION: Record<string, string> = {
  nacional_decreto: 'Protección nacional (decreto)',
  nacional_ley: 'Protección nacional (ley)',
  provincial_ley: 'Protección provincial (ley)',
  municipal: 'Protección municipal',
  sin_declaratoria: 'Sin declaratoria registrada — no significa sin valor (R15)',
};

export const ETIQUETAS_SENSIBLE_STATUS: Record<string, string> = {
  sin_relevamiento: 'Sin relevamiento preciso de ubicación',
  relevado_restringido: 'Con relevamiento — bajo custodia, su geometría no se publica (ADR-036)',
};

export const ETIQUETAS_CHECKLIST_OBSERVACION: Record<keyof ChecklistObservacion, string> = {
  grietas: 'Grietas',
  cornisas: 'Cornisas',
  techos: 'Techos',
  maderos: 'Maderos y vigas de madera',
  muros: 'Muros',
};

export const ETIQUETAS_TIPO_EVIDENCIA: Record<string, string> = {
  community_input: 'Relato de la comunidad',
  survey: 'Relevamiento',
  platform_data: 'Datos de la plataforma',
  field_observation: 'Observación de campo',
  institutional_document: 'Documento institucional',
  news_source: 'Nota de prensa',
  statistical_source: 'Fuente estadística',
};

export function etiquetaNivelProteccion(nivel: string): string {
  return ETIQUETAS_NIVEL_PROTECCION[nivel] ?? nivel;
}

export function etiquetaSensibleStatus(estado: string): string {
  return ETIQUETAS_SENSIBLE_STATUS[estado] ?? estado;
}

export function etiquetaTipoEvidencia(tipo: string): string {
  return ETIQUETAS_TIPO_EVIDENCIA[tipo] ?? tipo;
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

function comoBooleano(value: unknown): boolean {
  return value === true;
}

function dataDe(payload: unknown): Record<string, unknown> | null {
  if (payload === null || typeof payload !== 'object') return null;
  const data = (payload as { data?: unknown }).data;
  if (typeof data !== 'object' || data === null) return null;
  return data as Record<string, unknown>;
}

/** Normaliza GET /api/activos?estado=aprobado&nodo= (lista pública). Sin data → null honesto. */
export function normalizarListaActivos(payload: unknown): ActivoPublico[] | null {
  const data = dataDe(payload);
  if (data === null) return null;
  const filas = Array.isArray(data) ? (data as Array<Record<string, unknown>>) : [];
  return filas.map((r) => ({
    id: comoTexto(r.id),
    titulo: comoTexto(r.titulo),
    tipo: comoTexto(r.tipo),
    estado: comoTexto(r.estado),
    nodo_key: comoTexto(r.nodo_key),
    subnodo_key: comoTextoNulo(r.subnodo_key),
  }));
}

function checklistDe(crudo: unknown): ChecklistObservacion {
  const c = (crudo && typeof crudo === 'object' ? crudo : {}) as Record<string, unknown>;
  return {
    grietas: comoBooleano(c.grietas),
    cornisas: comoBooleano(c.cornisas),
    techos: comoBooleano(c.techos),
    maderos: comoBooleano(c.maderos),
    muros: comoBooleano(c.muros),
  };
}

function evidenciaDe(crudo: unknown): EvidenciaObservacion {
  const e = (crudo && typeof crudo === 'object' ? crudo : {}) as Record<string, unknown>;
  return {
    evidence_type: comoTexto(e.evidence_type),
    descripcion: comoTexto(e.descripcion),
    reference_url: comoTextoNulo(e.reference_url),
  };
}

/** Normaliza GET /api/patrimonio/:activoId (ficha pública). Sin data (404/500) → null honesto. */
export function normalizarFichaPatrimonio(payload: unknown): FichaPatrimonio | null {
  const data = dataDe(payload);
  if (data === null) return null;
  const consentimientos = (data.consentimientos && typeof data.consentimientos === 'object'
    ? data.consentimientos
    : {}) as Record<string, unknown>;
  const reglas = Array.isArray(data.reglas_acceso)
    ? (data.reglas_acceso as Array<Record<string, unknown>>).map((g) => ({
        regla: comoTexto(g.regla),
        fuente: comoTexto(g.fuente),
      }))
    : [];
  return {
    activo_id: comoTexto(data.activo_id),
    titulo: comoTexto(data.titulo),
    tipo: comoTexto(data.tipo),
    estado: comoTexto(data.estado),
    nodo_key: comoTexto(data.nodo_key),
    subnodo_key: comoTextoNulo(data.subnodo_key),
    visibilidad: comoTexto(data.visibilidad),
    proteccion_nivel: comoTexto(data.proteccion_nivel),
    proteccion_norma: comoTexto(data.proteccion_norma),
    conservacion_estado: comoTextoNulo(data.conservacion_estado),
    acceso_lat: comoNumeroNulo(data.acceso_lat),
    acceso_lng: comoNumeroNulo(data.acceso_lng),
    reglas_acceso: reglas,
    sensible_status: comoTexto(data.sensible_status),
    consentimientos: {
      vigentes: typeof consentimientos.vigentes === 'number' ? consentimientos.vigentes : 0,
      revocados: typeof consentimientos.revocados === 'number' ? consentimientos.revocados : 0,
      alcances: Array.isArray(consentimientos.alcances)
        ? (consentimientos.alcances as unknown[]).map((a) => comoTexto(a))
        : [],
      nota: comoTexto(consentimientos.nota),
    },
  };
}

/** Normaliza GET …/observaciones (bandeja pública). Sin data → null honesto. */
export function normalizarObservaciones(payload: unknown): BandejaObservaciones | null {
  const data = dataDe(payload);
  if (data === null) return null;
  const filas = Array.isArray(data) ? (data as Array<Record<string, unknown>>) : [];
  const observaciones = filas.map((o) => ({
    id: comoTexto(o.id),
    fecha_observacion: comoTexto(o.fecha_observacion),
    checklist: checklistDe(o.checklist),
    nota: comoTextoNulo(o.nota),
    evidencia: evidenciaDe(o.evidencia),
    created_by_hash: comoTexto(o.created_by_hash),
    created_at: comoTexto(o.created_at),
  }));
  const envuelto = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;
  return {
    observaciones,
    count: typeof envuelto.count === 'number' ? envuelto.count : observaciones.length,
    estado_conservacion_global: null,
    estado_conservacion_nota:
      comoTexto(envuelto.estado_conservacion_nota) ||
      'estado global no verificado: requiere informe técnico oficial (R15)',
  };
}

/** Normaliza el cuerpo del alta (POST …/observaciones → data). Sin data → null honesto. */
export function normalizarAltaObservacion(payload: unknown): AltaObservacion | null {
  const data = dataDe(payload);
  if (data === null) return null;
  return {
    observacion_id: comoTexto(data.observacion_id),
    activo_id: comoTexto(data.activo_id),
    duplicada: data.duplicada === true,
  };
}
