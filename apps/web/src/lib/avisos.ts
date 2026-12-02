/**
 * DELocalSoy.AR — Avisos públicos del nodo (OP-R4, #726, épica #724 ·
 * DL-13, canon DLUI-569/LIC-R8 #451 como ley interna).
 *
 * Cliente puro (transporte inyectable) contra las superficies REALES de
 * apps/api/src/routes/comunicacion.ts contrastadas en main @ 9c74000729:
 *   GET  /api/comunicacion/avisos?nodo=&tipo=&estado=  (público anónimo;
 *        default estado=publicado; el `caducado` es COMPUTADO en lectura —
 *        ADR-038: el vencido se expone, jamás se borra)
 *   POST /api/comunicacion/avisos                      (SOLO admin, R15:
 *        400 zod/anti-PII/nodo · 401 · 403 · 409 idempotencia por hash
 *        sha256(titulo|nodo|fuente|fecha_corte) · 201)
 *
 * Espejo de packages/contracts/src/comunicacion.ts (AvisoAltaSchema):
 * sin fuente no hay aviso (DL-13.1), la plataforma traduce jamás alerta
 * (DL-13.2), caducidad obligatoria salvo tipo `comunitario` (DL-13.3),
 * desmentido exige certeza `rumor_descartado` (DL-13.4), sin PII (Ley
 * 25.326/ADR-027). La API sigue siendo la compuerta: estas validaciones
 * front solo anticipan sus refines para no enviar datos inválidos.
 *
 * R5: errores tipados, jamás []. Los mensajes vienen SOLO de la API o de
 * estas reglas genéricas: jamás se arma un texto con lo ingresado (sin
 * eco del valor). Parsers propios para no acoplar este cliente a los
 * demás (patrón artefactoA3).
 */

export type TipoAviso =
  | 'riesgo_climatico'
  | 'aluvional'
  | 'vial'
  | 'servicio_publico'
  | 'comunitario'
  | 'desmentido';

export type CertezaAviso = 'verificado' | 'reportado' | 'rumor_descartado';

export type EstadoAviso = 'borrador' | 'publicado' | 'caducado';

/** DL-13.2: los tipos de riesgo llevan SIEMPRE «no es una alerta oficial». */
export const TIPOS_DE_RIESGO: ReadonlyArray<TipoAviso> = ['riesgo_climatico', 'aluvional', 'vial'];

/** DL-13.2 — la plataforma traduce, jamás alerta. */
export const TEXTO_NO_ALERTA = 'La plataforma no es una alerta oficial: citá y seguí la fuente oficial (SMN, Hidráulica, Vialidad, municipio).';

export const TIPOS_AVISO: ReadonlyArray<TipoAviso> = [
  'riesgo_climatico',
  'aluvional',
  'vial',
  'servicio_publico',
  'comunitario',
  'desmentido',
];

export const CERTEZAS_AVISO: ReadonlyArray<CertezaAviso> = ['verificado', 'reportado', 'rumor_descartado'];

/** Shape público de lectura (AvisoSchema de contracts — sin PII por construcción). */
export interface AvisoPublico {
  id: string;
  nodo_key: string;
  titulo: string;
  cuerpo: string;
  tipo: TipoAviso;
  estado: EstadoAviso;
  fuente: {
    fuente_key: string;
    fuente_url?: string;
    fecha_corte: string;
    certeza: CertezaAviso;
  };
  caduca_en: string | null;
  creado_en: string;
}

/** Alta (AvisoAltaSchema de contracts): fuente obligatoria a nivel contrato. */
export interface AvisoAltaInput {
  nodo_key: string;
  titulo: string;
  cuerpo: string;
  tipo: TipoAviso;
  fuente_key: string;
  fuente_url?: string;
  fecha_corte: string;
  certeza: CertezaAviso;
  caduca_en?: string;
}

/* ------------------------------------------------------------------ */
/* Errores honestos (R5: jamás [])                                     */
/* ------------------------------------------------------------------ */

export type CodigoErrorAvisos =
  | 'credenciales'
  | 'permiso'
  | 'datos'
  | 'pii'
  | 'duplicado'
  | 'no_disponible';

export class ErrorAvisos extends Error {
  codigo: CodigoErrorAvisos;
  constructor(codigo: CodigoErrorAvisos, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorAvisos';
    this.codigo = codigo;
  }
}

