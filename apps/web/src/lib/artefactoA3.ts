/**
 * DELocalSoy.AR — Artefacto A3 (gestor y admin de nodo): matriz de permisos
 * v0.1, capacidades por sesión y cliente HTTP puro para las superficies
 * REALES de gestión (ART-R2, #271, épica #268). Lo que espera una decisión
 * (reportes, ofertas, altas, recursos, oportunidades y fichas) está en Gestión
 * desde el WP-2.12: lib/gestion.ts.
 *
 * Superficies contrastadas contra main @ 77500be (apps/api/src/routes +
 * packages/contracts/src/index.ts):
 *   GET   /api/patrimonio/:activoId      (público) ficha SIN sensible/sensible_nota (ADR-036)
 *   PATCH /api/patrimonio/:activoId      (moderador|admin) custodia + visibilidad
 *   GET   /api/fuentes[/:key]            (público) catálogo de procedencia (#147)
 *   GET   /api/ingestas[/:id]            (público) SOLO publicado — el pipeline en curso NO es listable
 *   POST  /api/ingestas                  (admin) ingesta curada NC-EV-09
 *   PATCH /api/ingestas/:id/estado        (admin) pipeline forward-only (#147)
 *   GET   /api/nodos/:key/kpis           (público) valor null != 0 (R15)
 *
 * Reglas vivas: R5 (errores tipados, jamás []) · ADR-036 (sensible_nota JAMÁS vuelve por GET — ni para moderadores) ·
 * Ley 25.326/ADR-027 (el gestor opera sobre hashes, nunca identidades).
 *
 * HALLAZGOS honestos del contraste (declarados, no escondidos):
 *  1. La API real solo reconoce RolSchema {ciudadano, moderador, admin}
 *     (ADR-031); los roles granulares gestor/custodio_territorial/admin_nodo/
 *     admin_hitub de la serie docs v0.1 son aspiracionales (◇). El 'admin'
 *     de la API NO es miembro de RolPlataforma de sesion.ts: este módulo
 *     normaliza 'admin' -> permisos plenos de gestión (corrección de
 *     derivación sesion.puedeModerar pendiente de decisión DH).
 *  2. El pipeline de ingestas en curso NO es listable: GET /api/ingestas
 *     filtra estado='publicado' (el resto queda para custodia, R15/ADR-036).
 *     El panel administra por id devuelto por el propio POST — jamás simula
 *     una bandeja de pendientes.
 *  3. 'sensible_nota' se ESCRIBE por PATCH pero NO existe lectura que la
 *     devuelva (el GET público la excluye por diseño) — el panel lo declara.
 *
 * Montaje único en ART-R5 (ArtefactosRoot): este módulo NO toca App.tsx ni
 * main.tsx (regla M0).
 */
import type { EstadoSesion, RolPlataforma } from './sesion';
import { RATE_LIMIT_POR_ROL, RATE_LIMIT_VISITANTE } from './sesion';
import type { KpiSnapshot } from './artefactoA1';

// Re-export de tipos compartidos: los paneles A3 consumen UNA sola fuente web de contratos.
export type { KpiSnapshot } from './artefactoA1';

/* ------------------------------------------------------------------ */
/* Componentes del artefacto (serie docs/artefactos/ v0.1, PR #267)    */
/* ------------------------------------------------------------------ */

export type ComponenteA3Id =
  | 'custodia_patrimonial'
  | 'fuentes_ingestas'
  | 'kpis_nodo'
  | 'alcance_por_nodo'
  | 'acreditar_practica'
  | 'publicar_aviso';

export type EstadoComponente = 'en_main' | 'en_rama' | 'propuesto';

export interface ComponenteA3 {
  id: ComponenteA3Id;
  titulo: string;
  resumen: string;
  /** Estado honesto contrastado en vivo (R15). */
  estado: EstadoComponente;
  traza: string;
}

