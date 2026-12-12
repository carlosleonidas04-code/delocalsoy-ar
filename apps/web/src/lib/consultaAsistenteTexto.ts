// Fase 4 (#967) — textos de «Consultar con una persona responsable», en
// lenguaje de vecino (OP-R1, épica #724). Capa pura para probar con vitest.
//  - ADR-079: la respuesta lleva fuente citada y versionada; sin fuente, el
//    asistente se ABSTIENE de forma visible y deriva a un referente; toda
//    salida lleva una persona responsable. «Son herramientas, no personas».
//  - R15: sin respuesta todavía se dice; una fuente que no encontramos se dice.
//  - ADR-027 / Ley 25.326: la consulta es pública y sin nombre; se avisa antes
//    de enviar y no se aceptan datos personales.
//  - R5 / ADR-036: orden cronológico, sin ranking.

import type { CatalogoFuentes, CitaPublica, CodigoErrorConsulta } from './consultaAsistente';
import { CONSULTA_MAX, CONSULTA_MIN } from './consultaAsistente';

export const TITULO_CONSULTA = 'Consultar con una persona responsable';
export const INTRO_CONSULTA =
  'Dejá tu pregunta y una persona responsable la contesta citando su fuente. Si no hay una fuente que la respalde, te lo decimos y te indicamos a quién consultar. ' +
  'No es una respuesta automática: puede tardar.';
export const NOTA_HERRAMIENTA = 'El asistente es una herramienta, no una persona: cada respuesta lleva el nombre de quien la acreditó.';
export const AVISO_PUBLICO =
  'Tu pregunta se publica en la lista de consultas, sin tu nombre. No escribas nombres, teléfonos, direcciones ni datos personales.';
export const ETIQUETA_PREGUNTA = 'Tu pregunta';
export const TEXTO_SIN_SESION = 'Para dejar una consulta necesitás ingresar con tu cuenta. Leer las consultas y sus respuestas no lo requiere.';
export const TEXTO_BOTON_ENVIAR = 'Enviar consulta';
export const TEXTO_BOTON_ENVIANDO = 'Enviando…';
export const TEXTO_REGISTRADA =
  'Recibimos tu consulta. Todavía no tiene respuesta: cuando una persona responsable la conteste, la vas a ver en la lista de abajo. No podemos asegurar cuándo.';
export const TEXTO_NODO_INVALIDO = 'Este nodo todavía no recibe consultas por este medio.';

export const TITULO_LISTA = 'Consultas recientes';
export const NOTA_ORDEN = 'Se muestran de la más nueva a la más antigua, sin ranking.';
export const MENSAJE_CARGANDO_LISTA = 'Cargando las consultas…';
export const MENSAJE_ERROR_LISTA = 'No pudimos cargar las consultas. Revisá tu conexión y probá de nuevo.';
export const MENSAJE_LISTA_VACIA = 'Todavía no hay consultas en este nodo. La primera puede ser la tuya.';
export const TEXTO_BOTON_REINTENTAR = 'Probar de nuevo';
export const MENSAJE_CATALOGO_NO_DISPONIBLE = 'No pudimos cargar el catálogo de fuentes: mostramos las citas con los datos que traen.';

export const TEXTO_SIN_RESPUESTA = 'Todavía sin respuesta.';
export const TEXTO_RESPUESTA_ILEGIBLE =
  'Esta salida no trae todo lo necesario (fuente citada o persona responsable), así que no la mostramos como respuesta.';
export const ROTULO_RESPUESTA = 'Respuesta con fuente';
export const ROTULO_ABSTENCION = 'Sin respuesta: te derivamos';
export const TEXTO_ABSTENCION_SIN_CITAS = 'No hay una fuente que respalde una respuesta, por eso no la damos.';

export function textoContador(texto: string): string {
  return String(texto.trim().length) + ' de ' + String(CONSULTA_MAX) + ' caracteres (mínimo ' + String(CONSULTA_MIN) + ')';
}

export function mensajeErrorConsulta(codigo: CodigoErrorConsulta): string {
  switch (codigo) {
    case 'sin_sesion':
      return 'Tu sesión no está vigente. Ingresá de nuevo; lo que escribiste sigue acá.';
    case 'pregunta_invalida':
      return 'La pregunta necesita entre ' + String(CONSULTA_MIN) + ' y ' + String(CONSULTA_MAX) + ' caracteres. Lo que escribiste sigue acá.';
    case 'datos_personales':
      return 'No pudimos registrar la consulta: parece incluir datos de una persona. Sacalos y probá de nuevo; lo que escribiste sigue acá.';
    case 'repetida':
      return 'Esa consulta ya estaba registrada, así que no la duplicamos. Buscala en la lista de abajo.';
    case 'nodo_invalido':
      return TEXTO_NODO_INVALIDO;
    case 'demasiados':
      return 'Hiciste muchas consultas seguidas. Esperá un rato y probá de nuevo; lo que escribiste sigue acá.';
    case 'red':
      return 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo; lo que escribiste sigue acá.';
    default:
      return 'No pudimos registrar tu consulta ahora. Probá de nuevo más tarde; lo que escribiste sigue acá.';
  }
}

export function textoResponsable(nombre: string): string {
  return 'Acreditó la respuesta: ' + nombre;
}

export function textoDerivacion(referente: string): string {
  return 'Te sugerimos consultar a: ' + referente;
}

/** Cita legible: fuente (por su título), versión y fragmento; superada o desconocida se dice. */
export function textoCita(cita: CitaPublica, catalogo: CatalogoFuentes | null): string {
  const fuente = catalogo === null ? undefined : catalogo[cita.fuente_id];
  const titulo = fuente === undefined ? (catalogo === null ? 'Fuente sin título cargado' : 'Fuente que no encontramos en el catálogo') : fuente.titulo;
  const superada = fuente?.versiones[cita.version]?.superada === true;
  return (
    'Fuente: ' + titulo + ' · versión ' + String(cita.version) +
    (superada ? ' (versión superada: hay una más reciente)' : '') +
    ' · fragmento: ' + cita.fragmento_ref
  );
}

export function textoCantidadConsultas(n: number): string {
  return n === 1 ? '1 consulta' : String(n) + ' consultas';
}
