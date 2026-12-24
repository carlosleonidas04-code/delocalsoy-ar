/**
 * Cargas de datos (WP-2.13, ficha «Gestión · Cargas de datos»): los pasos de una
 * carga y cómo se la hace avanzar. El servidor valida que sea el paso que sigue.
 */
import type { Carga } from './datosAbiertos';
import { CON_CODIGOS } from './fuentesEnPalabras';
import { conPermiso, type Escritura } from './gestion';

/** A dónde puede pasar una carga, en orden. La primera etapa, «Recibida», es la de una carga nueva. */
export const PASOS = [
  { estado: 'validado_tecnicamente', nombre: 'Revisada técnicamente' },
  { estado: 'validado_territorialmente', nombre: 'Validada en el territorio' },
  { estado: 'publicado', nombre: 'Publicada' },
] as const;
export type Paso = (typeof PASOS)[number];

/** La precisión la escribe quien carga; si trae códigos, se lee en el detalle. */
export function precisionEnPalabras(escala: string): string {
  const texto = escala.trim();
  if (texto === '') return 'sin dato';
  return CON_CODIGOS.test(texto) || /\bEPSG\b/i.test(texto) ? 'está en el detalle para quien audita' : texto;
}

/** Lo único que se sabe con certeza sin leer notas técnicas: si cambió el sistema de coordenadas. */
export const pasoPor = (c: Pick<Carga, 'crs_origen' | 'crs_normalizado'>): string | null =>
  c.crs_origen.trim().toUpperCase() === c.crs_normalizado.trim().toUpperCase() ? null : 'Se pasó a coordenadas del mapa';

export type ResultadoDeAvance = { ok: true } | { ok: false; sesion: boolean; texto: string };

export async function avanzarCarga(
  codigo: string,
  paso: Paso,
  motivo: string,
  escribir: Escritura = (camino, init) => fetch(camino, init),
  permiso: () => Record<string, string> = conPermiso,
): Promise<ResultadoDeAvance> {
  const no = (texto: string, sesion = false): ResultadoDeAvance => ({ ok: false, sesion, texto });
  let respuesta: Response;
  try {
    respuesta = await escribir(`/api/ingestas/${encodeURIComponent(codigo)}/estado`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...permiso() },
      body: JSON.stringify({ estado: paso.estado, ...(motivo.trim() === '' ? {} : { motivo: motivo.trim() }) }),
    });
  } catch {
    return no('Se cortó la conexión y no sabemos si avanzó. Probá de nuevo: si ya había avanzado, te lo decimos.');
  }
  if (respuesta.ok) return { ok: true };
  const error = await respuesta
    .json()
    .then((c: { error?: unknown }) => String(c.error ?? ''))
    .catch(() => '');
  switch (respuesta.status) {
    case 400:
      if (error.includes('transición')) return no('Ese no es el paso que sigue. Elegí el siguiente.');
      return error.includes('datos personales')
        ? no('El motivo parece incluir datos personales. Sacalos y probá de nuevo.')
        : no('No pudimos avanzar la carga con esos datos. Revisalos y probá de nuevo.');
    case 401:
      return no('Tu sesión se venció y la carga no avanzó. Ingresá de nuevo: lo que escribiste sigue acá.', true);
    case 403:
      return no('Solo la administración puede avanzar una carga.');
    case 404:
      return no('No encontramos una carga con ese código. Revisalo y probá de nuevo.');
    case 409:
      // Cada paso tiene uno solo que le sigue: si otra persona la avanzó recién, fue a este mismo.
      return no('Esa carga ya está en ese paso.');
    case 429:
      return no('Hiciste muchos pedidos seguidos y la carga no avanzó. Esperá un minuto y probá de nuevo.');
    default:
      return no('Algo salió mal de nuestro lado y la carga no avanzó. Probá de nuevo en unos minutos.');
  }
}