export const COMPONENTES_A3: readonly ComponenteA3[] = [
  {
    id: 'custodia_patrimonial',
    titulo: 'Custodia patrimonial',
    resumen:
      'PATCH /api/patrimonio/:activoId: upsert de ficha + transición de visibilidad (public|generalized|restricted) con custodio_hash; sensible_nota SOLO en canal de gestión (nunca en GET público).',
    estado: 'en_main',
    traza: 'VIG-004 (#173, EV-044)',
  },
  {
    id: 'fuentes_ingestas',
    titulo: 'Catálogo de fuentes y pipeline de ingestas',
    resumen:
      'POST /api/ingestas (admin, NC-EV-09) + PATCH /api/ingestas/:id/estado forward-only (solo admin publica — decisión DH 2026-10-15); lectura pública solo de lo publicado.',
    estado: 'en_main',
    traza: 'NODO-CAU R2 (#200, EV-049)',
  },
  {
    id: 'kpis_nodo',
    titulo: 'KPIs del nodo',
    resumen: 'Consumidor vig003-kpi con recompute idempotente; restricted excluido; count 0 honesto; valor null != 0 (cobertura_geometrica).',
    estado: 'en_main',
    traza: 'VIG-003 (#182, EV-043)',
  },
  {
    id: 'alcance_por_nodo',
    titulo: 'Alcance por nodo (JWT scope)',
    resumen: 'NODE_SCOPE_FORBIDDEN: un gestor de Caucete no modera Capital — diseño lote-2, a ratificar (◇).',
    estado: 'propuesto',
    traza: 'diseño lote-2 / #136 (trabado)',
  },  {
    id: 'acreditar_practica',
    titulo: 'Acreditar práctica territorial (SOLO admin)',
    resumen:
      'POST /api/practicas/acreditar: atributo practica_* sobre la cuenta ciudadana (Opción B, patrón AR1) + sello practica.acreditada SIN PII; el mandato NUNCA se muestra (solo su hash server-side).',
    estado: 'en_main',
    traza: 'LIC-DLUI LIC-R3 #452 / OP-R2 #727 (épica #724)',
  },
  {
    id: 'publicar_aviso',
    titulo: 'Publicar aviso del nodo (SOLO admin)',
    resumen:
      'POST /api/comunicacion/avisos: sin fuente no hay aviso (DL-13.1), caducidad honesta salvo comunitario (DL-13.3), desmentido con certeza rumor_descartado (DL-13.4), anti-PII (Ley 25.326) e idempotencia por hash → 409.',
    estado: 'en_main',
    traza: 'LIC-DLUI DL-13 #451 / OP-R4 #726 (épica #724)',
  },

];

/* ------------------------------------------------------------------ */
/* Matriz de permisos declarada (docs v0.1) vs permiso EFECTIVO        */
/* ------------------------------------------------------------------ */

export type PermisoA3 = 'leer' | 'moderar' | 'administrar' | null;

export interface ColumnasPermisoA3 {
  moderador: PermisoA3;
  gestor: PermisoA3;
  custodio_territorial: PermisoA3;
  admin: PermisoA3;
  visitante: PermisoA3;
}

/**
 * Matriz DECLARADA de la serie docs v0.1. Los roles gestor y
 * custodio_territorial aún NO existen en la API real (RolSchema:
 * ciudadano|moderador|admin) — sus columnas son atribución ratificada de
 * la DH, no superficies ejecutables todavía (R15: se declaran, no se simulan).
 */
export const MATRIZ_PERMISOS_A3: Record<ComponenteA3Id, ColumnasPermisoA3> = {
  custodia_patrimonial: { moderador: 'moderar', gestor: null, custodio_territorial: 'moderar', admin: 'moderar', visitante: 'leer' },
  fuentes_ingestas: { moderador: 'leer', gestor: 'leer', custodio_territorial: null, admin: 'administrar', visitante: 'leer' },
  kpis_nodo: { moderador: 'leer', gestor: 'leer', custodio_territorial: 'leer', admin: 'leer', visitante: 'leer' },
  alcance_por_nodo: { moderador: null, gestor: null, custodio_territorial: null, admin: null, visitante: null },
  acreditar_practica: { moderador: null, gestor: null, custodio_territorial: null, admin: 'administrar', visitante: null },
  publicar_aviso: { moderador: null, gestor: null, custodio_territorial: null, admin: 'administrar', visitante: null },
};

