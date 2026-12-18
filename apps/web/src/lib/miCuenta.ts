/**
 * DELocalSoy.AR — Mi cuenta: cliente puro del dominio «mi cuenta»
 * (ARTEFACTOS-ROLES AR1, #400, épica #399).
 *
 * Superficie contrastada contra main @ 512c3686 (apps/api):
 *   GET  /api/nodos/:key/subnodos   (público)   -> {success, data, count} — filas del vocabulario
 *   PUT  /api/me/residencia         (Bearer)    -> 200 {data:{residencia_subnodo_key, residencia_declarada_en}}
 *   GET  /api/pedidos?nodo=          (público)   -> 200 {data:{esperados_documento, presentados, respondidos,
 *                                                    respondidos_en_plazo, respondidos_tardio, sin_respuesta,
 *                                                    en_espera, fecha_corte, cobertura, fuente, pedidos}}
 *
 * AR1 como código (decisión DH 2026-11-06): vecino = ATRIBUTO de residencia
 * sobre la cuenta ciudadana, NO un rol — perfilDeCuenta() lo DERIVA en el
 * cliente a partir de los campos reales de /api/auth/me (R15: nada se
 * simula). El visitante (rol real 'visitante') es SOLO LECTURA en v0.2: la
 * API es la compuerta (403 real en PUT /api/me/residencia).
 *
 * Anti-PII (Ley 25.326 / ADR-027): la residencia es la CLAVE del subnodo
 * declarado y su timestamp — sin domicilio jamás. Cliente node-puro con
 * transporte y token inyectados (patrón lib/sesion.ts, ART-R0 #269): la
 * suite corre sin jsdom.
 */

import type { UsuarioSesion } from './sesion';
import { NODOS_NAV_ITEMS } from './nodosSubnodosCatalog';

/**
 * Vocabulario real de nodos del repo (SanJuanNodeSlugSchema): los 19
 * departamentos de San Juan desde la expansión territorial #1014.
 * Antes 3 nodos del piloto; deuda observada al mergear F1 (#1034) y
 * saldada acá para residencia y tránsito AR1.
 */
export const NODOS = [
  'capital',
  'caucete',
  'iglesia',
  'albardon',
  'angaco',
  'calingasta',
  'chimbas',
  'jachal',
  'nueve_de_julio',
  'pocito',
  'rawson',
  'rivadavia',
  'san_martin',
  'santa_lucia',
  'sarmiento',
  'ullum',
  'veinticinco_de_mayo',
  'valle_fertil',
  'zonda',
] as const;
export type NodoCuenta = (typeof NODOS)[number];

/**
 * Etiqueta pública por nodo: por nombre, jamás por clave (OP-R1).
 *
 * Derivada del catálogo de navegación (NODOS_NAV_ITEMS) desde la revisión del
 * 18-dic-2026 (hallazgo 10): una sola fuente de verdad para los nombres con
 * tilde — la copia literal ya divergía en Calingasta («Nodo Calingasta» vs
 * «Valle de Calingasta»). NODOS sigue siendo el vocabulario pinneado del
 * dominio; solo las etiquetas se derivan.
 */
/**
 * Excepción ratificada por la DH (18-dic-2026): Calingasta conserva
 * «Nodo Calingasta» como etiqueta de cuenta aunque el label del catálogo
 * sea «Valle de Calingasta».
 */
const EXCEPCIONES_ETIQUETA_NODO: Partial<Record<NodoCuenta, string>> = {
  calingasta: 'Nodo Calingasta',
};

export const ETIQUETAS_NODO_CUENTA = Object.fromEntries(
  NODOS_NAV_ITEMS.map((item): [NodoCuenta, string] => [
    item.slug,
    EXCEPCIONES_ETIQUETA_NODO[item.slug] ?? `Nodo ${item.label}`,
  ]),
) as Record<NodoCuenta, string>;

export type CodigoErrorMiCuenta = 'datos' | 'credenciales' | 'rol' | 'no_disponible';

