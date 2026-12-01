import { describe, expect, it } from 'vitest';
import {
  CADENAS,
  LIMITE_DE_ROL,
  NODOS_SUR,
  PARQUES_INDUSTRIALES,
  PENDULAR,
  SIERRA_CHICA,
  SIN_INGESTA_DE_SERVIDOR,
} from './sur';

// Épica EXTENSIÓN GEOGRÁFICA #685 — M-SUR v0.1 (#695): la lib es fuente
// única de verdad, sin servidor. R15: los vacíos se declaran (null ≠ 0);
// regla ESS M2: el precio y la producción los declara quien produce.

describe('M-SUR v0.1 (épica #685, #695)', () => {
  it('NODOS_SUR: 5 nodos en orden de aparición, anti-ranking', () => {
    expect(NODOS_SUR.map((n) => n.nombre)).toEqual(
      ['Pocito', 'Sarmiento', '25 de Mayo', 'Ullum', 'Zonda']
    );
    for (const n of NODOS_SUR) {
      expect(n.datos_ingestados).toBeNull();
      expect(Object.keys(n).some((k) => k === 'orden' || k === 'puntaje')).toBe(false);
    }
  });

  it('CADENAS (DLUI-598): sin estados de campaña ingeridos → null; regla ESS M2 declarada', () => {
    expect(CADENAS.estados_campana).toBeNull();
    expect(CADENAS.vacio).toBe('sin_fuente_ingestada');
    expect(CADENAS.regla_produccion).toContain('quien produce');
    expect(CADENAS.cultivos.length).toBe(4);
    expect(CADENAS.cultivos).toContain('melón (IG Media Agua)');
  });

  it('PENDULAR: sin matriz ingerida → null, jamás números de memoria', () => {
    expect(PENDULAR.matriz_ingerida).toBeNull();
    expect(PENDULAR.texto).toContain('no publica números');
    expect(PENDULAR.vacio).toBe('sin_fuente_ingestada');
  });

  it('SIERRA_CHICA: 3 eventos unverified y compartición con M-ALUVIÓN sin duplicar', () => {
    expect(SIERRA_CHICA.eventos.map((e) => e.fecha)).toEqual(['2013', '2025', '2026']);
    for (const e of SIERRA_CHICA.eventos) {
      expect(e.fuente).toBeNull();
      expect(e.estado_evidencia).toBe('unverified');
    }
    expect(SIERRA_CHICA.alimentación).toContain('M-ALUVIÓN');
  });

  it('PARQUES_INDUSTRIALES: declarado sin fuente → unverified (R15)', () => {
    expect(PARQUES_INDUSTRIALES.declarado).toContain('4 operativos');
    expect(PARQUES_INDUSTRIALES.declarado).toContain('unverified');
    expect(PARQUES_INDUSTRIALES.fuente).toBeNull();
  });

  it('LIMITE_DE_ROL: igual que M-METRO — quien produce declara precio y producción', () => {
    expect(LIMITE_DE_ROL).toContain('quien produce');
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('no lee ni escribe al servidor');
  });
});
