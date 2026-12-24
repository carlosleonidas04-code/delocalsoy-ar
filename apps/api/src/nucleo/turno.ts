import type { Tx } from './registrar.js';

/**
 * Lo que se decide mirando un saldo, un cupo o la última fila de un libro va de
 * a uno: sin turno, dos pedidos que llegan juntos ven el mismo número y pasan
 * los dos. Se pide adentro de `escribir`, antes de leer, y se suelta solo al
 * terminar la transacción. Vale también con varias copias de la API.
 */
export async function turno(tx: Tx, clave: string): Promise<void> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${clave}, 0))`;
}

/** Corta la transacción sin escribir nada; la ruta responde con este estado y este mensaje. */
export class Rechazo extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
