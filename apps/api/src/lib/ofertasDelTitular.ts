import { randomBytes } from 'node:crypto';
import {
  FUERA_DE_SU_LUGAR,
  LIMITES_DE_OFERTAS,
  OFERTA_VACIA,
  faltaEnLaOferta,
  loQueSaleDelTipo,
  type FaltaParaPublicar,
  type OfertaEntera,
} from '@delocalsoy/contracts';
import { prisma } from '@delocalsoy/db';
import type { Response } from 'express';
import type { Tx } from '../nucleo/index.js';
import { turnoDeLosAvisos } from './avisosDeContenido.js';
import { porQueEspera, type Freno } from './controlOferta.js';
import { turnoDeLaOferta, type CambioDeOferta } from './frenosDeOfertas.js';
import { frenoPuesto } from './frenosDePedidos.js';
import { habilitado } from './mercadoApertura.js';
import { faltaParaPublicar } from './titular.js';

/** Publicar al instante (5.8, parte A): qué puede salir, qué falta y por qué. Las rutas solo preguntan. */

export interface OfertaFila extends OfertaEntera {
  id: string;
  activo_id: string;
  slug: string;
  nombre: string;
  categoria: string | null;
  temporada_meses: unknown;
  estado: string;
  vigencia_desde: Date | null;
  vigencia_hasta: Date | null;
  hoy_confirmado_en: Date | null;
  version: number;
  clave_alta: string | null;
  a_cargo_de: string | null;
  retirada_en: Date | null;
  created_at: Date;
}

/** Corta la transacción: no se guarda nada y la ruta contesta esto. */
export class NoSeGuarda extends Error {
  constructor(
    readonly status: number,
    readonly cuerpo: { codigo: string; error: string; [campo: string]: unknown },
  ) {
    super(cuerpo.error);
  }
}

/** Contesta, si es de acá. */
export function respondio(res: Response, err: unknown): boolean {
  if (!(err instanceof NoSeGuarda)) return false;
  res.status(err.status).json({ success: false, ...err.cuerpo });
  return true;
}

/** El comprobado de hoy, leído adentro de la transacción: si dejó de serlo recién, no escribe. */
export async function miTitular(tx: Pick<Tx, 'comercio_titulares'>, activoId: string, usuarioId: string): Promise<string> {
  const fila = await tx.comercio_titulares.findFirst({ where: { activo_id: activoId, usuario_id: usuarioId, estado: 'comprobado' }, select: { id: true } });
  if (fila === null) throw new NoSeGuarda(403, { codigo: 'no_es_titular', error: 'solo su titular puede cambiar las ofertas de este comercio' });
  return fila.id;
}

export const tieneTitular = async (activoId: string): Promise<boolean> =>
  (await prisma.comercio_titulares.count({ where: { activo_id: activoId, estado: 'comprobado' } })) > 0;

/** Lo que mira quien la escribió. Sin el seudónimo ni el número de titular. */
export function propia(p: OfertaFila) {
  const dia = (d: Date | null) => d?.toISOString().slice(0, 10) ?? null;
  return {
    id: p.id, activo_id: p.activo_id, slug: p.slug, nombre: p.nombre, categoria: p.categoria, temporada_meses: p.temporada_meses, estado: p.estado,
    vigencia_desde: dia(p.vigencia_desde), vigencia_hasta: dia(p.vigencia_hasta), hoy_confirmado_en: p.hoy_confirmado_en, version: p.version,
    ...enteraDe(p),
  };
}

export const enteraDe = (p: OfertaEntera): OfertaEntera =>
  Object.fromEntries(Object.keys(OFERTA_VACIA).map((c) => [c, p[c as keyof OfertaEntera]])) as unknown as OfertaEntera;

/** La oferta con el cambio encima y lo que sale de qué es. */
export function conLoSuyo(antes: OfertaEntera, cambio: CambioDeOferta): { entera: OfertaEntera; cambio: CambioDeOferta } {
  const junta = enteraDe({ ...antes, ...cambio } as OfertaEntera);
  const sale = loQueSaleDelTipo(junta.tipo);
  return { entera: { ...junta, ...sale }, cambio: { ...cambio, ...sale } };
}

export function completa(entera: OfertaEntera): void {
  const falta = faltaEnLaOferta(entera);
  if (falta.length > 0) throw new NoSeGuarda(400, { codigo: 'oferta_incompleta', error: falta[0].que, falta });
}

/** Uno a la vez por comercio, y después por oferta. El primero es el que toma quien frena un comercio. */
export async function turnoParaPublicar(tx: Tx, activoId: string, productoId?: string): Promise<void> {
  await turnoDeLosAvisos(tx, activoId);
  if (productoId !== undefined) await turnoDeLaOferta(tx, productoId);
}

