/** Leer una lista de la API y decir con una causa de FallaEnPalabras por qué no se pudo. */
import { deducirCausa, type CausaFalla } from '../components/FallaEnPalabras';

/** Lo que no se pudo leer, ya dicho como causa de FallaEnPalabras. */
export class FallaLectura extends Error {
  constructor(readonly causa: CausaFalla, readonly camino: string, readonly codigo?: string) {
    super(causa);
  }
}

export type Transporte = (ruta: string) => Promise<Response>;
export const pedir: Transporte = (ruta) => fetch(ruta);

/** El cuerpo de una respuesta pública, con sus listas ya comprobadas: `listas` son los campos que tienen que serlo. */
export async function leerCuerpo<T>(
  camino: string,
  listas: readonly (keyof T & string)[],
  transporte: Transporte = pedir,
): Promise<T> {
  let respuesta: Response;
  try {
    respuesta = await transporte(camino);
  } catch {
    throw new FallaLectura('sinConexion', camino);
  }
  if (!respuesta.ok) {
    throw new FallaLectura(deducirCausa({ estado: respuesta.status }), camino, String(respuesta.status));
  }
  const cuerpo = (await respuesta.json().catch(() => null)) as Record<string, unknown> | null;
  if (!listas.every((campo) => Array.isArray(cuerpo?.[campo]))) {
    throw new FallaLectura('ilegible', camino, String(respuesta.status));
  }
  return cuerpo as T;
}

/** La lista que devuelve una ruta pública en `data`. */
export const leerLista = async <T>(camino: string, transporte?: Transporte): Promise<T[]> =>
  (await leerCuerpo<{ data: T[] }>(camino, ['data'], transporte)).data;

/** Lo que devuelve la ruta en `data`, o null si dice que no existe: eso es una respuesta, no una falla. */
export async function leerUno<T>(camino: string, transporte?: Transporte): Promise<T | null> {
  try {
    return (await leerCuerpo<{ data: T }>(camino, [], transporte)).data;
  } catch (error) {
    if (error instanceof FallaLectura && error.codigo === '404') return null;
    throw error;
  }
}
