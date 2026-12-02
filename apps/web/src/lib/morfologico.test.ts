import { describe, expect, it } from 'vitest';
import {
  DIMENSIONES,
  ESPACIO_BRUTO,
  LIMITE_DE_ROL,
  REGLA_EPISTEMICA,
  SIN_INGESTA_DE_SERVIDOR,
} from './morfologico';

// LIC-05 #735 — MORF-R1: la lib es fuente única de verdad, sin servidor.
// R15: los vacíos se declaran (null ≠ 0). Anti-ranking configuracional
// estructural: sin orden, puntaje ni deseabilidad en ningún campo.

describe('MORF-R1 campo morfológico (issue #735)', () => {
  it('12 dimensiones: 10 base + 2 nutrientes, sin más', () => {
    expect(DIMENSIONES.length).toBe(12);
    expect(DIMENSIONES.filter((d) => d.tipo === 'base').length).toBe(10);
    expect(DIMENSIONES.filter((d) => d.tipo === 'nutriente').length).toBe(2);
  });

  it('nutrientes: D11 y D12 con nutre apuntando a dimensiones existentes', () => {
    const claves = new Set(DIMENSIONES.map((d) => d.key));
    const nutrientes = DIMENSIONES.filter((d) => d.tipo === 'nutriente');
    expect(nutrientes.map((d) => d.key).sort()).toEqual(['D11', 'D12']);
    for (const d of nutrientes) {
      expect(d.nutre.length).toBeGreaterThan(0);
      for (const k of d.nutre) {
        expect(claves.has(k)).toBe(true);
      }
    }
    for (const d of DIMENSIONES.filter((x) => x.tipo === 'base')) {
      expect(d.nutre.length).toBe(0);
    }
  });

  it('estados MECE: claves únicos por dimensión, 3 a 5 estados, episteme válido', () => {
    for (const d of DIMENSIONES) {
      const keys = d.estados.map((e) => e.key);
      expect(new Set(keys).size).toBe(keys.length);
      expect(d.estados.length).toBeGreaterThanOrEqual(3);
      expect(d.estados.length).toBeLessThanOrEqual(5);
      for (const e of d.estados) {
        expect(['evidenciado', 'hipotesis', 'vacio_declarado']).toContain(e.episteme);
      }
    }
  });

  it('solo los estados no configurables llevan vacío declarado (R15)', () => {
    for (const d of DIMENSIONES) {
      for (const e of d.estados) {
        if (e.configurable === false) {
          expect(e.episteme).toBe('vacio_declarado');
        } else {
          expect(e.episteme).not.toBe('vacio_declarado');
        }
      }
    }
    const noConfigurables = DIMENSIONES.flatMap((d) => d.estados).filter(
      (e) => e.configurable === false,
    );
    expect(noConfigurables.length).toBe(1);
  });

  it('espacio bruto computado = 885735 (5 estados D1 por 3 elevado a 11)', () => {
    expect(ESPACIO_BRUTO).toBe(885735);
  });

  it('anti-ranking estructural: sin campos orden, puntaje ni deseabilidad', () => {
    for (const d of DIMENSIONES) {
      expect(Object.keys(d).some((k) => k === 'orden' || k === 'puntaje' || k === 'deseabilidad')).toBe(false);
      for (const e of d.estados) {
        expect(Object.keys(e).some((k) => k === 'orden' || k === 'puntaje')).toBe(false);
      }
    }
    expect(LIMITE_DE_ROL).toContain('Anti-ranking');
  });

  it('reglas declaradas con contenido: sin servidor, epistémica y límite de rol', () => {
    expect(SIN_INGESTA_DE_SERVIDOR.length).toBeGreaterThan(20);
    expect(REGLA_EPISTEMICA).toContain('vacío declarado');
    expect(LIMITE_DE_ROL.length).toBeGreaterThan(20);
  });

  it('D1 conserva el estado evidenciado del régimen de exceso', () => {
    const d1 = DIMENSIONES.find((d) => d.key === 'D1');
    expect(d1).toBeDefined();
    const exceso = d1?.estados.find((e) => e.key === 'agua-exceso');
    expect(exceso?.episteme).toBe('evidenciado');
    expect(d1?.estados.length).toBe(5);
  });
});
