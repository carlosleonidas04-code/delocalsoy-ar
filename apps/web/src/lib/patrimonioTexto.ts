// Slice 3b del rediseño del territorio — «Ficha de lugar» en lenguaje de vecino.
// Capa de textos pura (sin DOM) para que el criterio OP-R1 (nada de jerga ni
// siglas de ingeniería a la vista) se pruebe con vitest. Reglas que sostiene:
//  - R15: la ausencia se dice («sin dato», «todavía no hay»); jamás un cero
//    ni un estado inventado; un código que no conocemos no se muestra crudo.
//  - R5: todo fallo ofrece salida (reintento o aviso de que lo escrito sigue).
//  - ADR-036 / Ley 25.326: sin hashes ni identificadores de quien opina; el
//    testimonio es del edificio, nunca de personas.
// No se muestran textos que vengan libres del servidor salvo los datos
// patrimoniales mismos (norma, regla de acceso, fuente, descripción).

import { ETIQUETAS_TIPO_EVIDENCIA } from './patrimonio';

export const TITULO_LUGARES = 'Lugares con valor patrimonial';

export const INTRO_LUGARES =
  'Para cada lugar: qué protección tiene, cómo se accede y lo que cuenta la comunidad. ' +
  'No hacemos diagnósticos: sin un informe técnico oficial no hay un estado de conservación verificado.';

export const MENSAJE_CARGANDO_LUGARES = 'Cargando los lugares del nodo…';
export const MENSAJE_ERROR_LUGARES = 'No pudimos cargar los lugares de este nodo. Revisá tu conexión y probá de nuevo.';
export const MENSAJE_LUGARES_VACIO = 'Todavía no hay lugares aprobados en este nodo.';

export const MENSAJE_CARGANDO_FICHA = 'Cargando la ficha del lugar…';
export const MENSAJE_SIN_FICHA = 'Este lugar todavía no tiene ficha patrimonial.';
export const MENSAJE_ERROR_FICHA = 'No pudimos cargar la ficha de este lugar. Revisá tu conexión y probá de nuevo.';

export const TEXTO_BOTON_REINTENTAR = 'Probar de nuevo';
export const TEXTO_BOTON_VER_FICHA = 'Ver la ficha';
export const TEXTO_BOTON_CARGANDO = 'Cargando…';

export const TITULO_REGLAS_ACCESO = 'Cómo se accede (con la fuente de cada regla)';
export const TEXTO_SIN_REGLAS = 'Todavía no hay reglas de acceso declaradas para este lugar.';

export const TITULO_TESTIMONIOS = 'Lo que cuenta la comunidad';
export const TEXTO_NOTA_TESTIMONIOS =
  'Son testimonios de vecinos y vecinas, no un diagnóstico. Sin un informe técnico oficial no hay un estado de conservación verificado.';
export const TEXTO_SIN_TESTIMONIOS = 'Todavía no hay testimonios sobre este lugar.';
export const TEXTO_AUTOR_TESTIMONIO = 'Lo dejó una persona con cuenta; no mostramos su nombre.';
export const TEXTO_TESTIMONIO_SIN_PROBLEMAS =
  'No marcó ninguno de los problemas de la lista. Eso no quiere decir que el lugar esté sano.';

export const TITULO_FORMULARIO = 'Dejá tu testimonio';
export const TEXTO_SIN_SESION_TESTIMONIO =
  'Para dejar tu testimonio necesitás ingresar con tu cuenta. Leer todo lo demás no lo requiere.';
export const TEXTO_AYUDA_TESTIMONIO =
  'Tu testimonio habla del edificio, nunca de personas: no escribas nombres ni datos de contacto. ' +
  'Marcar una casilla significa «lo observé»; no marcarla no afirma que el lugar esté sano.';
export const TEXTO_BOTON_ENVIAR_TESTIMONIO = 'Enviar testimonio';
export const TEXTO_BOTON_ENVIANDO = 'Enviando…';

export const ERROR_FECHA_FUTURA = 'La fecha del relevamiento no puede ser futura.';
export const ERROR_EVIDENCIA_CORTA = 'Contanos qué evidencia tenés: la descripción necesita al menos 3 letras.';
export const ERROR_SIN_SESION = 'Para dejar tu testimonio ingresá con tu cuenta. Lo que escribiste sigue acá.';
export const ERROR_SESION_VENCIDA = 'Tu sesión venció. Volvé a ingresar; lo que escribiste sigue acá.';
export const ERROR_DATOS_PERSONALES =
  'No pudimos registrar el testimonio: revisá que no tenga nombres ni datos de contacto de personas. Lo que escribiste sigue acá.';
