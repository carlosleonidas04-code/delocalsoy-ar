/**
 * Segundo paso para entrar: cliente y textos de su pantalla (`#/mi/segundo-paso`).
 * Sin React ni red propia (transporte inyectado, como lib/miCuenta.ts).
 */
import type { TransporteMiCuenta } from './miCuenta';

export interface EstadoSegundoPaso {
  activo: boolean;
  desde: string | null;
  repuestos: number;
  /** La cuenta modera o administra: sin esto entra como ciudadano. */
  obligatorio: boolean;
  /** Falso si modera, administra o vende. */
  se_puede_quitar: boolean;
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
  401: 'Tu sesión venció. Ingresá de nuevo y seguí desde acá.',
  403: 'Esa no es tu contraseña. Revisala y probá de nuevo.',
  409: 'Esto ya cambió desde otra pantalla. Volvé a abrir «Mi cuenta».',
  429: 'Hiciste muchos intentos seguidos. Esperá unos minutos y probá de nuevo.',
  503: 'El segundo paso todavía no está disponible en este servidor.',
};
const PERMISO_MALO =
  'Falta el código que te dieron con el rol, o ya venció. Dura tres días: pedí otro a quien te lo dio.';
const CODIGO_MALO =
  'Ese código no es. Si ya lo usaste, esperá el próximo: cada uno sirve una sola vez. Si es nuevo, revisá que la hora del teléfono sea automática.';
const NO_SE_QUITA = 'Si vendés, moderás o administrás, no se puede sacar.';
const SIN_CONEXION = 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo en un momento.';

/** Un mensaje listo para mostrar y qué hay que corregir; `sesion`: hay que ingresar de nuevo. */
export class ErrorSegundoPaso extends Error {
  constructor(
    mensaje: string,
    readonly corregir: 'contrasena' | 'codigo' | 'permiso' | 'sesion' | null = null,
  ) {
    super(mensaje);
  }
}

export function crearClienteSegundoPaso(o: { transporte: TransporteMiCuenta; token: () => string | null }) {
  const pedir = async <T>(ruta: string, cuerpo?: Record<string, string>): Promise<T> => {
    let status = 0;
    let data: unknown;
    let codigo: unknown;
    try {
      const res = await o.transporte('/api/auth/segundo-paso' + ruta, {
        method: cuerpo ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (o.token() ?? '') },
        ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}),
      });
      status = res.status;
      ({ data, codigo } = (await res.json()) as { data?: unknown; codigo?: unknown });
    } catch {
      throw new ErrorSegundoPaso(SIN_CONEXION);
    }
    if (status >= 200 && status < 300 && data) return data as T;
    if (codigo === 'no_se_quita') throw new ErrorSegundoPaso(NO_SE_QUITA);
    if (status === 403 && ruta === '/activar') throw new ErrorSegundoPaso(PERMISO_MALO, 'permiso');
    if (status === 400) throw new ErrorSegundoPaso(CODIGO_MALO, 'codigo');
    throw new ErrorSegundoPaso(MENSAJES[status] ?? SIN_CONEXION, status === 401 ? 'sesion' : status === 403 ? 'contrasena' : null);
  };
  return {
    ver: () => pedir<EstadoSegundoPaso>(''),
    preparar: (password: string) => pedir<ClavePreparada>('', { password }),
    activar: (codigo: string, permiso: string) =>
      pedir<Activacion>('/activar', { codigo, ...(permiso ? { permiso } : {}) }),
    repuestosNuevos: async (password: string, codigo: string) =>
      (await pedir<{ repuestos: string[] }>('/repuestos', { password, codigo })).repuestos,
    /** La clave para el teléfono nuevo; la de antes vale hasta activarla. */
    prepararTelefono: (password: string, codigo: string) => pedir<ClavePreparada>('/telefono', { password, codigo }),
    activarTelefono: (codigo: string) => pedir<Activacion>('/telefono/activar', { codigo }),
    quitar: (password: string, codigo: string) => pedir<{ activo: false }>('/desactivar', { password, codigo }),
  };
}

/** De a cuatro, para poder copiarla a mano. */
export const claveLegible = (clave: string): string => (clave.match(/.{1,4}/g) ?? []).join(' ');

export function repuestosEnPalabras(quedan: number): string {
  if (quedan === 0) return 'No te queda ninguno. Hacé otros antes de necesitarlos.';
  return quedan === 1 ? 'Te queda 1.' : `Te quedan ${quedan}.`;
}