/* ------------------------------------------------------------------ */
/* Validaciones espejo de AvisoAltaSchema (la API es la compuerta)     */
/* ------------------------------------------------------------------ */

function texto(crudo: unknown): string {
  return typeof crudo === 'string' ? crudo : '';
}

/**
 * Mensajes genéricos, jamás eco del valor ingresado (R5/R15). Devuelve la
 * lista de problemas (vacía = válido). Espejo EXACTO de las refines del
 * contrato: caducidad salvo comunitario (DL-13.3), desmentido con
 * rumor_descartado (DL-13.4), anti-PII (DL-13.5).
 */
export function validarAltaAviso(input: AvisoAltaInput): string[] {
  const problemas: string[] = [];
  if (!/^[a-z0-9_]{3,64}$/.test(input.nodo_key)) {
    problemas.push('el nodo de origen requiere su clave del vocabulario de nodos');
  }
  const titulo = input.titulo.trim();
  if (titulo.length < 8 || titulo.length > 180) {
    problemas.push('el título requiere entre 8 y 180 caracteres');
  }
  const cuerpo = input.cuerpo.trim();
  if (cuerpo.length < 20 || cuerpo.length > 4000) {
    problemas.push('el cuerpo requiere entre 20 y 4000 caracteres');
  }
  if (!TIPOS_AVISO.includes(input.tipo)) {
    problemas.push('elegí el tipo de aviso');
  }
  if (!/^[a-z0-9_-]{3,96}$/.test(input.fuente_key)) {
    problemas.push('la fuente oficial requiere su clave (p.ej. smn, hidraulica-sj, municipio-capital)');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.fecha_corte)) {
    problemas.push('la fecha de corte de la fuente es obligatoria (YYYY-MM-DD) — sin fuente no hay aviso (DL-13.1)');
  }
  if (!CERTEZAS_AVISO.includes(input.certeza)) {
    problemas.push('declará la certeza de la fuente (verificado, reportado o rumor_descartado)');
  }
  if (input.fuente_url !== undefined && input.fuente_url !== '' && !/^https?:\/\//.test(input.fuente_url)) {
    problemas.push('la URL de la fuente (opcional) debe ser una URL válida');
  }
  if (input.tipo !== 'comunitario' && !/^\d{4}-\d{2}-\d{2}$/.test(input.caduca_en ?? '')) {
    problemas.push('los avisos de riesgo llevan fecha de caducidad honesta (DL-13.3)');
  }
  if (input.tipo === 'desmentido' && input.certeza !== 'rumor_descartado') {
    problemas.push('un desmentido se publica con certeza rumor_descartado (DL-13.4)');
  }
  if (/@/.test(titulo) || /@/.test(cuerpo)) {
    problemas.push('sin datos de personas en el aviso (Ley 25.326/ADR-027)');
  }
  return problemas;
}

/* ------------------------------------------------------------------ */
/* Cliente puro                                                        */
/* ------------------------------------------------------------------ */

export type TransporteAvisos = (
  ruta: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string }
) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

export interface OpcionesClienteAvisos {
  transporte: TransporteAvisos;
  /** Token del actor (solo el alta lo usa; la lectura es pública anónima). */
  token: () => string | null;
  /** Base sobreescribible para tests (default: la ruta real). */
  base?: string;
}

interface Envelope {
  success?: boolean;
  data?: unknown;
  error?: unknown;
}

function parseAviso(crudo: Record<string, unknown>): AvisoPublico {
  const fuente = (crudo.fuente ?? {}) as Record<string, unknown>;
  return {
    id: texto(crudo.id),
    nodo_key: texto(crudo.nodo_key),
    titulo: texto(crudo.titulo),
    cuerpo: texto(crudo.cuerpo),
    tipo: texto(crudo.tipo) as TipoAviso,
    estado: texto(crudo.estado) as EstadoAviso,
    fuente: {
      fuente_key: texto(fuente.fuente_key),
      ...(texto(fuente.fuente_url) !== '' ? { fuente_url: texto(fuente.fuente_url) } : {}),
      fecha_corte: texto(fuente.fecha_corte),
      certeza: texto(fuente.certeza) as CertezaAviso,
    },
    caduca_en: texto(crudo.caduca_en) === '' ? null : texto(crudo.caduca_en),
    creado_en: texto(crudo.creado_en),
  };
}

