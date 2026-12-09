import { describe, expect, it } from 'vitest';

// Tablero IM (#790): dashboards VIG-013 + NCAP-R5 contra las formas reales
// de la API (apps/api/src/routes/nodos.ts, main @ ecefd399).

import { normalizarAccesibilidad, normalizarInfraestructura } from './infraestructuraMovilidad';

const INFRA = {
  success: true,
  data: {
    nodo_key: 'iglesia',
    generado_en: '2026-12-06T00:00:00.000Z',
    regla: 'Conteos con cobertura y fecha — jamás puntajes globales (R5/ADR-036)',
    obras: {
      total: 4,
      por_estado: [{ etiqueta: 'declared', total: 3 }, { etiqueta: 'completed', total: 1 }],
      por_fuente: [{ fuente: 'prensa provincial', total: 4 }],
      km_ejecucion: null,
      km_nota: 'los km de los tramos en ejecución no están estructurados en fuente verificada — null honesto (R15)',
      fecha_corte: '2026-11-20',
      cautela: 'anuncio ≠ obra (R15)',
    },
    puntos_criticos: {
      total: 2,
      por_estado: [{ etiqueta: 'community_validated', total: 2 }],
      fecha_corte: '2026-11-30',
      cautela: 'la comunidad corrobora, NUNCA verifica (R15)',
    },
    paradas_transporte: { total: 0, cobertura: '0 paradas registradas (sin padrón verificado — R15)', fuente: null, cautela: 'la capa nace VACÍA' },
    cobertura_sos: { red_por_estado: { verificada: 6 }, fecha_corte: '2026-11-01', cautela: 'brechas DECLARADAS' },
    pedidos_dpv: { esperados_documento: 15, presentados: 2, respondidos: 1, cobertura: '2 de 15 presentados · 1 respondidos (corte 2026-12-01)', fecha_corte: '2026-12-01' },
    kpis: { total: 1, snapshots: [{ kpi_key: 'obras_viales_total', valor: 4, detalles: {}, computed_at: '2026-12-05T10:00:00.000Z' }], fecha_corte: '2026-12-05', nota: 'sin corrida del worker → 0 honesto' },
  },
};

const ACCES = {
  success: true,
  data: {
    nodo_key: 'capital',
    regla: 'Conteos con cobertura y fecha — jamás puntajes globales (R5/ADR-036)',
    features_por_capa: [{ etiqueta: 'accessibility', total: 120 }, { etiqueta: 'sidewalks', total: 18 }],
    features_por_fuente: [{ fuente: 'osm', total: 138 }],
    reportes_por_categoria: [{ fuente: 'vereda_rota', total: 7 }],
    tramos_vereda: {
      priorizados: 120,
      con_relevamiento: 14,
      cobertura: '14 de 134 tramos priorizados cuentan con relevamiento',
      fecha_corte: '2026-11-15',
      cautela: 'Anuncio municipal: anuncio ≠ obra (R15)',
    },
  },
};

describe('normalizarInfraestructura (Tablero IM #790 — VIG-013)', () => {
  it('normaliza el dashboard real por secciones', () => {
    const d = normalizarInfraestructura(INFRA);
    expect(d).not.toBeNull();
    expect(d?.nodo_key).toBe('iglesia');
    expect(d?.obras?.total).toBe(4);
    expect(d?.obras?.por_estado).toHaveLength(2);
    expect(d?.obras?.km_ejecucion).toBeNull();
    expect(d?.puntos_criticos?.total).toBe(2);
    expect(d?.pedidos_dpv?.cobertura).toContain('2 de 15');
    expect(d?.kpis?.snapshots[0]?.kpi_key).toBe('obras_viales_total');
  });

  it('paradas nacidas vacías y 404/500 → estados honestos', () => {
    const d = normalizarInfraestructura(INFRA);
    expect(d?.paradas_transporte?.total).toBe(0);
    expect(normalizarInfraestructura({ success: false, error: 'x' })).toBeNull();
    expect(normalizarInfraestructura(null)).toBeNull();
  });
});

describe('normalizarAccesibilidad (NCAP-R5)', () => {
  it('conteos por capa/fuente/categoría + tramos de vereda con cautela', () => {
    const a = normalizarAccesibilidad(ACCES);
    expect(a?.features_por_capa).toHaveLength(2);
    expect(a?.features_por_fuente[0]?.fuente).toBe('osm');
    expect(a?.reportes_por_categoria[0]?.total).toBe(7);
    expect(a?.tramos_vereda?.cobertura).toContain('14 de');
    expect(a?.tramos_vereda?.cautela).toContain('anuncio ≠ obra');
  });

  it('404 sin eco → null honesto', () => {
    expect(normalizarAccesibilidad({ success: false, error: 'nodo inexistente' })).toBeNull();
  });
});
