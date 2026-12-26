/**
 * DELocalSoy.AR — La ficha de un lugar (WP-3.2): lo que se lee de la API y cómo
 * se dice. La API manda datos; las frases viven acá, con los textos de
 * docs/pantallas/FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md.
 */
import type {
  BusquedaDeLugares,
  Cobertura,
  Escalon,
  EstadoActivacion,
  Expediente,
  FuenteDeLugar,
  HijosDeLugar,
  ReporteDetalle,
  ReportesDeLugar,
  TerritorioSanJuan,
} from '@delocalsoy/contracts';
import { fechaCorta, fechaDelDato } from './fechas';
import { FallaLectura, leerUno, type Transporte } from './lectura';

export type { Expediente, HijosDeLugar, ReporteDetalle, ReportesDeLugar, TerritorioSanJuan, BusquedaDeLugares };
export type ConDato<B> = Extract<B, { estado: 'con_dato' }>;

const camino = (clave: string) => `/api/territorio/${encodeURIComponent(clave)}`;

export const leerExpediente = (clave: string, transporte?: Transporte): Promise<Expediente | null> =>
  leerUno<Expediente>(camino(clave), transporte);

/** Las que no pueden decir «no existe»: si lo dicen, es una falla. */
async function leerSiempre<T>(ruta: string, transporte?: Transporte): Promise<T> {
  const datos = await leerUno<T>(ruta, transporte);
  if (datos === null) throw new FallaLectura('noExiste', ruta, '404');
  return datos;
}

export const leerDepartamentos = (transporte?: Transporte): Promise<TerritorioSanJuan> =>
  leerSiempre<TerritorioSanJuan>('/api/territorio', transporte);

export const leerHijos = (clave: string, pagina: number, transporte?: Transporte): Promise<HijosDeLugar> =>
  leerSiempre<HijosDeLugar>(`${camino(clave)}/hijos?pagina=${pagina}`, transporte);

export type FiltroReportes = 'abiertos' | 'resueltos' | 'todos';
export const leerReportes = (
  clave: string,
  filtro: FiltroReportes,
  pagina: number,
  transporte?: Transporte,
): Promise<ReportesDeLugar> => leerSiempre<ReportesDeLugar>(`${camino(clave)}/reportes?estado=${filtro}&pagina=${pagina}`, transporte);

export const leerReporte = (id: string, transporte?: Transporte): Promise<ReporteDetalle | null> =>
  leerUno<ReporteDetalle>(`/api/reportes/${encodeURIComponent(id)}`, transporte);

const enLista = new Intl.ListFormat('es-AR', { type: 'conjunction' });
/** «En este lugar hay reportes abiertos de Vereda dañada y Luminaria averiada.»: sin cifras. */
export const convergenciaEnPalabras = (categorias: readonly string[]): string =>
  `En este lugar hay reportes abiertos de ${enLista.format(categorias)}.`;

export const corroboracionesEnPalabras = (n: ReportesDeLugar['reportes'][number]['corroboraciones']): string =>
  n === 'pocas' ? 'Pocas corroboraciones' : `${n} personas lo corroboran`;

/** De menos a más. El estado va siempre con su palabra. */
export const ESTADOS: ReadonlyArray<{ estado: EstadoActivacion; texto: string; ayuda: string }> = [
  { estado: 'mapeado', texto: 'Mapeado', ayuda: 'Está en el mapa, todavía sin datos publicados.' },
  { estado: 'con_fuente', texto: 'Con fuente', ayuda: 'Tiene datos publicados con su fuente.' },
  { estado: 'en_activacion', texto: 'En activación', ayuda: 'Tiene una persona referente o mediadora.' },
  {
    estado: 'activo',
    texto: 'Activo',
    ayuda: 'Tiene vecinos que participan todas las semanas desde hace dos meses, y una persona referente o mediadora.',
  },
];
export const datosDeEstado = (estado: EstadoActivacion) => ESTADOS.find((e) => e.estado === estado) ?? ESTADOS[0];

const ESCALONES: Readonly<Record<Escalon, readonly [string, string]>> = {
  departamento: ['Departamento', 'departamentos'],
  distrito: ['Distrito', 'distritos'],
  localidad: ['Localidad', 'localidades'],
  barrio: ['Barrio', 'barrios'],
  paraje: ['Paraje', 'parajes'],
  subparaje: ['Paraje', 'parajes'],
};
export const nombreEscalon = (escalon: Escalon): string => ESCALONES[escalon][0];

/** «12 de 148 barrios»: siempre con lo que se cuenta. */
export const coberturaEnPalabras = ({ con, de, escalon }: Cobertura): string => `${con} de ${de} ${ESCALONES[escalon][1]}`;

