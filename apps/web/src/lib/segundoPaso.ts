/**
 * Segundo paso para entrar: cliente y textos de la sección de «Mi cuenta».
 * Sin React ni red propia (transporte inyectado, como lib/miCuenta.ts).
 */
import type { TransporteMiCuenta } from './miCuenta';

export interface EstadoSegundoPaso {
  activo: boolean;
  repuestos: number;
  /** La cuenta modera o administra: sin esto entra como ciudadano. */
  obligatorio: boolean;
}

export interface ClavePreparada {
  clave: string;
  enlace: string;
}

export interface Activacion {
  repuestos: string[];
  token: string;
}

const MENSAJES: Record<number, string> = {
  401: 'Tu sesión venció. Entrá de nuevo y seguí desde acá.',
  403: 'Esa no es tu contraseña. Revisala y probá de nuevo.',
  409: 'Esto ya cambió desde otra pantalla. Volvé a abrir «Mi cuenta».',
  429: 'Hiciste muchos intentos seguidos. Esperá unos minutos y probá de nuevo.',
  503: 'El segundo paso todavía no está disponible en este servidor.',
};
const PERMISO_MALO =
  'Falta el código que te dieron con el rol, o ya venció. Dura tres días: pedí otro a quien te lo dio.';
const CODIGO_MALO = 'Ese código no sirve. Esperá a que cambie en tu aplicación y escribí el nuevo.';
const SIN_CONEXION = 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo en un momento.';

/** Solo lleva un mensaje listo para mostrar. */
export class ErrorSegundoPaso extends Error {}

export function crearClienteSegundoPaso(o: { transporte: TransporteMiCuenta; token: () => string | null }) {
  const pedir = async <T>(ruta: string, cuerpo?: Record<string, string>): Promise<T> => {
    let status = 0;
    let data: unknown;
    try {
      const res = await o.transporte('/api/auth/segundo-paso' + ruta, {
        method: cuerpo ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (o.token() ?? '') },
        ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}),
      });
      status = res.status;
      data = ((await res.json()) as { data?: unknown }).data;
    } catch {
      throw new ErrorSegundoPaso(SIN_CONEXION);
    }
    if (status >= 200 && status < 300 && data) return data as T;
    if (status === 403 && ruta === '/activar') throw new ErrorSegundoPaso(PERMISO_MALO);
    throw new ErrorSegundoPaso(status === 400 ? CODIGO_MALO : (MENSAJES[status] ?? SIN_CONEXION));
  };
  return {
    ver: () => pedir<EstadoSegundoPaso>(''),
    preparar: (password: string) => pedir<ClavePreparada>('', { password }),
    activar: (codigo: string, permiso: string) =>
      pedir<Activacion>('/activar', { codigo, ...(permiso ? { permiso } : {}) }),
    quitar: (password: string, codigo: string) => pedir<{ activo: false }>('/desactivar', { password, codigo }),
  };
}

/** De a cuatro, para poder copiarla a mano. */
export const claveLegible = (clave: string): string => (clave.match(/.{1,4}/g) ?? []).join(' ');

export function textoEstado(e: EstadoSegundoPaso): string {
  if (e.activo) {
    if (e.repuestos === 0) return 'Está activo. No te quedan códigos de repuesto: quitalo y activalo de nuevo para tener otros.';
    const quedan = e.repuestos === 1 ? 'Te queda 1 código' : `Te quedan ${e.repuestos} códigos`;
    return `Está activo: para entrar te pedimos también el código de tu aplicación. ${quedan} de repuesto.`;
  }
  return e.obligatorio
    ? 'Tu cuenta modera o administra. Hasta que lo actives, entrás como cualquier vecino y no podés usar esas herramientas.'
    : 'Además de tu contraseña, te pedimos un código que cambia en tu teléfono. Así, quien descubra tu contraseña no puede entrar.';
}
