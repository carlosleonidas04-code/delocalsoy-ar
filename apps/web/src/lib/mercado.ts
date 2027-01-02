/**
 * El mercado (5.10, parte B): qué se elige, cómo va en la dirección, qué se pide y
 * cómo se dice. El orden y las cantidades los calcula el servidor. Acá no se guarda
 * nada de lo que se busca, y la ubicación no va nunca en la dirección.
 */
import {
  TODO_SAN_JUAN,
  type ComercioEnLista,
  type Distancia,
  type DondeEmpieza,
  type EscalonDelMercado,
  type LocalEnPortada,
  type OfertaEnLista,
  type PaginaDeComercios,
  type PaginaDeOfertas,
  type Portada,
  type RubrosDelMercado,
} from '@delocalsoy/contracts';
import { HOY_EN_PALABRAS, precioEnPalabras, UNIDADES } from './cargarOferta';
import { nombreDepartamento } from './departamentos';
import { leerCuerpo, type Transporte } from './lectura';
import { claveDe, type LugarElegido } from './lugarElegido';
import type { Punto } from './murales';
import { fecha } from './promociones';

export type { ComercioEnLista, LocalEnPortada, OfertaEnLista, PaginaDeComercios, PaginaDeOfertas, Portada, RubrosDelMercado };

// ── Lo que se elige ──

export type Orden = 'lugar' | 'nuevo' | 'precio';
export type QueSeVe = 'ofertas' | 'comercios';
export interface Eleccion {
  rubro?: string;
  q?: string;
  tipo?: 'trabajo';
  hoy_hay?: true;
  sin_cargo?: true;
  promocion?: true;
  se_hace?: 'departamento' | 'san_juan';
  forma?: 'en_el_local' | 'por_encargo';
  hasta?: string;
  orden?: Orden;
}
export const MERCADO = '#/mercado';
export type Pantalla = 'mercado' | 'vidriera' | 'guia' | 'rubros' | 'oficios';
const DIRECCION: Record<Pantalla, string> = { mercado: MERCADO, vidriera: '#/mercado/ofertas', guia: '#/mercado/comercios', rubros: '#/mercado/rubros', oficios: '#/mercado/oficios' };

/** `desde`: de qué lugar son los escalones. Quien abre el enlace desde otro lugar no usa ese «hasta». */
export function hashDe(pantalla: Pantalla, { orden, hasta, ...e }: Eleccion = {}, desde: string | null = null): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(e)) if (v !== undefined && v !== '') p.set(k, v === true ? 'si' : String(v));
  if (orden !== undefined && orden !== 'lugar') p.set('orden', orden);
  if (hasta !== undefined) {
    p.set('hasta', hasta);
    if (desde !== null) p.set('desde', desde);
  }
  const texto = p.toString();
  return DIRECCION[pantalla] + (texto === '' ? '' : `?${texto}`);
}

const uno = <T extends string>(v: string | null, entre: readonly T[]): T | undefined => entre.find((x) => x === v);
/** Lo que dice la dirección. Lo que no se entiende se deja afuera: no se filtra por algo que no se ve. */
export function leerEleccion(busqueda: string, lugar: string | null): Eleccion {
  const p = new URLSearchParams(busqueda);
  const si = (k: string) => (p.get(k) === 'si' ? true : undefined);
  const q = (p.get('q') ?? '').trim().slice(0, 60);
  const rubro = p.get('rubro') ?? '';
  const hasta = p.get('hasta') ?? '';
  const e: Eleccion = {
    rubro: /^[a-z][a-z0-9_]{0,40}(\.[a-z0-9_]{1,40})?$/.test(rubro) ? rubro : undefined,
    q: q.length >= 2 ? q : undefined,
    tipo: uno(p.get('tipo'), ['trabajo'] as const),
    hoy_hay: si('hoy_hay'),
    sin_cargo: si('sin_cargo'),
    promocion: si('promocion'),
    se_hace: lugar === null ? uno(p.get('se_hace'), ['san_juan'] as const) : uno(p.get('se_hace'), ['departamento', 'san_juan'] as const),
    forma: uno(p.get('forma'), ['en_el_local', 'por_encargo'] as const),
    hasta: /^[a-z0-9_]{1,160}$/.test(hasta) && (p.get('desde') ?? null) === lugar ? hasta : undefined,
    orden: uno(p.get('orden'), ['nuevo', 'precio'] as const),
  };
  return Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined));
}
/** Los filtros puestos, sin contar hasta dónde, el orden ni lo escrito. */
export const cuantosPuestos = ({ rubro, tipo: _t, hoy_hay, sin_cargo, promocion, se_hace, forma }: Eleccion): number =>
  [rubro, hoy_hay, sin_cargo, promocion, se_hace, forma].filter((v) => v !== undefined).length;

// ── Lo que se pide ──

export const lugarDe = (elegido: LugarElegido | null): string | null => (elegido === null ? null : claveDe(elegido));