/** «144 barrios», sin decir cuántos tienen datos. */
export const cuantosDeAdentro = ({ de, escalon }: Cobertura): string => `${de} ${ESCALONES[escalon][de === 1 ? 0 : 1].toLowerCase()}`;

const contar = (n: number, uno: string, muchos: string): string => `${n} ${n === 1 ? uno : muchos}`;

export const cuantoHay = ({ dato }: ConDato<Expediente['hay']>): number => dato.por_tipo.reduce((n, t) => n + t.cantidad, 0);
export const lugaresYServicios = (n: number): string => contar(n, 'lugar o servicio', 'lugares y servicios');
export const deCuantasFuentes = (fuentes: readonly FuenteDeLugar[]): string | null =>
  fuentes.length === 0 ? null : contar(fuentes.length, 'fuente', 'fuentes');

/** Al nombre de una fuente se le saca la nota interna de la carga («- tanda 3 …»). */
export const nombreDeFuente = (nombre: string): string => nombre.replace(/\s+-\s+tanda\s.*$/i, '');

/** «Ley 24.790 · 1997», o «IGN · al 30 de noviembre de 2026». */
export function fuenteEnPalabras({ nombre, fecha_corte }: FuenteDeLugar): string {
  const fecha = fecha_corte === null ? null : fechaDelDato(fecha_corte);
  const cuando = fecha === null ? 'sin fecha' : /^\d{4}$/.test(fecha) ? fecha : `al ${fecha}`;
  return `${nombreDeFuente(nombre)} · ${cuando}`;
}

/** La fecha más nueva de las fuentes, en palabras. */
export function ultimoDato(fuentes: readonly FuenteDeLugar[]): string | null {
  const ultima = fuentes.map((f) => f.fecha_corte ?? '').sort().at(-1);
  return ultima === undefined ? null : fechaDelDato(ultima);
}

/** Lo que se dice de los reportes. Que no haya ninguno abierto no quiere decir que no haya habido. */
export function reportesEnPalabras({ dato }: Pick<ConDato<Expediente['pasa']>, 'dato'>): string {
  if (dato.por_estado.length === 0) return 'Todavía no hay reportes de este lugar.';
  if (dato.abiertos > 0) return contar(dato.abiertos, 'reporte abierto', 'reportes abiertos');
  return 'Ningún reporte abierto. Los que hubo están resueltos.';
}

const AMBITOS: Readonly<Record<string, string>> = {
  educacion: 'Educación',
  salud: 'Salud',
  produccion: 'Producción',
  habitat: 'Hábitat',
  comunicacion: 'Comunicación',
  cultura: 'Cultura',
};
export const ambitoEnPalabras = (ambito: string): string | null => AMBITOS[ambito] ?? null;

const AVALES: Readonly<Record<string, string>> = { asamblea: 'de la asamblea', comision_vecinal: 'de la comisión vecinal' };
export const avalEnPalabras = (aval: string): string => ['Aval vigente', AVALES[aval]].filter(Boolean).join(' ');

/** «2 referentes · 1 mediación». */
export function quienesCuidan({ dato: { referentes, mediadores } }: ConDato<Expediente['cuida']>): string {
  return [
    referentes.length > 0 && contar(referentes.length, 'referente', 'referentes'),
    mediadores.length > 0 && contar(mediadores.length, 'mediación', 'mediaciones'),
  ]
    .filter(Boolean)
    .join(' · ');
}

/** El departamento de un lugar: él mismo, o el primero de su camino. */
export const departamentoDe = ({ lugar }: Expediente) => lugar.migas[0] ?? lugar;

// Lo último que se leyó del lugar elegido, para cuando no hay señal (F-1).
const CLAVE_LECTURA = 'delocalsoy.lugar.lectura';

export function guardarLectura(datos: Expediente): void {
  try {
    window.localStorage.setItem(CLAVE_LECTURA, JSON.stringify(datos));
  } catch {
    // Sin permiso o sin espacio: se sigue sin copia.
  }
}

export function lecturaGuardada(clave: string): { datos: Expediente; fecha: string } | null {
  try {
    const datos = JSON.parse(window.localStorage.getItem(CLAVE_LECTURA) ?? 'null') as Expediente | null;
    const fecha = datos?.lugar.clave === clave ? fechaCorta(datos.generado_en) : null;
    return datos === null || fecha === null ? null : { datos, fecha };
  } catch {
    return null;
  }
}

export function olvidarLectura(): void {
  try {
    window.localStorage.removeItem(CLAVE_LECTURA);
  } catch {
    // Sin permiso no había nada guardado.
  }
}
