/**
 * DELocalSoy.AR — Textos de la «Vitrina de comercios» en lenguaje de vecino
 * (slice 2 del rediseño del territorio; spec docs/pantallas/
 * ESPECIFICACION_PANTALLAS_TERRITORIO.md, criterio OP-R1 de la épica #724:
 * un extraño no ve ninguna sigla de ingeniería).
 *
 * Capa APARTE de lib/comercios.ts: esas etiquetas las comparte el panel del
 * comerciante (A2Comerciante) y conservan su traza técnica; esta capa es solo
 * lo que lee el vecino. Funciones PURAS (sin React ni fetch), probables sin DOM.
 *
 * Reglas vivas: R5 (todo fallo es visible y ofrece salida) · R15 (lo que no
 * hay se dice «sin dato», lo sintético se declara siempre, nada se estima) ·
 * ADR-036 / Ley 25.326 (ningún hash ni pseudónimo de personas llega a la
 * pantalla: la historia dice QUÉ pasó, no QUIÉN).
 */
import type { ComercioHistorialEntrada, ComercioItem } from './comercios';

export const TITULO_VITRINA = 'Mercado de Proximidad';

export const INTRO_VITRINA =
  'Comercios de los nodos de la red. Cada ficha dice qué está verificado y qué todavía no. Por ahora no hay pagos ni datos de contacto: si querés comunicarte con un comercio, lo hacés con un mensaje a través de la plataforma.';

export const MENSAJE_CARGANDO_VITRINA = 'Cargando los comercios…';

export const MENSAJE_ERROR_VITRINA = 'No pudimos cargar los comercios. Revisá tu conexión y probá de nuevo.';

export const MENSAJE_VITRINA_VACIA =
  'Todavía no hay comercios publicados. Cuando un comercio se sume y la moderación lo apruebe, va a aparecer acá.';

export const MENSAJE_CARGANDO_HISTORIAL = 'Cargando el historial del comercio…';

export const MENSAJE_ERROR_HISTORIAL = 'No pudimos cargar el historial de este comercio. Probá de nuevo.';

export const MENSAJE_HISTORIAL_VACIO = 'Todavía no hay cambios registrados en esta ficha.';

export const EXPLICACION_HISTORIAL =
  'Cada cambio queda registrado y no se puede borrar. Los cambios de habilitación llevan su motivo a la vista. No se muestran datos personales.';

const ETIQUETAS_NODO: Record<string, string> = {
  capital: 'Nodo Capital',
  caucete: 'Nodo Caucete',
  iglesia: 'Nodo Valle de Iglesia',
};

export function etiquetaNodoVecino(nodoKey: string): string {
  return ETIQUETAS_NODO[nodoKey] ?? (nodoKey === '' ? 'Nodo sin nombre' : 'Nodo ' + nodoKey);
}

/** Zona a partir de la clave del subnodo, sin guiones (R15: no se inventa un
 * nombre; solo se vuelve legible el que la plataforma ya declara). */
export function etiquetaZonaVecino(subnodoKey: string | null): string | null {
  if (subnodoKey === null || subnodoKey.trim() === '') return null;
  const legible = subnodoKey.replace(/[-_]+/g, ' ').trim();
  return 'Zona ' + legible.charAt(0).toUpperCase() + legible.slice(1);
}

export function etiquetaRubroVecino(comercio: ComercioItem): string {
  const label = comercio.rubro.label;
  return label !== null && label !== '' ? label : 'Rubro sin dato';
}

const ESTADOS_FICHA: Record<string, string> = {
  verified: 'Verificado',
  community_validated: 'Validado por la comunidad',
  pending: 'Pendiente de validación',
  synthetic_demo: 'Ejemplo de demostración',
};

export function etiquetaEstadoFichaVecino(estado: string): string {
  return ESTADOS_FICHA[estado] ?? 'Estado sin clasificar';
}

const HABILITACION: Record<string, string> = {
  verificada: 'Habilitación verificada',
  en_tramite: 'Habilitación en trámite',
  silencio_positivo: 'Habilitación por silencio administrativo positivo',
  unknown: 'Habilitación sin confirmar',
  sin_dato: 'Habilitación sin dato',
};

export function etiquetaHabilitacionVecino(estado: string): string {
  return HABILITACION[estado] ?? 'Habilitación sin dato';
}

const TITULARIDAD: Record<string, string> = {
  sin_reclamo: 'Sin titular reclamado',
  reclamada: 'Titular reclamado, todavía sin verificar',
  verificada: 'Titular verificado',
  desistida: 'Reclamo de titular retirado',
  rechazada: 'Reclamo de titular rechazado por moderación',
};

export function etiquetaTitularVecino(estado: string): string {
  return TITULARIDAD[estado] ?? 'Titular sin dato';
}

export function etiquetaOrigenVecino(sintetico: boolean): string {
  return sintetico ? 'Ejemplo de demostración' : 'Registro real';
}

/** Cuántos comercios hay, sin disfrazar el vacío de cero (R15). */
export function textoCantidadComercios(cantidad: number): string {
  if (cantidad <= 0) return 'Todavía no hay comercios publicados';
  return cantidad === 1 ? '1 comercio publicado' : cantidad + ' comercios publicados';
}

const ESTADOS_MODERACION: Record<string, string> = {
  propuesto: 'propuesta',
  aprobado: 'aprobada',
  rechazado: 'rechazada',
  archivado: 'archivada',
};

function estadoFichaPlano(estado: string): string {
  return ESTADOS_MODERACION[estado] ?? 'sin clasificar';
}

/** Fecha corta AAAA-MM-DD a partir de un instante ISO; null si no se puede leer. */
export function fechaCortaVecino(iso: string): string | null {
  return /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : null;
}

/** Qué pasó en una entrada del historial, en una frase. Jamás nombra a una
 * persona ni muestra hashes (Ley 25.326, DH §7.2): dice qué, no quién. */
export function descripcionHistorialVecino(e: ComercioHistorialEntrada): string {
  switch (e.type) {
    case 'comercio.ingestado':
      return 'Se dio de alta el comercio en el registro.';
    case 'comercio.estado_cambiado':
      return (
        'La moderación cambió la ficha de «' + estadoFichaPlano(e.estado_anterior) + '» a «' + estadoFichaPlano(e.estado_nuevo) + '».' +
        (e.justificacion.trim() === '' ? '' : ' Motivo: «' + e.justificacion.trim() + '».')
      );
    case 'comercio.titularidad_reclamada':
      return 'Alguien reclamó ser titular del comercio.';
    case 'comercio.titularidad_verificada':
      return 'La moderación verificó quién es titular del comercio.';
    case 'comercio.titular_cambiado':
      return 'El comercio cambió de titular. Lo comprobó la moderación.';
    case 'comercio.titularidad_desistida':
      return 'Se retiró el reclamo de titularidad.';
    case 'comercio.titularidad_rechazada':
      return (
        'La moderación rechazó el reclamo de titularidad.' +
        (e.motivo.trim() === '' ? '' : ' Motivo: «' + e.motivo.trim() + '».')
      );
    case 'comercio.habilitacion_actualizada':
      return (
        'La habilitación pasó de «' + etiquetaHabilitacionVecino(e.estado_anterior) + '» a «' + etiquetaHabilitacionVecino(e.estado_nuevo) + '».' +
        (e.justificacion.trim() === '' ? '' : ' Motivo: «' + e.justificacion.trim() + '».')
      );
    case 'comercio.atributos_editados':
      return 'El titular actualizó los datos de la ficha.';
  }
}
