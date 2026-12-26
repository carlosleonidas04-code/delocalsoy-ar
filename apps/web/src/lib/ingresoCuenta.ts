/**
 * DELocalSoy.AR — Ingreso transversal: textos y reglas puras (F1 de la
 * especificación de pantallas faltantes).
 *
 * Capa SIN React ni red: validaciones del formulario y mensajes de error.
 * Reglas vivas:
 * - ADR-027 / Ley 25.326: crear cuenta exige el consentimiento ANTES de
 *   llamar a la API (casilla jamás pre-marcada).
 * - OP-R2: los mensajes de error son genéricos y JAMÁS repiten el correo ni
 *   la contraseña; tampoco dicen si un correo existe o no al entrar.
 * - R5: todo error es visible y tiene salida (reintentar o cambiar de modo).
 * - OP-R1: lenguaje de vecino, sin siglas ni términos de ingeniería.
 */
import { SesionError, type CodigoErrorSesion } from './sesion';

export type ModoIngreso = 'entrar' | 'crear' | 'visitante';

export const TITULO_INGRESO: Record<ModoIngreso, string> = {
  entrar: 'Entrar con tu cuenta',
  crear: 'Crear tu cuenta',
  visitante: 'Entrar como visitante',
};

export const TEXTO_BOTON_INGRESAR = 'Ingresar o crear cuenta';
export const TEXTO_BOTON_VOLVER = 'Volver (no se pierde lo que escribiste)';
export const TEXTO_NOTA_CORREO =
  'Tu correo solo se usa para tu cuenta: nunca se muestra en pantallas públicas.';
export const TEXTO_CONSENTIMIENTO =
  'Acepto que la plataforma guarde y use mi correo para gestionar mi cuenta (ley de datos personales 25.326).';

// Modo visitante (S3/D4 ratificado por la DH 14/12: el visitante SÍ puede
// escribir al comercio y dejar consultas): cuenta ligera AR1 con alias
// público y subnodo de tránsito DECLARADO (jamás geolocalizado, Ley 25.326).
export const TEXTO_CONSENTIMIENTO_VISITANTE =
  'Acepto que la plataforma guarde y use mi correo para gestionar mi cuenta de visitante (ley de datos personales 25.326).';
export const TEXTO_NOTA_VISITANTE =
  'La cuenta de visitante es liviana: un alias público y el lugar donde te movés, sin más datos personales. Con ella podés escribir a los comercios y dejar consultas.';
export const ETIQUETA_ALIAS = 'Tu alias público';
export const TEXTO_NOTA_ALIAS = 'Es lo que se ve. Nunca se muestra tu correo.';
export const ETIQUETA_NODO_TRANSITO = '¿En qué departamento te movés?';
export const ETIQUETA_SUBNODO_TRANSITO = '¿En qué lugar te movés?';
export const TEXTO_NOTA_TRANSITO = 'Lo declarás vos. La plataforma nunca te ubica.';
export const AVISO_SUBNODOS = 'Primero elegí el departamento';
export const TEXTO_LISTO = 'Listo: ya ingresaste con tu cuenta.';

/** Largo mínimo de la contraseña en el contrato (UsuarioRegistroSchema). */
export const CLAVE_MINIMA = 8;
export const TEXTO_NOTA_CLAVE = 'Al menos 8 letras, números o signos.';
const CLAVE_CORTA = 'Elegí una contraseña más larga: al menos 8 letras, números o signos.';

export interface DatosIngreso {
  modo: ModoIngreso;
  correo: string;
  clave: string;
  consentimiento: boolean;
  /** Modo visitante (AR1): alias público y subnodo de tránsito declarado. */
  alias?: string;
  subnodoTransito?: string;
}

