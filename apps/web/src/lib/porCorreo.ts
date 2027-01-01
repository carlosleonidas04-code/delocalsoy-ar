/** Lo que se hace desde un enlace del correo, sin haber entrado (8.2 a 8.4). Ninguna respuesta dice si una cuenta existe. */
import type { TransporteMiCuenta } from './miCuenta';

export type Resultado =
  | 'listo'
  /** Venció, ya se usó o se pidió otro. */
  | 'no_sirve'
  /** El correo nuevo ya es de otra cuenta. */
  | 'ocupado'
  | 'datos'
  | 'demasiados'
  /** La plataforma todavía no manda correos. */
  | 'sin_correo'
  | 'sin_conexion'
  /** «No fui yo», cuando ya se lo habían sacado. */
  | 'tarde';
export type QueAbre = 'confirmar' | 'cambiar' | 'no-fui-yo';

const POR_STATUS: Record<number, Resultado> = { 400: 'datos', 409: 'ocupado', 410: 'no_sirve', 429: 'demasiados', 503: 'sin_correo' };

export const CORREO_INCOMPLETO = 'Revisá el correo: parece que le falta algo.';
export const SIN_CONEXION = 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo en un momento.';
export const SIN_CORREO = 'Todavía no podemos mandar correos desde la plataforma. Probá más adelante.';
export const correoIncompleto = (correo: string): boolean => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim());

/** Por qué no se pudo pedir el enlace. */
export function fallaAlPedir(r: Exclude<Resultado, 'listo'>): string {
  if (r === 'datos') return CORREO_INCOMPLETO;
  if (r === 'demasiados') return 'Pediste el enlace muchas veces seguidas. Esperá unos minutos y probá de nuevo.';
  return r === 'sin_correo' ? SIN_CORREO : SIN_CONEXION;
}

export function crearClientePorCorreo(transporte: TransporteMiCuenta) {
  const pedir = async (ruta: string, cuerpo: object): Promise<Resultado> => {
    try {
      const res = await transporte('/api/auth' + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
      if (!res.ok) return POR_STATUS[res.status] ?? 'sin_conexion';
      const { data } = (await res.json().catch(() => ({}))) as { data?: { a_tiempo?: boolean } };
      return data?.a_tiempo === false ? 'tarde' : 'listo';
    } catch {
      return 'sin_conexion';
    }
  };
  return {
    pedirEnlace: (correo: string) => pedir('/recuperar', { email: correo.trim() }),
    comprobar: (enlace: string) => pedir('/recuperar/comprobar', { enlace }),
    ponerClave: (enlace: string, nueva: string) => pedir('/recuperar/cambiar', { enlace, nueva }),
    /** Perdió el teléfono y los repuestos: pide que se lo saquen (8.1). */
    sinSegundoPaso: (correo: string, clave: string) => pedir('/sin-segundo-paso', { email: correo.trim(), password: clave }),
    abrir: (que: QueAbre, enlace: string) => pedir('/correo/' + que, { enlace }),
  };
}

export const clientePorCorreo = crearClientePorCorreo((ruta, init) => fetch(ruta, init));
