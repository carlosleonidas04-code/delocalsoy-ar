/**
 * DELocalSoy.AR — Artefacto A1 (vecino, ciudadano y visitante): matriz de
 * permisos v0.1, capacidades por sesión y cliente HTTP puro para las
 * superficies REALES (ART-R1 cableado exhaustivo, #270, épica #268).
 *
 * Superficies contrastadas contra main @ 77500be (apps/api/src/routes +
 * packages/contracts/src/index.ts):
 *   POST /api/reportes                (JWT) 201 nace 'received' | 200 idempotente
 *   GET  /api/reportes/mios          (JWT) reportes propios + transiciones selladas
 *   GET  /api/reportes/:id/historial (público) ciclo del reporte (ADR-038)
 *   POST /api/fichas-valoracion      (JWT) 201 nace 'testimonio' anclada a public_space
 *   GET  /api/fichas-valoracion      (público) ?estado=&nodo= ('descartada' nunca)
//   PIZ-R4 #547 (épica #543): contrato fichas v1|v1.1 — las escalas de las
//   dimensiones 2-7 agregan 'no_sabe' como estado declarado (decisión DH).
 *   POST /api/oportunidades          (JWT) 201 nace 'detected' con evidencia OBLIGATORIA
 *   GET  /api/oportunidades[/:id]    (público) ?estado=&nodo=&tipo=&subnodo= (desde 'validated')
 *   GET  /api/nodos/:key/{features,capas,subnodos,categorias,reportes,kpis} (público)
 *   POST /api/nodos/:key/ask          (público) Dato–Interpretación–Sugerencia SIN LLM
 *   GET  /api/activos/:id/productos   (público) propuesto|aprobado (restricted: 404 sin eco)
 *   GET  /api/activos                 (público) ?estado=&nodo=&tipo=&subnodo=&n1= (PIZ-R2 #545)
 *   GET  /api/operativa/:activoId      (público) horario/temporada/capacidad honesta
 *
 * Reglas vivas: R5 (ningún error HTTP se vuelve []; siempre ErrorA1) · R15
 * (sin simulación: testimonio/detected/received/propuesto; la moderación ES
 * la validación) · ADR-027/Ley 25.326 (el cliente jamás envía PII; el
 * consentimiento nunca viene pre-marcado) · ADR-035 (fuentes citables).
 */

import type { EstadoSesion, RolPlataforma, TransporteSesion } from './sesion';
import { RATE_LIMIT_POR_ROL, RATE_LIMIT_VISITANTE } from './sesion';

/* ------------------------------------------------------------------ */
/* Componentes del artefacto (serie docs/artefactos/ v0.1, PR #267)    */
/* ------------------------------------------------------------------ */

export type ComponenteA1Id =
  | 'mapa_territorio'
  | 'reporte_ciudadano'
  | 'ficha_valoracion'
  | 'banco_potencialidades'
  | 'observaciones_patrimoniales'
  | 'directorio_produccion'
  | 'comercios_lectura'
  | 'kpis_publicos'
  | 'asistente_territorial';

export type EstadoComponente = 'en_main' | 'en_rama' | 'propuesto';

export interface ComponenteA1 {
  id: ComponenteA1Id;
  titulo: string;
  estado: EstadoComponente;
  detalle: string;
}

/**
 * Estado honesto contrastado contra main @ 77500be y la cola de PRs abiertos.
 * El asistente territorial vive en main (POST /api/nodos/:key/ask, VIG-006)
 * pese a que la spec v0.1 lo marcaba propuesto — se declara 'en_main' por
 * realidad observada (R15); actualización de la serie docs propuesta a la DH.
 */
export const COMPONENTES_A1: readonly ComponenteA1[] = [
  { id: 'mapa_territorio', titulo: 'Mapa y territorio', estado: 'en_main', detalle: 'nodos, subnodos, capas y features con estado honesto (GET públicos)' },
  { id: 'reporte_ciudadano', titulo: 'Reporte ciudadano', estado: 'en_main', detalle: "POST nace 'received'; duplicados sugeridos ADR-039 en la UI (pre-chequeo + respuesta del alta) y «usar mi ubicación» (PIZ-R6 #549)" },
  { id: 'ficha_valoracion', titulo: 'Ficha de valoración de espacio público', estado: 'en_main', detalle: '7 dimensiones ratificadas (#149), testimonio → corroborada | descartada (EV-038)' },
  { id: 'banco_potencialidades', titulo: 'Banco de Potencialidades (Bloque 9)', estado: 'en_main', detalle: 'oportunidades con evidencia obligatoria y consentimiento (#160, EV-039)' },
  { id: 'observaciones_patrimoniales', titulo: 'Observaciones patrimoniales', estado: 'en_rama', detalle: 'PR #253 (VIG-009) en cola — sin merge aún, sin cableado (R15)' },
  { id: 'directorio_produccion', titulo: 'Directorio y producción', estado: 'en_main', detalle: 'activos, productos y operativa (solo aprobado+public, VIG-002/005)' },
  { id: 'comercios_lectura', titulo: 'Comercios (lectura)', estado: 'en_rama', detalle: 'MK-1 #246–#250 en cola de merge — sin cableado (R15)' },
  { id: 'kpis_publicos', titulo: 'KPIs públicos', estado: 'en_main', detalle: 'set honesto v1, count 0 honesto (VIG-003, EV-043)' },
  { id: 'asistente_territorial', titulo: 'Asistente territorial', estado: 'en_main', detalle: 'POST /api/nodos/:key/ask — plantillas autorizadas sin LLM, human_review pending' },
];

/* ------------------------------------------------------------------ */
/* Matriz de permisos componente × rol (spec A1 v0.1 §3)               */
/* ------------------------------------------------------------------ */

export type PermisoA1 = 'leer' | 'escribir' | null;

export interface ColumnasPermiso {
  visitante: PermisoA1;
  ciudadano: PermisoA1;
  vecino: PermisoA1;
}

export const MATRIZ_PERMISOS_A1: Record<ComponenteA1Id, ColumnasPermiso> = {
  mapa_territorio: { visitante: 'leer', ciudadano: 'leer', vecino: 'leer' },
  reporte_ciudadano: { visitante: 'leer', ciudadano: 'escribir', vecino: 'escribir' },
  ficha_valoracion: { visitante: 'leer', ciudadano: 'escribir', vecino: 'escribir' },
  banco_potencialidades: { visitante: 'leer', ciudadano: 'escribir', vecino: 'escribir' },
  observaciones_patrimoniales: { visitante: 'leer', ciudadano: 'escribir', vecino: 'escribir' },
  directorio_produccion: { visitante: 'leer', ciudadano: 'leer', vecino: 'leer' },
  comercios_lectura: { visitante: 'leer', ciudadano: 'leer', vecino: 'leer' },
  kpis_publicos: { visitante: 'leer', ciudadano: 'leer', vecino: 'leer' },
  asistente_territorial: { visitante: 'leer', ciudadano: 'leer', vecino: 'leer' },
};