/* ------------------------------------------------------------------ */
/* Capacidades por sesión (gates efectivos contra la API real)         */
/* ------------------------------------------------------------------ */

/** Rol observable: la API devuelve RolSchema {ciudadano, moderador, admin}. */
export type RolObservable = RolPlataforma | 'admin';

export interface CapacidadesA3 {
  esVisitante: boolean;
  /** Modo synthetic: demo SINTÉTICO declarada — la gestión no se acredita (R15). */
  esDemo: boolean;
  rol: RolObservable | null;
  techoReqsMin: number;
  /** Moderación (reportes/productos/fichas/oportunidades/patrimonio): moderador|admin. */
  puedeModerar: boolean;
  /** Pipeline de ingestas (alta + avance): SOLO admin (decisión DH 2026-10-15). */
  puedeAdministrarIngestas: boolean;
  /** OP-R2 (#727, épica #724): acreditación de práctica — SOLO admin. */
  puedeAcreditarPractica: boolean;
}

const ES_MODERADOR: ReadonlyArray<RolObservable> = ['moderador', 'admin', 'admin_nodo', 'admin_hitub'];
const ES_ADMIN: ReadonlyArray<RolObservable> = ['admin', 'admin_nodo', 'admin_hitub'];

export function capacidadesA3(estado: EstadoSesion): CapacidadesA3 {
  if (estado.tipo === 'demo_sintetico') {
    return {
      esVisitante: true,
      esDemo: true,
      rol: null,
      techoReqsMin: RATE_LIMIT_VISITANTE,
      puedeModerar: false,
      puedeAdministrarIngestas: false,
      puedeAcreditarPractica: false,
    };
  }
  if (estado.tipo === 'sesion') {
    // Hallazgo 1: la API devuelve rol 'admin' (RolSchema ADR-031), que no es
    // miembro del RolPlataforma de sesion.ts — se normaliza acá: 'admin' es
    // moderador pleno + publicador de ingestas. La corrección de derivación
    // de sesion.puedeModerar queda propuesta a la DH (R15: declarado, no
    // silenciado).
    const rol = estado.usuario.rol as RolObservable;
    const techo =
      rol === 'admin' ? 500 : (RATE_LIMIT_POR_ROL[rol as RolPlataforma] ?? RATE_LIMIT_VISITANTE);
    return {
      esVisitante: false,
      esDemo: false,
      rol,
      techoReqsMin: techo,
      puedeModerar: ES_MODERADOR.includes(rol),
      puedeAdministrarIngestas: ES_ADMIN.includes(rol),
      puedeAcreditarPractica: ES_ADMIN.includes(rol),
    };
  }
  return {
    esVisitante: true,
    esDemo: false,
    rol: null,
    techoReqsMin: RATE_LIMIT_VISITANTE,
    puedeModerar: false,
    puedeAdministrarIngestas: false,
    puedeAcreditarPractica: false,
  };
}

/**
 * Permiso visible en la matriz declarada para el rol actual. Los roles que
 * aún no existen en la API (gestor, custodio_territorial) muestran su
 * columna declarada — el permiso EFECTIVO lo exige igualmente la API en
 * cada PATCH (403 real, no simulado).
 */
export function permisoVisibleA3(componente: ComponenteA3Id, caps: CapacidadesA3): PermisoA3 {
  const fila = MATRIZ_PERMISOS_A3[componente];
  if (caps.esVisitante) {
    return fila.visitante;
  }
  const rol = caps.rol;
  if (rol === 'moderador') return fila.moderador;
  if (rol === 'admin' || rol === 'admin_nodo' || rol === 'admin_hitub') return fila.admin;
  if (rol === 'gestor') return fila.gestor;
  if (rol === 'custodio_territorial') return fila.custodio_territorial;
  return fila.visitante;
}

/* ------------------------------------------------------------------ */
/* Errores honestos (R5: jamás [])                                     */
/* ------------------------------------------------------------------ */

