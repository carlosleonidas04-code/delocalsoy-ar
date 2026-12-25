/**
 * DELocalSoy.AR — Departamento › distrito o localidad › barrio o paraje, y el
 * buscador (WP-2.16, ficha §7 de FICHAS_PANTALLAS_OLA2_DESTRABADAS.md).
 * Se descarga aparte con la lista: lo piden con useArbolLugares().
 * Orden alfabético en es-AR, sin ranking (ADR-036).
 */
import { DEPARTAMENTOS } from './departamentos';
import type { Lugar, LugarElegido, TipoLugar } from './lugarElegido';
import { LUGARES } from './lugaresDatos';

export interface GrupoLugares {
  titulo: string;
  lugares: readonly Lugar[];
}
export interface ContenidoDepartamento {
  /** Distritos y localidades. */
  zonas: readonly Lugar[];
  /** Barrios y parajes sin distrito cargado. */
  sueltos: readonly Lugar[];
}
export interface Resultado {
  elegido: LugarElegido;
  nombre: string;
  detalle: string;
}

export const MAXIMO_RESULTADOS = 20;
/** Un grupo más largo que esto se separa por letra. */
const MAXIMO_SIN_LETRAS = 25;

export const NOMBRE_TIPO: Record<TipoLugar, string> = {
  distrito: 'Distrito',
  localidad: 'Localidad',
  barrio: 'Barrio',
  paraje: 'Paraje',
};
const TIPO: Record<string, TipoLugar> = { d: 'distrito', l: 'localidad', b: 'barrio', p: 'paraje' };
const REPETIDO = '=';

const { compare } = new Intl.Collator('es-AR', { numeric: true });
const porNombre = (a: Lugar, b: Lugar) => compare(a.nombre, b.nombre);
const esZona = (l: Lugar) => l.tipo === 'distrito' || l.tipo === 'localidad';

/** Sin tildes ni mayúsculas, para buscar. */
const plegar = (texto: string): string => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const porSlug = new Map<string, Lugar>();
const porClave = new Map<string, Lugar>();
const contenidos = new Map<string, { zonas: Lugar[]; sueltos: Lugar[] }>();
const deZona = new Map<string, Lugar[]>();
const todos: Lugar[] = [];

for (const [departamento, texto] of Object.entries(LUGARES)) {
  const filas = texto.trim().split('\n').map((fila) => {
    const [cola, direccion, tipo, padre, punto, nombre] = fila.split('|');
    const [lat, lng] = punto.split(',').map(Number);
    const lugar: Lugar = {
      clave: `sj_${departamento}_${cola}`,
      slug: direccion || cola.replace(/^[bp]_/, '').replaceAll('_', '-'),
      nombre,
      tipo: TIPO[tipo] ?? 'barrio',
      departamento,
      zona: null,
      punto: punto === '' ? null : { lat, lng },
    };
    return { cola, padre, repetido: tipo === REPETIDO, lugar };
  });
  const porCola = new Map(filas.map((f) => [f.cola, f]));
  const contenido = { zonas: [] as Lugar[], sueltos: [] as Lugar[] };
  contenidos.set(departamento, contenido);

  for (const { padre, repetido, lugar } of filas) {
    if (repetido) {
      // La dirección de un barrio repetido sigue andando: abre el que quedó.
      porSlug.set(`${departamento}/${lugar.slug}`, porCola.get(padre)!.lugar);
      porClave.set(lugar.clave, porCola.get(padre)!.lugar);
      continue;
    }
    porSlug.set(`${departamento}/${lugar.slug}`, lugar);
    porClave.set(lugar.clave, lugar);
    todos.push(lugar);
    if (esZona(lugar)) {
      contenido.zonas.push(lugar);
      continue;
    }
    // Si el que lo contiene no es distrito ni localidad, se sube hasta uno.
    let arriba = porCola.get(padre);
    while (arriba !== undefined && !esZona(arriba.lugar)) arriba = porCola.get(arriba.padre);
    lugar.zona = arriba?.lugar ?? null;
    if (lugar.zona === null) contenido.sueltos.push(lugar);
    else deZona.set(lugar.zona.clave, [...(deZona.get(lugar.zona.clave) ?? []), lugar]);
  }
  contenido.zonas.sort(porNombre);
}

