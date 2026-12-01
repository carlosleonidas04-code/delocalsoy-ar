import { describe, expect, it } from 'vitest';
import {
  CAUSA_ANTROPICA,
  ESCUELA_ZONDA,
  LIMITE_DE_ROL,
  NODOS_ZONDA,
  SIN_INGESTA_DE_SERVIDOR,
  VIGILANCIA_ZONDA,
} from './zonda';

// Épica EXTENSIÓN GEOGRÁFICA #685 — M-ZONDA v0.1 (#690): la lib es fuente
// única de verdad, sin servidor. R15: los vacíos se declaran (null ≠ 0) y
// toda afirmación lleva fuente y fecha; «la plataforma no es sirena».

describe('M-ZONDA v0.1 (épica #685, #690)', () => {
  it('NODOS_ZONDA: 9 afectados + 2 generadoras, roles jamás mezclados', () => {
    expect(NODOS_ZONDA.length).toBe(10);
    const generadoras = NODOS_ZONDA.filter((n) => n.rol === 'generadora');
    expect(generadoras.map((n) => n.key).sort()).toEqual(['calingasta', 'iglesia']);
    expect(generadoras.length).toBe(2);
  });

  it('NODOS_ZONDA: anti-ranking — sin daños inventados (null ≠ 0, R15)', () => {
    for (const n of NODOS_ZONDA) {
      expect(n.danos_ingestados).toBeNull();
    }
    // Sin campo orden ni puntaje en los nodos (anti-ranking estructural).
    for (const n of NODOS_ZONDA) {
      expect(Object.keys(n).some((k) => k === 'orden' || k === 'puntaje')).toBe(false);
    }
  });

  it('VIGILANCIA: todo evento sin URL de fuente primaria queda unverified (R15)', () => {
    expect(VIGILANCIA_ZONDA.length).toBe(4);
    for (const e of VIGILANCIA_ZONDA) {
      expect(e.estado).toBe('unverified');
      if (e.fuente) expect(e.fuente.enlace).toBeNull();
    }
  });

  it('VIGILANCIA: la alerta SMN lleva fecha declarada y detalle con la cautela', () => {
    const alerta = VIGILANCIA_ZONDA[0];
    expect(alerta.fecha).toBe('2026-11-03');
    expect(alerta.detalle).toContain('R15');
  });

  it('CAUSA_ANTROPICA: caso docente sin expediente ingerido y jamás señala personas', () => {
    expect(CAUSA_ANTROPICA.expediente).toBeNull();
    expect(CAUSA_ANTROPICA.vacio).toBe('sin_fuente_ingestada');
    expect(CAUSA_ANTROPICA.regla_personas).toContain('jamás señala personas');
  });

  it('ESCUELA_ZONDA (DLUI-569): sin documento ingerido → fuente null (R15)', () => {
    expect(ESCUELA_ZONDA.fuente).toBeNull();
    expect(ESCUELA_ZONDA.vacio).toBe('sin_fuente_ingestada');
    expect(ESCUELA_ZONDA.texto).toContain('DLUI-569');
  });

  it('LIMITE_DE_ROL: la plataforma no es sirena (LIC-08)', () => {
    expect(LIMITE_DE_ROL).toContain('no es sirena');
    expect(LIMITE_DE_ROL).toContain('jamás emite avisos propios');
  });

  it('v0.1 sin ingesta de servidor (declaración del módulo)', () => {
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('no lee ni escribe al servidor');
  });
});
