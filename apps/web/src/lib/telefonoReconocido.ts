/** El pase que evita el código por 12 horas en este teléfono (8.1). Solo se lee su vencimiento. */
import { CLAVE_TELEFONO_RECONOCIDO } from './sesion';

/** Hasta cuándo no se pide el código acá; null si se pide. */
export function hastaCuandoNoSePide(ahora = Date.now()): Date | null {
  try {
    const pase = window.localStorage.getItem(CLAVE_TELEFONO_RECONOCIDO);
    const datos = pase?.split('.')[1];
    if (!datos) return null;
    const { exp } = JSON.parse(atob(datos.replace(/-/g, '+').replace(/_/g, '/'))) as { exp?: unknown };
    return typeof exp === 'number' && exp * 1000 > ahora ? new Date(exp * 1000) : null;
  } catch {
    return null;
  }
}

export const volverAPedirlo = (): void => {
  try {
    window.localStorage.removeItem(CLAVE_TELEFONO_RECONOCIDO);
  } catch {
    // Sin almacén no hay pase que borrar.
  }
};
