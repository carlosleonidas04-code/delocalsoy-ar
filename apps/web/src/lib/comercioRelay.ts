/**
 * DELocalSoy.AR — Mensaje al comercio por la plataforma (relay), cliente y
 * textos en lenguaje de vecino (slice 2b del rediseño del territorio; spec
 * docs/pantallas/ESPECIFICACION_PANTALLAS_TERRITORIO.md, «Ficha de comercio»).
 *
 * Contrato real, leído en el servidor (apps/api/src/routes/comercios.ts,
 * packages/contracts/src/comercios.ts, MK-4a #427):
 *   POST /api/comercios/:id/relay  (JWT)  body { mensaje } de 10 a 500 caracteres
 *     202 aceptado (asíncrono: el envío NO promete lectura ni respuesta)
 *     200 ya enviado antes (idempotente, jamás duplicado)
 *     400 datos inválidos | datos personales detectados (sin eco del valor)
 *     401 sin sesión | 404 comercio inexistente (sin eco) | 429 demasiados intentos
 *     409 el comercio no tiene titular reclamado: no existe canal alternativo; o lo
 *         bloqueó quien escribe, o no recibe mensajes (también si la bloqueó: no se dice)
 * El canal abre cuando la titularidad está reclamada O verificada.
 *
 * Reglas vivas: R5 (cada fallo es visible y trae su salida) · R15 (lo que no
 * hay se dice: sin titular no hay canal, y un 202 no se vende como «leído») ·
 * Ley 25.326 / ADR-020 (ningún dato de contacto: ni el que se envía ni el que
 * se muestra; los errores del servidor NUNCA se muestran tal cual).
 * Funciones PURAS o con transporte inyectado: se prueban sin DOM ni red.
 */

export const RELAY_MENSAJE_MIN = 10;
export const RELAY_MENSAJE_MAX = 500;

export type CodigoErrorRelay =
  | 'sin_sesion'
  | 'mensaje_invalido'
  | 'datos_personales'
  | 'enlace_o_cuenta'
  | 'no_encontrado'
  | 'sin_titular'
  | 'lo_bloqueaste'
  | 'no_recibe'
  | 'demasiados'
  | 'servidor'
  | 'red';

export type ResultadoRelay = { tipo: 'aceptado' } | { tipo: 'ya_enviado' };

export class ErrorRelay extends Error {
  codigo: CodigoErrorRelay;
  constructor(codigo: CodigoErrorRelay) {
    super(codigo);
    this.name = 'ErrorRelay';
    this.codigo = codigo;
  }
}

export interface RespuestaTransporteRelay {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}

export type TransporteRelay = (
  ruta: string,
  init: { method: string; headers: Record<string, string>; body: string }
) => Promise<RespuestaTransporteRelay>;

export interface DependenciasRelay {
  transporte: TransporteRelay;
  /** Token de sesión actual, o null si no hay. */
  token: () => string | null;
}

/**
 * Estado «no lo sabemos»: lo usa quien llega desde una oferta, que no trae la
 * titularidad del comercio. Se deja intentar y es el servidor quien dice la
 * verdad (409 → «todavía no tiene un titular»). R15: no se supone ni se esconde.
 */
export const TITULARIDAD_DESCONOCIDA = 'desconocida';

/** El canal abre con titularidad reclamada o verificada (decisión DH 2026-11-07). */
export function puedeEnviarRelay(titularidadEstado: string): boolean {
  return (
    titularidadEstado === 'reclamada' ||
    titularidadEstado === 'verificada' ||
    titularidadEstado === TITULARIDAD_DESCONOCIDA
  );
}

export const TEXTO_BOTON_ESCRIBIR = 'Escribirle al comercio';

export const TEXTO_SIN_SESION =
  'Para escribirle al comercio necesitás tener la sesión iniciada. Entrá o creá tu cuenta desde Más.';

export const TEXTO_AYUDA_MENSAJE =
  'Entre 10 y 500 caracteres. No escribas teléfonos, correos ni documentos: el contacto se hace solo a través de la plataforma.';

export const TEXTO_CANAL_ASINCRONO =
  'Tu mensaje le llega al comercio por la plataforma. No podemos asegurar cuándo lo lee ni que te responda.';

export const TEXTO_ENVIANDO = 'Enviando tu mensaje…';

export const TEXTO_ACEPTADO = 'Listo: el comercio recibió tu mensaje. No podemos asegurar cuándo lo lee ni que te responda.';

export const TEXTO_YA_ENVIADO = 'Ese mensaje ya lo habías enviado: no se duplicó.';

