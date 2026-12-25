import type { Response } from 'express';
import { prisma } from '@delocalsoy/db';

/**
 * Dos personas deciden sobre lo mismo (WP-2.12): la segunda no pisa a la
 * primera. Quien decide manda en `desde` el estado que tenía a la vista, y el
 * cambio se escribe solo si la fila sigue en el estado que se leyó.
 */
const CAMBIO_MIENTRAS_TANTO = {
  success: false,
  codigo: 'cambio_concurrente',
  error: 'el estado cambió mientras se decidía (cambio concurrente)',
} as const;

/** Si el estado ya no es el que se miraba, responde 409 y devuelve true. */
export function yaCambio(res: Response, desde: string | undefined, actual: string): boolean {
  if (desde === undefined || desde === actual) return false;
  return responderQueCambio(res);
}

/** 409: otra persona decidió antes. */
export function responderQueCambio(res: Response): true {
  res.status(409).json(CAMBIO_MIENTRAS_TANTO);
  return true;
}

/** Prisma no encontró la fila en el estado leído: otra decisión llegó primero. */
export function perdioLaCarrera(res: Response, err: unknown): boolean {
  if ((err as { code?: unknown } | null)?.code !== 'P2025') return false;
  res.status(409).json(CAMBIO_MIENTRAS_TANTO);
  return true;
}

/**
 * Quien decide sobre un reclamo de titularidad manda en `entro` la fecha del que
 * miraba, la misma que le dio la bandeja: alcanza para saber si ahora hay otro,
 * sin nombrar a la persona. Si es otro, responde 409 y devuelve true.
 */
export async function esOtroReclamo(
  res: Response,
  entro: string | undefined,
  comercioId: string,
  siNoHaySello: Date,
): Promise<boolean> {
  if (entro === undefined) return false;
  const reclamo = await prisma.events_raw.findFirst({
    where: { type: 'comercio.titularidad_reclamada', payload: { path: ['comercio_id'], equals: comercioId } },
    orderBy: { occurred_at: 'desc' },
    select: { occurred_at: true },
  });
  const actual: Date = reclamo?.occurred_at ?? siNoHaySello;
  if (actual.getTime() === Date.parse(entro)) return false;
  res.status(409).json(CAMBIO_MIENTRAS_TANTO);
  return true;
}
