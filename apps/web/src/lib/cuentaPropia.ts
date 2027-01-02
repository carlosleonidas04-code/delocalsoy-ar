/**
 * Corregir los datos propios y borrar la cuenta (8.4): cliente y textos de
 * `#/mi/corregir` y `#/mi/borrar`. Sin React ni red propia (transporte inyectado).
 */
import { BIENVENIDA_STORAGE_KEY } from './bienvenida';
import { COMO_SE_VE_STORAGE_KEY } from './comoSeVe';
import { correoIncompleto, SIN_CONEXION, SIN_CORREO } from './porCorreo';
import { CLAVE_MINIMA } from './ingresoCuenta';
import type { TransporteMiCuenta } from './miCuenta';
import type { UsuarioSesion } from './sesion';
import { TEMA_STORAGE_KEY } from './tema';

export type Campo = 'nombre' | 'correo' | 'correo-contrasena' | 'actual' | 'nueva' | 'contrasena' | 'entiendo';

/** Un mensaje listo para mostrar y qué hay que corregir; `sesion`: hay que ingresar de nuevo. */
export class ErrorDeCuenta extends Error {
  constructor(
    mensaje: string,
    readonly corregir: Campo | 'sesion' | null = null,
    /** No se sabe si el servidor llegó a hacerlo. */
    readonly sinRespuesta = false,
  ) {
    super(mensaje);
  }
}

const MENSAJES: Record<number, string> = {
  401: 'Tu sesión venció. Ingresá de nuevo y seguí desde acá.',
  429: 'Hiciste muchos intentos seguidos. Esperá unos minutos y probá de nuevo.',
  503: SIN_CORREO,
};

export const revisarNombre = (nombre: string): ErrorDeCuenta | null =>
  nombre.trim().length < 3 ? new ErrorDeCuenta('Escribí un nombre de al menos 3 letras.', 'nombre') : null;

export function revisarContrasena(actual: string, nueva: string): ErrorDeCuenta | null {
  if (actual === '') return new ErrorDeCuenta('Escribí la contraseña que usás ahora.', 'actual');
  if (nueva.length < CLAVE_MINIMA) {
    return new ErrorDeCuenta('Elegí una contraseña más larga: al menos 8 letras, números o signos.', 'nueva');
  }
  return null;
}

export function revisarCorreo(correo: string, contrasena: string): ErrorDeCuenta | null {
  if (correoIncompleto(correo)) return new ErrorDeCuenta('Revisá el correo nuevo: parece que le falta algo.', 'correo');
  return contrasena === '' ? new ErrorDeCuenta('Escribí la contraseña que usás ahora.', 'correo-contrasena') : null;
}

export function revisarBorrado(contrasena: string, entiendo: boolean): ErrorDeCuenta | null {
  if (contrasena === '') return new ErrorDeCuenta('Escribí tu contraseña para confirmar que sos vos.', 'contrasena');
  return entiendo ? null : new ErrorDeCuenta('Marcá que entendés que no se puede deshacer.', 'entiendo');
}

export function crearClienteCuentaPropia(o: { transporte: TransporteMiCuenta; token: () => string | null }) {
  const pedir = async <T>(method: 'PUT' | 'POST', ruta: string, cuerpo: object, propios: Record<number, ErrorDeCuenta>): Promise<T> => {
    let status = 0;
    let data: unknown;
    try {
      const res = await o.transporte('/api/me' + ruta, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (o.token() ?? '') },
        body: JSON.stringify(cuerpo),
      });
      status = res.status;
      ({ data } = (await res.json()) as { data?: unknown });
    } catch {
      throw new ErrorDeCuenta(SIN_CONEXION, null, true);
    }
    if (status >= 200 && status < 300 && data) return data as T;
    throw propios[status] ?? new ErrorDeCuenta(MENSAJES[status] ?? SIN_CONEXION, status === 401 ? 'sesion' : null, status >= 500);
  };
  const noEs = (campo: Campo) => new ErrorDeCuenta('Esa no es tu contraseña. Probá de nuevo.', campo);
  return {
    cambiarNombre: async (nombre: string) =>
      (await pedir<{ display_name: string }>('PUT', '/nombre', { display_name: nombre }, { 400: new ErrorDeCuenta('Ese nombre es muy largo: hasta 80 letras.', 'nombre') })).display_name,
    /** Devuelve el pase nuevo: el de antes ya no sirve. */
    cambiarContrasena: async (password: string, nueva: string) =>
      (await pedir<{ token: string }>('PUT', '/contrasena', { password, nueva }, { 403: noEs('actual') })).token,
    /** Solo lo pide: cambia al abrir el enlace que llega al nuevo. */
    cambiarCorreo: async (correo: string, password: string) => {
      await pedir('POST', '/correo', { email: correo.trim(), password }, {
        400: new ErrorDeCuenta('Revisá el correo nuevo: parece que le falta algo.', 'correo'),
        403: noEs('correo-contrasena'),
        409: new ErrorDeCuenta('Ese es el correo que ya usás. Escribí otro.', 'correo'),
      });
    },
    /** `true` si ya estaba confirmado y no hizo falta mandar nada. */
    pedirConfirmar: async () => (await pedir<{ confirmado: boolean }>('POST', '/correo/confirmar', {}, {})).confirmado,
    /** Devuelve cuántos textos quedaron para que los mire una persona: 0 si no se pidió. */
    borrar: async (password: string, revisar_textos = false) =>
      (await pedir<{ borrada: true; textos_a_revisar?: number }>('POST', '/borrar', { password, entiendo: true, revisar_textos }, {
        403: noEs('contrasena'),
        409: new ErrorDeCuenta('Tu cuenta o tus comercios cambiaron recién. Volvé a abrir «Mi cuenta» y probá de nuevo.'),
      })).textos_a_revisar ?? 0,
  };
}

/** «v•••••@ejemplo.com»: alcanza para reconocerlo y no lo muestra entero a quien mira la pantalla. */
export const correoTapado = (correo: string): string => correo.replace(/^(.)[^@]*/, '$1•••••');

/** Modera o administra, también si todavía entra como vecino por no tener el segundo paso. */
export const tieneRol = (u: Pick<UsuarioSesion, 'rol' | 'falta_segundo_paso'>): boolean =>
  ['moderador', 'admin'].includes(u.rol) || u.falta_segundo_paso === true;

const DEL_TELEFONO: readonly string[] = [TEMA_STORAGE_KEY, COMO_SE_VE_STORAGE_KEY, BIENVENIDA_STORAGE_KEY];

/** Borradores, lugar elegido y pases de este teléfono. Cómo se ve queda: no dice nada de nadie. */
export function vaciarTelefono(almacen: () => Storage = () => window.localStorage): void {
  try {
    const guardado = almacen();
    for (const clave of Object.keys(guardado)) {
      if (clave.startsWith('delocalsoy') && !DEL_TELEFONO.includes(clave)) guardado.removeItem(clave);
    }
  } catch {
    // Sin almacén no hay nada que borrar.
  }
}
