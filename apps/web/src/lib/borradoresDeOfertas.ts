/**
 * Los borradores de una oferta (5.8, §6): viven solo en este teléfono, separados
 * por cuenta y por comercio. Nunca van al servidor.
 */
import type { Formulario } from './cargarOferta';

export const MAXIMO_DE_BORRADORES = 20;
const PREFIJO = 'delocalsoy.ofertas.borradores.';
const clave = (cuenta: string, comercioId: string): string => `${PREFIJO}${cuenta}.${comercioId}`;
const delNavegador = (): Storage => window.localStorage;

export interface Borrador {
  /** La misma con la que se publica: si se corta la conexión, no sale dos veces. */
  id: string;
  guardado: string;
  oferta: Formulario;
}

const esBorrador = (b: unknown): b is Borrador => {
  const { id, oferta } = (b ?? {}) as Partial<Borrador>;
  return typeof id === 'string' && typeof oferta?.nombre === 'string' && ['producto', 'comida', 'trabajo'].includes(oferta.tipo);
};

/** Del más nuevo al más viejo. */
export function leerBorradores(cuenta: string, comercioId: string, almacen = delNavegador): Borrador[] {
  try {
    const leido: unknown = JSON.parse(almacen().getItem(clave(cuenta, comercioId)) ?? '[]');
    return Array.isArray(leido) ? leido.filter(esBorrador) : [];
  } catch {
    return [];
  }
}

function escribir(cuenta: string, comercioId: string, borradores: Borrador[], almacen: () => Storage): boolean {
  try {
    if (borradores.length === 0) almacen().removeItem(clave(cuenta, comercioId));
    else almacen().setItem(clave(cuenta, comercioId), JSON.stringify(borradores));
    return true;
  } catch {
    return false;
  }
}

export type ComoQuedoElBorrador = 'guardado' | 'hay_muchos' | 'no_se_pudo';

export function guardarBorrador(cuenta: string, comercioId: string, borrador: Borrador, almacen = delNavegador): ComoQuedoElBorrador {
  const otros = leerBorradores(cuenta, comercioId, almacen).filter((b) => b.id !== borrador.id);
  if (otros.length >= MAXIMO_DE_BORRADORES) return 'hay_muchos';
  return escribir(cuenta, comercioId, [borrador, ...otros], almacen) ? 'guardado' : 'no_se_pudo';
}

export const borrarBorrador = (cuenta: string, comercioId: string, id: string, almacen = delNavegador): boolean =>
  escribir(cuenta, comercioId, leerBorradores(cuenta, comercioId, almacen).filter((b) => b.id !== id), almacen);

const clavesDe = (cuenta: string, almacen: () => Storage): string[] => {
  try {
    return Object.keys(almacen()).filter((k) => k.startsWith(`${PREFIJO}${cuenta}.`));
  } catch {
    return [];
  }
};

/** Para preguntar si se borran al cerrar la sesión. */
export const cuantosBorradores = (cuenta: string, almacen = delNavegador): number =>
  clavesDe(cuenta, almacen).reduce((n, k) => n + leerBorradores(cuenta, k.slice(PREFIJO.length + cuenta.length + 1), almacen).length, 0);

export function borrarTodosLosBorradores(cuenta: string, almacen = delNavegador): void {
  for (const k of clavesDe(cuenta, almacen)) almacen().removeItem(k);
}

/** `randomUUID` no está en los teléfonos más viejos. */
export function claveNueva(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-');
}