const nombreDe = new Map(DEPARTAMENTOS.map((d) => [d.clave, d.nombre]));
todos.sort((a, b) => porNombre(a, b) || compare(nombreDe.get(a.departamento)!, nombreDe.get(b.departamento)!));
const buscables = todos.map((lugar) => ({ lugar, texto: plegar(lugar.nombre) }));

export const LUGARES_A_LA_VISTA: readonly Lugar[] = todos;

export function buscarPorSlug(departamento: string, slug: string): Lugar | null {
  return porSlug.get(`${departamento}/${slug}`) ?? null;
}

/** El lugar que guarda una cuenta (su zona o su tránsito). */
export const buscarPorClave = (clave: string): Lugar | null => porClave.get(clave) ?? null;

export function contenidoDe(departamento: string): ContenidoDepartamento {
  return contenidos.get(departamento) ?? { zonas: [], sueltos: [] };
}

export function lugaresDeZona(zona: Lugar): readonly Lugar[] {
  return deZona.get(zona.clave) ?? [];
}

/** «Barrio Kennedy» va en la K. */
const nombrePropio = (nombre: string) => nombre.replace(/^(Barrio|Villa|Loteo|Asentamiento)\s+(?=\S)/i, '');

function porLetra(titulo: string, lugares: Lugar[]): GrupoLugares[] {
  if (lugares.length <= MAXIMO_SIN_LETRAS) return [{ titulo, lugares: lugares.sort(porNombre) }];
  const grupos: Array<{ titulo: string; lugares: Lugar[] }> = [{ titulo, lugares: [] }];
  lugares.sort((a, b) => compare(nombrePropio(a.nombre), nombrePropio(b.nombre)));
  for (const lugar of lugares) {
    const inicial = plegar(nombrePropio(lugar.nombre)).charAt(0).toUpperCase();
    const letra = /[A-Z]/.test(inicial) ? inicial : 'Con número';
    if (grupos.at(-1)!.titulo !== letra) grupos.push({ titulo: letra, lugares: [] });
    grupos.at(-1)!.lugares.push(lugar);
  }
  return grupos;
}

/** Barrios y después parajes; los grupos largos, por letra. */
export function agrupar(lugares: readonly Lugar[]): GrupoLugares[] {
  const barrios = lugares.filter((l) => l.tipo === 'barrio');
  const parajes = lugares.filter((l) => l.tipo === 'paraje');
  return [
    ...(barrios.length > 0 ? porLetra('Barrios', barrios) : []),
    ...(parajes.length > 0 ? porLetra('Parajes', parajes) : []),
  ];
}

/** «Barrios y parajes de Caucete», según lo que haya sin distrito. */
export function tituloSueltos(sueltos: readonly Lugar[], departamento: string): string {
  const hay = (tipo: TipoLugar) => sueltos.some((l) => l.tipo === tipo);
  const que = hay('barrio') ? (hay('paraje') ? 'Barrios y parajes' : 'Barrios') : 'Parajes';
  return `${que} de ${departamento}`;
}

/** Primero los departamentos, si se pueden elegir enteros; después los lugares, de la A a la Z. */
export function buscar(pedido: string, soloLugares = false): { resultados: Resultado[]; hayMas: boolean } {
  const q = plegar(pedido).trim();
  if (q === '') return { resultados: [], hayMas: false };
  const resultados: Resultado[] = (soloLugares ? [] : DEPARTAMENTOS).filter((d) => plegar(d.nombre).includes(q)).map((d) => ({
    elegido: { departamento: d.clave, lugar: null },
    nombre: d.nombre,
    detalle: 'Departamento',
  }));
  for (const { lugar, texto } of buscables) {
    if (resultados.length > MAXIMO_RESULTADOS) break;
    if (!texto.includes(q)) continue;
    const departamento = nombreDe.get(lugar.departamento)!;
    const zona = lugar.zona !== null && lugar.zona.nombre !== departamento ? [lugar.zona.nombre] : [];
    resultados.push({
      elegido: { departamento: lugar.departamento, lugar },
      nombre: lugar.nombre,
      detalle: [NOMBRE_TIPO[lugar.tipo], ...zona, departamento].join(' · '),
    });
  }
  return { resultados: resultados.slice(0, MAXIMO_RESULTADOS), hayMas: resultados.length > MAXIMO_RESULTADOS };
}
