/**
 * DELocalSoy.AR — El lugar elegido (WP-2.16): un departamento y, si se bajó más,
 * el distrito, la localidad, el barrio o el paraje. Un lugar se identifica por
 * su clave, nunca por el nombre: hay nombres repetidos entre departamentos.
 */
import { nombreDepartamento } from './departamentos';

export type TipoLugar = 'distrito' | 'localidad' | 'barrio' | 'paraje';

export interface Lugar {
  /** Clave del contrato (subnodo_key). */
  clave: string;
  /** Último tramo de «#nodo/:departamento/:lugar». */
  slug: string;
  nombre: string;
  tipo: TipoLugar;
  /** Clave del departamento (nodo_key). */
  departamento: string;
  /** El distrito o la localidad que lo contiene; null si no está cargado o si es uno. */
  zona: Lugar | null;
  /** null = sin punto publicado: no se inventa (R15). */
  punto: { lat: number; lng: number } | null;
}

export interface LugarElegido {
  departamento: string;
  /** null = el departamento entero. */
  lugar: Lugar | null;
}

export interface Tramo {
  nombre: string;
  /** La dirección que abre ese tramo en el Mapa. */
  hash: string;
}

export const hashDeLugar = (departamento: string, slug?: string): string =>
  slug === undefined ? `#nodo/${departamento}` : `#nodo/${departamento}/${slug}`;

/** Del departamento al lugar más chico elegido. Sin lugar elegido, ninguno. */
export function tramosDe(elegido: LugarElegido | null): Tramo[] {
  const nombre = nombreDepartamento(elegido?.departamento);
  if (elegido === null || nombre === null) return [];
  const { departamento, lugar } = elegido;
  const adentro = lugar === null ? [] : lugar.zona === null ? [lugar] : [lugar.zona, lugar];
  return [
    { nombre, hash: hashDeLugar(departamento) },
    ...adentro.map((l) => ({ nombre: l.nombre, hash: hashDeLugar(departamento, l.slug) })),
  ];
}

/** La dirección del detalle de un reporte (WP-3.5). */
export const hashDeReporte = (id: string): string => `#/senal/${encodeURIComponent(id)}`;

export type VistaExpediente = 'resumen' | 'hay' | 'pasa' | 'cuida';

/** La dirección de la ficha de un lugar (WP-3.2). */
export const hashDeExpediente = (clave: string, vista: VistaExpediente = 'resumen'): string =>
  `#/territorio/${clave}${vista === 'resumen' ? '' : `/${vista}`}`;

/** La clave del lugar más chico elegido, como la nombra la API. */
export const claveDe = ({ departamento, lugar }: LugarElegido): string => lugar?.clave ?? departamento;

export const mismoLugar = (a: LugarElegido | null, b: LugarElegido | null): boolean =>
  a?.departamento === b?.departamento && a?.lugar?.clave === b?.lugar?.clave;