/** null = válido. Mensajes sin eco de lo escrito. */
export function validarIngreso(d: DatosIngreso): string | null {
  const correo = d.correo.trim();
  // Modo visitante: alias público + tránsito declarado + consentimiento,
  // con los mismos errores sin eco (OP-R2) que los demás modos.
  if (d.modo === 'visitante') {
    const alias = (d.alias ?? '').trim();
    if (alias.length < 3) {
      return 'Escribí un alias público de al menos 3 letras.';
    }
    if (correo === '' || d.clave === '') {
      return 'Escribí tu correo y elegí una contraseña para continuar.';
    }
    if (!correo.includes('@') || correo.startsWith('@') || correo.endsWith('@')) {
      return 'Revisá el correo: parece que le falta algo.';
    }
    if (d.clave.length < CLAVE_MINIMA) return CLAVE_CORTA;
    if ((d.subnodoTransito ?? '') === '') {
      return 'Elegí el lugar donde te movés para continuar.';
    }
    if (!d.consentimiento) {
      return 'Falta aceptar el uso de tu correo: marcá la casilla para continuar.';
    }
    return null;
  }
  if (correo === '' || d.clave === '') {
    return d.modo === 'crear'
      ? 'Escribí tu correo y elegí una contraseña para continuar.'
      : 'Escribí tu correo y tu contraseña para entrar.';
  }
  if (!correo.includes('@') || correo.startsWith('@') || correo.endsWith('@')) {
    return 'Revisá el correo: parece que le falta algo.';
  }
  if (d.modo === 'crear' && d.clave.length < CLAVE_MINIMA) return CLAVE_CORTA;
  if (d.modo === 'crear' && !d.consentimiento) {
    return 'Falta aceptar el uso de tu correo: marcá la casilla para continuar.';
  }
  return null;
}

/** null = se puede mandar. El de la aplicación son 6 números; el de repuesto, 10 letras y números. */
export function validarCodigo(codigo: string, deRepuesto: boolean): string | null {
  const limpio = codigo.replace(/[\s-]/g, '');
  if (deRepuesto) return /^[A-Za-z0-9]{10}$/.test(limpio) ? null : 'Tiene 10 letras y números. Copialo como lo guardaste.';
  return /^\d{6}$/.test(limpio) ? null : 'Son 6 números.';
}

/** El de la aplicación tiene 6 números; el de repuesto, 10 letras y números. */
export const esDeRepuesto = (codigo = ''): boolean => codigo.replace(/[\s-]/g, '').length > 6;

/** Lo que se muestra de una falla. `agotado`: ese era el último intento. */
export interface ErrorDeIngreso {
  texto: string;
  agotado?: boolean;
}

/** La falla en palabras; null si solo falta el código: la pantalla que se abre ya lo pide. */
export function errorDeIngreso(e: unknown, modo: ModoIngreso, conCodigo: boolean, deRepuesto = false): ErrorDeIngreso | null {
  if (!(e instanceof SesionError)) return { texto: mensajeErrorIngreso('desconocido', modo) };
  if (e.codigo === 'falta_codigo') return null;
  if (e.codigo === 'demasiados_intentos' && conCodigo) {
    return { texto: 'Probaste demasiadas veces. Esperá 5 minutos y volvé a intentar.', agotado: true };
  }
  if (e.codigo === 'codigo_malo') {
    const quedan = e.quedan;
    if (quedan === 0) return { texto: 'Ese código no es, y era el último intento. Esperá 5 minutos y volvé a intentar.', agotado: true };
    const resto = quedan === undefined ? '' : quedan === 1 ? ' Te queda 1 intento.' : ` Te quedan ${quedan} intentos.`;
    return { texto: (deRepuesto ? 'Ese código no es, o ya lo usaste.' : 'Ese código no es. Si ya lo usaste, esperá el próximo.') + resto };
  }
  return { texto: mensajeErrorIngreso(e.codigo, modo) };
}

/** La contraseña está bien y hay que mostrar el campo del código. */
export const pideCodigo = (codigo: CodigoErrorSesion): boolean =>
  codigo === 'falta_codigo' || codigo === 'codigo_malo';

/** Mensaje genérico por código de error de sesión (sin eco del servidor). */
export function mensajeErrorIngreso(codigo: CodigoErrorSesion | 'desconocido', modo: ModoIngreso): string {
  switch (codigo) {
    case 'credenciales':
      return 'No pudimos entrar con esos datos. Revisalos y probá de nuevo.';
    case 'falta_codigo':
      return 'Tu contraseña está bien. Ahora escribí el código de 6 números de tu aplicación.';
    case 'codigo_malo':
      return 'Ese código no sirve. Esperá a que cambie en tu aplicación y escribí el nuevo.';
    case 'email_existente':
      return 'Ya existe una cuenta con ese correo. Si es tuya, elegí «Ya tengo cuenta» y entrá con tu contraseña.';
    case 'datos':
      return modo === 'crear'
        ? 'Alguno de los datos no es válido. Revisá el correo y elegí una contraseña más larga.'
        : 'Alguno de los datos no es válido. Revisalos y probá de nuevo.';
    case 'demasiados_intentos':
      return 'Hiciste muchos intentos seguidos. Esperá unos minutos y probá de nuevo.';
    case 'sin_conexion':
    case 'no_disponible':
      return 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo en un momento.';
    default:
      return 'Algo salió mal. Probá de nuevo en un momento.';
  }
}
