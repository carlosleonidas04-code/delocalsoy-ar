/**
 * DELocalSoy.AR — El Portal (WP-3.7): cómo se dicen los avisos, la salud y los
 * mapas de sismos. Los textos son los de docs/pantallas/FICHAS_PANTALLAS_PORTAL.md.
 */
import { TODO_SAN_JUAN } from '@delocalsoy/contracts';
import { normalizarAmenazas, type AmenazasCatalogo } from './amenazas';
import type { AvisoPublico } from './avisos';
import { nombreDepartamento } from './departamentos';
import { fechaCorta } from './fechas';
import { FallaLectura, leerCuerpo, leerLista, type Transporte } from './lectura';
import { normalizarCatalogoSalud, type CatalogoSalud, type ParSalud } from './saludUrbana';

/** Las partes del Portal: la última palabra de «#/portal/…». */
export const PARTES_DEL_PORTAL = [
  'cubre',
  'tableros',
  'avisos',
  'patrimonio',
  'obras',
  'pedidos',
  'practicas',
  'salud',
  'sismos',
  'transparencia',
] as const;
export type ParteDelPortal = (typeof PARTES_DEL_PORTAL)[number];
export const hashDelPortal = (parte: ParteDelPortal): string => `#/portal/${parte}`;
export const hashDeAviso = (id: string): string => `#/portal/avisos/${encodeURIComponent(id)}`;

/* ---------- Avisos ---------- */

export const leerAvisos = (transporte?: Transporte): Promise<AvisoPublico[]> =>
  leerLista<AvisoPublico>('/api/comunicacion/avisos', transporte);
/** Los de un departamento y los que valen en todo San Juan. */
export const leerAvisosDe = (departamento: string, transporte?: Transporte): Promise<AvisoPublico[]> =>
  leerLista<AvisoPublico>(`/api/comunicacion/avisos?nodo=${encodeURIComponent(departamento)}`, transporte);

export type GrupoDeAvisos = 'vigentes' | 'vencidos' | 'desmentidos';
export const GRUPOS_DE_AVISOS: ReadonlyArray<[GrupoDeAvisos, string]> = [
  ['vigentes', 'Vigentes'],
  ['vencidos', 'Vencidos'],
  ['desmentidos', 'Desmentidos'],
];

/** Un desmentido no vence: queda siempre con los desmentidos. */
export function grupoDe({ tipo, estado }: Pick<AvisoPublico, 'tipo' | 'estado'>): GrupoDeAvisos {
  if (tipo === 'desmentido') return 'desmentidos';
  return estado === 'caducado' ? 'vencidos' : 'vigentes';
}

export const TIPOS_DE_AVISO: Readonly<Record<AvisoPublico['tipo'], string>> = {
  riesgo_climatico: 'Clima',
  aluvional: 'Agua y aluviones',
  vial: 'Rutas y calles',
  servicio_publico: 'Servicio público',
  comunitario: 'Comunitario',
  desmentido: 'Desmentido',
};
export const tipoDeAviso = (tipo: AvisoPublico['tipo']): string => TIPOS_DE_AVISO[tipo] ?? 'Aviso';

const CERTEZAS: Readonly<Record<AvisoPublico['fuente']['certeza'], string>> = {
  verificado: 'Verificado',
  reportado: 'Reportado, sin confirmar',
  rumor_descartado: 'Rumor descartado',
};
export const certezaDeAviso = (certeza: AvisoPublico['fuente']['certeza']): string => CERTEZAS[certeza] ?? 'Sin dato';

const QUIEN_LO_DICE: Readonly<Record<string, string>> = {
  smn: 'Servicio Meteorológico Nacional',
  inpres: 'Instituto Nacional de Prevención Sísmica',
  hidraulica: 'Departamento de Hidráulica',
  vialidad: 'Vialidad',
  refes: 'Registro Federal de Establecimientos de Salud',
  deis: 'Dirección de Estadísticas e Información de Salud',
};
/** La fuente se guarda como una clave («municipio-capital»): si no tiene nombre propio, se lee con espacios. */
export function quienLoDice(clave: string): string {
  const limpia = clave.toLowerCase().replace(/[-_]+/g, ' ').trim();
  const nombre = QUIEN_LO_DICE[limpia] ?? QUIEN_LO_DICE[limpia.replace(/ (sj|san juan)$/, '')];
  if (nombre !== undefined) return nombre;
  return limpia === '' ? 'Sin dato' : limpia[0].toUpperCase() + limpia.slice(1);
}

/** «19 dic 2026» de una fecha sin hora: es ese día en San Juan. */
export const dia = (fecha: string | null | undefined): string | null =>
  fecha !== null && fecha !== undefined && /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fechaCorta(`${fecha}T12:00:00-03:00`) : null;

/** Cómo se escribió la fuente; los avisos de antes traen solo la clave. */
export const fuenteDelAviso = ({ fuente }: Pick<AvisoPublico, 'fuente'>): string => fuente.fuente_nombre ?? quienLoDice(fuente.fuente_key);

/** «Jáchal», o «Todo San Juan» si vale en los 19. */
export const lugarDelAviso = (nodo_key: string): string | null =>
  nodo_key === TODO_SAN_JUAN ? 'Todo San Juan' : nombreDepartamento(nodo_key);

/** «Vence el 28 dic 2026», «Venció el 5 dic 2026» o, si es un desmentido, que la fuente lo descartó. */
export function hastaCuando(aviso: AvisoPublico): string {
  if (aviso.tipo === 'desmentido') return 'La fuente lo descartó';
  const fecha = dia(aviso.caduca_en);
  if (fecha === null) return 'Sin fecha de vencimiento';
  return aviso.estado === 'caducado' ? `Venció el ${fecha}` : `Vence el ${fecha}`;
}

export const cuantosVigentes = (n: number): string =>
  n === 0 ? 'Ninguno vigente' : `${n} ${n === 1 ? 'vigente' : 'vigentes'}, con su fuente`;

/* ---------- Salud y sismos ---------- */

async function leerCatalogo<T>(camino: string, normalizar: (cuerpo: unknown) => T | null, transporte?: Transporte): Promise<T> {
  const catalogo = normalizar(await leerCuerpo<Record<string, unknown>>(camino, [], transporte));
  if (catalogo === null) throw new FallaLectura('ilegible', camino);
  return catalogo;
}

export const leerSalud = (transporte?: Transporte): Promise<CatalogoSalud> =>
  leerCatalogo('/api/salud', normalizarCatalogoSalud, transporte);
export const leerSismos = (transporte?: Transporte): Promise<AmenazasCatalogo> =>
  leerCatalogo('/api/amenazas', normalizarAmenazas, transporte);

/** El número de un total de salud, o «Sin dato», y la línea que dice por qué o de dónde sale. */
export function totalDeSalud({ valor, estado, periodo, procedencia }: ParSalud): { cifra: string; nota: string } {
  if (estado === 'publicado' && valor !== null && procedencia !== null) {
    const corte = dia(procedencia.fecha_corte);
    return {
      cifra: valor.toLocaleString('es-AR'),
      nota: [
        `Fuente: ${quienLoDice(procedencia.fuente_key)}`,
        periodo === null ? null : `año ${periodo}`,
        corte === null ? 'sin fecha' : `al ${corte}`,
      ]
        .filter((parte) => parte !== null)
        .join(' · '),
    };
  }
  return { cifra: 'Sin dato', nota: estado === 'en_custodia' ? 'Cargado, falta publicarlo' : 'Todavía no cargamos una fuente' };
}
