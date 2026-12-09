// OBJE-CAMPUS RFC-028 (#595, épica #531): «Analítica, Reportes y BI» — slice
// v0.1: cuaderno analítico del observatorio (BI v0.1). Re-contrastado contra
// main @ 30ea53e5 (2026-11-29).
//
// EXTENSIÓN del observatorio (LIC-R1 #457 + LIC-R2 #453), JAMÁS dominio
// paralelo: solo lee lo que GET /api/nodos/:key/observatorio ya publica
// (kpi_snapshots materializados por vig003-kpi, fichas metodológicas DL-1,
// familias sin_fuente_ingestada).
//
// Anti-ranking D29/D41 (R5/ADR-036): los nodos se presentan en ORDEN FIJO de
// declaración y jamás se comparan entre sí: sin campo de mejor/ranking/top
// (los tests lo verifican estructuralmente).
//
// R15: kpi_snapshots es un upsert idempotente — la serie temporal NO existe
// hoy y no se promete; la BI v0.1 jamás desagrega a personas (Ley 25.326/
// ADR-027/ADR-069): solo agregados ya publicados.

import type { ObservatorioNodo } from "./artefactoA1";

/** Orden fijo de presentación de nodos (anti-ranking: no es un podio, es el orden de declaración). */
export const ORDEN_NODOS_FIJO = ["capital", "caucete", "iglesia"] as const;

export function ordenFijoDeNodos(): string[] {
  return [...ORDEN_NODOS_FIJO];
}

export const SIN_HISTORICO =
  "No hay serie temporal: los indicadores se re-derivan y sobrescriben en cada corrida; el cuaderno muestra el corte actual, no una evolución (R15: no se simula un histórico).";

export const SIN_PERFILADO =
  "Sin perfilado de personas: la analítica lee solo agregados ya publicados por el observatorio; ningún dato individual se desagrega aquí (Ley 25.326, ADR-027, ADR-069).";

export const REGLA_BI =
  "Cuaderno analítico del observatorio: nodos en orden fijo, jamás comparación ni ranking (R5/ADR-036); conteos con cobertura y fecha.";

/** Resumen honesto de UN nodo del observatorio (null si el cuerpo está malformado — R15). */
export interface ResumenNodoAnalitico {
  nodo_key: string;
  kpis_con_valor: number;
  kpis_sin_valor: number;
  fecha_corte: string | null;
  familias_sin_fuente: number;
}

export function resumenNodoAnalitico(obs: ObservatorioNodo): ResumenNodoAnalitico | null {
  if (!obs || typeof obs.nodo_key !== "string" || !obs.kpis || !Array.isArray(obs.kpis.snapshots)) return null;
  let conValor = 0;
  let sinValor = 0;
  for (const s of obs.kpis.snapshots) {
    if (s && typeof s.kpi_key === "string") {
      if (s.valor === null || s.valor === undefined) sinValor += 1; else conValor += 1;
    }
  }
  return {
    nodo_key: obs.nodo_key,
    kpis_con_valor: conValor,
    kpis_sin_valor: sinValor,
    fecha_corte: typeof obs.kpis.fecha_corte === "string" ? obs.kpis.fecha_corte : null,
    familias_sin_fuente: Array.isArray(obs.familias_sin_fuente_ingestada) ? obs.familias_sin_fuente_ingestada.length : 0,
  };
}

/** Cobertura con/total desde los detalles del snapshot (solo si la fuente la declara; total 0 o con > total → null). */
export function coberturaDesdeDetalles(detalles: Record<string, number> | undefined): { con: number; total: number } | null {
  if (!detalles) return null;
  const con = detalles["con"];
  const total = detalles["total"];
  if (typeof con !== "number" || typeof total !== "number") return null;
  if (!(total > 0) || con > total || con < 0) return null;
  return { con, total };
}

/** Cuaderno analítico completo: los nodos en el ORDEN EN QUE SE PASAN (el panel usa el orden fijo), jamás re-ordenados ni comparados. */
export interface ResumenAnalitico {
  regla: string;
  nodos: ResumenNodoAnalitico[];
  sin_historico: string;
  sin_perfilado: string;
}

export function resumenAnalitico(observatorios: ObservatorioNodo[]): ResumenAnalitico {
  const nodos: ResumenNodoAnalitico[] = [];
  for (const obs of observatorios ?? []) {
    const r = resumenNodoAnalitico(obs);
    if (r) nodos.push(r);
  }
  return { regla: REGLA_BI, nodos, sin_historico: SIN_HISTORICO, sin_perfilado: SIN_PERFILADO };
}