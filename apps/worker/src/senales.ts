import { prisma, proyectarSenales } from '@delocalsoy/db';
import { redisCommand } from '@delocalsoy/redis';
import { claimedEntries, fieldsToMap, readEntries, type StreamEntry } from './kpi.js';

/**
 * Los reportes de cada lugar (WP-3.3, D-AR-4): cada sello de un reporte vuelve a
 * calcular su fila en `senales`. Mismo patrón que kpi.ts, con su propio grupo:
 * el sello es el disparador y no el dato, y se confirma la entrega recién
 * después de escribir. Lo que se pierda en el camino lo repara
 * `proyectarSenales()` sin argumentos, que corre al arrancar y con el
 * reconciliador.
 */

export const SENALES_STREAM = 'events:raw';
export const SENALES_GROUP = 'ola3-senales';

const POR_TANDA = 100;
const ESPERA_MS = 1000;

export type ResultadoSenales = { processed: number; discarded: number; acked: number };

export async function ensureSenalesGroup(): Promise<void> {
  try {
    await redisCommand(['XGROUP', 'CREATE', SENALES_STREAM, SENALES_GROUP, '0', 'MKSTREAM']);
  } catch (err) {
    if (!(err instanceof Error ? err.message : String(err)).includes('BUSYGROUP')) throw err;
  }
}

/** El reporte del que habla el sello, o null si no habla de uno o no es el que está guardado. */
async function reporteDe(campos: string[]): Promise<string | null> {
  const { event_id, hash, type } = fieldsToMap(campos);
  if (!event_id || !hash || !type?.startsWith('reporte.')) return null;
  const sello = await prisma.events_raw.findUnique({ where: { id: event_id } });
  const id = sello?.hash === hash ? (sello.payload as Record<string, unknown> | null)?.reporte_id : null;
  return typeof id === 'string' ? id : null;
}

export async function consumeSenalesOnce(consumidor = 'senales-1'): Promise<ResultadoSenales> {
  await ensureSenalesGroup();
  const resultado: ResultadoSenales = { processed: 0, discarded: 0, acked: 0 };
  const atender = async ([id, campos]: StreamEntry): Promise<void> => {
    const reporte = await reporteDe(campos);
    // Si esto falla, la entrega queda sin confirmar y se reintenta en la próxima pasada.
    if (reporte !== null) await proyectarSenales(reporte);
    resultado[reporte === null ? 'discarded' : 'processed'] += 1;
    await redisCommand(['XACK', SENALES_STREAM, SENALES_GROUP, id]);
    resultado.acked += 1;
  };

  const pendientes = await redisCommand(['XAUTOCLAIM', SENALES_STREAM, SENALES_GROUP, consumidor, String(ESPERA_MS), '0-0']);
  for (const entrega of claimedEntries(pendientes)) await atender(entrega);
  const nuevas = await redisCommand([
    'XREADGROUP', 'GROUP', SENALES_GROUP, consumidor, 'COUNT', String(POR_TANDA), 'STREAMS', SENALES_STREAM, '>',
  ]);
  for (const entrega of readEntries(nuevas)) await atender(entrega);
  return resultado;
}