export type CodigoErrorA3 =
  | 'credenciales'
  | 'permiso'
  | 'datos'
  | 'pii'
  | 'transicion'
  | 'ya_estado'
  | 'no_encontrado'
  | 'no_disponible';

export class ErrorA3 extends Error {
  codigo: CodigoErrorA3;
  constructor(codigo: CodigoErrorA3, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorA3';
    this.codigo = codigo;
  }
}

/* ------------------------------------------------------------------ */
/* Matrices de transiciones — espejo EXACTO de la API                 */
/* ------------------------------------------------------------------ */

export type EstadoIngesta =
  | 'recibido'
  | 'validado_tecnicamente'
  | 'validado_territorialmente'
  | 'publicado';

/** Pipeline de procedencia (routes/fuentes.ts): forward-only, publicado terminal. */
export const INGESTA_TRANSICIONES_A3: Readonly<Record<EstadoIngesta, readonly EstadoIngesta[]>> = {
  recibido: ['validado_tecnicamente'],
  validado_tecnicamente: ['validado_territorialmente'],
  validado_territorialmente: ['publicado'],
  publicado: [],
};

/* ------------------------------------------------------------------ */
/* Validadores de pre-check (la API sigue siendo la compuerta real)    */
/* ------------------------------------------------------------------ */

