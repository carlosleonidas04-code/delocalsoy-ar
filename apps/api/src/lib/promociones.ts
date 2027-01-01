import { PROMOCION, type PromocionAlta, type PromocionPropia } from '@delocalsoy/contracts';
import { prisma } from '@delocalsoy/db';
import type { Tx } from '../nucleo/index.js';

/**
 * Las promociones de una oferta (5.8, parte C; D-MA-2): cuál está sin terminar y
 * de dónde sale el precio tachado. Si está en curso y a cuánto queda lo dice la
 * vista `ofertas_publicas`.
 */

export interface PromocionFila {
  id: string;
  producto_id: string;
  forma: string;
  precio_centavos: number | null;
  lleva: number | null;
  paga: number | null;
  limite: string | null;
  precio_antes_centavos: number | null;
  desde: Date;
  hasta: Date;
  apagada_en: Date | null;
}
type Lector = Pick<Tx, 'promociones' | 'oferta_precios'>;

/** Con una promoción sin terminar no se cambian. */
export const TOCAN_EL_PRECIO = ['precio_centavos', 'precio_sin_impuestos_centavos', 'unidad', 'contenido_cantidad', 'contenido_medida', 'sin_cargo'] as const;

const DIA = 86_400_000;
const TRES_HORAS = 3 * 3_600_000;
/** Las 0 de ese día en San Juan. La base guarda el día a las 0 de UTC. */
const empieza = (dia: Date): number => dia.getTime() + TRES_HORAS;
export const termina = (hasta: Date): number => empieza(hasta) + DIA;
/** El día de San Juan, como lo guarda la base. */
export const diaDe = (momento: number): Date => new Date(Math.floor((momento - TRES_HORAS) / DIA) * DIA);
const enTexto = (d: Date): string => d.toISOString().slice(0, 10);

/** La que no terminó ni se apagó, haya empezado o no. Hay una por oferta: se pone con el turno del comercio. */
export const sinTerminar = async (base: Pick<Tx, 'promociones'>, productoId: string, ahora = Date.now()): Promise<PromocionFila | null> =>
  (await base.promociones.findFirst({ where: { producto_id: productoId, apagada_en: null, hasta: { gte: diaDe(ahora) } } })) as PromocionFila | null;

export async function lasSinTerminar(productoIds: string[], ahora = Date.now()): Promise<Map<string, PromocionPropia>> {
  const filas = (await prisma.promociones.findMany({ where: { producto_id: { in: productoIds }, apagada_en: null, hasta: { gte: diaDe(ahora) } } })) as PromocionFila[];
  return new Map(filas.map((p) => [p.producto_id, promocionPropia(p)]));
}

export const promocionPropia = (p: PromocionFila): PromocionPropia => ({
  forma: p.forma as PromocionPropia['forma'],
  precio_centavos: p.precio_centavos, lleva: p.lleva, paga: p.paga, limite: p.limite, precio_antes_centavos: p.precio_antes_centavos,
  desde: enTexto(p.desde), hasta: enTexto(p.hasta),
});

/** Si es la misma que se acaba de mandar: se cortó la conexión y se tocó de nuevo. */
export const esLaMisma = (p: PromocionFila, pedido: PromocionAlta): boolean =>
  p.forma === pedido.forma && p.limite === (pedido.limite ?? null) && enTexto(p.desde) === pedido.desde && enTexto(p.hasta) === pedido.hasta &&
  (pedido.forma === 'precio' ? p.precio_centavos === pedido.precio_centavos : p.lleva === pedido.lleva && p.paga === pedido.paga);

// ── El tachado ──

/** Un rato a la vista a un precio. Sin `hasta`, o con uno que no llegó, sigue. */
export interface Tramo {
  precio: number;
  desde: number;
  hasta: number | null;
}
type Rato = readonly [desde: number, hasta: number];

/** Lo que queda de un rato sin las promociones. */
const sinPromociones = (rato: Rato, promociones: readonly Rato[]): Rato[] =>
  promociones.reduce<Rato[]>(
    (ratos, [d, h]) => ratos.flatMap(([a, b]) => ([[a, Math.min(b, d)], [Math.max(a, h), b]] as Rato[]).filter(([x, y]) => x < y)),
    [rato],
  );

/**
 * El precio más bajo de los últimos 7 días a la vista sin promoción, mirando
 * hasta 30 días atrás. Null si no los junta: todavía no hay un precio de antes.
 */
export function precioAntes(tramos: readonly Tramo[], promociones: readonly Rato[], ahora: number): number | null {
  const ratos = tramos
    .map((t) => ({ precio: t.precio, rato: [Math.max(t.desde, ahora - PROMOCION.mirando * DIA), Math.min(t.hasta ?? ahora, ahora)] as Rato }))
    .filter(({ rato: [a, b] }) => a < b)
    .flatMap(({ precio, rato }) => sinPromociones(rato, promociones).map((r) => ({ precio, rato: r })))
    .sort((x, y) => y.rato[1] - x.rato[1]);
  let faltan = PROMOCION.tachado * DIA;
  let menor = Infinity;
  for (const { precio, rato } of ratos) {
    menor = Math.min(menor, precio);
    faltan -= rato[1] - rato[0];
    if (faltan <= 0) return menor;
  }
  return null;
}

/** El primer día entero en que ya se junta, si la oferta sigue a la vista como está. */
export function desdeCuando(tramos: readonly Tramo[], promociones: readonly Rato[], ahora: number): string | null {
  for (let d = 1; d <= PROMOCION.tachado + 1; d++) {
    const ese = diaDe(ahora + d * DIA);
    if (precioAntes(tramos, promociones, empieza(ese)) !== null) return enTexto(ese);
  }
  return null;
}

/** El tachado que saldría ahora, o desde qué día puede haber uno. Solo cuentan los precios de lo mismo: la unidad y lo que trae. */
export async function elPrecioDeAntes(base: Lector, oferta: { id: string; unidad: string | null; contenido_cantidad: number | null; contenido_medida: string | null }, ahora = Date.now()): Promise<{ precio_antes_centavos: number | null; puede_desde: string | null }> {
  const [precios, promociones] = await Promise.all([
    base.oferta_precios.findMany({
      where: { producto_id: oferta.id, unidad: oferta.unidad, contenido_cantidad: oferta.contenido_cantidad, contenido_medida: oferta.contenido_medida, OR: [{ hasta: null }, { hasta: { gt: new Date(ahora - PROMOCION.mirando * DIA) } }] },
    }) as Promise<Array<{ precio_centavos: number; desde: Date; hasta: Date | null }>>,
    base.promociones.findMany({ where: { producto_id: oferta.id, hasta: { gte: diaDe(ahora - (PROMOCION.mirando + 1) * DIA) } } }) as Promise<PromocionFila[]>,
  ]);
  const tramos = precios.map((p) => ({ precio: p.precio_centavos, desde: p.desde.getTime(), hasta: p.hasta?.getTime() ?? null }));
  const ratos = promociones.map((p): Rato => [empieza(p.desde), Math.min(termina(p.hasta), p.apagada_en?.getTime() ?? Infinity)]).filter(([a, b]) => a < b);
  const antes = precioAntes(tramos, ratos, ahora);
  return { precio_antes_centavos: antes, puede_desde: antes === null ? desdeCuando(tramos, ratos, ahora) : null };
}
