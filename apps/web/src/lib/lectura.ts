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

/** La lista que devuelve una ruta pública; `campo` es dónde viene, si no es en `data`. */
export async function leerLista<T>(
  camino: string,
  transporte: Transporte = pedir,
  campo: string = 'data',
): Promise<T[]> {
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
  const lista = cuerpo?.[campo];
  if (!Array.isArray(lista)) throw new FallaLectura('ilegible', camino, String(respuesta.status));
  return lista as T[];
}