/** Avance válido del pipeline de ingestas (forward-only). */
export function validarTransicionIngesta(desde: EstadoIngesta, hacia: EstadoIngesta): string | null {
  if (!INGESTA_TRANSICIONES_A3[desde].includes(hacia)) {
    return "transición inválida: '" + desde + "' -> '" + hacia + "' (pipeline de procedencia #147)";
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Tipos del dominio A3 (espejo EXACTO de @delocalsoy/contracts)       */
/* Los tipos compartidos con A1 (ReportePublico, FichaPublica,          */
/* Oportunidad, KpiSnapshot, ProductoCatalogo, TransicionReporte)       */
/* viven en artefactoA1.ts — UNA sola fuente web de los contratos.      */
/* ------------------------------------------------------------------ */

export interface FuenteEspacial {
  key: string;
  organismo: string;
  nombre: string;
  url: string | null;
  tipo: string;
  licencia: string | null;
  estado: string;
  cautela: string;
}

export interface Ingesta {
  id: string;
  source_id: string;
  fuente_key: string;
  nodo_key: string;
  capa_servicio: string;
  fecha_acceso: string;
  fecha_corte: string;
  licencia: string | null;
  crs_origen: string;
  crs_normalizado: string;
  escala_precision: string;
  external_id: string | null;
  transformaciones: string | null;
  estado: EstadoIngesta;
}

/** IngestaAltaSchema (NC-EV-09): sin fuente/fecha de corte/precisión no hay ingesta. */
export interface NuevaIngesta {
  source_id: string;
  fuente_key: string;
  nodo_key: string;
  capa_servicio: string;
  fecha_acceso: string;
  fecha_corte: string;
  licencia?: string;
  crs_origen: string;
  crs_normalizado: string;
  escala_precision: string;
  external_id?: string;
  transformaciones?: string;
}

export type ProteccionNivel =
  | 'nacional_decreto'
  | 'nacional_ley'
  | 'provincial_ley'
  | 'municipal'
  | 'sin_declaratoria';

export type SensibleStatus = 'sin_relevamiento' | 'relevado_restringido';

export type VisibilidadActivo = 'public' | 'generalized' | 'restricted';

export interface ReglaAcceso {
  regla: string;
  fuente: string;
}

/** Ficha patrimonial PÚBLICA (PatrimonioFichaSchema): SIN sensible/sensible_nota (ADR-036). */
export interface FichaPatrimonio {
  activo_id: string;
  titulo: string;
  tipo: string;
  proteccion_nivel: ProteccionNivel | string;
  proteccion_norma: string;
  conservacion_estado: string | null;
  acceso_lat: number | null;
  acceso_lng: number | null;
  reglas_acceso: ReglaAcceso[];
  sensible_status: SensibleStatus | string;
  visibilidad: VisibilidadActivo | string;
}

/** PatrimonioCustodiaSchema: TODO opcional — solo las claves presentes viajan. */
export interface CambioCustodia {
  proteccion_nivel?: ProteccionNivel;
  proteccion_norma?: string;
  conservacion_estado?: string;
  acceso_lat?: number;
  acceso_lng?: number;
  reglas_acceso?: ReglaAcceso[];
  sensible?: Record<string, unknown>;
  sensible_status?: SensibleStatus;
  /** Solo canal de gestión (ADR-036): se escribe, JAMÁS vuelve por GET. */
  sensible_nota?: string;
  visibilidad?: VisibilidadActivo;
}

/* ------------------------------------------------------------------ */
/* Cliente puro                                                       */
/* ------------------------------------------------------------------ */

export type TransporteSesion = (
  ruta: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string }
) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

/** OP-R2 (#727, épica #724): espejo EXACTO de PracticaAcreditacionSchema
 * (contracts). El mandato viaja UNA vez y jamás se muestra ni se guarda en
 * el front: la API solo persiste su hash sha256 truncado (Ley 25.326). */
export interface AcreditacionPractica {
  usuario_id: string;
  mandato: string;
  referente: {
    rol: 'REFERENTE_COMUNITARIO';
    nombre?: string;
    consentimiento_confirmado: boolean;
  };
  referencia_externa?: string;
}

export interface ClienteA3 {
  // Custodia patrimonial (moderador|admin)
  patrimonioFicha(activoId: string): Promise<FichaPatrimonio>;
  custodiarPatrimonio(activoId: string, cambio: CambioCustodia): Promise<FichaPatrimonio>;
  // Fuentes + pipeline de ingestas (alta/avance: SOLO admin)
  fuentes(): Promise<FuenteEspacial[]>;
  ingestasPublicadas(nodo?: string): Promise<Ingesta[]>;
  crearIngesta(nueva: NuevaIngesta): Promise<{ ingesta: Ingesta; idempotente: boolean }>;
  avanzarIngesta(ingestaId: string, estado: EstadoIngesta, motivo?: string): Promise<Ingesta>;
  // KPIs del nodo (público)
  kpis(nodoKey: string): Promise<KpiSnapshot[]>;
  // OP-R2 (#727): acreditación de práctica (SOLO admin)
  acreditarPractica(payload: AcreditacionPractica): Promise<Record<string, unknown>>;
}

export interface OpcionesClienteA3 {
  transporte: TransporteSesion;
  token: () => string | null;
  baseNodos?: string;
  basePatrimonio?: string;
  baseFuentes?: string;
  basePracticas?: string;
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

function textoOnulo(crudo: unknown): string | null {
  return typeof crudo === 'string' ? crudo : null;
}

function numeroOnulo(crudo: unknown): number | null {
  return typeof crudo === 'number' ? crudo : null;
}

function query(params: Record<string, string | undefined>): string {
  const pares = Object.entries(params).filter(([, v]) => v !== undefined && v !== '');
  if (pares.length === 0) {
    return '';
  }
  return '?' + pares.map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v as string)).join('&');
}

/* ------------------------------------------------------------------ */
/* Parsers locales (los tipos compartidos viven en artefactoA1; los   */
/* parsers de A3 son propios para no acoplar los clientes entre sí)     */
/* ------------------------------------------------------------------ */

function parseKpi(crudo: Record<string, unknown>): KpiSnapshot {
  return {
    nodo_key: texto(crudo.nodo_key),
    kpi_key: texto(crudo.kpi_key),
    valor: crudo.valor === null ? null : numeroOnulo(crudo.valor),
    detalles: (crudo.detalles ?? {}) as Record<string, number>,
    computed_at: texto(crudo.computed_at),
  };
}

function parseFuente(crudo: Record<string, unknown>): FuenteEspacial {
  return {
    key: texto(crudo.key),
    organismo: texto(crudo.organismo),
    nombre: texto(crudo.nombre),
    url: textoOnulo(crudo.url),
    tipo: texto(crudo.tipo),
    licencia: textoOnulo(crudo.licencia),
    estado: texto(crudo.estado),
    cautela: texto(crudo.cautela),
  };
}

