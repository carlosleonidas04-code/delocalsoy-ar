// Plataforma Social León XIV — M7-S3 (#518/épica #459): sorteo cívico
// verificable (ADR-075, patrón OCDE/DemocracyNext): algoritmo PÚBLICO y
// VERSIONADO con semilla PÚBLICA declarada desde el alta de la mesa
// (nadie puede ajustarla post-hoc). El sorteo ESTRATIFICADO evita la
// captura por los más activos: jamás se usan métricas de actividad
// (R5/ADR-036) — las sillas se sortean, no se ganan.
//
// SORTEO-v1 (algoritmo público, determinista y replicable): por cada
// estrato, cada postulante recibe h_n = sha256(semilla + '|' +
// clave_postulante + '|' + n) para n = 0, 1, 2, ... y los postulantes se
// ordenan ascendente por hex (desempate determinista por n creciente).
// Los primeros `cupos` del estrato resultan seleccionados. Cualquier
// persona puede replicar el resultado con la semilla pública y la lista
// de claves de postulantes (auditable, sin confiar en quien ejecutó).

import { createHash } from 'node:crypto';

export const SORTEO_ALGORITMO_VERSION = 'SORTEO-v1';

export interface PostulanteSorteo {
  clave: string; // pseudónimo interno del postulante (jamás expuesto en lecturas públicas)
  estrato: string;
}

function ordenEstrato(claves: string[], semilla: string): string[] {
  const conHuella = claves.map((clave) => {
    let huella = '';
    for (let n = 0; n < 8; n += 1) {
      huella += createHash('sha256').update(semilla + '|' + clave + '|' + n).digest('hex');
    }
    return { clave, huella };
  });
  conHuella.sort((a, b) => (a.huella < b.huella ? -1 : a.huella > b.huella ? 1 : a.clave < b.clave ? -1 : 1));
  return conHuella.map((c) => c.clave);
}

/**
 * Sorteo ESTRATIFICADO verificable: respeta los cupos por estrato
 * (declarados PÚBLICAMENTE al abrir la mesa) y dentro de cada estrato usa
 * el orden SORTEO-v1. Devuelve estrato → claves seleccionadas en orden de
 * silla. Determinista: misma semilla y mismos postulantes → mismo resultado.
 */
export function sortearEstratificado(
  postulantes: PostulanteSorteo[],
  cuposPorEstrato: Record<string, number>,
  semilla: string,
): Map<string, string[]> {
  const porEstrato = new Map<string, string[]>();
  for (const p of postulantes) {
    const lista = porEstrato.get(p.estrato) ?? [];
    lista.push(p.clave);
    porEstrato.set(p.estrato, lista);
  }
  const resultado = new Map<string, string[]>();
  for (const [estrato, cupos] of Object.entries(cuposPorEstrato)) {
    const claves = porEstrato.get(estrato) ?? [];
    if (claves.length === 0) continue;
    const orden = ordenEstrato(claves, semilla);
    resultado.set(estrato, orden.slice(0, cupos));
  }
  return resultado;
}
