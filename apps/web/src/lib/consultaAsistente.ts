/**
 * DELocalSoy.AR — Fase 4 (#967, épica #964): cliente puro de las consultas al
 * asistente con persona responsable (M8-S3, ADR-079).
 *
 * Contrato verificado contra apps/api/src/routes/respuestas.ts, el openapi y
 * packages/contracts/src/social.ts (NO se tocan):
 *   POST /api/asistente/consultas   (sesión) {nodo_key, pregunta 10–500}
 *        → 201 {data:{consulta_id, estado:'sin_salida'}} · 400 (datos inválidos o
 *        datos personales, rechazo sin eco) · 401 · 409 (ya registrada).
 *   GET  /api/asistente/consultas?nodo=  (público) → {data:{consultas:[{consulta_id,
 *        nodo_key, pregunta, salida:{tipo,texto,citas,responsable_humano,
 *        derivacion_referente} | {estado:'sin_salida'}}]}} — orden cronológico
 *        declarado por el servidor (R5/ADR-036).
 *   GET  /api/asistente/fuentes?nodo=  (público) → {data:{fuentes:[{fuente_id,titulo,
 *        referencia_externa,version_vigente,versiones:[{version,stale}]}]}}
 *        — resuelve las citas (fuente versionada, versión superada visible).
 *
 * IMPORTANTE: NO existe un POST /api/asistente que responda al instante. La
 * respuesta la ACREDITA una persona responsable (POST …/respuestas); por eso el
 * flujo es asíncrono y la pantalla lo dice. Sin PII: la consulta es pública y
 * sin nombre (ADR-027/Ley 25.326); los errores del servidor jamás se muestran.
 */

export const NODOS_CONSULTA = ['capital', 'caucete', 'iglesia'] as const;
export type NodoConsulta = (typeof NODOS_CONSULTA)[number];

export const CONSULTA_MIN = 10;
export const CONSULTA_MAX = 500;

export function esNodoConsulta(nodo: string): nodo is NodoConsulta {
  return (NODOS_CONSULTA as readonly string[]).includes(nodo);
}

// ---- Envío ---------------------------------------------------------------

export type CodigoErrorConsulta =
  | 'sin_sesion'
  | 'pregunta_invalida'
  | 'datos_personales'
  | 'repetida'
  | 'nodo_invalido'
  | 'demasiados'
  | 'servidor'
  | 'red';

export class ErrorConsulta extends Error {
  readonly codigo: CodigoErrorConsulta;
  constructor(codigo: CodigoErrorConsulta) {
    super(codigo);
    this.name = 'ErrorConsulta';
    this.codigo = codigo;
  }
}

export interface RespuestaTransporteConsulta {
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}

export type TransporteConsulta = (
  ruta: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string }
) => Promise<RespuestaTransporteConsulta>;

export interface DependenciasConsulta {
  transporte: TransporteConsulta;
  token: () => string | null;
}

export function validarPregunta(texto: string): CodigoErrorConsulta | null {
  const n = texto.trim().length;
  return n < CONSULTA_MIN || n > CONSULTA_MAX ? 'pregunta_invalida' : null;
}