export const ERROR_ENVIO = 'No pudimos registrar tu testimonio. Probá de nuevo; lo que escribiste sigue acá.';
export const ERROR_ENVIO_RED = 'No pudimos conectarnos para registrar tu testimonio. Probá de nuevo; lo que escribiste sigue acá.';
export const OK_TESTIMONIO = 'Listo: tu testimonio quedó registrado, con su fecha y su evidencia.';
export const OK_TESTIMONIO_REPETIDO = 'Ya teníamos registrado exactamente este testimonio, así que no creamos uno nuevo.';

const TIPOS_LUGAR: Record<string, string> = {
  inmueble: 'Inmueble',
  infraestructura: 'Infraestructura',
  servicio: 'Servicio',
  patrimonio: 'Patrimonio',
  local: 'Local',
  prestador: 'Prestador de servicios',
  experiencia: 'Experiencia',
  observacion: 'Observación',
  otro: 'Otro tipo',
};

/** Tipo de lugar en llano; un código desconocido no se muestra crudo (R15). */
export function etiquetaTipoLugar(tipo: string): string {
  return TIPOS_LUGAR[tipo] ?? 'Tipo sin clasificar';
}

const PROTECCION: Record<string, string> = {
  nacional_decreto: 'Protección nacional (decreto)',
  nacional_ley: 'Protección nacional (ley)',
  provincial_ley: 'Protección provincial (ley)',
  municipal: 'Protección municipal',
  sin_declaratoria: 'Sin declaratoria registrada. Eso no significa que el lugar no tenga valor.',
};

export function etiquetaProteccion(nivel: string): string {
  return PROTECCION[nivel] ?? 'Protección sin clasificar';
}

const RELEVAMIENTO: Record<string, string> = {
  sin_relevamiento: 'Todavía no hay un relevamiento preciso de su ubicación.',
  relevado_restringido: 'Tiene un relevamiento, pero su ubicación exacta se mantiene reservada para cuidarlo.',
};

export function etiquetaRelevamiento(estado: string): string {
  return RELEVAMIENTO[estado] ?? 'Estado del relevamiento sin clasificar.';
}

/** Conservación tal como la declara la fuente; sin dato, se dice (R15). */
export function textoConservacion(estado: string | null): string {
  if (estado === null || estado.trim() === '') {
    return 'Estado de conservación: sin dato, todavía no hay un informe técnico oficial.';
  }
  return 'Estado de conservación según la fuente: ' + estado.trim();
}

/** Punto público de acceso; null si falta cualquiera de las dos coordenadas. */
export function textoPuntoAcceso(lat: number | null, lng: number | null): string | null {
  if (lat === null || lng === null) return null;
  return 'Punto público de acceso (latitud, longitud): ' + lat.toFixed(5) + ', ' + lng.toFixed(5);
}

function plural(n: number, uno: string, varios: string): string {
  return String(n) + ' ' + (n === 1 ? uno : varios);
}

/** Autorizaciones de quien custodia el lugar; solo cantidades, sin la nota libre del servidor. */
export function textoAutorizaciones(vigentes: number, revocadas: number): string {
  return (
    'Autorizaciones de quien custodia el lugar: ' +
    plural(vigentes, 'vigente', 'vigentes') +
    ' y ' +
    plural(revocadas, 'revocada', 'revocadas') +
    '.'
  );
}

export function tituloFichaLugar(titulo: string): string {
  return 'Ficha de ' + titulo;
}

export function textoLugaresDelNodo(cantidad: number): string {
  if (cantidad === 0) return MENSAJE_LUGARES_VACIO;
  return cantidad === 1 ? '1 lugar aprobado en este nodo.' : String(cantidad) + ' lugares aprobados en este nodo.';
}

/** Tipo de evidencia en llano; un código desconocido no se muestra crudo. */
export function etiquetaEvidencia(tipo: string): string {
  return ETIQUETAS_TIPO_EVIDENCIA[tipo] ?? 'Evidencia de otro tipo';
}

/** Qué marcó quien testimonió, sin sugerir que lo no marcado sea «sano». */
export function textoMarcados(etiquetas: string[]): string {
  if (etiquetas.length === 0) return TEXTO_TESTIMONIO_SIN_PROBLEMAS;
  return 'Marcó: ' + etiquetas.map((e) => e.toLowerCase()).join(', ') + '.';
}

export function textoRelevamientoDel(fecha: string): string {
  return 'Relevamiento del ' + fecha;
}
