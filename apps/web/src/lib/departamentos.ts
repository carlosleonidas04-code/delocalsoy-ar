/**
 * DELocalSoy.AR — Los 19 departamentos por su nombre (WP-0.8).
 *
 * Sale del catálogo de navegación, que es la única fuente de los nombres con
 * tilde. Acá solo se ordenan de la A a la Z, sin destacar ninguno (ADR-036),
 * y se busca el nombre de una clave para que la clave no llegue a la pantalla.
 */
import { NODOS_NAV_ITEMS } from './nodosSubnodosCatalog';

export interface Departamento {
  /** Clave del contrato (nodo_key), por ejemplo «caucete». */
  clave: string;
  /** Nombre que lee la persona, por ejemplo «Caucete». */
  nombre: string;
}

export const DEPARTAMENTOS: readonly Departamento[] = NODOS_NAV_ITEMS.map((n) => ({
  clave: n.slug as string,
  nombre: n.label,
})).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es-AR', { numeric: true }));

/** Nombre de un departamento, o null si la clave no está en el catálogo (R15). */
export function nombreDepartamento(clave: string | null | undefined): string | null {
  return DEPARTAMENTOS.find((d) => d.clave === clave)?.nombre ?? null;
}
