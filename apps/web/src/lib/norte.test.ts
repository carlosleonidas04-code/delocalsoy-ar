import { describe, expect, it } from 'vitest';
import {
  CADENAS,
  LIMITE_DE_ROL,
  NODOS_NORTE,
  SISMO,
  SIN_INGESTA_DE_SERVIDOR,
  SUELO_SAL,
  VIA,
} from './norte';

// Épica EXTENSIÓN GEOGRÁFICA #685 — M-NORTE v0.1 (#694): la lib es fuente
// única de verdad, sin servidor. R15: los vacíos se declaran (null ≠ 0);
// jamás cartografía de memoria ni habilitaciones anticipadas.

describe('M-NORTE v0.1 (épica #685, #694)', () => {
  it('NODOS_NORTE: 5 nodos en orden de aparición, anti-ranking', () => {
    expect(NODOS_NORTE.map((n) => n.nombre)).toEqual(
      ['Albardón', 'Angaco', 'San Martín', '9 de Julio', 'Caucete']
    );
    for (const n of NODOS_NORTE) {
      expect(n.datos_ingestados).toBeNull();
      expect(Object.keys(n).some((k) => k === 'orden' || k === 'puntaje')).toBe(false);
    }
  });

  it('CADENAS: la lección del ajo queda verificada con fuente y URL (ingesta)', () => {
    expect(CADENAS.ha_antes).toContain('verificada');
    expect(CADENAS.ha_despues).toContain('verificada');
    expect(CADENAS.estado_evidencia).toBe('verificada');
    expect(CADENAS.fuente?.enlace).toMatch(/^https:\/\/www\.canal13sanjuan\.com\//);
    expect(CADENAS.observatorios).toBeNull();
  });

  it('SUELO_SAL: sin cartografía oficial → vacío declarado, jamás mapa de memoria', () => {
    expect(SUELO_SAL.cartografia).toBe('sin_fuente_ingestada');
    expect(SUELO_SAL.texto).toContain('NO dibuja mapas de memoria');
    expect(SUELO_SAL.fuente).toBeNull();
  });

  it('SISMO: 2 eventos de memoria, registros comunitarios null (patrón LIC-07)', () => {
    expect(SISMO.eventos.map((e) => e.fecha)).toEqual(['1944', '1977']);
    expect(SISMO.eventos[1].nota).toContain('licuefacción');
    expect(SISMO.registros_comunitarios).toBeNull();
    expect(SISMO.patron).toBe('LIC-07');
    expect(SISMO.vacio).toBe('sin_fuente_ingestada');
  });

  it('VIA: anclas 2026 — RN 20 y CAF verificadas con enlace', () => {
    expect(VIA.length).toBe(3);
    expect(VIA[0].estado_evidencia).toBe('verificada');
    expect(VIA[0].fuente?.enlace).toMatch(/^https:\/\/elsoldesanjuan\.com\.ar\//);
    expect(VIA[1].estado_evidencia).toBe('verificada');
    expect(VIA[1].fuente?.enlace).toMatch(/^https:\/\/www\.diariodecuyo\.com\.ar\//);
    expect(VIA[2].estado_evidencia).toBe('verificada');
    expect(VIA[2].fuente?.enlace).toMatch(/^https:\/\/www\.losandes\.com\.ar\//);
    expect(VIA[2].alcance).toContain('160 M');
  });

  it('VIA: ninguna obra anticipa habilitación (regla declarada)', () => {
    for (const o of VIA) expect(o.regla).toContain('jamás se anticipa habilitación');
  });

  it('LIMITE_DE_ROL: la plataforma no es sirena', () => {
    expect(LIMITE_DE_ROL).toContain('no es sirena');
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('no lee ni escribe al servidor');
  });
});
