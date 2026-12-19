// WP-1.1 (Ola 1 — núcleo). Especificación: docs/rediseno/ESPECIFICACION_OLA1_NUCLEO.md §2.5.
// El mínimo de 5 vive una sola vez (ADR-069, lib/kanon.ts); cobertura()
// arma «N de M» SOLO para lo nuevo: las respuestas que ya existen no cambian.
export { K_ANON_MINIMO, aplicarKAnonimato as agregadoK } from '../lib/kanon.js';

export interface Cobertura {
  n: number;
  m: number;
  escalon: string;
  texto: string;
}

export function cobertura(n: number, m: number, escalon: string): Cobertura {
  return { n, m, escalon, texto: `${n} de ${m} ${escalon}` };
}