function consulta(lugar: string | null, e: Eleccion, seguir: string | null): string {
  const p = new URLSearchParams();
  if (lugar !== null) p.set('lugar', lugar);
  for (const [k, v] of Object.entries(e)) p.set(k, v === true ? 'si' : String(v));
  if (seguir !== null) p.set('seguir', seguir);
  const texto = p.toString();
  return texto === '' ? '' : `?${texto}`;
}
/** La guía solo entiende rubro, palabras y dos órdenes. */
const paraLaGuia = ({ rubro, q, hasta, orden }: Eleccion): Eleccion => ({ ...(rubro && { rubro }), ...(q && { q }), ...(hasta && { hasta }), ...(orden === 'nuevo' && { orden }) });

export type Pagina<P extends { data: unknown[] }> = P | (Pick<P, 'data'> & { en: string; siguiente: string | null });
export const camino = (que: 'portada' | QueSeVe, lugar: string | null, e: Eleccion, seguir: string | null = null): string =>
  `/api/mercado/${que}${consulta(lugar, que === 'comercios' ? paraLaGuia(e) : e, seguir)}`;
export const leerRubros = (lugar: string): Promise<RubrosDelMercado> => leerCuerpo(`/api/mercado/rubros${lugar === '' ? '' : `?lugar=${encodeURIComponent(lugar)}`}`, ['data', 'escalones']);