function parseIngesta(crudo: Record<string, unknown>): Ingesta {
  return {
    id: texto(crudo.id),
    source_id: texto(crudo.source_id),
    fuente_key: texto(crudo.fuente_key),
    nodo_key: texto(crudo.nodo_key),
    capa_servicio: texto(crudo.capa_servicio),
    fecha_acceso: texto(crudo.fecha_acceso),
    fecha_corte: texto(crudo.fecha_corte),
    licencia: textoOnulo(crudo.licencia),
    crs_origen: texto(crudo.crs_origen),
    crs_normalizado: texto(crudo.crs_normalizado),
    escala_precision: texto(crudo.escala_precision),
    external_id: textoOnulo(crudo.external_id),
    transformaciones: textoOnulo(crudo.transformaciones),
    estado: texto(crudo.estado) as Ingesta['estado'],
  };
}

function parseFichaPatrimonio(crudo: Record<string, unknown>): FichaPatrimonio {
  return {
    activo_id: texto(crudo.activo_id),
    titulo: texto(crudo.titulo),
    tipo: texto(crudo.tipo),
    proteccion_nivel: texto(crudo.proteccion_nivel),
    proteccion_norma: texto(crudo.proteccion_norma),
    conservacion_estado: textoOnulo(crudo.conservacion_estado),
    acceso_lat: numeroOnulo(crudo.acceso_lat),
    acceso_lng: numeroOnulo(crudo.acceso_lng),
    reglas_acceso: Array.isArray(crudo.reglas_acceso)
      ? (crudo.reglas_acceso as Array<Record<string, unknown>>).map((r) => ({
          regla: texto(r.regla),
          fuente: texto(r.fuente),
        }))
      : [],
    sensible_status: texto(crudo.sensible_status),
    visibilidad: texto(crudo.visibilidad),
  };
}

