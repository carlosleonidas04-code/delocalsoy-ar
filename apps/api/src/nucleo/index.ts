// WP-1.1 (Ola 1 — núcleo): un solo lugar para lo transversal (ADR-094
// D-AR-3, P1). Ninguna ruta importa nucleo/ todavía (regla 1 del paquete);
// la migración empieza en WP-1.2. Imports relativos con .js (lección #1052).
export { hashSello, hashContenido, seudonimo } from './hash.js';
export { registrar } from './registrar.js';
export { Rechazo, turno } from './turno.js';
export { transicionar } from './transicionar.js';
export { corregir } from './corregir.js';
export { cobertura, K_ANON_MINIMO, agregadoK } from './cobertura.js';
export type { Sello, Registro, Tx } from './registrar.js';
export type { Transicion } from './transicionar.js';
export type { Cobertura } from './cobertura.js';
