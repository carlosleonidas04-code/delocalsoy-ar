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
import type { CodigoErrorSesion } from './sesion';

export type ModoIngreso = 'entrar' | 'crear';

export const TITULO_INGRESO: Record<ModoIngreso, string> = {
  entrar: 'Entrar con tu cuenta',
  crear: 'Crear tu cuenta',
};

export const TEXTO_BOTON_INGRESAR = 'Ingresar o crear cuenta';
export const TEXTO_BOTON_VOLVER = 'Volver (no se pierde lo que escribiste)';
export const TEXTO_NOTA_CORREO =
  'Tu correo solo se usa para tu cuenta: nunca se muestra en pantallas públicas.';
export const TEXTO_CONSENTIMIENTO =
  'Acepto que la plataforma guarde y use mi correo para gestionar mi cuenta (ley de datos personales 25.326).';
export const TEXTO_LISTO = 'Listo: ya ingresaste con tu cuenta.';

export interface DatosIngreso {
  modo: ModoIngreso;
  correo: string;
  clave: string;
  consentimiento: boolean;
}

/** null = válido. Mensajes sin eco de lo escrito. */
export function validarIngreso(d: DatosIngreso): string | null {
  const correo = d.correo.trim();
  if (correo === '' || d.clave === '') {
    return d.modo === 'crear'
      ? 'Escribí tu correo y elegí una contraseña para continuar.'
      : 'Escribí tu correo y tu contraseña para entrar.';
  }
  if (!correo.includes('@') || correo.startsWith('@') || correo.endsWith('@')) {
    return 'Revisá el correo: parece que le falta algo.';
  }
  if (d.modo === 'crear' && !d.consentimiento) {
    return 'Falta aceptar el uso de tu correo: marcá la casilla para continuar.';
  }
  return null;
}

/** Mensaje genérico por código de error de sesión (sin eco del servidor). */
export function mensajeErrorIngreso(codigo: CodigoErrorSesion | 'desconocido', modo: ModoIngreso): string {
  switch (codigo) {
    case 'credenciales':
      return 'No pudimos entrar con esos datos. Revisalos y probá de nuevo.';
    case 'email_existente':
      return 'Ya existe una cuenta con ese correo. Si es tuya, elegí «Ya tengo cuenta» y entrá con tu contraseña.';
    case 'datos':
      return modo === 'crear'
        ? 'Alguno de los datos no es válido. Revisá el correo y elegí una contraseña más larga.'
        : 'Alguno de los datos no es válido. Revisalos y probá de nuevo.';
    case 'no_disponible':
      return 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo en un momento.';
    default:
      return 'Algo salió mal. Probá de nuevo en un momento.';
  }
}