/** Por qué no hay canal, según la titularidad (R15: se dice, no se esconde el botón sin explicar). */
export function textoSinCanal(titularidadEstado: string): string {
  return titularidadEstado === 'desistida'
    ? 'Por ahora no se pueden enviar mensajes a este comercio: su titular retiró el reclamo.'
    : 'Por ahora no se pueden enviar mensajes a este comercio: todavía no tiene un titular que lo haya reclamado. No hay otra forma de contactarlo desde acá.';
}

const MENSAJES_ERROR: Record<CodigoErrorRelay, string> = {
  sin_sesion: 'Tu sesión no está iniciada o venció. Entrá de nuevo desde Más y volvé a intentar: tu mensaje sigue acá.',
  mensaje_invalido: 'Revisá el mensaje: tiene que tener entre 10 y 500 caracteres.',
  datos_personales:
    'Tu mensaje parece incluir datos personales (por ejemplo un teléfono, un correo o un documento). Sacalos y volvé a intentar: el contacto se hace solo a través de la plataforma.',
  enlace_o_cuenta:
    'Tu mensaje tiene un enlace o los datos de una cuenta para cobrar. Sacalos y volvé a intentar. Preguntar cómo se paga sí se puede.',
  no_encontrado: 'No encontramos este comercio. Puede que ya no esté publicado.',
  sin_titular: 'Este comercio todavía no tiene un titular que lo haya reclamado, así que no se pueden enviar mensajes.',
  lo_bloqueaste: 'Bloqueaste a este comercio. Para escribirle, desbloquealo en Mi cuenta, «A quiénes bloqueé».',
  no_recibe: 'Por ahora este comercio no recibe mensajes. Podés mirar sus datos de contacto en «Datos de quien vende».',
  demasiados: 'Hiciste muchos envíos seguidos. Esperá un momento y probá de nuevo.',
  servidor: 'No pudimos enviar tu mensaje. Probá de nuevo en un momento: tu mensaje sigue acá.',
  red: 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo: tu mensaje sigue acá.',
};

/** Texto de vecino para un error. Nunca incluye lo que contestó el servidor. */
export function mensajeErrorRelay(codigo: CodigoErrorRelay): string {
  return MENSAJES_ERROR[codigo];
}

/** Validación local previa (mismo criterio que el contrato: se recorta y se
 * cuenta). null = válido. */
export function validarMensajeRelay(texto: string): CodigoErrorRelay | null {
  const largo = texto.trim().length;
  return largo < RELAY_MENSAJE_MIN || largo > RELAY_MENSAJE_MAX ? 'mensaje_invalido' : null;
}

/** «12 de 500 caracteres» (cuenta el texto recortado, como el servidor). */
export function textoContador(texto: string): string {
  return texto.trim().length + ' de ' + RELAY_MENSAJE_MAX + ' caracteres';
}

async function leerCuerpo(res: RespuestaTransporteRelay): Promise<Record<string, unknown>> {
  try {
    const cuerpo: unknown = await res.json();
    return typeof cuerpo === 'object' && cuerpo !== null ? (cuerpo as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Envía el mensaje. Resuelve con el resultado o lanza ErrorRelay con un
 * código: jamás deja pasar el texto de error del servidor (anti-eco). */
export async function enviarRelay(
  deps: DependenciasRelay,
  comercioId: string,
  mensaje: string
): Promise<ResultadoRelay> {
  if (validarMensajeRelay(mensaje) !== null) throw new ErrorRelay('mensaje_invalido');
  const token = deps.token();
  if (token === null || token === '') throw new ErrorRelay('sin_sesion');

  let res: RespuestaTransporteRelay;
  try {
    res = await deps.transporte('/api/comercios/' + encodeURIComponent(comercioId) + '/relay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ mensaje: mensaje.trim() }),
    });
  } catch {
    throw new ErrorRelay('red');
  }

  if (res.status === 202) return { tipo: 'aceptado' };
  const cuerpo = await leerCuerpo(res);
  if (res.status === 200) return cuerpo['idempotente'] === true ? { tipo: 'ya_enviado' } : { tipo: 'aceptado' };
  if (res.status === 401) throw new ErrorRelay('sin_sesion');
  if (res.status === 400) {
    const error = typeof cuerpo['error'] === 'string' ? cuerpo['error'] : '';
    if (cuerpo['codigo'] === 'texto' && !error.includes('datos personales')) throw new ErrorRelay('enlace_o_cuenta');
    throw new ErrorRelay(error.includes('datos personales') ? 'datos_personales' : 'mensaje_invalido');
  }
  if (res.status === 404) throw new ErrorRelay('no_encontrado');
  if (res.status === 409) {
    throw new ErrorRelay(cuerpo['codigo'] === 'lo_bloqueaste' ? 'lo_bloqueaste' : cuerpo['codigo'] === 'no_recibe_mensajes' ? 'no_recibe' : 'sin_titular');
  }
  if (res.status === 429) throw new ErrorRelay('demasiados');
  throw new ErrorRelay('servidor');
}