export function crearClienteAvisos(opts: OpcionesClienteAvisos): ClienteAvisos {
  const base: string = opts.base ?? '/api/comunicacion';

  const llamar = async (
    ruta: string,
    init?: { method?: string; headers?: Record<string, string>; body?: string }
  ) => {
    try {
      return await opts.transporte(ruta, init);
    } catch {
      throw new ErrorAvisos('no_disponible', 'no se pudo contactar la plataforma');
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
      throw new ErrorAvisos('no_disponible', 'respuesta malformada de la plataforma');
    }
  };

  const headersToken = (): Record<string, string> => {
    const token = opts.token();
    if (!token) {
      throw new ErrorAvisos('credenciales', 'se requiere sesión iniciada para esta acción');
    }
    return { Authorization: 'Bearer ' + token };
  };

  /** GET /avisos — lectura pública anónima, filtrada por nodo. */
  const listar = async (nodoKey: string): Promise<AvisoPublico[]> => {
    const res = await llamar(base + '/avisos?nodo=' + encodeURIComponent(nodoKey));
    const cuerpo = await leerJson(res);
    const mensaje = texto(cuerpo.error);
    if (res.status === 200) {
      if (!Array.isArray(cuerpo.data)) {
        throw new ErrorAvisos('no_disponible', 'respuesta malformada (se esperaba una lista de avisos)');
      }
      return (cuerpo.data as Array<Record<string, unknown>>).map(parseAviso);
    }
    if (res.status === 400) {
      throw new ErrorAvisos('datos', mensaje || 'filtros inválidos');
    }
    if (res.status === 429) {
      throw new ErrorAvisos('no_disponible', 'demasiados intentos — esperá un momento (techo por rol)');
    }
    throw new ErrorAvisos('no_disponible', mensaje || 'HTTP ' + res.status);
  };

  /** POST /avisos — alta curada SOLO admin (R15). 201 → aviso publicado. */
  const publicar = async (input: AvisoAltaInput): Promise<AvisoPublico> => {
    // Compuerta anti-PII del lado cliente (espejo de la ruta, Ley 25.326):
    // el rechazo ocurre ANTES de enviar, sin crear nada.
    if (/@/.test(input.titulo) || /@/.test(input.cuerpo)) {
      throw new ErrorAvisos('pii', 'sin datos de personas en el aviso (Ley 25.326/ADR-027)');
    }
    const problemas = validarAltaAviso(input);
    if (problemas.length > 0) {
      throw new ErrorAvisos('datos', problemas[0]);
    }
    const res = await llamar(base + '/avisos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headersToken() },
      body: JSON.stringify(input),
    });
    const cuerpo = await leerJson(res);
    if (res.status === 201) {
      if (!cuerpo.data || typeof cuerpo.data !== 'object') {
        throw new ErrorAvisos('no_disponible', 'respuesta malformada de la publicación');
      }
      return parseAviso(cuerpo.data as Record<string, unknown>);
    }
    const mensaje = texto(cuerpo.error);
    if (res.status === 400) {
      if (mensaje.includes('datos de personas')) {
        throw new ErrorAvisos('pii', mensaje || 'sin datos de personas en el aviso (Ley 25.326/ADR-027)');
      }
      throw new ErrorAvisos('datos', mensaje || 'datos inválidos');
    }
    if (res.status === 401) {
      throw new ErrorAvisos('credenciales', 'sesión no válida — iniciá sesión de nuevo');
    }
    if (res.status === 403) {
      throw new ErrorAvisos('permiso', 'publicar avisos exige rol admin (R15)');
    }
    if (res.status === 409) {
      throw new ErrorAvisos('duplicado', mensaje || 'aviso ya publicado con esa fuente y fecha de corte (idempotencia por hash — DL-13)');
    }
    if (res.status === 429) {
      throw new ErrorAvisos('no_disponible', 'demasiados intentos — esperá un momento (techo por rol)');
    }
    throw new ErrorAvisos('no_disponible', mensaje || 'HTTP ' + res.status);
  };

  return { listar, publicar };
}

export interface ClienteAvisos {
  listar(nodoKey: string): Promise<AvisoPublico[]>;
  publicar(input: AvisoAltaInput): Promise<AvisoPublico>;
}