/** La que se quiere cambiar. Si en otro teléfono ya la cambiaron, 409 con cómo quedó. */
export async function laOferta(tx: Tx, productoId: string, version: number | undefined): Promise<OfertaFila> {
  const fila = (await tx.productos.findUnique({ where: { id: productoId } })) as OfertaFila | null;
  if (fila === null) throw new NoSeGuarda(404, { codigo: 'no_esta', error: 'producto no encontrado' });
  if (version !== undefined && fila.version !== version) {
    throw new NoSeGuarda(409, { codigo: 'cambio_concurrente', error: 'la oferta cambió en otro teléfono: mirá cómo quedó', data: propia(fila) });
  }
  return fila;
}

/** Comida sin habilitación no se vende, tampoco desde un comercio de otro rubro. */
async function faltaParaEsta(tx: Tx, activoId: string, tipo: OfertaEntera['tipo']): Promise<FaltaParaPublicar[]> {
  const falta = await faltaParaPublicar(activoId, tx);
  if (tipo !== 'comida' || falta.includes('habilitacion')) return falta;
  const ficha = await tx.comercio_ficha.findUnique({ where: { activo_id: activoId }, select: { habilitacion: true } });
  return habilitado(ficha?.habilitacion) ? falta : [...falta, 'habilitacion'];
}

/** Por qué no puede salir hoy, o null. Se mira con el turno tomado. */
export async function porQueNoSale(tx: Tx, activoId: string, tipo: OfertaEntera['tipo']): Promise<NoSeGuarda | null> {
  const falta = await faltaParaEsta(tx, activoId, tipo);
  if (falta.includes('comercio_frenado')) {
    return new NoSeGuarda(409, { codigo: 'comercio_frenado', error: 'tu comercio está frenado: no puede publicar', falta });
  }
  if (falta.length > 0) return new NoSeGuarda(409, { codigo: 'falta_para_publicar', error: 'a tu comercio le falta algo para publicar', falta });
  if ((await tx.productos.count({ where: { activo_id: activoId, estado: 'aprobado' } })) >= LIMITES_DE_OFERTAS.a_la_vista) {
    return new NoSeGuarda(409, { codigo: 'muchas_ofertas', error: `ya tenés ${LIMITES_DE_OFERTAS.a_la_vista} ofertas a la vista: retirá una para publicar otra` });
  }
  return null;
}

/** La cuenta la hace la base, la misma que usa la vista pública. */
export async function yaTermino(tx: Pick<Tx, '$queryRaw'>, vigenciaHasta: string | null, detalle: OfertaEntera['detalle']): Promise<boolean> {
  const [{ termino }] = await tx.$queryRaw<Array<{ termino: boolean }>>`
    SELECT COALESCE("oferta_termina_en"(${vigenciaHasta}::date::timestamp, ${detalle === null ? null : JSON.stringify(detalle)}::jsonb) <= now(), false) AS termino`;
  return termino;
}

/** Un teléfono o un alias entran en esa forma: solo vale el lugar del comercio, o lo que ya decía (5.2, §3). */
export function revisarDonde(donde: string | null | undefined, activo: { nodo_key: string; subnodo_key: string | null }, antes: string | null = null): void {
  if (donde == null || [antes, activo.nodo_key, activo.subnodo_key, ...FUERA_DE_SU_LUGAR].includes(donde)) return;
  throw new NoSeGuarda(400, { codigo: 'datos', error: 'decí dónde se hace con una de las opciones: tu lugar, tu departamento, otro lugar de San Juan o afuera' });
}

/** Las dos fechas juntas: una sola puede venir en el cambio. */
export function revisarFechas(desde: string | null, hasta: string | null): void {
  if (desde !== null && hasta !== null && hasta < desde) throw new NoSeGuarda(400, { codigo: 'datos', error: 'la fecha «hasta» es anterior a la fecha «desde»' });
}

export const TERMINO = new NoSeGuarda(409, { codigo: 'ya_termino', error: 'esa fecha ya pasó: cambiala para publicarla de nuevo' });

export const controlDe = (o: { nombre: string; categoria: string | null; descripcion: string | null }): Freno | null => porQueEspera(o, false);

/** Sin el nombre: lo que se escribe puede cambiar, y esto queda. */
export const slugNuevo = (): string => 'oferta-' + randomBytes(6).toString('hex');

/** Con el comercio frenado no entra un texto nuevo que se vea sin que nadie lo mire. Sacarlo sí se puede. */
export async function sinFreno(tx: Pick<Tx, 'frenos_pedidos'>, activoId: string): Promise<void> {
  if ((await frenoPuesto(tx, activoId)) !== null) throw new NoSeGuarda(409, { codigo: 'comercio_frenado', error: 'tu comercio está frenado: mientras tanto no se puede escribir un texto nuevo' });
}
