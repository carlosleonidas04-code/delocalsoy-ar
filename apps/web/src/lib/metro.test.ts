import { describe, expect, it } from 'vitest';
import {
  CONTOS_HONESTOS,
  ESTRUCTURA,
  FENOMENOS,
  LIMITE_DE_ROL,
  NODOS_METRO,
  SIN_INGESTA_DE_SERVIDOR,
} from './metro';

// Épica EXTENSIÓN GEOGRÁFICA #685 — M-METRO v0.1 (#689): el módulo nace
// MOSTRAMENTE vacío de datos; lo que aterriza es estructura + vacíos
// declarados (R15, regla 8 de la épica).

describe('M-METRO v0.1 (épica #685, #689)', () => {
  it('NODOS_METRO: 5 nodos, orden de aparición anti-ranking (sin puntaje)', () => {
    expect(NODOS_METRO.length).toBe(5);
    expect(NODOS_METRO.map((n) => n.nombre)).toEqual(['Capital', 'Rawson', 'Chimbas', 'Rivadavia', 'Santa Lucía']);
  });

  it('FENOMENOS: 5 fenómenos, todos referencia_diseño con fuente null (unverified, R15)', () => {
    expect(FENOMENOS.length).toBe(5);
    for (const f of FENOMENOS) {
      expect(f.estado).toBe('referencia_diseño');
      expect(f.fuente).toBeNull();
    }
  });

  it('ESTRUCTURA CALOR/SUELO/PENDULAR: sin_fuente_ingestada con dependencia declarada', () => {
    expect(ESTRUCTURA.map((e) => e.id)).toEqual(['metro-calor', 'metro-suelo', 'metro-pendular']);
    for (const e of ESTRUCTURA) {
      expect(e.estado).toBe('sin_fuente_ingestada');
      expect(e.dependencia.length).toBeGreaterThan(0);
    }
  });

  it('PENDULAR: k ≥ 5 (ADR-069) y jamás individuos', () => {
    const p = ESTRUCTURA.find((e) => e.id === 'metro-pendular');
    expect(p?.detalle).toContain('k ≥ 5');
    expect(p?.detalle).toContain('jamás individuos');
  });

  it('SUELO: dependencia explícita de UNIDE/Catastro (ECO-5)', () => {
    const s = ESTRUCTURA.find((e) => e.id === 'metro-suelo');
    expect(s?.dependencia).toContain('Catastro');
  });

  it('CONTOS_HONESTOS: la única cifra hoy es IT-R4; null ≠ 0', () => {
    expect(CONTOS_HONESTOS).toContain('IT-R4');
    expect(CONTOS_HONESTOS).toContain('null ≠ 0');
  });

  it('declaraciones del módulo: sin servidor y límite de rol', () => {
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('no lee ni escribe al servidor');
    expect(LIMITE_DE_ROL).toContain('no planifica el territorio urbano');
  });
});