/** El teléfono la redondea a unos 100 metros antes de mandarla. */
export const redondear = ({ lat, lng }: Punto): Punto => ({ lat: Math.round(lat * 1000) / 1000, lng: Math.round(lng * 1000) / 1000 });
export function pedirCerca<P extends { data: unknown[] }>(ver: QueSeVe, lugar: string | null, e: Eleccion, yo: Punto, seguir: string | null, mandar: (ruta: string, init: RequestInit) => Promise<Response> = fetch): Promise<P> {
  const { orden: _o, ...filtros } = ver === 'comercios' ? paraLaGuia(e) : e;
  const cuerpo = { ver, ...(lugar === null ? {} : { lugar }), ...filtros, ...redondear(yo), ...(seguir === null ? {} : { seguir }) };
  const transporte: Transporte = (ruta) => mandar(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  return leerCuerpo<P>('/api/mercado/cerca', ['data' as keyof P & string], transporte);
}

// ── Cómo se dice ──

export const cuantos = (n: number, uno: string, varios: string): string => `${n} ${n === 1 ? uno : varios}`;
export const nombreDe = (x: EscalonDelMercado): string => (x.clave === TODO_SAN_JUAN ? 'San Juan' : (nombreDepartamento(x.clave) ?? x.nombre));
export const hastaEnBoton = (x: EscalonDelMercado): string => (x.clave === TODO_SAN_JUAN ? 'Todo San Juan' : nombreDe(x));
const enFila = (l: string[]): string => l.join(', ').replace(/, ([^,]*)$/, ' y $1');

/** Por qué se empieza ahí. Null si empieza en el más chico o si la persona ya eligió. */
export function porQueEmpieza({ empieza, lugar, escalones, en }: { empieza: DondeEmpieza; lugar: EscalonDelMercado | null; escalones: EscalonDelMercado[]; en: string }, eligio: boolean, que: 'locales' | 'comercios'): string | null {
  if (lugar === null) return null;
  const primero = `Igual, lo de ${nombreDe(lugar)} va primero.`;
  const ahi = escalones.find((x) => x.clave === en);
  if (eligio || ahi === undefined || empieza.en !== en) return lugar.clave === en ? null : `Lo de ${nombreDe(lugar)} va primero.`;
  const pocos = escalones.filter((x) => empieza.no_alcanzan.includes(x.clave)).map(nombreDe);
  return pocos.length === 0 ? null : `Empezamos por ${hastaEnBoton(ahi).replace(/^T/, 't')} porque en ${enFila(pocos)} hay menos de 5 ${que} con algo para ver. ${primero}`;
}
/** Se buscó ahí y no había: se sigue más lejos y se dice. */
export const seAmplio = ({ se_amplio, en, escalones }: { se_amplio: boolean; en: string; escalones: EscalonDelMercado[] }): string | null => {
  const ahi = escalones.find((x) => x.clave === en);
  return se_amplio && ahi !== undefined ? `Más cerca no hay nada con eso. Te mostramos lo de ${hastaEnBoton(ahi).replace(/^T/, 't')}.` : null;
};

export type OrdenALaVista = Orden | 'cerca';
const NADIE_PAGA = 'Nadie paga para aparecer primero.';
/** La regla del orden, escrita. Cambia con lo elegido. */
export function reglaDelOrden(orden: OrdenALaVista, que: QueSeVe, conLugar: boolean): string {
  if (orden === 'cerca') return `Primero lo que te queda más cerca. ${NADIE_PAGA}`;
  if (orden === 'nuevo') return `${que === 'ofertas' ? 'Primero lo último que se publicó. Una oferta por comercio, y vuelve a empezar.' : 'Primero los últimos que se sumaron.'} ${NADIE_PAGA}`;
  if (orden === 'precio') return `Del precio más bajo al más alto, sin mezclar: por kilo, por docena, por unidad, cada uno con su título. Primero lo sin cargo; al final, lo que no tiene precio. ${NADIE_PAGA}`;
  const donde = conLugar ? 'Primero tu lugar, después lo que sigue alrededor.' : 'Lo de todo San Juan, mezclado.';
  return `${donde} ${que === 'ofertas' ? 'Una oferta por comercio, y vuelve a empezar. ' : ''}Entre iguales, cambia cada día. ${NADIE_PAGA}`;
}

/** El título del grupo, al ordenar por precio. */
export function grupoDePrecio(o: Pick<OfertaEnLista, 'sin_cargo' | 'precio_centavos' | 'unidad'>): string {
  if (o.sin_cargo) return 'Sin cargo';
  if (o.precio_centavos === null) return 'Sin precio';
  if (o.unidad === null) return 'Sin unidad';
  const t = { docena: 'por docena', unidad: 'por unidad', porcion: 'por porción' }[o.unidad as string] ?? UNIDADES[o.unidad];
  return t.charAt(0).toUpperCase() + t.slice(1);
}
/** Seguidas y con el mismo título: el orden ya viene del servidor. */
export function enGrupos<T>(filas: readonly T[], titulo: (f: T) => string): Array<{ titulo: string; filas: T[] }> {
  const grupos: Array<{ titulo: string; filas: T[] }> = [];
  for (const f of filas) {
    const t = titulo(f);
    const ultimo = grupos.at(-1);
    if (ultimo?.titulo === t) ultimo.filas.push(f);
    else grupos.push({ titulo: t, filas: [f] });
  }
  return grupos;
}

export const aCuanto = (d: Distancia | null | undefined): string | null =>
  d === null || d === undefined ? null : 'cuadras' in d ? `a ${cuantos(d.cuadras, 'cuadra', 'cuadras')}` : `a ${d.km} km`;
/** «Centro, Capital»: dos barrios pueden llamarse igual. */
export const dondeQueda = (c: { nodo_key: string; departamento: string; lugar: string | null }): string => [c.lugar, nombreDepartamento(c.nodo_key) ?? c.departamento].filter(Boolean).join(', ');
export const cuantoSale = (o: OfertaEnLista): string => precioEnPalabras(o);

/** Cómo está hoy. Lo que nadie confirmó en 15 días se dice. */
export function comoEstaHoy(o: Pick<OfertaEnLista, 'hoy' | 'hoy_confirmado' | 'falta_para_empezar' | 'tipo'>): string | null {
  if (o.falta_para_empezar) return 'Todavía no empezó';
  if (o.hoy === null) return o.tipo === 'trabajo' ? null : 'Sin dato de si hay';
  return o.hoy_confirmado ? HOY_EN_PALABRAS[o.hoy] : `${HOY_EN_PALABRAS[o.hoy]}, sin confirmar hace 15 días`;
}
/** En la ficha: si se consigue, y desde o hasta cuándo. */
export function siSeConsigue(o: Pick<OfertaEnLista, 'hoy' | 'hoy_confirmado' | 'tipo'> & { estado_vigencia: string; vigencia_desde: string | null; vigencia_hasta: string | null }): string {
  const falta = o.estado_vigencia === 'programada';
  const hoy = falta ? (o.vigencia_desde === null ? 'Todavía no empezó' : `Empieza el ${fecha(o.vigencia_desde)}`) : comoEstaHoy({ ...o, falta_para_empezar: false });
  return [hoy, o.vigencia_hasta === null ? null : `Hasta el ${fecha(o.vigencia_hasta)}`].filter((x) => x !== null).join(' · ');
}
export const HABILITACION: Record<string, string> = {
  verificada: 'Habilitación comprobada',
  en_tramite: 'Habilitación en trámite',
  silencio_positivo: 'Habilitado: el municipio no contestó en plazo',
};
export const habilitacionEnPalabras = (e: string): string => HABILITACION[e] ?? 'Sin dato de habilitación';

/** «En Centro» o «En el resto de Capital». */
export function tituloDelEscalon(clave: string, escalones: EscalonDelMercado[]): string {
  const i = escalones.findIndex((x) => x.clave === clave);
  if (i === -1) return 'En San Juan';
  return i === 0 ? `En ${nombreDe(escalones[0])}` : `En el resto de ${nombreDe(escalones[i])}`;
}
export const comprasCerradas = (lugar: EscalonDelMercado | null): string => `Las compras en ${lugar === null ? 'San Juan' : nombreDe(lugar)} todavía no abrieron. Se puede mirar todo, y todavía no se puede pedir.`;
