// WP-1.1 (Ola 1 — núcleo). Especificación: docs/rediseno/ESPECIFICACION_OLA1_NUCLEO.md §2.3.
import { registrar, Sello, Tx } from './registrar.js';

export type Transicion<T> =
  | { estado: 'hecho'; fila: T; eventoId: string }
  | { estado: 'transicion_invalida' };

export async function transicionar<E extends string, T>(o: {
  matriz: Readonly<Record<E, readonly E[]>>;
  desde: E;
  hacia: E;
  actualizar: (tx: Tx) => Promise<T>;
  sello: (fila: T) => Sello;
}): Promise<Transicion<T>> {
  const destinos = o.matriz[o.desde];
  // La matriz manda antes de abrir la transacción: una transición no
  // modelada no toca nada (tampoco escribe sello).
  if (!destinos || !destinos.includes(o.hacia)) {
    return { estado: 'transicion_invalida' };
  }
  // Misma transacción y mismo sello que registrar() (§2.3).
  const r = await registrar<T>({ escribir: o.actualizar, sello: o.sello });
  if (r.estado === 'duplicado') {
    // La especificación no modela duplicados en transicionar: si el P2002
    // llega hasta acá, se anuncia en voz alta en vez de mapearse en silencio
    // a un estado que no existe (R15). Declarado en el PR.
    throw new Error('[nucleo] transicionar: el P2002 llegó hasta acá (fila o sello duplicado)');
  }
  return { estado: 'hecho', fila: r.fila, eventoId: r.eventoId };
}
