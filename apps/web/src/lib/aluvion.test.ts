import { describe, expect, it } from 'vitest';
import {
  FRENTES_ALUVIONALES,
  LECCIONES,
  REGISTRO_EVENTOS,
  SIN_GEOMETRIA_PUNTUAL,
  SIN_INGESTA_DE_SERVIDOR,
  VIGILANCIA_PRESTADA,
} from './aluvion';

// Épica EXTENSIÓN GEOGRÁFICA #685 — M-ALUVIÓN v0.1 (#687): sin fuente NO
// entra (M-ALUV-INV); orden anti-ranking; geo sensible sin coordenadas;
// R15: los vacíos se declaran.

describe('M-ALUVIÓN v0.1 (épica #685, #687)', () => {
  it('REGISTRO_EVENTOS: todo evento lleva fuente con fecha y territorio (M-ALUV-INV)', () => {
    expect(REGISTRO_EVENTOS.length).toBeGreaterThanOrEqual(5);
    for (const e of REGISTRO_EVENTOS) {
      expect(e.fuente).toBeTruthy();
      expect(e.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(e.territorio.length).toBeGreaterThan(0);
    }
  });

  it('eventos sin fuente primaria enlazada quedan unverified (R15), jamás verificados de memoria', () => {
    for (const e of REGISTRO_EVENTOS) {
      if (e.fuente.enlace === null) expect(e.fuente.estado).toBe('unverified');
    }
  });

  it('FRENTES: orden de aparición anti-ranking, sin puntaje ni ranking', () => {
    expect(FRENTES_ALUVIONALES.length).toBe(5);
    expect(FRENTES_ALUVIONALES.join('|')).not.toMatch(/prioridad|puntaje|ranking/i);
  });

  it('geo sensible: ningún evento expone coordenadas ni geometría puntual', () => {
    expect(SIN_GEOMETRIA_PUNTUAL).toContain('jamás se dibujan como geometría puntual');
    for (const e of REGISTRO_EVENTOS) {
      expect(JSON.stringify(e)).not.toMatch(/lat|lng|coordenada/i);
    }
  });

  it('VIGILANCIA_PRESTADA: la brecha se declara y el módulo no es sirena', () => {
    expect(VIGILANCIA_PRESTADA.estado).toBe('a_verificar');
    expect(VIGILANCIA_PRESTADA.brecha).toContain('vigilancia prestada');
    expect(VIGILANCIA_PRESTADA.no_es_sirena).toContain('no es sirena');
    expect(VIGILANCIA_PRESTADA.cartografia_conos).toBe('sin_fuente_ingestada');
  });

  it('LECCIONES: las lecciones del módulo están declaradas (diseño ratificado)', () => {
    expect(LECCIONES.length).toBe(6);
  });

  it('v0.1 sin ingesta de servidor (declaración del módulo)', () => {
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('no lee ni escribe al servidor');
  });
});