/* ------------------------------------------------------------------ */
/* Capacidades derivadas del estado de sesión                          */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* PROT-A1 R3 (#420, épica #418): vistas del artefacto. La vista ES el */
/* estado: mini-router interno del panel (Opción A de #419 ratificada — */
/* pliegue al M0, sin react-router ni URL global de la app contenedora). */
/* ------------------------------------------------------------------ */

export type VistaA1 =
  | 'inicio'
  | 'estado'
  | 'reportes'
  | 'territorio'
  | 'fichas'
  | 'oportunidades'
  | 'directorio'
  | 'kpis'
  | 'asistente';

export interface VistaDefA1 {
  id: VistaA1;
  titulo: string;
  descripcion: string;
  /** La vista incluye escritura ciudadana: exige sesión iniciada (guard honesto, no fricción). */
  escritura: boolean;
}

/** Las 9 vistas del Ciudadano Residente (prototipo A1 v0.5 aterrizado). */
export const VISTAS_A1: readonly VistaDefA1[] = [
  { id: 'inicio', titulo: 'Inicio', descripcion: 'qué puedo hacer acá y con qué techo honesto', escritura: false },
  { id: 'estado', titulo: 'Componentes y estado', descripcion: 'los 9 componentes de la spec con estado honesto y permisos reales', escritura: false },
  { id: 'reportes', titulo: 'Reportes', descripcion: 'lectura pública del nodo, reportar un hecho observable y mis reportes', escritura: true },
  { id: 'territorio', titulo: 'Territorio', descripcion: 'features y subnodos del vocabulario del nodo (carga perezosa)', escritura: false },
  { id: 'fichas', titulo: 'Fichas de valoración', descripcion: 'testimonios comunitarios de espacio público (7 dimensiones)', escritura: true },
  { id: 'oportunidades', titulo: 'Banco de Potencialidades', descripcion: 'potencialidades del Bloque 9 con evidencia obligatoria', escritura: true },
  { id: 'directorio', titulo: 'Directorio y producción', descripcion: 'listado real de activos aprobados, con productos y operativa (solo lo verificado)', escritura: false },
  { id: 'kpis', titulo: 'KPIs', descripcion: 'set honesto v1 con count 0 y null ≠ 0', escritura: false },
  { id: 'asistente', titulo: 'Asistente territorial', descripcion: 'RAG sin LLM sobre contenido autorizado del nodo', escritura: false },
];

export interface CapacidadesA1 {
  esVisitante: boolean;
  /** Modo synthetic: demo SINTÉTICO declarada — las escrituras no se acreditan (R15). */
  esDemo: boolean;
  rol: RolPlataforma | null;
  techoReqsMin: number;
  /** La escritura ciudadana exige sesión JWT real (POST requiere requireJwt). */
  puedeEscribir: boolean;
  /** GET /api/reportes/mios exige sesión; el visitante no tiene 'míos'. */
  puedeVerMios: boolean;
}

export function capacidadesA1(estado: EstadoSesion): CapacidadesA1 {
  if (estado.tipo === 'demo_sintetico') {
    return { esVisitante: true, esDemo: true, rol: null, techoReqsMin: RATE_LIMIT_VISITANTE, puedeEscribir: false, puedeVerMios: false };
  }
  if (estado.tipo === 'sesion') {
    const rol = estado.usuario.rol;
    return { esVisitante: false, esDemo: false, rol, techoReqsMin: RATE_LIMIT_POR_ROL[rol] ?? RATE_LIMIT_VISITANTE, puedeEscribir: true, puedeVerMios: true };
  }
  return { esVisitante: true, esDemo: false, rol: null, techoReqsMin: RATE_LIMIT_VISITANTE, puedeEscribir: false, puedeVerMios: false };
}

/**
 * Permiso visible en la matriz para el rol actual. Los roles de plataforma
 * con sesión distintos de ciudadano/vecino leen la columna vecino: en v1 la
 * escritura A1 con sesión es la misma (requireJwt); la diferenciación por
 * competencias vive en A3/A4.
 */
export function permisoVisible(componente: ComponenteA1Id, caps: CapacidadesA1): PermisoA1 {
  const fila = MATRIZ_PERMISOS_A1[componente];
  if (!caps.puedeEscribir) {
    return fila.visitante;
  }
  return caps.rol === 'ciudadano' ? fila.ciudadano : fila.vecino;
}

/* ------------------------------------------------------------------ */
/* Errores honestos (R5: jamás [])                                     */
/* ------------------------------------------------------------------ */

export type CodigoErrorA1 =
  | 'credenciales'
  | 'datos'
  | 'categoria'
  | 'pii'
  | 'sin_sello'
  | 'nodo'
  | 'no_encontrado'
  | 'no_disponible';

/** Cómo terminó el pedido: lo que hace falta para decirlo en palabras sin
 * mostrar el mensaje del servidor (FallaEnPalabras, ficha §2.2). */
export type MotivoErrorA1 = 'sinConexion' | 'respuestaIlegible' | { estado: number };

export class ErrorA1 extends Error {
  codigo: CodigoErrorA1;
  motivo: MotivoErrorA1 | null;
  constructor(codigo: CodigoErrorA1, mensaje: string, motivo: MotivoErrorA1 | null = null) {
    super(mensaje);
    this.name = 'ErrorA1';
    this.codigo = codigo;
    this.motivo = motivo;
  }
}

/* ------------------------------------------------------------------ */
/* Tipos del dominio A1 (espejo EXACTO de @delocalsoy/contracts)       */
/* ------------------------------------------------------------------ */

export interface CategoriaNodo {
  id: string;
  code: string;
  label: string;
  layer: string;
}

export interface ReportePublico {
  id: string;
  categoria: string;
  descripcion: string;
  estado: string;
  lat: number | null;
  lng: number | null;
  created_at: string;
  is_synthetic: boolean;
}

export interface TransicionReporte {
  estado_anterior: string;
  estado_nuevo: string;
  justificacion: string;
  moderador_hash: string;
  occurred_at: string;
}

export interface ReporteMio extends ReportePublico {
  nodo_key: string | null;
  transiciones: TransicionReporte[];
}

/**
 * ReporteDuplicadoSugerido (contrato CORE-005 R5 / ADR-039 / PIZ-R6 #549):
 * fila de duplicados_sugeridos de la respuesta del alta — SUGERENCIA de
 * lectura: NADA se fusiona, persiste o sella; corroborar ≠ duplicar.
 */
export interface DuplicadoSugerido {
  id: string;
  categoria: string;
  estado: string;
  lat: number | null;
  lng: number | null;
  distancia_m: number | null;
  created_at: string;
}

/** PIZ-R6 (#549): estados abiertos sugeribles — espejo del SQL de la API
 * (received | evaluating | in_progress; resolved y descartado dejan de
 * ser sugeribles). */
export const ESTADOS_ABIERTOS_REPORTE: ReadonlyArray<string> = ['received', 'evaluating', 'in_progress'];

/** PIZ-R6 (#549): radio del pre-chequeo local de duplicados — el MISMO
 * default declarado por la API (REPORTES_DUPLICADOS_RADIO_M = 100 m,
 * ADR-039). Es ayuda para decidir, no autoridad: la sugerencia real
 * llega en la respuesta del alta via PostGIS (ST_DWithin geography). */
export const RADIO_PRE_CHEQUEO_M = 100;

/** Distancia haversine en metros (PIZ-R6): cálculo presentacional puro
 * para el pre-chequeo local sobre la bandeja pública ya cargada (MK-3c).
 * La distancia AUTORITATIVA es la del servidor (ST_Distance geography). */
export function distanciaMetrosLatLon(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * ReporteAltaSchema (contracts): lat/lng son NÚMEROS EXIGIDOS con rango
 * SRID=4326 — un reporte sin punto propio no es cartografiable (R2, #206).
 */
export interface NuevoReporte {
  nodo_key: string;
  categoria: string;
  descripcion: string;
  lat: number;
  lng: number;
  /** REF-R10b (#669, LIC-R3 #452): frame del practicante — con la clave
   * "relevamiento" el POST activa el canal acreditado (compuerta DL-7:
   * 403 real sin sello, patrón VIG-011). Espejo EXACTO de contracts:
   * version 'v1.0', 4 dimensiones de TEXTO del espacio (jamás puntajes,
   * R5/ADR-036) y evidencia obligatoria (ADR-035). */
  relevamiento?: RelevamientoTramoAlta;
}

/** Las 4 dimensiones del canon MDPI (protocolo LIC-R2 §4): observables del
 * ESPACIO público, texto descriptivo — JAMÁS puntajes de personas ni de
 * accesibilidad (R5/ADR-036). */
export interface RelevamientoDimensionesAlta {
  funcional: string;
  seguridad: string;
  confort: string;
  destino: string;
}

/** Evidencia OBLIGATORIA (DL-7, ADR-035): fotografía del tramo (NUNCA de
 * personas — R5/ADR-036), observación de campo o documento público. */
export interface RelevamientoEvidenciaAlta {
  evidence_type: 'fotografia_tramo' | 'observacion_campo' | 'documento_publico';
  descripcion: string;
  reference_url?: string;
}

/** Frame del practicante (PracticaRelevamientoDetalleSchema, contracts). */
export interface RelevamientoTramoAlta {
  feature_id: string;
  version: 'v1.0';
  fecha_relevamiento: string;
  metodo: string;
  dimensiones: RelevamientoDimensionesAlta;
  evidencia: RelevamientoEvidenciaAlta;
}

/** PIZ-R6 (#549): respuesta del alta ciudadana ENRIQUECIDA por la API (ADR-039):
 * duplicados sugeridos + flag honesto de verificación. duplicados_verificados
 * false = el servidor no pudo correr la búsqueda (fail-open honesto) — NUNCA
 * se lee como «sin duplicados» (R15). */
export interface AltaReporte {
  reporte: ReportePublico;
  idempotente: boolean;
  duplicados_sugeridos: DuplicadoSugerido[];
  duplicados_verificados: boolean;
}

export interface FeatureNodo {
  id: string;
  layer: string;
  domain: string;
  titulo: string;
  tipo: string;
  estado: string;
  fuente_label: string;
  observado_at: string | null;
  lat: number | null;
  lng: number | null;
  is_synthetic: boolean;
}

export interface CapaNodo {
  id: string;
  key: string;
  [extra: string]: unknown;
}

export interface SubnodoNodo {
  key: string;
  type: string;
  parent_key: string | null;
  boundary_status: string | null;
  [extra: string]: unknown;
}

/** 7 dimensiones ratificadas (#149) — FichaRespuestasV1Schema exacto, v1|v1.1
 * (PIZ-R4 #547: `no_sabe` declarado en las escalas de las dimensiones 2-7). */
export interface FichaRespuestasV1 {
  usos_vitalidad: {
    usos_detectados: Array<'recreo' | 'deporte' | 'reunion' | 'descanso' | 'feria' | 'cultura' | 'transito'>;
    nivel_actividad: 'baja' | 'media' | 'alta';
    observaciones?: string;
  };
  accesibilidad: {
    rampa_acceso: 'si' | 'parcial' | 'no' | 'desconocido' | 'no_sabe';
    estado_vereda: 'bueno' | 'regular' | 'malo' | 'desconocido' | 'no_sabe';
    obstaculos: boolean;
  };
  sombra_arbolado: {
    arbolado_presente: boolean;
    sombra_horario_central: 'abundante' | 'parcial' | 'escasa' | 'nula' | 'desconocido' | 'no_sabe';
    lectura_3_30_300?: string;
  };
  agua_xerojardin: {
    riego: 'si' | 'no' | 'desconocido' | 'no_sabe';
    perdidas_visibles: boolean;
    especies_apto_clima: 'si' | 'no' | 'desconocido' | 'no_sabe';
  };
  seguridad_disenio: {
    iluminacion: 'buena' | 'regular' | 'mala' | 'desconocido' | 'no_sabe';
    visibilidad: 'buena' | 'regular' | 'mala' | 'desconocido' | 'no_sabe';
    mantenimiento: 'bueno' | 'regular' | 'malo' | 'desconocido' | 'no_sabe';
    destinos_activos_cercanos: boolean;
  };
  equipamiento: {
    bancos: boolean;
    juegos_infantiles: boolean;
    canchas: boolean;
    basureros: boolean;
    bebedero: boolean;
    otro?: string;
  };
  custodia: {
    custodia_presente: boolean;
    tipo_acuerdo: 'vecinal' | 'escolar' | 'club' | 'otro' | 'ninguno' | 'no_sabe';
  };
  notas?: string;
}

export interface NuevaFicha {
  nodo_key: string;
  feature_id: string;
  version: 'v1' | 'v1.1';
  respuestas: FichaRespuestasV1;
}

export interface FichaPublica {
  id: string;
  nodo_key: string;
  feature_id: string;
  version: string;
  respuestas: Record<string, unknown>;
  estado: string;
  corroboracion: string | null;
  created_at: string;
  updated_at: string;
  feature_titulo: string | null;
  feature_lat: number | null;
  feature_lng: number | null;
  feature_is_synthetic: boolean | null;
  feature_fuente_label: string | null;
  estado_publico: 'validado' | 'testimonio';
}

export type TipoOportunidad =
  | 'human_capacity'
  | 'productive_capacity'
  | 'physical_asset'
  | 'institutional_asset'
  | 'cultural_asset'
  | 'detected_demand'
  | 'market_gap'
  | 'partnership_opportunity'
  | 'investment_opportunity'
  | 'policy_opportunity';

export const TIPOS_OPORTUNIDAD: ReadonlyArray<{ valor: TipoOportunidad; etiqueta: string }> = [
  { valor: 'human_capacity', etiqueta: 'capacidad humana' },
  { valor: 'productive_capacity', etiqueta: 'capacidad productiva' },
  { valor: 'physical_asset', etiqueta: 'activo físico' },
  { valor: 'institutional_asset', etiqueta: 'activo institucional' },
  { valor: 'cultural_asset', etiqueta: 'activo cultural' },
  { valor: 'detected_demand', etiqueta: 'demanda detectada' },
  { valor: 'market_gap', etiqueta: 'vacío de mercado' },
  { valor: 'partnership_opportunity', etiqueta: 'oportunidad de vínculo' },
  { valor: 'investment_opportunity', etiqueta: 'oportunidad de inversión' },
  { valor: 'policy_opportunity', etiqueta: 'oportunidad de política' },
];

export type TipoEvidencia =
  | 'community_input'
  | 'survey'
  | 'platform_data'
  | 'field_observation'
  | 'institutional_document'
  | 'news_source'
  | 'statistical_source';

export const TIPOS_EVIDENCIA: ReadonlyArray<{ valor: TipoEvidencia; etiqueta: string }> = [
  { valor: 'community_input', etiqueta: 'aporte comunitario' },
  { valor: 'survey', etiqueta: 'relevamiento' },
  { valor: 'platform_data', etiqueta: 'datos de la plataforma' },
  { valor: 'field_observation', etiqueta: 'observación de campo' },
  { valor: 'institutional_document', etiqueta: 'documento institucional' },
  { valor: 'news_source', etiqueta: 'fuente periodística' },
  { valor: 'statistical_source', etiqueta: 'fuente estadística' },
];

export interface EvidenciaOportunidad {
  evidence_type: TipoEvidencia;
  descripcion: string;
  reference_url?: string;
}

export type RolActor = 'proposer' | 'beneficiary' | 'provider' | 'partner' | 'validator' | 'supporter';

export interface ActorOportunidad {
  role: RolActor;
  name?: string;
  consent_confirmed: boolean;
}

/**
 * ADR-027 (Ley 25.326): un actor nombrado exige consentimiento confirmado —
 * el contrato lo valida en el servidor; el cliente lo verifica ANTES de
 * llamar para no enviar PII sin consentimiento explícito.
 */
export function validarActorA1(actor: ActorOportunidad): string | null {
  if (actor.name !== undefined && actor.name.trim() !== '' && actor.consent_confirmed !== true) {
    return 'un actor nombrado exige consentimiento confirmado (ADR-027, Ley 25.326)';
  }
  return null;
}

export interface NuevaOportunidad {
  tipo: TipoOportunidad;
  titulo: string;
  descripcion: string;
  nodo_key: string;
  subnodo_key?: string;
  evidencia: EvidenciaOportunidad;
  actores?: ActorOportunidad[];
  tags?: string[];
}

export interface Oportunidad {
  id: string;
  tipo: string;
  titulo: string;
  descripcion: string;
  estado: string;
  nodo_key: string;
  subnodo_key: string | null;
  evidencia: Record<string, unknown>;
  actores: Array<Record<string, unknown>>;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface MiOportunidad {
  id: string;
  titulo: string;
  estado: string;
}

/** Cómo está lo que anotaste: solo lo publicado lo ve el resto. */
export function comoEstaLoAnotado(estado: string): string {
  if (estado === 'detected') return 'Esperando revisión';
  if (estado === 'under_review') return 'En revisión';
  if (estado === 'discarded') return 'No se publicó';
  if (estado === 'archived') return 'Archivada';
  return 'Publicada';
}

/* PIZ-R5 (#548, épica #543): página del listado del Banco. La API pagina
   de a 20 por contrato (NCAP-R6-ext #165: limit 1-100, offset ≥ 0) y
   reporta el total en el body y en el header X-DELocalSoy-Total-Count
   (EV-076). total null = respuesta sin número (honesto, R15). */
export interface PaginaOportunidades {
  items: Oportunidad[];
  count: number;
  total: number | null;
  offset: number;
}

export interface KpiSnapshot {
  nodo_key: string;
  kpi_key: string;
  valor: number | null;
  detalles: Record<string, number>;
  computed_at: string;
}


/**
 * Observatorio de indicadores (PIZ-R1 #544, épica #543 — LIC-R1 #457 /
 * LIC-R2 #453): espejo EXACTO de GET /api/nodos/:key/observatorio
 * (apps/api/src/routes/nodos.ts) sobre los catálogos de
 * @delocalsoy/contracts. null ≠ 0 (R15): sin fuente ingestado el
 * indicador NO se computa, jamás se estima.
 */
export interface SnapshotObservatorio {
  kpi_key: string;
  valor: number | null;
  detalles: Record<string, number>;
  computed_at: string;
}

export interface KpisObservatorio {
  total: number;
  snapshots: SnapshotObservatorio[];
  fecha_corte: string | null;
  nota: string;
}

export interface FichaMetodologica {
  clave: string;
  nombre: string;
  formula: string;
  fuente: string;
  cobertura: string;
}

export interface FamiliaSinFuente {
  familia: string;
  estado: string;
  valor: number | null;
  cautela: string;
}

export interface ObservatorioNodo {
  nodo_key: string;
  generado_en: string;
  regla: string;
  kpis: KpisObservatorio;
  fichas_metodologicas: FichaMetodologica[];
  familias_sin_fuente_ingestada: FamiliaSinFuente[];
}
export interface FuenteAsk {
  fuente: string;
  fecha?: string;
}

export interface FragmentoAsk {
  source_type: string;
  source_id: string;
  subnodo_key: string | null;
  texto: string;
  fuentes: FuenteAsk[];
}

export interface RespuestaAsk {
  nodo_key: string;
  pregunta: string;
  dato: FragmentoAsk[];
  dominio: string | null;
  interpretacion: string | null;
  sugerencia: string | null;
  fuentes: FuenteAsk[];
  confidence: number;
  recovered: number;
  human_review: 'pending';
}

export interface PreguntaAsk {
  pregunta: string;
  subnodo?: string;
  n1?: 'productivo_rural' | 'turistico' | 'patrimonial' | 'civico_social';
}

export interface ProductoCatalogo {
  id: string;
  activo_id: string;
  slug: string;
  nombre: string;
  categoria: string | null;
  temporada_meses: number[];
  estado: string;
  created_at: string;
}

export interface OperativaActivo {
  activo_id: string;
  titulo: string;
  tipo: string;
  nodo_key: string;
  subnodo_key: string | null;
  horario: string | null;
  temporada_meses: number[];
  capacity_status: string;
  capacidad_plazas: number | null;
  seguridad: string | null;
  habilitacion: Record<string, unknown>;
  procedencia: Record<string, unknown> | null;
}

/* PIZ-R2 (#545, épica #543): el directorio LISTA — no interroga.       */
/* Activo del listado público GET /api/activos (lectura anónima;        */
/* restricted queda excluido, ADR-036). El detalle completo vive en la  */
/* API; el panel solo presenta.                                          */
export interface ActivoDirectorio {
  id: string;
  tipo: string;
  titulo: string;
  descripcion: string;
  estado: string;
  nodo_key: string;
  subnodo_key: string | null;
  lat: number | null;
  lng: number | null;
  is_synthetic: boolean;
  created_at: string;
}

/* ------------------------------------------------------------------ */
/* Cliente HTTP puro (transporte y token inyectables)                  */
/* ------------------------------------------------------------------ */

export interface ClienteA1 {
  categorias(nodoKey: string): Promise<CategoriaNodo[]>;
  reportesPublicos(nodoKey: string): Promise<ReportePublico[]>;
  crearReporte(nuevo: NuevoReporte): Promise<AltaReporte>;
  /** PIZ-R6 (#549): corroboración (POST /api/reportes/:id/corroboracion) —
   * corroborar ≠ duplicar (ADR-039); JWT; el autor no corrobora el propio. */
  corroborar(reporteId: string, opts?: { nota?: string }): Promise<{ peso: boolean; idempotente: boolean }>;
  mios(): Promise<ReporteMio[]>;
  historial(reporteId: string): Promise<TransicionReporte[]>;
  features(nodoKey: string): Promise<FeatureNodo[]>;
  capas(nodoKey: string): Promise<CapaNodo[]>;
  subnodos(nodoKey: string): Promise<SubnodoNodo[]>;
  fichas(filtros?: { nodo?: string; estado?: 'corroborada' | 'testimonio' }): Promise<FichaPublica[]>;
  crearFicha(nueva: NuevaFicha): Promise<{ ficha: FichaPublica; idempotente: boolean }>;
  oportunidades(filtros?: { nodo?: string; tipo?: string; estado?: string; subnodo?: string; limit?: number; offset?: number }): Promise<Oportunidad[]>;
  /** PIZ-R5 (#548): página del Banco con el total del servidor (body + header). */
  oportunidadesPagina(filtros?: { nodo?: string; tipo?: string; estado?: string; subnodo?: string; limit?: number; offset?: number }): Promise<PaginaOportunidades>;
  /** PIZ-R5 (#548): detalle público GET /api/oportunidades/:id (sin publicar = 404). */
  oportunidadDetalle(id: string): Promise<Oportunidad>;
  /** Lo que anotó esta cuenta, también lo que todavía no revisó nadie. */
  misOportunidades(): Promise<MiOportunidad[]>;
  postularOportunidad(nueva: NuevaOportunidad): Promise<{ oportunidad: Oportunidad; idempotente: boolean }>;
  kpis(nodoKey: string): Promise<KpiSnapshot[]>;
  observatorio(nodoKey: string): Promise<ObservatorioNodo>;
  ask(nodoKey: string, pregunta: PreguntaAsk): Promise<RespuestaAsk>;
  listarActivos(filtros?: { nodo?: string; estado?: string; tipo?: string; subnodo?: string; n1?: string }): Promise<ActivoDirectorio[]>;
  productos(activoId: string): Promise<ProductoCatalogo[]>;
  operativa(activoId: string): Promise<OperativaActivo>;
}

export interface OpcionesClienteA1 {
  transporte: TransporteSesion;
  token: () => string | null;
  baseReportes?: string;
  baseNodos?: string;
  baseFichas?: string;
  baseOportunidades?: string;
  baseActivos?: string;
}

interface Envelope {
  success?: boolean;
  data?: unknown;
  error?: unknown;
  idempotente?: boolean;
}

function texto(crudo: unknown): string {
  return typeof crudo === 'string' ? crudo : '';
}

function fecha(crudo: unknown): string {
  return typeof crudo === 'string' ? crudo : '';
}

function numeroOnulo(crudo: unknown): number | null {
  return typeof crudo === 'number' ? crudo : null;
}

function parseReporte(crudo: Record<string, unknown>): ReportePublico {
  return {
    id: texto(crudo.id),
    categoria: texto(crudo.categoria),
    descripcion: texto(crudo.descripcion),
    estado: texto(crudo.estado),
    lat: numeroOnulo(crudo.lat),
    lng: numeroOnulo(crudo.lng),
    created_at: fecha(crudo.created_at),
    is_synthetic: crudo.is_synthetic === true,
  };
}

function parseTransicion(crudo: Record<string, unknown>): TransicionReporte {
  return {
    estado_anterior: texto(crudo.estado_anterior),
    estado_nuevo: texto(crudo.estado_nuevo),
    justificacion: texto(crudo.justificacion),
    moderador_hash: texto(crudo.moderador_hash),
    occurred_at: fecha(crudo.occurred_at),
  };
}

function parseDuplicado(crudo: Record<string, unknown>): DuplicadoSugerido {
  return {
    id: texto(crudo.id),
    categoria: texto(crudo.categoria),
    estado: texto(crudo.estado),
    lat: numeroOnulo(crudo.lat),
    lng: numeroOnulo(crudo.lng),
    distancia_m: numeroOnulo(crudo.distancia_m),
    created_at: fecha(crudo.created_at),
  };
}

/** PIZ-R6 (#549): duplicados_sugeridos del alta — array ausente/malformado → [];
 * honesto: el fallo de la búsqueda ya viene declarado en duplicados_verificados. */
function parseDuplicados(crudo: unknown): DuplicadoSugerido[] {
  return Array.isArray(crudo) ? crudo.map((d) => parseDuplicado(d as Record<string, unknown>)) : [];
}

function parseFicha(crudo: Record<string, unknown>): FichaPublica {
  return {
    id: texto(crudo.id),
    nodo_key: texto(crudo.nodo_key),
    feature_id: texto(crudo.feature_id),
    version: texto(crudo.version),
    respuestas: (crudo.respuestas ?? {}) as Record<string, unknown>,
    estado: texto(crudo.estado),
    corroboracion: crudo.corroboracion === null || crudo.corroboracion === undefined ? null : texto(crudo.corroboracion),
    created_at: fecha(crudo.created_at),
    updated_at: fecha(crudo.updated_at),
    feature_titulo: crudo.feature_titulo === null || crudo.feature_titulo === undefined ? null : texto(crudo.feature_titulo),
    feature_lat: crudo.feature_lat === null || crudo.feature_lat === undefined ? null : numeroOnulo(crudo.feature_lat),
    feature_lng: crudo.feature_lng === null || crudo.feature_lng === undefined ? null : numeroOnulo(crudo.feature_lng),
    feature_is_synthetic: crudo.feature_is_synthetic === null || crudo.feature_is_synthetic === undefined ? null : crudo.feature_is_synthetic === true,
    feature_fuente_label: crudo.feature_fuente_label === null || crudo.feature_fuente_label === undefined ? null : texto(crudo.feature_fuente_label),
    estado_publico: texto(crudo.estado_publico) === 'validado' ? 'validado' : 'testimonio',
  };
}

function parseOportunidad(crudo: Record<string, unknown>): Oportunidad {
  return {
    id: texto(crudo.id),
    tipo: texto(crudo.tipo),
    titulo: texto(crudo.titulo),
    descripcion: texto(crudo.descripcion),
    estado: texto(crudo.estado),
    nodo_key: texto(crudo.nodo_key),
    subnodo_key: crudo.subnodo_key === null || crudo.subnodo_key === undefined ? null : texto(crudo.subnodo_key),
    evidencia: (crudo.evidencia ?? {}) as Record<string, unknown>,
    actores: Array.isArray(crudo.actores) ? (crudo.actores as Array<Record<string, unknown>>) : [],
    tags: Array.isArray(crudo.tags) ? (crudo.tags as unknown[]).map((t) => texto(t)).filter((t) => t !== '') : [],
    created_at: fecha(crudo.created_at),
    updated_at: fecha(crudo.updated_at),
  };
}

function parseKpi(crudo: Record<string, unknown>): KpiSnapshot {
  const detallesCrudos = crudo.detalles;
  const detalles: Record<string, number> = {};
  if (detallesCrudos !== null && detallesCrudos !== undefined && typeof detallesCrudos === 'object') {
    for (const [clave, valor] of Object.entries(detallesCrudos as Record<string, unknown>)) {
      if (typeof valor === 'number') {
        detalles[clave] = valor;
      }
    }
  }
  return {
    nodo_key: texto(crudo.nodo_key),
    kpi_key: texto(crudo.kpi_key),
    valor: crudo.valor === null ? null : numeroOnulo(crudo.valor),
    detalles,
    computed_at: fecha(crudo.computed_at),
  };
}

function parseSnapshotObservatorio(crudo: Record<string, unknown>): SnapshotObservatorio {
  const detallesCrudos = crudo.detalles;
  const detalles: Record<string, number> = {};
  if (detallesCrudos !== null && detallesCrudos !== undefined && typeof detallesCrudos === 'object') {
    for (const [clave, valor] of Object.entries(detallesCrudos as Record<string, unknown>)) {
      if (typeof valor === 'number') {
        detalles[clave] = valor;
      }
    }
  }
  return {
    kpi_key: texto(crudo.kpi_key),
    valor: crudo.valor === null ? null : numeroOnulo(crudo.valor),
    detalles,
    computed_at: fecha(crudo.computed_at),
  };
}

function parseFichaMetodologica(crudo: Record<string, unknown>): FichaMetodologica {
  return {
    clave: texto(crudo.clave),
    nombre: texto(crudo.nombre),
    formula: texto(crudo.formula),
    fuente: texto(crudo.fuente),
    cobertura: texto(crudo.cobertura),
  };
}

function parseFamiliaSinFuente(crudo: Record<string, unknown>): FamiliaSinFuente {
  return {
    familia: texto(crudo.familia),
    estado: texto(crudo.estado),
    valor: numeroOnulo(crudo.valor),
    cautela: texto(crudo.cautela),
  };
}

function textOnulo(crudo: unknown): string | null {
  return typeof crudo === 'string' && crudo !== '' ? crudo : null;
}

function parseObservatorio(crudo: Record<string, unknown>): ObservatorioNodo {
  const kpis = (crudo.kpis ?? {}) as Record<string, unknown>;
  const snapshotsCrudos = Array.isArray(kpis.snapshots) ? kpis.snapshots : [];
  const fichasCrudas = Array.isArray(crudo.fichas_metodologicas) ? crudo.fichas_metodologicas : [];
  const familiasCrudas = Array.isArray(crudo.familias_sin_fuente_ingestada) ? crudo.familias_sin_fuente_ingestada : [];
  return {
    nodo_key: texto(crudo.nodo_key),
    generado_en: fecha(crudo.generado_en),
    regla: texto(crudo.regla),
    kpis: {
      total: typeof kpis.total === 'number' ? kpis.total : snapshotsCrudos.length,
      snapshots: snapshotsCrudos.map((s) => parseSnapshotObservatorio(s as Record<string, unknown>)),
      fecha_corte: textOnulo(kpis.fecha_corte),
      nota: texto(kpis.nota),
    },
    fichas_metodologicas: fichasCrudas.map((f) => parseFichaMetodologica(f as Record<string, unknown>)),
    familias_sin_fuente_ingestada: familiasCrudas.map((f) => parseFamiliaSinFuente(f as Record<string, unknown>)),
  };
}

function parseActivoDirectorio(crudo: Record<string, unknown>): ActivoDirectorio {
  return {
    id: texto(crudo.id),
    tipo: texto(crudo.tipo),
    titulo: texto(crudo.titulo),
    descripcion: texto(crudo.descripcion),
    estado: texto(crudo.estado),
    nodo_key: texto(crudo.nodo_key),
    subnodo_key: crudo.subnodo_key === null || crudo.subnodo_key === undefined ? null : texto(crudo.subnodo_key),
    lat: numeroOnulo(crudo.lat),
    lng: numeroOnulo(crudo.lng),
    is_synthetic: crudo.is_synthetic === true,
    created_at: fecha(crudo.created_at),
  };
}

function parseProducto(crudo: Record<string, unknown>): ProductoCatalogo {
  return {
    id: texto(crudo.id),
    activo_id: texto(crudo.activo_id),
    slug: texto(crudo.slug),
    nombre: texto(crudo.nombre),
    categoria: crudo.categoria === null || crudo.categoria === undefined ? null : texto(crudo.categoria),
    temporada_meses: Array.isArray(crudo.temporada_meses) ? (crudo.temporada_meses as unknown[]).map((m) => (typeof m === 'number' ? m : 0)).filter((m) => m >= 1 && m <= 12) : [],
    estado: texto(crudo.estado),
    created_at: fecha(crudo.created_at),
  };
}

/** PIZ-R5 (#548): total del encabezado X-DELocalSoy-Total-Count (EV-076).
 * El transporte de pruebas no expone headers: devuelve null y el caller
 * cae al total del body — honesto, nunca inventado (R15). */
function totalDelHeader(res: unknown): number | null {
  const headers = (res as { headers?: { get?: (k: string) => string | null } }).headers;
  if (!headers || typeof headers.get !== 'function') {
    return null;
  }
  const bruto = headers.get('X-DELocalSoy-Total-Count');
  if (bruto === null || bruto === undefined) {
    return null;
  }
  const n = Number(bruto);
  return Number.isFinite(n) ? n : null;
}

function query(params: Record<string, string | undefined>): string {
  const pares = Object.entries(params).filter(([, v]) => v !== undefined && v !== '');
  if (pares.length === 0) {
    return '';
  }
  return '?' + pares.map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v as string)).join('&');
}

export function crearClienteA1(opts: OpcionesClienteA1): ClienteA1 {
  const baseReportes: string = opts.baseReportes ?? '/api/reportes';
  const baseNodos: string = opts.baseNodos ?? '/api/nodos';
  const baseFichas: string = opts.baseFichas ?? '/api/fichas-valoracion';
  const baseOportunidades: string = opts.baseOportunidades ?? '/api/oportunidades';
  const baseActivos: string = opts.baseActivos ?? '/api';

  const llamar = async (
    ruta: string,
    init?: { method?: string; headers?: Record<string, string>; body?: string }
  ) => {
    try {
      return await opts.transporte(ruta, init);
    } catch {
      throw new ErrorA1('no_disponible', 'no se pudo contactar la plataforma', 'sinConexion');
    }
  };

  const leerJson = async (res: { json(): Promise<unknown> }): Promise<Envelope> => {
    try {
      const cuerpo = (await res.json()) as Envelope;
      if (!cuerpo || typeof cuerpo !== 'object') {
        throw new Error('malformado');
      }
      return cuerpo;
    } catch {
      throw new ErrorA1('no_disponible', 'respuesta malformada de la plataforma', 'respuestaIlegible');
    }
  };

  const headersToken = (): Record<string, string> => {
    const token = opts.token();
    if (!token) {
      throw new ErrorA1('credenciales', 'se requiere sesión iniciada para esta acción');
    }
    return { Authorization: 'Bearer ' + token };
  };

  const lista = (cuerpo: Envelope, status: number): unknown[] => {
    if (Array.isArray(cuerpo.data)) {
      return cuerpo.data;
    }
    throw new ErrorA1('no_disponible', 'respuesta malformada (HTTP ' + status + ')');
  };

  /** Mapeo honesto del alta ciudadana: 201 nuevo · 200 idempotente · resto error. */
  const alta = async (ruta: string, body: unknown): Promise<{ res: unknown; cuerpo: Envelope; idempotente: boolean; status: number }> => {
    const res = await llamar(ruta, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headersToken() },
      body: JSON.stringify(body),
    });
    const cuerpo = await leerJson(res);
    if (res.status === 201 || res.status === 200) {
      if (!cuerpo.data) {
        throw new ErrorA1('no_disponible', 'respuesta malformada del alta', 'respuestaIlegible');
      }
      return { res, cuerpo, idempotente: res.status === 200 || cuerpo.idempotente === true, status: res.status };
    }
    const mensaje = texto(cuerpo.error);
    if (res.status === 400) {
      if (mensaje.includes('datos personales identificables')) {
        throw new ErrorA1('pii', mensaje);
      }
      if (mensaje.includes('categoría inexistente')) {
        throw new ErrorA1('categoria', mensaje);
      }
      throw new ErrorA1('datos', mensaje || 'datos inválidos');
    }
    if (res.status === 401) {
      throw new ErrorA1('credenciales', 'sesión no válida — iniciá sesión de nuevo');
    }
    if (res.status === 403) {
      // LIC-R3 (#452, REF-R10b #669): compuerta DL-7 del canal relevamiento —
      // 403 real sin sello practica.acreditada. Código honesto propio.
      throw new ErrorA1('sin_sello', mensaje || 'tu cuenta no tiene la práctica acreditada para esta acción');
    }
    if (res.status === 404) {
      throw new ErrorA1('no_encontrado', mensaje || 'no encontrado');
    }
    if (res.status === 429) {
      throw new ErrorA1('no_disponible', 'demasiados intentos — esperá un momento (techo por rol)', { estado: 429 });
    }
    throw new ErrorA1('no_disponible', mensaje || 'HTTP ' + res.status, { estado: res.status });
  };

  const lectura = async (ruta: string, sobre404: () => ErrorA1): Promise<Envelope> => {
    const res = await llamar(ruta);
    const cuerpo = await leerJson(res);
    if (res.status === 200) {
      return cuerpo;
    }
    if (res.status === 404) {
      throw sobre404();
    }
    if (res.status === 400) {
      throw new ErrorA1('datos', texto(cuerpo.error) || 'filtros inválidos');
    }
    throw new ErrorA1('no_disponible', texto(cuerpo.error) || 'HTTP ' + res.status);
  };

  /* ---------------- lectura pública del vocabulario ---------------- */

  const categorias = async (nodoKey: string): Promise<CategoriaNodo[]> => {
    const cuerpo = await lectura(baseNodos + '/' + encodeURIComponent(nodoKey) + '/categorias', () => new ErrorA1('nodo', 'nodo no encontrado'));
    return lista(cuerpo, 200).map((c) => {
      const crudo = c as Record<string, unknown>;
      return { id: texto(crudo.id), code: texto(crudo.code), label: texto(crudo.label), layer: texto(crudo.layer) };
    });
  };

  const reportesPublicos = async (nodoKey: string): Promise<ReportePublico[]> => {
    const cuerpo = await lectura(baseNodos + '/' + encodeURIComponent(nodoKey) + '/reportes', () => new ErrorA1('nodo', 'nodo no encontrado'));
    // El servidor excluye 'descartado' (ADR-038): lo público es lo público.
    return lista(cuerpo, 200).map((r) => parseReporte(r as Record<string, unknown>));
  };

  const features = async (nodoKey: string): Promise<FeatureNodo[]> => {
    const cuerpo = await lectura(baseNodos + '/' + encodeURIComponent(nodoKey) + '/features', () => new ErrorA1('nodo', 'nodo no encontrado'));
    return lista(cuerpo, 200).map((f) => {
      const crudo = f as Record<string, unknown>;
      return {
        id: texto(crudo.id),
        layer: texto(crudo.layer),
        domain: texto(crudo.domain),
        titulo: texto(crudo.titulo),
        tipo: texto(crudo.tipo),
        estado: texto(crudo.estado),
        fuente_label: texto(crudo.fuente_label),
        observado_at: typeof crudo.observado_at === 'string' ? crudo.observado_at : null,
        lat: numeroOnulo(crudo.lat),
        lng: numeroOnulo(crudo.lng),
        is_synthetic: crudo.is_synthetic === true,
      };
    });
  };

  const capas = async (nodoKey: string): Promise<CapaNodo[]> => {
    const cuerpo = await lectura(baseNodos + '/' + encodeURIComponent(nodoKey) + '/capas', () => new ErrorA1('nodo', 'nodo no encontrado'));
    return lista(cuerpo, 200).map((c) => {
      const crudo = c as Record<string, unknown>;
      return { ...crudo, id: texto(crudo.id), key: texto(crudo.key) };
    });
  };

  const subnodos = async (nodoKey: string): Promise<SubnodoNodo[]> => {
    const cuerpo = await lectura(baseNodos + '/' + encodeURIComponent(nodoKey) + '/subnodos', () => new ErrorA1('nodo', 'nodo no encontrado'));
    return lista(cuerpo, 200).map((s) => {
      const crudo = s as Record<string, unknown>;
      return {
        ...crudo,
        key: texto(crudo.key),
        type: texto(crudo.type),
        parent_key: crudo.parent_key === null || crudo.parent_key === undefined ? null : texto(crudo.parent_key),
        boundary_status: crudo.boundary_status === null || crudo.boundary_status === undefined ? null : texto(crudo.boundary_status),
      };
    });
  };

  const kpis = async (nodoKey: string): Promise<KpiSnapshot[]> => {
    const cuerpo = await lectura(baseNodos + '/' + encodeURIComponent(nodoKey) + '/kpis', () => new ErrorA1('nodo', 'nodo no encontrado'));
    return lista(cuerpo, 200).map((k) => parseKpi(k as Record<string, unknown>));
  };

  /* ---------------- observatorio de indicadores (PIZ-R1 #544) ---------------- */

  const observatorio = async (nodoKey: string): Promise<ObservatorioNodo> => {
    const cuerpo = await lectura(baseNodos + '/' + encodeURIComponent(nodoKey) + '/observatorio', () => new ErrorA1('nodo', 'nodo no encontrado'));
    if (!cuerpo.data) {
      throw new ErrorA1('no_disponible', 'respuesta malformada del observatorio');
    }
    return parseObservatorio(cuerpo.data as Record<string, unknown>);
  };

  /* ---------------- reporte ciudadano (JWT) ---------------- */

  /* PIZ-R6 (#549, ADR-039): la respuesta del alta incluye duplicados_
     sugeridos y su flag honesto duplicados_verificados — el panel los
     presenta para que el vecino corrobore EN LUGAR de duplicar.
     duplicados_verificados ausente → false (fail-open honesto, R15:
     nunca «sin duplicados» no verificado). */
  const crearReporte = async (nuevo: NuevoReporte): Promise<AltaReporte> => {
    const { cuerpo, idempotente } = await alta(baseReportes, {
      nodo_key: nuevo.nodo_key,
      categoria: nuevo.categoria,
      descripcion: nuevo.descripcion,
      lat: nuevo.lat,
      lng: nuevo.lng,
      // REF-R10b (#669): el frame del practicante viaja solo cuando viene;
      // sin la clave, el alta CORE-005 queda intacta (patrón VIG-011).
      ...(nuevo.relevamiento ? { relevamiento: nuevo.relevamiento } : {}),
    });
    const reporte = parseReporte(cuerpo.data as Record<string, unknown>);
    const fila = cuerpo as Record<string, unknown>;
    return {
      reporte,
      idempotente,
      duplicados_sugeridos: parseDuplicados(fila.duplicados_sugeridos),
      duplicados_verificados: fila.duplicados_verificados === true,
    };
  };

  const mios = async (): Promise<ReporteMio[]> => {
    const res = await llamar(baseReportes + '/mios', { headers: headersToken() });
    const cuerpo = await leerJson(res);
    if (res.status === 200) {
      return lista(cuerpo, 200).map((r) => {
        const crudo = r as Record<string, unknown>;
        const transiciones = Array.isArray(crudo.transiciones)
          ? crudo.transiciones.map((t) => parseTransicion(t as Record<string, unknown>))
          : [];
        return { ...parseReporte(crudo), nodo_key: typeof crudo.nodo_key === 'string' ? crudo.nodo_key : null, transiciones };
      });
    }
    if (res.status === 401) {
      throw new ErrorA1('credenciales', 'sesión no válida — iniciá sesión de nuevo');
    }
    throw new ErrorA1('no_disponible', texto(cuerpo.error) || 'HTTP ' + res.status);
  };

  const historial = async (reporteId: string): Promise<TransicionReporte[]> => {
    const res = await llamar(baseReportes + '/' + encodeURIComponent(reporteId) + '/historial');
    const cuerpo = await leerJson(res);
    if (res.status === 200) {
      const data = cuerpo.data as Record<string, unknown> | undefined;
      const transiciones = data && Array.isArray(data.transiciones) ? data.transiciones : null;
      if (transiciones === null) {
        throw new ErrorA1('no_disponible', 'respuesta malformada del historial');
      }
      return transiciones.map((t) => parseTransicion(t as Record<string, unknown>));
    }
    if (res.status === 404) {
      // 'descartado' nunca es publicable (ADR-038): su historial es del reportero (/mios).
      throw new ErrorA1('no_encontrado', 'reporte no encontrado o no publicable');
    }
    throw new ErrorA1('no_disponible', texto(cuerpo.error) || 'HTTP ' + res.status);
  };

  /* PIZ-R6 (#549, épica #543 — ADR-039): corroboración ciudadana del
     reporte existente EN VEZ de duplicarlo: POST /api/reportes/:id/
     corroboracion (JWT). La comunidad corrobora, NUNCA verifica (R15):
     un reportante distinto = un peso. La nota opcional pasa el anti-PII
     del servidor (el cliente nunca exige identidad, ADR-027). 400/409 →
     datos (p. ej. el autor no corrobora el propio reporte), 404 →
     no_encontrado sin eco (ADR-036). */
  const corroborar = async (reporteId: string, opts?: { nota?: string }): Promise<{ peso: boolean; idempotente: boolean }> => {
    const body: Record<string, unknown> = {};
    const nota = opts?.nota;
    if (nota !== undefined && nota.trim() !== '') {
      body.nota = nota.trim();
    }
    const res = await llamar(baseReportes + '/' + encodeURIComponent(reporteId) + '/corroboracion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headersToken() },
      body: JSON.stringify(body),
    });
    const cuerpo = await leerJson(res);
    if (res.status === 200 || res.status === 201) {
      const data = (cuerpo.data ?? {}) as Record<string, unknown>;
      return { peso: data.peso === true, idempotente: res.status === 200 || cuerpo.idempotente === true };
    }
    const mensaje = texto(cuerpo.error);
    if (res.status === 400 || res.status === 409) {
      if (mensaje.includes('datos personales identificables')) {
        throw new ErrorA1('pii', mensaje);
      }
      throw new ErrorA1('datos', mensaje || 'corroboración rechazada');
    }
    if (res.status === 401) {
      throw new ErrorA1('credenciales', 'sesión no válida — iniciá sesión de nuevo');
    }
    if (res.status === 404) {
      throw new ErrorA1('no_encontrado', 'reporte no encontrado o cerrado');
    }
    if (res.status === 429) {
      throw new ErrorA1('no_disponible', 'demasiados intentos — esperá un momento (techo por rol)');
    }
    throw new ErrorA1('no_disponible', mensaje || 'HTTP ' + res.status);
  };

  /* ---------------- fichas de valoración (#149) ---------------- */

  const fichas = async (filtros?: { nodo?: string; estado?: 'corroborada' | 'testimonio' }): Promise<FichaPublica[]> => {
    const cuerpo = await lectura(baseFichas + query({ nodo: filtros?.nodo, estado: filtros?.estado }), () => new ErrorA1('datos', 'filtros inválidos'));
    return lista(cuerpo, 200).map((f) => parseFicha(f as Record<string, unknown>));
  };

  const crearFicha = async (nueva: NuevaFicha) => {
    const { cuerpo, idempotente } = await alta(baseFichas, {
      nodo_key: nueva.nodo_key,
      feature_id: nueva.feature_id,
      version: nueva.version,
      respuestas: nueva.respuestas,
    });
    const ficha = parseFicha(cuerpo.data as Record<string, unknown>);
    return { ficha, idempotente };
  };

  /* ---------------- Banco de Potencialidades (Bloque 9) ---------------- */

  const oportunidades = async (filtros?: { nodo?: string; tipo?: string; estado?: string; subnodo?: string; limit?: number; offset?: number }): Promise<Oportunidad[]> => {
    const cuerpo = await lectura(baseOportunidades + query({ nodo: filtros?.nodo, tipo: filtros?.tipo, estado: filtros?.estado, subnodo: filtros?.subnodo, limit: filtros?.limit !== undefined ? String(filtros.limit) : undefined, offset: filtros?.offset !== undefined ? String(filtros.offset) : undefined }), () => new ErrorA1('datos', 'filtros inválidos (discarded no es publicable)'));
    return lista(cuerpo, 200).map((o) => parseOportunidad(o as Record<string, unknown>));
  };

  /* PIZ-R5 (#548, épica #543): página del Banco — el listado respeta el
     default de la API (20) y declara el total con total del body o el
     header X-DELocalSoy-Total-Count (EV-076). 400 → ErrorA1 datos (R5). */
  const oportunidadesPagina = async (filtros?: { nodo?: string; tipo?: string; estado?: string; subnodo?: string; limit?: number; offset?: number }): Promise<PaginaOportunidades> => {
    const ruta = baseOportunidades + query({ nodo: filtros?.nodo, tipo: filtros?.tipo, estado: filtros?.estado, subnodo: filtros?.subnodo, limit: filtros?.limit !== undefined ? String(filtros.limit) : undefined, offset: filtros?.offset !== undefined ? String(filtros.offset) : undefined });
    const res = await llamar(ruta);
    const cuerpo = await leerJson(res);
    if (res.status === 400) {
      throw new ErrorA1('datos', texto(cuerpo.error) || 'paginación inválida (limit 1-100, offset ≥ 0)');
    }
    if (res.status !== 200) {
      throw new ErrorA1('no_disponible', texto(cuerpo.error) || 'HTTP ' + res.status);
    }
    const filas = lista(cuerpo, 200).map((o) => parseOportunidad(o as Record<string, unknown>));
    const fila = cuerpo as Record<string, unknown>;
    const totalBody = typeof fila.total === 'number' ? (fila.total as number) : null;
    const total = totalBody ?? totalDelHeader(res);
    return {
      items: filas,
      count: typeof fila.count === 'number' ? (fila.count as number) : filas.length,
      total,
      offset: filtros?.offset ?? 0,
    };
  };

  /* PIZ-R5 (#548): detalle público GET /api/oportunidades/:id — el
     'discarded' no existe para la lectura (404 sin eco, R15/ADR-038). */
  const oportunidadDetalle = async (id: string): Promise<Oportunidad> => {
    const cuerpo = await lectura(baseOportunidades + '/' + encodeURIComponent(id), () => new ErrorA1('no_encontrado', 'oportunidad no encontrada o no publicable'));
    if (!cuerpo.data) {
      throw new ErrorA1('no_disponible', 'respuesta malformada del detalle');
    }
    return parseOportunidad(cuerpo.data as Record<string, unknown>);
  };

  const misOportunidades = async (): Promise<MiOportunidad[]> => {
    const res = await llamar('/api/me/oportunidades', { headers: headersToken() });
    const cuerpo = await leerJson(res);
    if (res.status === 401) throw new ErrorA1('credenciales', 'tu sesión se venció: ingresá de nuevo');
    if (res.status !== 200) throw new ErrorA1('no_disponible', texto(cuerpo.error) || 'HTTP ' + res.status);
    return lista(cuerpo, 200).map((o) => {
      const fila = o as Record<string, unknown>;
      return { id: texto(fila.id), titulo: texto(fila.titulo), estado: texto(fila.estado) };
    });
  };

  const postularOportunidad = async (nueva: NuevaOportunidad) => {
    const body: Record<string, unknown> = {
      tipo: nueva.tipo,
      titulo: nueva.titulo,
      descripcion: nueva.descripcion,
      nodo_key: nueva.nodo_key,
      evidencia: nueva.evidencia,
    };
    if (nueva.subnodo_key !== undefined && nueva.subnodo_key !== '') {
      body.subnodo_key = nueva.subnodo_key;
    }
    if (nueva.actores !== undefined) {
      body.actores = nueva.actores;
    }
    if (nueva.tags !== undefined && nueva.tags.length > 0) {
      body.tags = nueva.tags;
    }
    const { cuerpo, idempotente } = await alta(baseOportunidades, body);
    const oportunidad = parseOportunidad(cuerpo.data as Record<string, unknown>);
    return { oportunidad, idempotente };
  };

  /* ---------------- asistente territorial (VIG-006, sin LLM) ---------------- */

  const ask = async (nodoKey: string, pregunta: PreguntaAsk): Promise<RespuestaAsk> => {
    const body: Record<string, unknown> = { pregunta: pregunta.pregunta };
    if (pregunta.subnodo !== undefined && pregunta.subnodo !== '') {
      body.subnodo = pregunta.subnodo;
    }
    if (pregunta.n1 !== undefined) {
      body.n1 = pregunta.n1;
    }
    const res = await llamar(baseNodos + '/' + encodeURIComponent(nodoKey) + '/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const cuerpo = await leerJson(res);
    if (res.status === 200 && cuerpo.data) {
      const crudo = cuerpo.data as Record<string, unknown>;
      const dato = Array.isArray(crudo.dato)
        ? (crudo.dato as Array<Record<string, unknown>>).map((f) => ({
            source_type: texto(f.source_type),
            source_id: texto(f.source_id),
            subnodo_key: f.subnodo_key === null || f.subnodo_key === undefined ? null : texto(f.subnodo_key),
            texto: texto(f.texto),
            fuentes: Array.isArray(f.fuentes) ? (f.fuentes as Array<Record<string, unknown>>).map((x) => ({ fuente: texto(x.fuente), fecha: typeof x.fecha === 'string' ? x.fecha : undefined })) : [],
          }))
        : [];
      const fuentes = Array.isArray(crudo.fuentes)
        ? (crudo.fuentes as Array<Record<string, unknown>>).map((x) => ({ fuente: texto(x.fuente), fecha: typeof x.fecha === 'string' ? x.fecha : undefined }))
        : [];
      return {
        nodo_key: texto(crudo.nodo_key),
        pregunta: texto(crudo.pregunta),
        dato,
        dominio: crudo.dominio === null || crudo.dominio === undefined ? null : texto(crudo.dominio),
        interpretacion: crudo.interpretacion === null || crudo.interpretacion === undefined ? null : texto(crudo.interpretacion),
        sugerencia: crudo.sugerencia === null || crudo.sugerencia === undefined ? null : texto(crudo.sugerencia),
        fuentes,
        confidence: typeof crudo.confidence === 'number' ? crudo.confidence : 0,
        recovered: typeof crudo.recovered === 'number' ? crudo.recovered : dato.length,
        human_review: 'pending',
      };
    }
    const mensaje = texto(cuerpo.error);
    if (res.status === 400) {
      throw new ErrorA1('datos', mensaje || 'pregunta inválida (3-300 caracteres)');
    }
    if (res.status === 404) {
      throw new ErrorA1('nodo', 'nodo no encontrado');
    }
    throw new ErrorA1('no_disponible', mensaje || 'HTTP ' + res.status);
  };

  /* ---------------- directorio y producción (VIG-005) ---------------- */

  // PIZ-R2 (#545, épica #543): el directorio LISTA — consulta real a
  // GET /api/activos con los filtros que la API ya soporta (nodo, estado,
  // tipo, subnodo, n1). El facetado del panel es presentación (MK-3c).
  const listarActivos = async (filtros?: { nodo?: string; estado?: string; tipo?: string; subnodo?: string; n1?: string }): Promise<ActivoDirectorio[]> => {
    const cuerpo = await lectura(
      baseActivos + '/activos' + query({ nodo: filtros?.nodo, estado: filtros?.estado, tipo: filtros?.tipo, subnodo: filtros?.subnodo, n1: filtros?.n1 }),
      () => new ErrorA1('datos', 'filtros inválidos')
    );
    return lista(cuerpo, 200).map((a) => parseActivoDirectorio(a as Record<string, unknown>));
  };

  const productos = async (activoId: string): Promise<ProductoCatalogo[]> => {
    // restricted: 404 SIN ECO (ADR-036) — el cliente no confirma existencia.
    const cuerpo = await lectura(baseActivos + '/activos/' + encodeURIComponent(activoId) + '/productos', () => new ErrorA1('no_encontrado', 'activo no encontrado'));
    return lista(cuerpo, 200).map((p) => parseProducto(p as Record<string, unknown>));
  };

  const operativa = async (activoId: string): Promise<OperativaActivo> => {
    const cuerpo = await lectura(baseActivos + '/operativa/' + encodeURIComponent(activoId), () => new ErrorA1('no_encontrado', 'activo no encontrado o sin operativa publicada'));
    if (!cuerpo.data) {
      throw new ErrorA1('no_disponible', 'respuesta malformada de la operativa');
    }
    const crudo = cuerpo.data as Record<string, unknown>;
    return {
      activo_id: texto(crudo.activo_id),
      titulo: texto(crudo.titulo),
      tipo: texto(crudo.tipo),
      nodo_key: texto(crudo.nodo_key),
      subnodo_key: crudo.subnodo_key === null || crudo.subnodo_key === undefined ? null : texto(crudo.subnodo_key),
      horario: crudo.horario === null || crudo.horario === undefined ? null : texto(crudo.horario),
      temporada_meses: Array.isArray(crudo.temporada_meses) ? (crudo.temporada_meses as unknown[]).map((m) => (typeof m === 'number' ? m : 0)).filter((m) => m >= 1 && m <= 12) : [],
      capacity_status: texto(crudo.capacity_status),
      capacidad_plazas: numeroOnulo(crudo.capacidad_plazas),
      seguridad: crudo.seguridad === null || crudo.seguridad === undefined ? null : texto(crudo.seguridad),
      habilitacion: (crudo.habilitacion ?? {}) as Record<string, unknown>,
      procedencia: (crudo.procedencia ?? null) as Record<string, unknown> | null,
    };
  };

  return {
    categorias,
    reportesPublicos,
    crearReporte,
    mios,
    historial,
    corroborar,
    features,
    capas,
    subnodos,
    fichas,
    crearFicha,
    oportunidades,
    oportunidadesPagina,
    oportunidadDetalle,
    misOportunidades,
    postularOportunidad,
    kpis,
    observatorio,
    ask,
    listarActivos,
    productos,
    operativa,
  };
}
