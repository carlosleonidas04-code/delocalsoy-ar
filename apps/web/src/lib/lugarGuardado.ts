/**
 * DELocalSoy.AR — El último lugar elegido en este teléfono (WP-3.2, F-1). Se
 * guarda solo lo que la persona eligió acá: la zona de su cuenta, nunca.
 */
import { nombreDepartamento } from './departamentos';
import type { LugarElegido } from './lugarElegido';

const CLAVE = 'delocalsoy.lugar';
/** Lo último que se leyó de ese lugar: se va con él. */
export const CLAVE_LECTURA = 'delocalsoy.lugar.lectura';

/** Lo avisa quien cierra la sesión, con la zona de esa cuenta. */
export const SALIO_DE_LA_CUENTA = 'delocalsoy:salio-de-la-cuenta';

export function leerLugarGuardado(): LugarElegido | null {
  try {
    const { departamento, lugar } = JSON.parse(window.localStorage.getItem(CLAVE) ?? 'null') as LugarElegido;
    if (nombreDepartamento(departamento) === null) return null;
    if (lugar === null) return { departamento, lugar };
    const entero = [lugar.clave, lugar.slug, lugar.nombre, lugar.tipo].every((x) => typeof x === 'string');
    return entero && lugar.departamento === departamento && lugar.zona !== undefined && lugar.punto !== undefined
      ? { departamento, lugar }
      : null;
  } catch {
    // Nada guardado, algo viejo que no se entiende o un navegador que no deja leer.
    return null;
  }
}

/** Con null, lo borra, y también lo que se había leído de él. */
export function guardarLugar(elegido: LugarElegido | null): void {
  try {
    if (elegido === null) {
      window.localStorage.removeItem(CLAVE);
      window.localStorage.removeItem(CLAVE_LECTURA);
    } else window.localStorage.setItem(CLAVE, JSON.stringify(elegido));
  } catch {
    // Sin permiso o sin espacio: vale hasta que se cierre la página.
  }
}
