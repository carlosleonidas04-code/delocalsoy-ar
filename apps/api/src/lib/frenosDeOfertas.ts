import { FRENO_ABIERTO, FUERA_POR_MODERACION, type CamposDelTitular, type CausaDeFreno, type EstadoDeFreno } from '@delocalsoy/contracts';
import { Prisma } from '@delocalsoy/db';
import { turno, type Tx } from '../nucleo/index.js';

/** Las filas de `oferta_frenos` (5.13, §5): qué espera una oferta y quién lo decidió. */

/** Lo que cambia quien edita, como llega del contrato: las fechas son texto. */
export interface CambioDeOferta extends Partial<CamposDelTitular> {
  nombre?: string;
  categoria?: string;
  temporada_meses?: number[];
  precio_centavos?: number | null;
  vigencia_desde?: string | null;
  vigencia_hasta?: string | null;
  /** Qué titular la escribió: desde que se aplica, lo obliga. No se muestra. */
  a_cargo_de?: string;
}

/** Lo que escribe una persona y pasa por el control. */
export const TEXTOS = ['nombre', 'categoria', 'descripcion'] as const;
export const cambiaUnTexto = (c: CambioDeOferta, antes: { nombre: string; categoria: string | null; descripcion: string | null }): boolean =>
  TEXTOS.some((t) => c[t] !== undefined && c[t] !== antes[t]);
export const soloLosTextos = (c: CambioDeOferta): CambioDeOferta => Object.fromEntries(TEXTOS.filter((t) => c[t] !== undefined).map((t) => [t, c[t]]));

/** El cambio que espera, para mostrarlo. */
export function loQueCambia(cambio: CambioDeOferta | null): Omit<CambioDeOferta, 'a_cargo_de'> | null {
  if (cambio === null) return null;
  const { a_cargo_de: _titular, ...resto } = cambio;
  return resto;
}

export interface FrenoFila {
  id: string;
  producto_id: string;
  causa: CausaDeFreno;
  palabra: string | null;
  cambio: CambioDeOferta | null;
  estado: EstadoDeFreno;
  motivo: string | null;
  creado_en: Date;
  actualizado_en: Date;
}

/** Una decisión o una edición a la vez por oferta. */
export const turnoDeLaOferta = (tx: Tx, productoId: string): Promise<void> => turno(tx, 'oferta:' + productoId);

type Lector = Pick<Tx, 'oferta_frenos'>;
const elQueEsta = async (base: Lector, productoId: string, estados: readonly string[]): Promise<FrenoFila | null> =>
  (await base.oferta_frenos.findFirst({ where: { producto_id: productoId, estado: { in: [...estados] } } })) as FrenoFila | null;

export const frenoAbierto = (base: Lector, productoId: string) => elQueEsta(base, productoId, FRENO_ABIERTO);
/** La moderación la sacó de la vista. Mientras esté, el titular no la vuelve a publicar (5.8). */
export const fueraPorModeracion = (base: Lector, productoId: string) => elQueEsta(base, productoId, FUERA_POR_MODERACION);

/** Lo que tenía a la vista quien decide: cambia con cada edición y con cada decisión. Decir cómo está hoy no la cambia: si no, un comercio trabaría la decisión a toques. */
export const vistoDe = (producto: { version: number }, frenos: Array<Pick<FrenoFila, 'actualizado_en'>>): string =>
  [producto.version, ...frenos.map((f) => f.actualizado_en.getTime())].join('.');

const aFecha = (dia: string | null): Date | null => (dia === null ? null : new Date(dia + 'T00:00:00.000Z'));

/** El cambio, listo para escribir en `productos`. */
export function paraEscribir(cambio: CambioDeOferta): Prisma.productosUncheckedUpdateInput {
  const { vigencia_desde, vigencia_hasta, cuotas, detalle, ...resto } = cambio;
  return {
    ...resto,
    ...(cuotas === undefined ? {} : { cuotas: cuotas ?? Prisma.DbNull }),
    ...(detalle === undefined ? {} : { detalle: detalle ?? Prisma.DbNull }),
    ...(vigencia_desde === undefined ? {} : { vigencia_desde: aFecha(vigencia_desde) }),
    ...(vigencia_hasta === undefined ? {} : { vigencia_hasta: aFecha(vigencia_hasta) }),
  };
}

/** `null` borra el cambio guardado. */
export const cambioParaGuardar = (cambio: CambioDeOferta | null) =>
  cambio === null || Object.keys(cambio).length === 0 ? Prisma.DbNull : (cambio as unknown as Prisma.InputJsonObject);
