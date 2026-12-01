import { describe, expect, it } from 'vitest';
import {
  AGUA_NEGRA,
  LIMITE_DE_ROL,
  MINERIA,
  NODOS_RN150,
  SIN_INGESTA_DE_SERVIDOR,
  TRAZA_RN150,
  TURISMO,
} from './rn150';

// Épica EXTENSIÓN GEOGRÁFICA #685 — M-RN150 v0.1 (#691): la lib es fuente
// única de verdad, sin servidor. R15: los vacíos se declaran (null ≠ 0);
// la conectividad se declara con fuente y fecha, nunca se anticipa.

describe('M-RN150 v0.1 (épica #685, #691)', () => {
  it('NODOS_RN150: 3 nodos en orden de aparición, anti-ranking', () => {
    expect(NODOS_RN150.map((n) => n.nombre)).toEqual(['Valle Fértil', 'Jáchal', 'Iglesia']);
    for (const n of NODOS_RN150) {
      expect(n.datos_ingestados).toBeNull();
      expect(Object.keys(n).some((k) => k === 'orden' || k === 'puntaje')).toBe(false);
    }
  });

  it('TRAZA: el km sin fuente oficial es unverified (R15), jamás verificado de memoria', () => {
    expect(TRAZA_RN150.km_san_juan).toContain('unverified');
    for (const p of TRAZA_RN150.km_parciales) expect(p.km).toContain('unverified');
    expect(TRAZA_RN150.traza_total.fuente.tipo).toBe('secundaria');
    expect(TRAZA_RN150.traza_total.fuente.enlace).toMatch(/^https:\/\//);
  });

  it('AGUA_NEGRA: fase_oficial y estado_evidencia son DOS campos JAMÁS mezclados', () => {
    expect(AGUA_NEGRA.fase_oficial).toBe('pre-ejecución');
    expect(AGUA_NEGRA.condicionalidad).toContain('conditional');
    expect(AGUA_NEGRA.estado_evidencia).toBe('unverified_as_of_2026-10-13');
    expect(AGUA_NEGRA.last_confirmed_not_built).toBe('2024-03');
    // La fase no declara evidencia y la evidencia no declara fase (sin fusión).
    expect(String(AGUA_NEGRA.fase_oficial) + AGUA_NEGRA.condicionalidad).not.toContain('unverified');
    expect(AGUA_NEGRA.estado_evidencia).not.toContain('pre-ejecución');
  });

  it('AGUA_NEGRA: fuente primaria Minergy con URL verificada y formulación literal', () => {
    expect(AGUA_NEGRA.fuente.estado).toBe('verificada');
    expect(AGUA_NEGRA.fuente.tipo).toBe('primaria');
    expect(AGUA_NEGRA.fuente.enlace).toMatch(/^https:\/\/www\.minergy\.ar\//);
    expect(AGUA_NEGRA.formulacion_literal).toContain('todavía está lejos de comenzar');
  });

  it('TURISMO: capacidad unknown jamás estimada; UNESCO con enlace verificada', () => {
    expect(TURISMO.capacidad).toBe('unknown');
    expect(TURISMO.sitio).toContain('966');
    expect(TURISMO.fuente.estado).toBe('verificada');
    expect(TURISMO.fuente.enlace).toMatch(/^https:\/\/whc\.unesco\.org\/en\/list\/966/);
    expect(TURISMO.enlace_operador).toBeNull();
    expect(TURISMO.vacio).toBe('sin_fuente_ingestada');
  });

  it('MINERIA: sin datos ingeridos → null (R15) y sin promoción', () => {
    expect(MINERIA.transito_ingestado).toBeNull();
    expect(MINERIA.estados_obra).toBeNull();
    expect(MINERIA.vacio).toBe('sin_fuente_ingestada');
    expect(MINERIA.regla).toContain('jamás promociona');
  });

  it('LIMITE_DE_ROL: la conectividad se declara, nunca se anticipa', () => {
    expect(LIMITE_DE_ROL).toContain('nunca se anticipa');
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('no lee ni escribe al servidor');
  });
});
