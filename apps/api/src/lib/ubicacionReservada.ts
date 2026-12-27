// Un lugar que no se muestra en el mapa (ADR-036) tampoco dice dónde está en el
// libro de sellos: el sello de su alta nombra el departamento y no se puede
// reescribir (ADR-032), así que se tapa al leer (3.7, auditoría del #1194).
import { prisma } from '@delocalsoy/db';

const DONDE_ESTA: ReadonlySet<string> = new Set(['nodo_key', 'subnodo_key', 'nodo', 'subnodo', 'lat', 'lng']);

const deQueLugar = (payload: unknown): string[] => {
  const { activo_id, comercio_id } = (payload ?? {}) as Record<string, unknown>;
  return [activo_id, comercio_id].filter((id): id is string => typeof id === 'string');
};

/** De los lugares que nombran estos sellos, cuáles están en reserva. */
export async function lugaresEnReserva(payloads: readonly unknown[]): Promise<ReadonlySet<string>> {
  const ids = [...new Set(payloads.flatMap(deQueLugar))];
  if (ids.length === 0) return new Set();
  const filas = await prisma.activos.findMany({ where: { id: { in: ids }, visibilidad: 'restricted' }, select: { id: true } });
  return new Set(filas.map((f: { id: string }) => f.id));
}

/** Los sellos de un departamento que no pueden salir al filtrar por él: el filtro diría lo que se tapó. */
export async function sellosEnReservaDe(nodo: string): Promise<string[]> {
  const filas = await prisma.$queryRaw<{ id: string }[]>`
    SELECT e.id FROM events_raw e
    JOIN activos a ON a.id IN (e.payload ->> 'activo_id', e.payload ->> 'comercio_id')
    WHERE a.visibilidad = 'restricted' AND e.payload ->> 'nodo_key' = ${nodo}`;
  return filas.map((f: { id: string }) => f.id);
}

/** El payload sin decir dónde queda, y los nombres de lo que se tapó. */
export function sinUbicacion(payload: unknown, enReserva: ReadonlySet<string>): { payload: unknown; tapados: string[] } {
  if (!deQueLugar(payload).some((id) => enReserva.has(id))) return { payload, tapados: [] };
  const campos = Object.entries(payload as Record<string, unknown>);
  return {
    payload: Object.fromEntries(campos.filter(([clave]) => !DONDE_ESTA.has(clave))),
    tapados: campos.map(([clave]) => clave).filter((clave) => DONDE_ESTA.has(clave)),
  };
}
