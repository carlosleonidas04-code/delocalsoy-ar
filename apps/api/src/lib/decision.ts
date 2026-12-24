import type { Response } from 'express';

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
  res.status(409).json(CAMBIO_MIENTRAS_TANTO);
  return true;
}

/** Prisma no encontró la fila en el estado leído: otra decisión llegó primero. */
export function perdioLaCarrera(res: Response, err: unknown): boolean {
  if ((err as { code?: unknown } | null)?.code !== 'P2025') return false;
  res.status(409).json(CAMBIO_MIENTRAS_TANTO);
  return true;
}
