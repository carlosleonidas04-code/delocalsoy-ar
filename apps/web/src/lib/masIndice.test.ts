import { describe, expect, it } from 'vitest';
import * as M from './masIndice';

const JERGA = /\b(a[1-4]|api|http|jwt|token|endpoint|artefactos?|dashboard|widget|toggle|backend)\b|A1–A4/i;

describe('índice de Más', () => {
  it('cada entrada tiene destino único y textos', () => {
    const ids = M.ENTRADAS_MAS.map((e) => e.destinoId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of M.ENTRADAS_MAS) {
      expect(e.destinoId).toMatch(/^[a-z0-9-]+$/);
      expect(e.titulo.length).toBeGreaterThan(2);
      expect(e.descripcion.length).toBeGreaterThan(5);
    }
  });
  it('los títulos no se repiten (sin ranking ni duplicados)', () => {
    const t = M.ENTRADAS_MAS.map((e) => e.titulo);
    expect(new Set(t).size).toBe(t.length);
  });
  it('lenguaje de vecino: sin siglas ni jerga', () => {
    for (const e of M.ENTRADAS_MAS) {
      expect(e.titulo).not.toMatch(JERGA);
      expect(e.descripcion).not.toMatch(JERGA);
    }
    for (const t of [
      M.TITULO_INDICE_MAS, M.NOTA_INDICE_MAS, M.MENSAJE_SECCION_NO_DISPONIBLE,
      M.TITULO_HERRAMIENTAS_POR_ROL, M.ETIQUETA_HERRAMIENTAS_POR_ROL,
    ]) {
      expect(t).not.toMatch(JERGA);
    }
  });
});
