// WP-1.1 (Ola 1 — núcleo). Especificación: docs/rediseno/ESPECIFICACION_OLA1_NUCLEO.md §2.3.
// WP-1.1b (corrección 5 de la séptima ronda): actualización condicional. Si
// actualizar() no encuentra la fila en el estado de origen (por ejemplo,
// updateMany con where { id, estado: desde } devuelve count 0), el
// resultado es { estado: 'conflicto' } sin sellar ni publicar: dos cambios
// simultáneos del mismo estado no pueden ganar los dos. Extiende la §2.3 de
// la especificación (declarado en el PR; la especificación queda verbatim).
import { registrar, Registro, Sello, Tx } from './registrar.js';

export type Transicion<T> =
  | { estado: 'hecho'; fila: T; eventoId: string }
  | { estado: 'transicion_invalida' }
  | { estado: 'conflicto' };

// Señal interna: la fila no estaba en el estado de origen. Se lanza dentro
// de la transacción para que se deshaga (sin sello ni publicación) y se
// traduce a { estado: 'conflicto' } antes de salir del módulo.
class FilaNoEnEstadoOrigen extends Error {}

export async function transicionar<E extends string, T>(o: {
  matriz: Readonly<Record<E, readonly E[]>>;
  desde: E;
  hacia: E;
  /**
   * Actualización CONDICIONAL (WP-1.1b): actualizar solo si la fila sigue
   * en el estado de origen — patrón updateMany({ where: { id, estado:
   * desde }, data }): count > 0 → devolver la fila; count === 0 → devolver
   * null. Con null, la transacción se deshace, no se escribe sello ni se
   * publica nada, y el resultado es { estado: 'conflicto' }.
   */
  actualizar: (tx: Tx) => Promise<T | null>;
  sello: (fila: T) => Sello;
}): Promise<Transicion<T>> {
  const destinos = o.matriz[o.desde];
  // La matriz manda antes de abrir la transacción: una transición no
  // modelada no toca nada (tampoco escribe sello).
  if (!destinos || !destinos.includes(o.hacia)) {
    return { estado: 'transicion_invalida' };
  }
  // Misma transacción y mismo sello que registrar() (§2.3). El wrapper
  // traduce el null de la actualización condicional a la señal interna: la
  // transacción se deshace, sin sello y sin publicación.
  let r: Registro<T>;
  try {
    r = await registrar<T>({
      escribir: async (tx) => {
        const fila = await o.actualizar(tx);
        if (fila === null) throw new FilaNoEnEstadoOrigen();
        return fila;
      },
      sello: o.sello,
    });
  } catch (err) {
    if (err instanceof FilaNoEnEstadoOrigen) return { estado: 'conflicto' };
    throw err;
  }
  if (r.estado === 'duplicado') {
    // La especificación no modela duplicados en transicionar: si el P2002
    // llega hasta acá, se anuncia en voz alta en vez de mapearse en silencio
    // a un estado que no existe (R15). Declarado en el PR.
    throw new Error('[nucleo] transicionar: el P2002 llegó hasta acá (fila o sello duplicado)');
  }
  return { estado: 'hecho', fila: r.fila, eventoId: r.eventoId };
}
