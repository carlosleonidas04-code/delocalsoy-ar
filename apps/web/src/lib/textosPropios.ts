/** Textos para revisar (8.4): lo que pidió revisar quien borró su cuenta. Sin React. */
import { DONDE_LO_ESCRIBIO, sacarDelTexto, type DondeLoEscribio, type RevisarTexto } from '@delocalsoy/contracts';
import { fechaDelDato } from './fechas';
import { leerCuerpo } from './lectura';
import { fallaAlDecidir } from './ofertasFrenadas';
import { conPermiso } from './gestion';
import type { Fallo } from './titulares';

export interface TextoEnLista {
  id: string;
  donde: DondeLoEscribio;
  vence_el: string;
  vencido: boolean;
}
export interface PaginaDeTextos {
  data: TextoEnLista[];
  total: number;
  por_pagina: number;
}
export interface TextoAbierto {
  id: string;
  donde: DondeLoEscribio;
  texto: string;
  visto: string;
}

export const caminoDeTextos = (pagina: number): string => `/api/gestion/textos?pagina=${pagina}`;
export const caminoDelTexto = (id: string): string => `/api/gestion/textos/${encodeURIComponent(id)}`;
export const leerTextos = (camino: string): Promise<PaginaDeTextos> =>
  leerCuerpo<PaginaDeTextos>(camino, ['data'], (ruta) => fetch(ruta, { headers: conPermiso() }));

export const dondeEsta = (d: DondeLoEscribio): string => DONDE_LO_ESCRIBIO[d] ?? DONDE_LO_ESCRIBIO.otro;
export const hastaCuando = (t: TextoEnLista): string => {
  const dia = fechaDelDato(t.vence_el) ?? t.vence_el;
  return t.vencido ? `Pasó el plazo: era hasta el ${dia}` : `Hasta el ${dia}`;
};

export type QueHacer = RevisarTexto['que'];
export const QUE_HACER: ReadonlyArray<[QueHacer, string]> = [
  ['nada', 'No hay ningún dato suyo: dejarlo como está'],
  ['parte', 'Sacar una parte'],
  ['todo', 'Sacar todo el texto'],
];

/** Uno por renglón. */
export const partesDe = (escrito: string): string[] => [...new Set(escrito.split('\n').map((p) => p.trim()).filter((p) => p !== ''))];

/** Qué falta para mandarlo, o null. */
export function queFaltaParaRevisar(que: QueHacer | null, texto: string, escrito: string): string | null {
  if (que === null) return 'Elegí qué hacemos.';
  if (que !== 'parte') return null;
  const partes = partesDe(escrito);
  if (partes.length === 0) return 'Escribí qué hay que sacar.';
  if (partes.length > 10) return 'Son más de 10 datos. Si hay tantos, sacá todo el texto.';
  if (partes.some((p) => p.length < 2)) return 'Cada dato necesita al menos 2 letras o números.';
  if (partes.some((p) => p.length > 200)) return 'Un renglón es muy largo. Partilo en dos o sacá todo el texto.';
  const { noEstan } = sacarDelTexto(texto, partes);
  return noEstan.length === 0 ? null : `«${noEstan[0]}» no está escrito así en el texto. Copialo tal cual.`;
}

/** Cómo va a quedar, o null si todavía no cambia nada. */
export function comoVaAQuedar(texto: string, escrito: string): string | null {
  const queda = sacarDelTexto(texto, partesDe(escrito).filter((p) => p.length > 1)).texto;
  return queda === texto ? null : queda;
}

export const COMO_QUEDO: Record<QueHacer, string> = {
  nada: '✓ Quedó como estaba.',
  parte: '✓ Sacamos esos datos del texto.',
  todo: '✓ Sacamos todo el texto.',
};

export const fallaDelTexto = (r: Fallo): string =>
  r.estado === 404 || r.estado === 409 ? 'Cambió, o alguien ya lo revisó, mientras lo mirabas. Volvé a la lista.' : fallaAlDecidir(r);
