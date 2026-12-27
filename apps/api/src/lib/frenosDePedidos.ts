import type { PorQueSeFrena } from '@delocalsoy/contracts';
import type { Tx } from '../nucleo/index.js';
import { avisarAlTitular } from './decidirAviso.js';

/** El freno de un comercio (5.13, parte C): no publica ni recibe pedidos nuevos. Lo demás sigue. */

export interface FrenoDeComercio {
  id: string;
  activo_id: string;
  causa: PorQueSeFrena;
  motivo: string;
  puesto_por: string | null;
  puesto_en: Date;
  motivo_al_sacarlo: string | null;
  sacado_en: Date | null;
}

export const PUESTO = { alcance: 'comercio', sacado_en: null };

export const frenoPuesto = async (base: Pick<Tx, 'frenos_pedidos'>, activoId: string): Promise<FrenoDeComercio | null> =>
  (await base.frenos_pedidos.findFirst({ where: { ...PUESTO, clave: activoId } })) as FrenoDeComercio | null;

/** Se saca, y le llega a quien es titular. Si ya no estaba, devuelve false. */
export async function sacarElFreno(tx: Tx, freno: Pick<FrenoDeComercio, 'id' | 'activo_id'>, motivo: string, quien: string): Promise<boolean> {
  const { count } = await tx.frenos_pedidos.updateMany({
    where: { id: freno.id, sacado_en: null },
    data: { sacado_en: new Date(), sacado_por: quien, motivo_al_sacarlo: motivo },
  });
  if (count === 0) return false;
  await avisarAlTitular(tx, freno, 'comercio_sin_freno', freno.id);
  return true;
}
