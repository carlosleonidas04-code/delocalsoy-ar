/**
 * Bloquear (5.13, parte D; D-MA-32): lo que se lee, lo que se manda y cómo se
 * dice. Hay dos lados: quien compra bloquea a un comercio, y un comercio a quien
 * le escribió, sin saber quién es.
 */
import { fechaCorta } from './fechas';
import { conPermiso } from './gestion';
import { leerCuerpo, type Transporte } from './lectura';
import type { Fallo } from './titulares';

export interface ComercioBloqueado {
  id: string;
  comercio_id: string;
  comercio: string;
  desde: string;
}
export interface PersonaBloqueada {
  id: string;
  desde: string;
  mensaje: string | null;
  escribio_en: string | null;
}
export interface MensajeRecibido {
  id: string;
  mensaje: string;
  created_at: string;
  bloqueada: boolean;
}

const MIOS = '/api/me/bloqueos';
/** Sin comercio, los que puso la cuenta; con uno, los que puso ese comercio. */
export const caminoDeBloqueos = (comercioId: string | null): string =>
  comercioId === null ? MIOS : `/api/comercios/${encodeURIComponent(comercioId)}/bloqueos`;
export const caminoDeUnBloqueo = (comercioId: string | null, id: string): string => `${caminoDeBloqueos(comercioId)}/${encodeURIComponent(id)}`;

const conSesion: Transporte = (ruta) => fetch(ruta, { headers: conPermiso() });
export const leerBloqueos = (camino: string): Promise<{ data: Array<ComercioBloqueado | PersonaBloqueada> }> =>
  leerCuerpo<{ data: Array<ComercioBloqueado | PersonaBloqueada> }>(camino, ['data'], conSesion);
export const leerMensajes = (comercioId: string): Promise<{ data: MensajeRecibido[] }> =>
  leerCuerpo<{ data: MensajeRecibido[] }>(`/api/comercios/${encodeURIComponent(comercioId)}/relay`, ['data'], conSesion);

export const elDia = (fecha: string | null): string => (fecha === null ? null : fechaCorta(fecha)) ?? 'un día sin fecha';
/** «Panadería La Espiga» o «quien te escribió el 3 dic 2026». */
export const aQuien = (b: ComercioBloqueado | PersonaBloqueada): string =>
  'comercio' in b ? b.comercio : b.escribio_en === null ? 'quien te escribió' : `quien te escribió el ${elDia(b.escribio_en)}`;
export const conMayuscula = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
export const desdeCuando = (b: { desde: string }): string => `Bloqueado el ${elDia(b.desde)}`;

export function porQueNoSeBloqueo(r: Fallo): string {
  if (r.codigo === 'propio') return 'Es tuyo: no hace falta bloquearlo.';
  if (r.codigo === 'sin_cuenta') return 'Esa cuenta ya no existe: no te puede escribir.';
  if (r.estado === 0) return 'Se cortó la conexión y no sabemos si llegó. Fijate en «A quiénes bloqueé».';
  if (r.estado === 401) return 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo.';
  if (r.estado === 404) return 'No lo encontramos. Puede que ya no esté.';
  if (r.estado === 409) return 'Esto cambió mientras lo mirabas. Probá de nuevo.';
  if (r.estado === 429) return 'Hiciste muchos pedidos seguidos y no se guardó nada. Probá de nuevo más tarde.';
  return 'No se pudo guardar. Probá de nuevo en un rato.';
}
