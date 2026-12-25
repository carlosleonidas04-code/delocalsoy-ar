/** DELocalSoy.AR — Lo que lee la pantalla «Datos abiertos» (WP-2.10, ficha §10). */
import { fechaDelDato } from './fechas';
import { leerCuerpo, leerLista, type Transporte } from './lectura';
import { nombreDeFuente } from './fuentesEnPalabras';

export interface Fuente {
  key: string;
  organismo: string;
  nombre: string;
  url: string | null;
  tipo: string;
  licencia: string | null;
  estado: string;
  cautela: string;
  updated_at: string | null;
}

/** Una carga ya publicada: la API no lista las que están en curso. */
export interface Carga {
  id: string;
  source_id: string;
  fuente_key: string;
  nodo_key: string;
  capa_servicio: string;
  fecha_acceso: string;
  fecha_corte: string;
  licencia: string | null;
  crs_origen: string;
  crs_normalizado: string;
  escala_precision: string;
  external_id: string | null;
  transformaciones: string | null;
}

/** «Datos al 30 de noviembre de 2026» y «Consultado el 2 de diciembre de 2026». */
export function fechasDeCarga({ fecha_corte, fecha_acceso }: Carga): { deCuando: string; consultado: string } {
  const corte = fechaDelDato(fecha_corte);
  const acceso = fechaDelDato(fecha_acceso);
  return {
    deCuando:
      corte === null ? 'Fecha de los datos: sin dato' : (/^\d+$/.test(corte) ? 'Datos de ' : 'Datos al ') + corte,
    consultado: acceso === null ? 'Fecha de consulta: sin dato' : 'Consultado el ' + acceso,
  };
}

export interface Control {
  id: string;
  code: string;
  status: string;
  title: string;
  verified_at: string | null;
}

/** La API da hasta 100 cargas, las últimas publicadas. */
export const TOPE_CARGAS = 100;
/** Clave de `leerCargas` para no filtrar por lugar. */
export const TODOS_LOS_LUGARES = 'todos';

const { compare } = new Intl.Collator('es-AR', { numeric: true });

export async function leerFuentes(_clave?: string, transporte?: Transporte): Promise<Fuente[]> {
  const fuentes = await leerLista<Fuente>('/api/fuentes', transporte);
  return fuentes.sort((a, b) => compare(nombreDeFuente(a), nombreDeFuente(b)));
}

export const leerCargas = (lugar: string, transporte?: Transporte): Promise<Carga[]> =>
  leerLista<Carga>(
    lugar === TODOS_LOS_LUGARES ? '/api/ingestas' : `/api/ingestas?nodo=${encodeURIComponent(lugar)}`,
    transporte,
  );

/** Esta ruta no trae el sobre `data` de las demás. */
export const leerControles = async (_clave?: string, transporte?: Transporte): Promise<Control[]> =>
  (await leerCuerpo<{ evidencias: Control[] }>('/api/evidencias', ['evidencias'], transporte)).evidencias;

const ESTADOS_CONTROL: Record<string, string> = { ok: 'Verificado', pendiente: 'Pendiente', fallido: 'No pasó' };
export const estadoDeControl = (estado: string): string => ESTADOS_CONTROL[estado] ?? 'Sin clasificar';

/** «31 verificados · 2 pendientes · 0 no pasaron»; un estado desconocido no se suma a ninguno. */
export function resumenDeControles(controles: ReadonlyArray<Pick<Control, 'status'>>): string {
  const cuantos = (estado: string) => controles.filter((c) => c.status === estado).length;
  const [n, m, k] = [cuantos('ok'), cuantos('pendiente'), cuantos('fallido')];
  const resto = controles.length - n - m - k;
  return [
    `${n} ${n === 1 ? 'verificado' : 'verificados'}`,
    `${m} ${m === 1 ? 'pendiente' : 'pendientes'}`,
    `${k} ${k === 1 ? 'no pasó' : 'no pasaron'}`,
    ...(resto > 0 ? [`${resto} sin clasificar`] : []),
  ].join(' · ');
}

/** Solo direcciones web: lo demás que venga en el catálogo no se ofrece como enlace. */
export const enlaceDe = (url: string | null): string | null => (url !== null && /^https?:\/\//i.test(url) ? url : null);