async function cuerpoDe(res: RespuestaTransporteConsulta): Promise<Record<string, unknown>> {
  try {
    const c: unknown = await res.json();
    return typeof c === 'object' && c !== null ? (c as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Registra la consulta. Lanza ErrorConsulta con un código: nunca deja pasar el texto del servidor. */
export async function enviarConsulta(deps: DependenciasConsulta, nodo: string, pregunta: string): Promise<{ consultaId: string | null }> {
  if (!esNodoConsulta(nodo)) throw new ErrorConsulta('nodo_invalido');
  if (validarPregunta(pregunta) !== null) throw new ErrorConsulta('pregunta_invalida');
  const token = deps.token();
  if (token === null || token === '') throw new ErrorConsulta('sin_sesion');

  let res: RespuestaTransporteConsulta;
  try {
    res = await deps.transporte('/api/asistente/consultas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ nodo_key: nodo, pregunta: pregunta.trim() }),
    });
  } catch {
    throw new ErrorConsulta('red');
  }

  const cuerpo = await cuerpoDe(res);
  if (res.status === 201) {
    const data = typeof cuerpo['data'] === 'object' && cuerpo['data'] !== null ? (cuerpo['data'] as Record<string, unknown>) : {};
    return { consultaId: typeof data['consulta_id'] === 'string' ? data['consulta_id'] : null };
  }
  if (res.status === 401) throw new ErrorConsulta('sin_sesion');
  if (res.status === 400) {
    const error = typeof cuerpo['error'] === 'string' ? cuerpo['error'] : '';
    throw new ErrorConsulta(error.includes('datos personales') ? 'datos_personales' : 'pregunta_invalida');
  }
  if (res.status === 409) throw new ErrorConsulta('repetida');
  if (res.status === 429) throw new ErrorConsulta('demasiados');
  throw new ErrorConsulta('servidor');
}

// ---- Lectura pública -----------------------------------------------------

export interface CitaPublica {
  fuente_id: string;
  version: number;
  fragmento_ref: string;
}

export type SalidaConsulta =
  | { tipo: 'sin_salida' }
  | { tipo: 'respuesta'; texto: string; citas: CitaPublica[]; responsable: string }
  | { tipo: 'abstencion'; texto: string; derivacion: string; responsable: string }
  | { tipo: 'ilegible' };

export interface ConsultaPublica {
  id: string;
  pregunta: string;
  salida: SalidaConsulta;
}

function texto(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : null;
}

function normalizarCitas(v: unknown): CitaPublica[] {
  if (!Array.isArray(v)) return [];
  const salida: CitaPublica[] = [];
  for (const c of v) {
    if (c === null || typeof c !== 'object') continue;
    const o = c as Record<string, unknown>;
    const fuente = texto(o.fuente_id);
    const ref = texto(o.fragmento_ref);
    if (fuente === null || ref === null || typeof o.version !== 'number' || !Number.isInteger(o.version) || o.version < 1) continue;
    salida.push({ fuente_id: fuente, version: o.version, fragmento_ref: ref });
  }
  return salida;
}

/** ADR-079: una respuesta sin cita legible NO se muestra como respuesta; una
 * abstención sin responsable o sin derivación tampoco: se declara «ilegible». */
function normalizarSalida(v: unknown): SalidaConsulta {
  if (v === null || typeof v !== 'object') return { tipo: 'ilegible' };
  const o = v as Record<string, unknown>;
  if (o.estado === 'sin_salida') return { tipo: 'sin_salida' };
  const cuerpo = texto(o.texto);
  const responsable = texto(o.responsable_humano);
  if (cuerpo === null || responsable === null) return { tipo: 'ilegible' };
  if (o.tipo === 'respuesta') {
    const citas = normalizarCitas(o.citas);
    return citas.length === 0 ? { tipo: 'ilegible' } : { tipo: 'respuesta', texto: cuerpo, citas, responsable };
  }
  if (o.tipo === 'abstencion') {
    const derivacion = texto(o.derivacion_referente);
    return derivacion === null ? { tipo: 'ilegible' } : { tipo: 'abstencion', texto: cuerpo, derivacion, responsable };
  }
  return { tipo: 'ilegible' };
}

/** Normaliza GET /api/asistente/consultas; null si no es una lista legible. Conserva el orden del servidor. */
export function normalizarConsultas(payload: unknown): ConsultaPublica[] | null {
  if (payload === null || typeof payload !== 'object') return null;
  const base = payload as { success?: unknown; data?: unknown };
  if (base.success === false || base.data === null || typeof base.data !== 'object') return null;
  const lista = (base.data as { consultas?: unknown }).consultas;
  if (!Array.isArray(lista)) return null;
  const salida: ConsultaPublica[] = [];
  for (const c of lista) {
    if (c === null || typeof c !== 'object') continue;
    const o = c as Record<string, unknown>;
    const id = texto(o.consulta_id);
    const pregunta = texto(o.pregunta);
    if (id === null || pregunta === null) continue;
    salida.push({ id, pregunta, salida: normalizarSalida(o.salida) });
  }
  return salida;
}

export interface FuenteCatalogo {
  titulo: string;
  referencia: string | null;
  versiones: Record<number, { superada: boolean }>;
}

export type CatalogoFuentes = Record<string, FuenteCatalogo>;

/** Normaliza GET /api/asistente/fuentes en un índice por fuente_id; null si no es legible. */
export function normalizarCatalogo(payload: unknown): CatalogoFuentes | null {
  if (payload === null || typeof payload !== 'object') return null;
  const base = payload as { success?: unknown; data?: unknown };
  if (base.success === false || base.data === null || typeof base.data !== 'object') return null;
  const lista = (base.data as { fuentes?: unknown }).fuentes;
  if (!Array.isArray(lista)) return null;
  const indice: CatalogoFuentes = {};
  for (const f of lista) {
    if (f === null || typeof f !== 'object') continue;
    const o = f as Record<string, unknown>;
    const id = texto(o.fuente_id);
    const titulo = texto(o.titulo);
    if (id === null || titulo === null) continue;
    const versiones: FuenteCatalogo['versiones'] = {};
    if (Array.isArray(o.versiones)) {
      for (const v of o.versiones) {
        if (v === null || typeof v !== 'object') continue;
        const vo = v as Record<string, unknown>;
        if (typeof vo.version === 'number' && Number.isInteger(vo.version)) versiones[vo.version] = { superada: vo.stale === true };
      }
    }
    indice[id] = { titulo, referencia: texto(o.referencia_externa), versiones };
  }
  return indice;
}

/** Solo se ofrece como enlace una referencia https; cualquier otra cosa no se vuelve enlace. */
export function enlaceSeguro(referencia: string | null): string | null {
  return referencia !== null && /^https:\/\/[^\s]+$/.test(referencia) ? referencia : null;
}
