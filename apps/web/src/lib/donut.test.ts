import { describe, expect, it } from 'vitest';
import {
  BASE_SOCIAL,
  ESPACIO_SEGURO,
  LIMITE_DE_ROL,
  LOS_CUATRO_MARCOS,
  PIE_FUENTE_MODULO,
  REGLA_DECLARACION,
  REGLA_RETRATO,
  REGLA_USO_FUENTE,
  RETRATO_DE_NODO,
  RETRATO_NODO_SIN_INGESTA,
  SIN_INGESTA_DE_SERVIDOR,
  TECHO_ECOLOGICO,
  type EstadoEstructuraDonut,
} from './donut';

// DONUT-R1 (épica #809) — la lib es fuente única de verdad, sin servidor.
// R15: los vacíos se declaran (null ≠ 0). Anti-ranking estructural: sin
// orden, puntaje ni comparación en ningún campo. Decisión DH: solo
// inspiración de diseño (patrón IICA): formulación propia, sin citas
// literales.

const CAMPOS_PROHIBIDOS = ['orden', 'puntaje', 'ranking', 'deseabilidad', 'score'];

describe('DONUT-R1 módulo M-DONUT (épica #809)', () => {
  it('estructuras completas: 4 marcos, 2 conceptos de base y techo, 1 lectura de espacio, 4 campos de retrato', () => {
    expect(LOS_CUATRO_MARCOS.length).toBe(4);
    expect(BASE_SOCIAL.clave).toBe('base_social');
    expect(TECHO_ECOLOGICO.clave).toBe('techo_ecologico');
    expect(ESPACIO_SEGURO.clave).toBe('espacio_seguro');
    expect(RETRATO_DE_NODO.length).toBe(4);
  });

  it('los 4 marcos cubren social/ecológico × local/global, con pregunta y fundamento', () => {
    const claves = LOS_CUATRO_MARCOS.map((m) => m.clave);
    expect(claves).toEqual([
      'social_local',
      'ecologico_local',
      'ecologico_global',
      'social_global',
    ]);
    for (const m of LOS_CUATRO_MARCOS) {
      expect(m.pregunta.length).toBeGreaterThan(20);
      expect(m.fundamento.length).toBeGreaterThan(20);
      expect(m.pregunta.endsWith('?')).toBe(true);
    }
  });

  it('REGLA_DECLARACION: toda entrada lleva estado válido', () => {
    const validos = ['referencia_teorica', 'sin_ingesta'];
    const estructuras = [LOS_CUATRO_MARCOS, RETRATO_DE_NODO, [BASE_SOCIAL, TECHO_ECOLOGICO, ESPACIO_SEGURO]];
    for (const estructura of estructuras) {
      for (const entrada of estructura) {
        expect(validos).toContain((entrada as EstadoEstructuraDonut).estado);
      }
    }
    expect(REGLA_DECLARACION).toContain('null ≠ 0');
  });

  it('el retrato de nodo nace vacío declarado, por marco y sin valores', () => {
    const marcos = LOS_CUATRO_MARCOS.map((m) => m.clave);
    for (const campo of RETRATO_DE_NODO) {
      expect(campo.estado).toBe('sin_ingesta');
      expect(marcos).toContain(campo.marco);
      expect(campo.descripcion.length).toBeGreaterThan(20);
    }
    expect(RETRATO_NODO_SIN_INGESTA).toContain('sin_ingesta');
    expect(RETRATO_NODO_SIN_INGESTA).toContain('no es un cero');
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('compuerta');
  });

  it('anti-ranking estructural: sin campos orden, puntaje, ranking ni deseabilidad', () => {
    const estructuras = [LOS_CUATRO_MARCOS, RETRATO_DE_NODO, [BASE_SOCIAL, TECHO_ECOLOGICO, ESPACIO_SEGURO]];
    for (const estructura of estructuras) {
      for (const entrada of estructura) {
        const claves = Object.keys(entrada).map((k) => k.toLowerCase());
        for (const prohibido of CAMPOS_PROHIBIDOS) {
          expect(claves.some((k) => k.includes(prohibido))).toBe(false);
        }
      }
    }
    expect(ESPACIO_SEGURO.fundamento.toLowerCase()).toContain('jamás la traduce en un puntaje');
  });

  it('uso de la fuente: formulación propia, sin citas literales (decisión DH, patrón IICA)', () => {
    expect(REGLA_USO_FUENTE).toContain('formulación propia');
    expect(REGLA_USO_FUENTE).toContain('patrón IICA');
    expect(PIE_FUENTE_MODULO).toContain('sin citas literales');
    expect(REGLA_RETRATO).toContain('jamás un retrato contra otro');
    // Gate de no-citas literales: ningún texto visible usa comillas de cita
    // tipográficas.
    const textos: string[] = [
      BASE_SOCIAL.rotulo,
      BASE_SOCIAL.fundamento,
      TECHO_ECOLOGICO.rotulo,
      TECHO_ECOLOGICO.fundamento,
      ESPACIO_SEGURO.rotulo,
      ESPACIO_SEGURO.fundamento,
    ];
    for (const m of LOS_CUATRO_MARCOS) textos.push(m.rotulo, m.pregunta, m.fundamento);
    for (const c of RETRATO_DE_NODO) textos.push(c.descripcion);
    for (const t of textos) {
      expect(t.includes('«')).toBe(false);
      expect(t.includes('»')).toBe(false);
    }
  });

  it('límite de rol: no ordena, no puntúa, no reemplaza instrumentos oficiales', () => {
    expect(LIMITE_DE_ROL).toContain('no puntúa ni compara');
    expect(LIMITE_DE_ROL).toContain('anti-ranking');
  });
});
