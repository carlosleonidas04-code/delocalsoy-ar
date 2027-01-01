/**
 * DELocalSoy.AR — Lo que hay cargado en un departamento, para el Mapa y la
 * comparación (WP-2.5, ficha §8). Lee las rutas públicas de la API; el
 * «modelo federado» de antes solo existe en el servidor de desarrollo.
 *
 * R15: un registro de demostración lo dice siempre, tenga el estado que tenga;
 * sin punto no se dibuja; un estado desconocido no muestra su código.
 */
import { REPORTES_EN_EL_MAPA, type MuralEnLista } from '@delocalsoy/contracts';
import type { MapGeometryLayerKey } from './capasMapa';
import type { CategoriaNodo } from './artefactoA1';
import { nombreCategoria } from './categoriasReporte';
import { vozEstadoReporte } from './estadosReporteVecino';
import { fechaLarga } from './fechas';
import { leerLista, pedir, type Transporte } from './lectura';
import { deQuienEs, hashDeMural, leerMurales, nombreDe as nombreDeMural } from './murales';
import { enSanJuan, type PuntoMapa } from './puntoMapa';

export interface CapaLugar {
  key: string;
  nombre: string;
  dominio: string;
  geometria: string;
}
/** Un recurso o un problema cargado en una capa del departamento. */
export interface Registro {
  id: string;
  layer: string;
  domain: string;
  titulo: string;
  tipo: string;
  estado: string;
  fuente_label: string | null;
  observado_at: string | null;
  lat: number | null;
  lng: number | null;
  is_synthetic: boolean;
}
interface Reporte {
  id: string;
  categoria: string;
  estado: string;
  created_at: string;
  lat: number | null;
  lng: number | null;
  is_synthetic: boolean;
}

/** Una cosa del lugar: un punto en el mapa y una fila de la lista. */
export interface ItemMapa {
  id: string;
  capa: MapGeometryLayerKey;
  nombre: string;
  /** Qué es, en palabras: el nombre de su capa, o «Reporte». */
  tipo: string;
  punto: PuntoMapa | null;
  fuente: string | null;
  /** Sin estado si es de demostración: lo dice `deEjemplo`. */
  estado: string | null;
  fecha: string | null;
  deEjemplo: boolean;
  /** Su ficha, si tiene. */
  enlace?: string;
}

export const DE_DEMOSTRACION = 'Dato de demostración';
const SIN_CLASIFICAR = 'Sin clasificar';
const ESTADOS: Record<string, string> = {
  verified: 'Verificado',
  community_validated: 'Validación comunitaria',
  pending: 'Pendiente de validación',
  declared: 'Declarado, sin validar',
  disputed: 'En discusión',
  in_execution: 'En ejecución',
};
export const estadoEnPalabras = (r: Pick<Registro, 'estado' | 'is_synthetic'>): string =>
  r.is_synthetic ? DE_DEMOSTRACION : ESTADOS[r.estado] ?? SIN_CLASIFICAR;

/** Lo que falta o está roto es un problema aunque su capa sea de recursos, y al revés. */
export function capaDe({ tipo, domain }: Pick<Registro, 'tipo' | 'domain'>): MapGeometryLayerKey {
  if (tipo === 'problem') return 'problems';
  return domain === 'public_space' || domain === 'community' ? 'public_space' : 'assets';
}

const puntoDe = ({ lat, lng }: { lat: number | null; lng: number | null }): PuntoMapa | null =>
  typeof lat === 'number' && typeof lng === 'number' && enSanJuan({ lat, lng }) ? { lat, lng } : null;

const { compare } = new Intl.Collator('es-AR', { numeric: true });

