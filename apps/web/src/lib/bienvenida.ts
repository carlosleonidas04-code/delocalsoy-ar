/**
 * La bienvenida se abre sola la primera vez que alguien entra en un teléfono
 * (WP-2.17). Que ya se vio queda en el teléfono, no en la cuenta. Quien llega
 * por un enlace a otra pantalla ve esa pantalla.
 */
import { resolverRuta } from '../rutas';

export const BIENVENIDA_STORAGE_KEY = 'delocalsoy.bienvenida-vista';
export const HASH_BIENVENIDA = '#/bienvenida';

/** Si el teléfono no deja guardar, no se abre sola: aparecería en cada visita. */
export function tocaBienvenida(hash: string, deposito: () => Pick<Storage, 'getItem' | 'setItem'>): boolean {
  if (resolverRuta(hash)?.ruta.id !== 'inicio') return false;
  try {
    if (deposito().getItem(BIENVENIDA_STORAGE_KEY) !== null) return false;
    deposito().setItem(BIENVENIDA_STORAGE_KEY, 'si');
    return true;
  } catch {
    return false;
  }
}
