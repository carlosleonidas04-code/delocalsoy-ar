// WP-1.1 (Ola 1 — núcleo, ADR-094 D-AR-3). Especificación:
// docs/rediseno/ESPECIFICACION_OLA1_NUCLEO.md §2.1. Reproduce EXACTAMENTE
// los formatos vigentes (regla 2 del paquete):
// - hashSello: la redacción de routes/activos.ts (sellarEvento) y la de
//   routes/alertas.ts (sellar) son la misma fórmula con dos nombres:
//   sha256(tipo + '|' + fecha + '|' + payload), hexadecimal entero.
// - seudonimo: sha256(usuarioId) hex cortado a 32, igual en los 40 dominios.
// Cambiar cualquiera de los dos pide su propio ADR (especificación §1).
import { createHash } from 'node:crypto';

export function hashSello(tipo: string, ocurrido: Date, payload: Record<string, unknown>): string {
  return createHash('sha256')
    .update(tipo + '|' + ocurrido.toISOString() + '|' + JSON.stringify(payload))
    .digest('hex');
}

// Hash de contenido sin fecha: reemplaza al «hashIdempotencia» del plan.
// Cada dominio sigue armando su texto exactamente como hoy.
export function hashContenido(texto: string): string {
  return createHash('sha256').update(texto).digest('hex');
}

export function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}
