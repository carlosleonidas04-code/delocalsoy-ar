import { describe, expect, it } from 'vitest';
import type { ObservatorioNodo } from './artefactoA1';
import {
  coberturaDesdeDetalles,
  ordenFijoDeNodos,
  resumenAnalitico,
  resumenNodoAnalitico,
  SIN_HISTORICO,
  SIN_PERFILADO,
} from './analiticaBi';

// OBJE-CAMPUS RFC-028 (#595, épica #531): cuaderno analítico del observatorio
// (BI v0.1). Anti-ranking estructural D29/D41 (R5/ADR-036); R15: sin histórico
// prometido (kpi_snapshots es upsert), null ≠ 0.

const obsNodo = (nodo: string, valores: Array<number | null>): ObservatorioNodo => ({
  nodo_key: nodo,
  generado_en: "2026-11-29T00:00:00.000Z",
  regla: "Conteos con cobertura y fecha",
  kpis: {
    total: valores.length,
    snapshots: valores.map((v, i) => ({
      kpi_key: `kpi_${i}`,
      valor: v,
      detalles: v === null ? ({} as Record<string, number>) : { con: 2, total: 5 },
      computed_at: "2026-11-29T00:00:00.000Z",
    })),
    fecha_corte: "2026-11-28",
    nota: "materializados por vig003-kpi",
  },
  fichas_metodologicas: [
    { clave: "kpi_0", nombre: "Indicador cero", formula: "con / total", fuente: "fuente pública nombrada", cobertura: "0 de 18" },
  ],
  familias_sin_fuente_ingestada: [
    { familia: "salud", estado: "sin_fuente_ingestada", valor: null, cautela: "salud individual es dato sensible prohibido (Ley 25.326)" },
  ],
});

describe('cuaderno analítico del observatorio (RFC-028, #595)', () => {
  it('el resumen del nodo cuenta con valor y sin valor por separado (null ≠ 0, R15)', () => {
    const r = resumenNodoAnalitico(obsNodo('capital', [1, null, 3]));
    expect(r).not.toBeNull();
    expect(r!.kpis_con_valor).toBe(2);
    expect(r!.kpis_sin_valor).toBe(1);
    expect(r!.fecha_corte).toBe("2026-11-28");
    expect(r!.familias_sin_fuente).toBe(1);
  });

  it('un cuerpo malformado del observatorio no se inventa: null honesto (R15)', () => {
    expect(resumenNodoAnalitico(null as unknown as ObservatorioNodo)).toBeNull();
    expect(resumenNodoAnalitico({ nodo_key: "capital" } as unknown as ObservatorioNodo)).toBeNull();
  });

  it('la cobertura solo existe si la fuente la declara bien (total 0 o con > total → null)', () => {
    expect(coberturaDesdeDetalles({ con: 2, total: 5 })).toEqual({ con: 2, total: 5 });
    expect(coberturaDesdeDetalles({})).toBeNull();
    expect(coberturaDesdeDetalles({ con: 1, total: 0 })).toBeNull();
    expect(coberturaDesdeDetalles({ con: 6, total: 5 })).toBeNull();
    expect(coberturaDesdeDetalles(undefined)).toBeNull();
  });

  it('el cuaderno conserva el orden fijo de presentación y JAMÁS compara nodos (anti-ranking estructural D29/D41)', () => {
    const r = resumenAnalitico([obsNodo("capital", [1]), obsNodo("caucete", [2]), obsNodo("iglesia", [3])]);
    expect(r.nodos.map((n) => n.nodo_key)).toEqual(["capital", "caucete", "iglesia"]);
    expect(ordenFijoDeNodos()).toEqual(["capital", "caucete", "iglesia"]);
    const claves = new Set([...Object.keys(r), ...Object.keys(r.nodos[0])]);
    for (const prohibida of ['ranking', 'mejor', 'top', 'puntaje', 'score', 'orden_merito']) {
      expect(claves.has(prohibida)).toBe(false);
    }
  });

  it('sin observatorios el cuaderno queda vacío honesto (R15: ausencia declarada)', () => {
    const r = resumenAnalitico([]);
    expect(r.nodos).toHaveLength(0);
    expect(r.regla.length).toBeGreaterThan(10);
  });

  it('los límites honestos están declarados: sin histórico (upsert) y sin perfilado (Ley 25.326)', () => {
    expect(SIN_HISTORICO).toMatch(/no se simula un histórico/);
    expect(SIN_HISTORICO).toMatch(/sobrescriben/);
    expect(SIN_PERFILADO).toMatch(/25\.326/);
    expect(SIN_PERFILADO).toMatch(/agregados/);
  });
});