export function armarItems(
  registros: readonly Registro[],
  reportes: readonly Reporte[],
  capas: readonly CapaLugar[],
  categorias: ReadonlyArray<CategoriaNodo>,
  murales: readonly MuralEnLista[] = [],
): ItemMapa[] {
  const nombreDe = new Map(capas.map((c) => [c.key, c.nombre]));
  return [
    ...registros.map((r) => ({
      id: r.id,
      capa: capaDe(r),
      nombre: r.titulo,
      tipo: nombreDe.get(r.layer) ?? (r.tipo === 'problem' ? 'Problema' : 'Recurso'),
      punto: puntoDe(r),
      fuente: r.fuente_label,
      estado: r.is_synthetic ? null : estadoEnPalabras(r),
      fecha: r.observado_at,
      deEjemplo: r.is_synthetic,
    })),
    ...reportes.map((r) => ({
      id: r.id,
      capa: 'problems' as const,
      nombre: nombreCategoria(r.categoria, categorias) ?? 'Problema sin categoría',
      tipo: 'Reporte',
      punto: puntoDe(r),
      fuente: 'Reporte de la comunidad',
      estado: vozEstadoReporte(r.estado)?.texto ?? SIN_CLASIFICAR,
      fecha: r.created_at,
      deEjemplo: r.is_synthetic,
    })),
    ...murales.map((m) => ({
      id: m.id,
      capa: 'murales' as const,
      nombre: nombreDeMural(m),
      tipo: 'Mural',
      punto: m.punto,
      fuente: 'Sumado por la comunidad',
      estado: deQuienEs(m),
      fecha: null,
      deEjemplo: false,
      enlace: hashDeMural(m.id),
    })),
  ].sort((a, b) => compare(a.nombre, b.nombre) || compare(a.id, b.id));
}

export async function leerItems(departamento: string, transporte: Transporte = pedir): Promise<ItemMapa[]> {
  const base = `/api/nodos/${departamento}`;
  const [registros, reportes, capas, categorias, murales] = await Promise.all([
    leerLista<Registro>(`${base}/features`, transporte),
    leerLista<Reporte>(`${base}/reportes`, transporte),
    leerLista<CapaLugar>(`${base}/capas`, transporte),
    leerLista<CategoriaNodo>(`${base}/categorias`, transporte),
    leerMurales(departamento, transporte),
  ]);
  return armarItems(registros, reportes, capas, categorias, murales?.murales ?? []);
}

/** Si el servidor cortó la lista, se dice: lo que falta no es que no exista. */
export const notaDeReportes = (items: readonly ItemMapa[]): string | null =>
  items.filter((i) => i.tipo === 'Reporte').length >= REPORTES_EN_EL_MAPA
    ? `De los reportes, acá están los ${REPORTES_EN_EL_MAPA} más nuevos.`
    : null;

export interface LecturaComparada {
  capas: CapaLugar[];
  registros: Registro[];
}
export async function leerParaComparar(
  departamento: string,
  transporte: Transporte = pedir,
): Promise<LecturaComparada> {
  const base = `/api/nodos/${departamento}`;
  const [capas, registros] = await Promise.all([
    leerLista<CapaLugar>(`${base}/capas`, transporte),
    leerLista<Registro>(`${base}/features`, transporte),
  ]);
  return { capas, registros: registros.sort((a, b) => compare(a.titulo, b.titulo)) };
}

/** Dónde está la cabecera de cada departamento, para el mapa de toda la provincia. */
export async function leerCabeceras(transporte: Transporte = pedir): Promise<Map<string, PuntoMapa>> {
  const nodos = await leerLista<{ key: string; centro_lat: number | null; centro_lng: number | null }>(
    '/api/nodos',
    transporte,
  );
  const cabeceras = new Map<string, PuntoMapa>();
  for (const n of nodos) {
    const punto = puntoDe({ lat: n.centro_lat, lng: n.centro_lng });
    if (punto !== null) cabeceras.set(n.key, punto);
  }
  return cabeceras;
}

/** De dónde sale una capa y de cuándo es lo último, para el pie de cada una. */
export function pieDeCapa(items: readonly ItemMapa[]): string | null {
  if (items.length === 0) return null;
  const ejemplos = items.filter((i) => i.deEjemplo).length;
  const reportes = items.filter((i) => i.tipo === 'Reporte' && !i.deEjemplo).length;
  const otros = items.length - ejemplos - reportes;
  const partes = [
    ...(reportes > 0 ? [`${reportes} de reportes de la comunidad`] : []),
    ...(otros > 0 ? [`${otros} de otras fuentes`] : []),
    ...(ejemplos > 0 ? [`${ejemplos} de demostración`] : []),
  ];
  const ultima = fechaLarga(items.map((i) => i.fecha ?? '').sort().at(-1) || null);
  const fuente = `Fuente: ${partes.join(', ')}.`;
  return ultima === null ? fuente : `${fuente} Último dato: ${ultima}.`;
}