export function crearClienteA3(opts: OpcionesClienteA3): ClienteA3 {
  const baseNodos: string = opts.baseNodos ?? '/api/nodos';
  const basePatrimonio: string = opts.basePatrimonio ?? '/api/patrimonio';
  const baseFuentes: string = opts.baseFuentes ?? '/api';
  const basePracticas: string = opts.basePracticas ?? '/api/practicas';

  const llamar = async (
    ruta: string,
    init?: { method?: string; headers?: Record<string, string>; body?: string }
  ) => {
    try {
      return await opts.transporte(ruta, init);
    } catch {
      throw new ErrorA3('no_disponible', 'no se pudo contactar la plataforma');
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
      throw new ErrorA3('no_disponible', 'respuesta malformada de la plataforma');
    }
  };

  const headersToken = (): Record<string, string> => {
    const token = opts.token();
    if (!token) {
      throw new ErrorA3('credenciales', 'se requiere sesión iniciada para esta acción');
    }
    return { Authorization: 'Bearer ' + token };
  };

  /** Lectura pública: 200 -> data · 404/400/otro -> error tipado (R5). */
  const lectura = async (ruta: string): Promise<unknown> => {
    const res = await llamar(ruta);
    const cuerpo = await leerJson(res);
    if (res.status === 200) {
      if (cuerpo.data === undefined) {
        throw new ErrorA3('no_disponible', 'respuesta malformada (HTTP 200 sin data)');
      }
      return cuerpo.data;
    }
    const mensaje = texto(cuerpo.error);
    if (res.status === 404) {
      throw new ErrorA3('no_encontrado', mensaje || 'no encontrado');
    }
    if (res.status === 400) {
      throw new ErrorA3('datos', mensaje || 'datos inválidos');
    }
    if (res.status === 429) {
      throw new ErrorA3('no_disponible', 'demasiados intentos — esperá un momento (techo por rol)');
    }
    throw new ErrorA3('no_disponible', mensaje || 'HTTP ' + res.status);
  };

  const lista = (crudo: unknown): Array<Record<string, unknown>> => {
    if (Array.isArray(crudo)) {
      return crudo as Array<Record<string, unknown>>;
    }
    throw new ErrorA3('no_disponible', 'respuesta malformada (se esperaba una lista)');
  };

  /**
   * Mapeo honesto de la moderación (PATCH): 200 ok · 400 zod/PII/salto ·
   * 401 sin sesión · 403 rol insuficiente · 404 · 409 mismo estado · resto.
   */
  const moderar = async (ruta: string, body: unknown): Promise<Record<string, unknown>> => {
    const res = await llamar(ruta, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...headersToken() },
      body: JSON.stringify(body),
    });
    const cuerpo = await leerJson(res);
    if (res.status === 200) {
      if (!cuerpo.data || typeof cuerpo.data !== 'object') {
        throw new ErrorA3('no_disponible', 'respuesta malformada del cambio de estado');
      }
      return cuerpo.data as Record<string, unknown>;
    }
    const mensaje = texto(cuerpo.error);
    if (res.status === 400) {
      if (mensaje.includes('datos personales identificables')) {
        throw new ErrorA3('pii', mensaje);
      }
      if (mensaje.includes('transición inválida')) {
        throw new ErrorA3('transicion', mensaje);
      }
      throw new ErrorA3('datos', mensaje || 'datos inválidos');
    }
    if (res.status === 401) {
      throw new ErrorA3('credenciales', 'sesión no válida — iniciá sesión de nuevo');
    }
    if (res.status === 403) {
      throw new ErrorA3('permiso', 'el rol no habilita esta moderación (API: moderador|admin)');
    }
    if (res.status === 404) {
      throw new ErrorA3('no_encontrado', mensaje || 'no encontrado');
    }
    if (res.status === 409) {
      throw new ErrorA3('ya_estado', mensaje || 'ya está en ese estado');
    }
    if (res.status === 429) {
      throw new ErrorA3('no_disponible', 'demasiados intentos — esperá un momento (techo por rol)');
    }
    throw new ErrorA3('no_disponible', mensaje || 'HTTP ' + res.status);
  };

  /** Alta de ingesta (admin): 201 nueva · 200 idempotente · resto error. */
  const altaIngesta = async (
    ruta: string,
    body: unknown
  ): Promise<{ ingesta: Record<string, unknown>; idempotente: boolean }> => {
    const res = await llamar(ruta, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headersToken() },
      body: JSON.stringify(body),
    });
    const cuerpo = await leerJson(res);
    if (res.status === 201 || res.status === 200) {
      if (!cuerpo.data || typeof cuerpo.data !== 'object') {
        throw new ErrorA3('no_disponible', 'respuesta malformada del alta');
      }
      return {
        ingesta: cuerpo.data as Record<string, unknown>,
        idempotente: res.status === 200 || cuerpo.idempotente === true,
      };
    }
    const mensaje = texto(cuerpo.error);
    if (res.status === 400) {
      if (mensaje.includes('datos personales identificables')) {
        throw new ErrorA3('pii', mensaje);
      }
      throw new ErrorA3('datos', mensaje || 'datos inválidos');
    }
    if (res.status === 401) {
      throw new ErrorA3('credenciales', 'sesión no válida — iniciá sesión de nuevo');
    }
    if (res.status === 403) {
      throw new ErrorA3('permiso', 'la ingesta curada exige rol admin (decisión DH 2026-10-15)');
    }
    if (res.status === 404) {
      throw new ErrorA3('no_encontrado', mensaje || 'fuente no encontrada en el catálogo de procedencia');
    }
    if (res.status === 429) {
      throw new ErrorA3('no_disponible', 'demasiados intentos — esperá un momento (techo por rol)');
    }
    throw new ErrorA3('no_disponible', mensaje || 'HTTP ' + res.status);
  };

  const patrimonioFicha = async (activoId: string): Promise<FichaPatrimonio> => {
    const data = await lectura(basePatrimonio + '/' + encodeURIComponent(activoId));
    return parseFichaPatrimonio(data as Record<string, unknown>);
  };

  const custodiarPatrimonio = async (
    activoId: string,
    cambio: CambioCustodia
  ): Promise<FichaPatrimonio> => {
    // Solo las claves presentes viajan: el Zod de la API rechaza null
    // explícito en opcionales (misma lección de sesion.ts register).
    const cuerpo: Record<string, unknown> = {};
    for (const [clave, valor] of Object.entries(cambio)) {
      if (valor !== undefined) {
        cuerpo[clave] = valor;
      }
    }
    const crudo = await moderar(basePatrimonio + '/' + encodeURIComponent(activoId), cuerpo);
    return parseFichaPatrimonio(crudo);
  };

  const fuentes = async (): Promise<FuenteEspacial[]> => {
    const data = await lectura(baseFuentes + '/fuentes');
    return lista(data).map(parseFuente);
  };

  const ingestasPublicadas = async (nodo?: string): Promise<Ingesta[]> => {
    const data = await lectura(baseFuentes + '/ingestas' + query({ nodo }));
    return lista(data).map(parseIngesta);
  };

  const crearIngesta = async (nueva: NuevaIngesta): Promise<{ ingesta: Ingesta; idempotente: boolean }> => {
    const { ingesta, idempotente } = await altaIngesta(baseFuentes + '/ingestas', nueva);
    return { ingesta: parseIngesta(ingesta), idempotente };
  };

  const avanzarIngesta = async (ingestaId: string, estado: EstadoIngesta, motivo?: string): Promise<Ingesta> => {
    const cuerpo: Record<string, unknown> = { estado };
    if (motivo !== undefined && motivo.trim() !== '') {
      cuerpo.motivo = motivo.trim();
    }
    const crudo = await moderar(
      baseFuentes + '/ingestas/' + encodeURIComponent(ingestaId) + '/estado',
      cuerpo
    );
    return parseIngesta(crudo);
  };

  const kpis = async (nodoKey: string): Promise<KpiSnapshot[]> => {
    const data = await lectura(baseNodos + '/' + encodeURIComponent(nodoKey) + '/kpis');
    return lista(data).map(parseKpi);
  };

  /** OP-R2 (#727, épica #724): acreditación de práctica (SOLO admin).
   * 201 → data · 400 zod/PII/cuenta-no-ciudadana · 401 · 403 · 404 · resto.
   * Los mensajes vienen SOLO de la API: jamás se arma un texto con lo
   * ingresado (sin eco del valor, R5). */
  const acreditarPractica = async (
    payload: AcreditacionPractica
  ): Promise<Record<string, unknown>> => {
    const res = await llamar(basePracticas + '/acreditar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headersToken() },
      body: JSON.stringify(payload),
    });
    const cuerpo = await leerJson(res);
    if (res.status === 201) {
      if (!cuerpo.data || typeof cuerpo.data !== 'object') {
        throw new ErrorA3('no_disponible', 'respuesta malformada de la acreditación');
      }
      return cuerpo.data as Record<string, unknown>;
    }
    const mensaje = texto(cuerpo.error);
    if (res.status === 400) {
      if (mensaje.includes('datos personales identificables')) {
        throw new ErrorA3('pii', mensaje);
      }
      throw new ErrorA3('datos', mensaje || 'datos inválidos');
    }
    if (res.status === 401) {
      throw new ErrorA3('credenciales', 'sesión no válida — iniciá sesión de nuevo');
    }
    if (res.status === 403) {
      throw new ErrorA3('permiso', 'la acreditación de práctica exige rol admin');
    }
    if (res.status === 404) {
      throw new ErrorA3('no_encontrado', mensaje || 'código de cuenta no encontrado');
    }
    if (res.status === 429) {
      throw new ErrorA3('no_disponible', 'demasiados intentos — esperá un momento (techo por rol)');
    }
    throw new ErrorA3('no_disponible', mensaje || 'HTTP ' + res.status);
  };

  return {
    patrimonioFicha,
    custodiarPatrimonio,
    fuentes,
    ingestasPublicadas,
    crearIngesta,
    avanzarIngesta,
    kpis,
    acreditarPractica,
  };
}
