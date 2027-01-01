import type { Response } from 'express';
import { Rechazo, type Tx } from '../nucleo/index.js';
import { habilitado } from './mercadoApertura.js';

/**
 * Comida sin habilitación no se publica (5.8, §13), tampoco por decisión de la
 * moderación: el comercio la pudo perder mientras la oferta no se veía. Va en
 * todo lugar donde alguien que modera hace que una oferta vuelva a verse.
 */
class SinHabilitacion extends Rechazo {
  constructor() {
    super(409, 'es comida y el comercio no tiene la habilitación comprobada: no se puede publicar');
  }
}

export async function exigirHabilitacion(tx: Pick<Tx, 'comercio_ficha'>, activoId: string, tipo: string | null): Promise<void> {
  if (tipo !== 'comida') return;
  const ficha = await tx.comercio_ficha.findUnique({ where: { activo_id: activoId }, select: { habilitacion: true } });
  if (!habilitado(ficha?.habilitacion)) throw new SinHabilitacion();
}

export function respondioSinHabilitacion(res: Response, err: unknown): boolean {
  if (!(err instanceof SinHabilitacion)) return false;
  res.status(err.status).json({ success: false, codigo: 'sin_habilitacion', error: err.message });
  return true;
}
