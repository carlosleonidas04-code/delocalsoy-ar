/**
 * Frenar un comercio y sacar el freno (5.13, parte C): lo que se lee, lo que se
 * manda y cómo se dice. Quién puede lo controla el servidor.
 */
import { POR_QUE_SE_FRENA, type PorQueSeFrena } from '@delocalsoy/contracts';
import { conPermiso, largoDelMotivo, MINIMO_DEL_MOTIVO } from './gestion';
import { leerCuerpo } from './lectura';
import { fallaAlDecidir } from './ofertasFrenadas';
import type { Fallo } from './titulares';

export interface ComercioFrenado {
  id: string;
  comercio_id: string;
  comercio: string;
  nodo_key: string;
  causa: PorQueSeFrena;
  motivo: string;
  desde: string;
  pidio_revision: boolean;
  es_tuyo: boolean;
}

export interface PaginaDeFrenados {
  data: ComercioFrenado[];
  total: number;
  por_pagina: number;
}

export const caminoDeFrenados = (pagina: number): string => `/api/gestion/comercios-frenados?pagina=${pagina}`;
export const leerFrenados = (camino: string): Promise<PaginaDeFrenados> =>
  leerCuerpo<PaginaDeFrenados>(camino, ['data'], (ruta) => fetch(ruta, { headers: conPermiso() }));

export const caminoDelFreno = (comercioId: string): string => `/api/gestion/comercios/${encodeURIComponent(comercioId)}/freno`;
export const CAUSAS_DEL_FRENO = Object.entries(POR_QUE_SE_FRENA) as Array<[PorQueSeFrena, string]>;

/** Qué corta y qué no: lo lee quien lo pone y quien vende. */
export const QUE_CAMBIA: Array<[string, string]> = [
  ['Publicar ofertas nuevas', 'no se puede'],
  ['Pedidos nuevos', 'no entran'],
  ['Pedidos aceptados', 'siguen: hay que entregarlos'],
  ['La ficha y las ofertas publicadas', 'se siguen viendo'],
];

/** Lo que falta para guardar, de a uno, o null. */
export function queFaltaParaElFreno({ causa, motivo, sinRelacion }: { causa?: PorQueSeFrena | null; motivo: string; sinRelacion: boolean }): string | null {
  if (causa === null) return 'Elegí por qué.';
  if (largoDelMotivo(motivo) < MINIMO_DEL_MOTIVO) return `El motivo necesita al menos ${MINIMO_DEL_MOTIVO} letras.`;
  return sinRelacion ? null : 'Marcá que no tenés relación.';
}

export function fallaDelFreno(r: Fallo): string {
  if (r.estado === 403 && r.error.includes('tu comercio')) return 'Es tu comercio: lo tiene que mirar otra persona del equipo.';
  if (r.estado === 404) return 'Ese comercio ya no está publicado.';
  if (r.estado === 409) return 'Alguien ya lo frenó, o sacó el freno, mientras lo mirabas. Volvé a la lista.';
  return fallaAlDecidir(r);
}