export class ErrorMiCuenta extends Error {
  codigo: CodigoErrorMiCuenta;
  constructor(codigo: CodigoErrorMiCuenta, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorMiCuenta';
    this.codigo = codigo;
  }
}

export interface RespuestaTransporteMiCuenta {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}

export type TransporteMiCuenta = (
  ruta: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string }
) => Promise<RespuestaTransporteMiCuenta>;

export interface OpcionesMiCuenta {
  transporte: TransporteMiCuenta;
  token: () => string | null;
}

/** Subnodo público del vocabulario (GET /api/nodos/:key/subnodos). */
export interface SubnodoPublico {
  key: string;
  label: string;
  type: string;
}

/** Atributo de residencia declarado (PUT /api/me/residencia → data). */
export interface ResidenciaDeclarada {
  residencia_subnodo_key: string;
  residencia_declarada_en: string;
}

/** Tablero público de pedidos DPV (GET /api/pedidos?nodo= → data). */
export interface TableroPedidos {
  esperados_documento: number;
  presentados: number;
  respondidos: number;
  respondidos_en_plazo: number;
  respondidos_tardio: number;
  sin_respuesta: number;
  en_espera: number;
  fecha_corte: string;
  cobertura: string;
  fuente: string;
}

/** Sello en la huella del titular (GET /api/me/export → data.sellos[]). */
export interface SelloExport {
  type: string;
  payload: unknown;
  occurred_at: string;
}

/** Derecho de ACCESO (GET /api/me/export → data, Ley 25.326 / RFC-006 #577). */
export interface ExportMiCuenta {
  cuenta: {
    id: string;
    email: string;
    rol: string;
    display_name: string | null;
    created_at: string;
    residencia_subnodo_key: string | null;
    residencia_declarada_en: string | null;
    transito_subnodo_key: string | null;
    practica_acreditada: boolean | null;
    practica_acreditada_en: string | null;
    session_epoch: number;
  };
  sellos: SelloExport[];
}

/** Derecho de REVOCACIÓN (POST /api/me/logout-all → data, RFC-006 #577). */
export interface SesionesRevocadas {
  session_epoch: number;
}

/* ------------------------------------------------------------------ */
/* Perfiles derivados (AR1: atributo, no rol)                          */
/* ------------------------------------------------------------------ */

export type PerfilCuenta = 'vecino' | 'ciudadano' | 'visitante';

/**
 * Deriva el perfil de la cuenta desde los campos REALES de la sesión
 * (decisión DH 2026-11-06): visitante = rol 'visitante' (solo lectura);
 * vecino = residencia declarada (ATRIBUTO); ciudadano = lo demás.
 */
export function perfilDeCuenta(usuario: UsuarioSesion): PerfilCuenta {
  if (usuario.rol === 'visitante') return 'visitante';
  return usuario.residencia_subnodo_key != null ? 'vecino' : 'ciudadano';
}

export const PERFILES_CUENTA: Array<{ perfil: PerfilCuenta; etiqueta: string; detalle: string }> = [
  {
    perfil: 'vecino',
    etiqueta: 'Vecino',
    detalle:
      'cuenta ciudadana con residencia declarada en un subnodo real del vocabulario — atributo auto-declarado (R15: sin verificación), sin domicilio jamás (Ley 25.326 / ADR-027)',
  },
  {
    perfil: 'ciudadano',
    etiqueta: 'Ciudadano',
    detalle:
      'cuenta del alta pública (/api/auth/register, ADR-031) — sin residencia declarada aún; declararla activa el tablero vecino de pedidos del nodo',
  },
  {
    perfil: 'visitante',
    etiqueta: 'Visitante',
    detalle:
      'cuenta ligera de tránsito (POST /api/auth/register-visitante): alias público + subnodo de tránsito declarado + consentimiento granular — SOLO LECTURA en v0.2, la API es la compuerta (403 real)',
  },
];

/* ------------------------------------------------------------------ */
/* Cliente (transporte y token inyectados — patrón sesion.ts)          */
/* ------------------------------------------------------------------ */

