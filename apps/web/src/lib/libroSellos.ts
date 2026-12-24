/** DELocalSoy.AR — Lo que lee la pantalla «Libro de sellos» (WP-2.11, ficha §11). */
import { leerCuerpo, leerLista, type Transporte } from './lectura';
import { selloEnPalabras } from './sellosEnPalabras';

/** Un sello como lo publica la API: sin lo que identifica a una persona. */
export interface Sello {
  id: string;
  type: string;
  occurred_at: string;
  /** null si el sello lleva datos de una persona. */
  hash: string | null;
  payload: unknown;
  campos_ocultos?: string[];
}
export interface PaginaDeSellos {
  data: Sello[];
  total: number;
  /** Tipos que la API cuenta pero no lista, para que nadie los una con una persona. */
  tipos_solo_conteo: string[];
}
export interface TipoDeSello {
  type: string;
  count: number;
}

export const SELLOS_POR_PAGINA = 20;

/** La consulta de una página; sirve de clave para volver a leer cuando cambia. */
export function consultaDeSellos(lugar: string, tipo: string, pagina: number): string {
  const q = new URLSearchParams();
  if (lugar !== '') q.set('nodo', lugar);
  if (tipo !== '') q.set('type', tipo);
  q.set('limit', String(SELLOS_POR_PAGINA));
  q.set('offset', String((pagina - 1) * SELLOS_POR_PAGINA));
  return q.toString();
}

export const leerSellos = (consulta: string, transporte?: Transporte): Promise<PaginaDeSellos> =>
  leerCuerpo<PaginaDeSellos>(`/api/sellos?${consulta}`, ['data', 'tipos_solo_conteo'], transporte);

export const leerTipos = (_clave?: string, transporte?: Transporte): Promise<TipoDeSello[]> =>
  leerLista<TipoDeSello>('/api/sellos/tipos', transporte);

/** La clave del departamento del sello, si la lleva. */
export function lugarDelSello({ payload }: Pick<Sello, 'payload'>): string | null {
  const nodo = (payload as { nodo_key?: unknown } | null)?.nodo_key;
  return typeof nodo === 'string' ? nodo : null;
}

const { compare } = new Intl.Collator('es-AR');

/** Cuántos hay de cada cosa, en palabras y por orden alfabético; los que no tienen texto van juntos. */
export function conteoEnPalabras(tipos: readonly TipoDeSello[]): { texto: string; cuantos: number }[] {
  const cuenta = new Map<string, number>();
  for (const { type, count } of tipos) {
    if (count > 0) cuenta.set(selloEnPalabras(type), (cuenta.get(selloEnPalabras(type)) ?? 0) + count);
  }
  return [...cuenta]
    .map(([texto, cuantos]) => ({ texto: texto.replace(/\.$/, ''), cuantos }))
    .sort((a, b) => compare(a.texto, b.texto));
}
