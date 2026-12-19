// WP-1.1 (Ola 1 — núcleo). Especificación: docs/rediseno/ESPECIFICACION_OLA1_NUCLEO.md §2.4.
import { registrar, Tx } from './registrar.js';

export async function corregir<T>(o: {
  /** Por ejemplo, 'subnodo'. */
  entidad: string;
  id: string;
  campo: string;
  valorAnterior: unknown;
  valorNuevo: unknown;
  /** Público (ADR-038). */
  motivo: string;
  actualizar: (tx: Tx) => Promise<T>;
}): Promise<{ estado: 'hecho'; fila: T; eventoId: string }> {
  // Sello: tipo `${entidad}.corregido`, payload con el valor anterior, el
  // nuevo y el motivo. El tipo nuevo entra a la matriz de sellos: contrato
  // (R9), a definir cuando los dominios de corrección migren (WP-1.2+).
  const r = await registrar<T>({
    escribir: o.actualizar,
    sello: () => ({
      tipo: `${o.entidad}.corregido`,
      payload: {
        id: o.id,
        campo: o.campo,
        valor_anterior: o.valorAnterior,
        valor_nuevo: o.valorNuevo,
        motivo: o.motivo,
      },
    }),
  });
  if (r.estado === 'duplicado') {
    // Igual que en transicionar: la especificación no modela duplicados acá.
    // Las semillas que re-corren con hash fijo (patrón
    // seed-correccion-<clave>-<campo>-<fecha>) deben atrapar este error.
    throw new Error('[nucleo] corregir: el P2002 llegó hasta acá (sello ya existente o fila duplicada)');
  }
  return { estado: 'hecho', fila: r.fila, eventoId: r.eventoId };
}