export interface ClienteMiCuenta {
  subnodos(nodoKey: NodoCuenta): Promise<SubnodoPublico[]>;
  declararResidencia(subnodoKey: string): Promise<ResidenciaDeclarada>;
  tableroPedidos(nodoKey: NodoCuenta): Promise<TableroPedidos>;
  /** Tablero 5: derecho de acceso (Ley 25.326) — datos propios, jamás terceros. */
  exportarDatos(): Promise<ExportMiCuenta>;
  /** Tablero 5b: derecho de revocación (Ley 25.326) — solo la sesión vigente puede revocar. */
  revocarSesiones(): Promise<SesionesRevocadas>;
}

interface Envelope<T> {
  success: boolean;
  data?: T;
  error?: string;
}

function textoError(status: number, cuerpo: Envelope<unknown>): string {
  if (cuerpo && typeof cuerpo.error === 'string' && cuerpo.error.length > 0) {
    return cuerpo.error;
  }
  return 'HTTP ' + status;
}

export function crearClienteMiCuenta(opts: OpcionesMiCuenta): ClienteMiCuenta {
  const llamar = async (
    ruta: string,
    init?: { method?: string; headers?: Record<string, string>; body?: string }
  ): Promise<RespuestaTransporteMiCuenta> => {
    try {
      return await opts.transporte(ruta, init);
    } catch {
      throw new ErrorMiCuenta('no_disponible', 'no se pudo contactar la plataforma');
    }
  };

  const leer = async (res: RespuestaTransporteMiCuenta): Promise<Envelope<unknown>> => {
    try {
      return (await res.json()) as Envelope<unknown>;
    } catch {
      return { success: false };
    }
  };

  const subnodos = async (nodoKey: NodoCuenta): Promise<SubnodoPublico[]> => {
    const res = await llamar('/api/nodos/' + nodoKey + '/subnodos');
    const cuerpo = await leer(res);
    if (res.status === 200 && cuerpo.success === true && Array.isArray(cuerpo.data)) {
      const filas = cuerpo.data as Array<Record<string, unknown>>;
      return filas.map((f) => ({
        key: String(f.key),
        label: String(f.label),
        type: String(f.type),
      }));
    }
    if (res.status === 404) {
      throw new ErrorMiCuenta('no_disponible', 'el nodo no existe en el vocabulario (R15)');
    }
    throw new ErrorMiCuenta('no_disponible', textoError(res.status, cuerpo));
  };

  const declararResidencia = async (subnodoKey: string): Promise<ResidenciaDeclarada> => {
    const token = opts.token();
    if (token === null) {
      throw new ErrorMiCuenta('credenciales', 'declarar residencia exige sesión iniciada');
    }
    const res = await llamar('/api/me/residencia', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ subnodo_key: subnodoKey }),
    });
    const cuerpo = await leer(res);
    if (res.status === 200 && cuerpo.success === true && cuerpo.data) {
      const data = cuerpo.data as Record<string, unknown>;
      return {
        residencia_subnodo_key: String(data.residencia_subnodo_key),
        residencia_declarada_en: String(data.residencia_declarada_en),
      };
    }
    if (res.status === 401) {
      throw new ErrorMiCuenta('credenciales', 'sesión inválida o vencida — iniciá sesión de nuevo');
    }
    if (res.status === 403) {
      throw new ErrorMiCuenta('rol', 'la residencia se declara desde una cuenta ciudadana — el visitante es solo lectura (v0.2)');
    }
    if (res.status === 400) {
      throw new ErrorMiCuenta('datos', textoError(res.status, cuerpo));
    }
    if (res.status === 429) {
      throw new ErrorMiCuenta('no_disponible', 'demasiados intentos; espera un momento');
    }
    throw new ErrorMiCuenta('no_disponible', textoError(res.status, cuerpo));
  };

  const tableroPedidos = async (nodoKey: NodoCuenta): Promise<TableroPedidos> => {
    const res = await llamar('/api/pedidos?nodo=' + nodoKey);
    const cuerpo = await leer(res);
    if (res.status === 200 && cuerpo.success === true && cuerpo.data) {
      return cuerpo.data as TableroPedidos;
    }
    throw new ErrorMiCuenta('no_disponible', textoError(res.status, cuerpo));
  };

  // Tablero 5 (mapa de las rutas, P1 ratificada 5/12/2026): GET /api/me/export.
  // La API (RFC-006 #577) devuelve {success, data:{cuenta, sellos}, meta}: el
  // export es del PROPIO titular (el filtro es la sesión, jamás una búsqueda
  // libre) — el cliente solo parsea lo real, nada se simula (R15).
  const exportarDatos = async (): Promise<ExportMiCuenta> => {
    const token = opts.token();
    if (token === null) {
      throw new ErrorMiCuenta('credenciales', 'descargar tus datos exige sesión iniciada');
    }
    const res = await llamar('/api/me/export', {
      headers: { Authorization: 'Bearer ' + token },
    });
    const cuerpo = await leer(res);
    if (res.status === 200 && cuerpo.success === true && cuerpo.data) {
      const data = cuerpo.data as Record<string, unknown>;
      const cuenta = (data.cuenta ?? {}) as Record<string, unknown>;
      const textoOvacio = (v: unknown): string | null => (v == null ? null : String(v));
      return {
        cuenta: {
          id: String(cuenta.id),
          email: String(cuenta.email),
          rol: String(cuenta.rol),
          display_name: textoOvacio(cuenta.display_name),
          created_at: String(cuenta.created_at),
          residencia_subnodo_key: textoOvacio(cuenta.residencia_subnodo_key),
          residencia_declarada_en: textoOvacio(cuenta.residencia_declarada_en),
          transito_subnodo_key: textoOvacio(cuenta.transito_subnodo_key),
          practica_acreditada:
            typeof cuenta.practica_acreditada === 'boolean' ? cuenta.practica_acreditada : null,
          practica_acreditada_en: textoOvacio(cuenta.practica_acreditada_en),
          session_epoch: typeof cuenta.session_epoch === 'number' ? cuenta.session_epoch : 1,
        },
        sellos: Array.isArray(data.sellos)
          ? (data.sellos as Array<Record<string, unknown>>).map((s) => ({
              type: String(s.type),
              payload: s.payload,
              occurred_at: String(s.occurred_at),
            }))
          : [],
      };
    }
    if (res.status === 401) {
      throw new ErrorMiCuenta('credenciales', 'sesión inválida o vencida — iniciá sesión de nuevo');
    }
    if (res.status === 429) {
      throw new ErrorMiCuenta('no_disponible', 'demasiados intentos; espera un momento');
    }
    throw new ErrorMiCuenta('no_disponible', textoError(res.status, cuerpo));
  };

  // Tablero 5b (mapa de las rutas, P1 ratificada 5/12/2026): POST /api/me/logout-all.
  // Solo la sesión VIGENTE puede revocar (fail-closed R8): un token viejo ya
  // quedó afuera y recibe 401 — el mensaje avisa re-iniciar sesión.
  const revocarSesiones = async (): Promise<SesionesRevocadas> => {
    const token = opts.token();
    if (token === null) {
      throw new ErrorMiCuenta('credenciales', 'revocar sesiones exige sesión iniciada');
    }
    const res = await llamar('/api/me/logout-all', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
    });
    const cuerpo = await leer(res);
    if (res.status === 200 && cuerpo.success === true && cuerpo.data) {
      const data = cuerpo.data as Record<string, unknown>;
      return {
        session_epoch: typeof data.session_epoch === 'number' ? data.session_epoch : 0,
      };
    }
    if (res.status === 401) {
      throw new ErrorMiCuenta(
        'credenciales',
        'esta sesión ya no está vigente — volvé a iniciar sesión para revocar las demás'
      );
    }
    if (res.status === 429) {
      throw new ErrorMiCuenta('no_disponible', 'demasiados intentos; espera un momento');
    }
    throw new ErrorMiCuenta('no_disponible', textoError(res.status, cuerpo));
  };

  return { subnodos, declararResidencia, tableroPedidos, exportarDatos, revocarSesiones };
}
