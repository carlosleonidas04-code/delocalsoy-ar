import { describe, expect, it } from 'vitest';
import {
  COBERTURA_NIVELES_SIN_INGESTA,
  FUNCIONES_SOCIALES,
  LIMITE_DE_ROL,
  NIVELES_SERVICIOS,
  OBJETIVOS_CRUZADOS,
  PALANCAS_ACCESO,
  PIE_FUENTE_MODULO,
  REGLA_ANTI_RANKING,
  REGLA_DECLARACION,
  REGLA_ISOCRONAS,
  REGLA_USO_FUENTE,
  SIN_INGESTA_DE_SERVIDOR,
  type EstadoEstructuraHqsl,
} from './hqsl';

// HQSL-R1 (épica #809) — la lib es fuente única de verdad, sin servidor.
// R15: los vacíos se declaran (null ≠ 0). Anti-ranking estructural: sin
// orden, puntaje ni comparación en ningún campo. Decisión DH: solo
// inspiración de diseño (patrón IICA): formulación propia, sin citas
// literales.

const ESTRUCTURAS_ESTADO = [
  FUNCIONES_SOCIALES,
  OBJETIVOS_CRUZADOS,
  NIVELES_SERVICIOS,
  PALANCAS_ACCESO,
] as const;

const CAMPOS_PROHIBIDOS = ['orden', 'puntaje', 'ranking', 'deseabilidad', 'score'];

describe('HQSL-R1 módulo M-HQSL (épica #809)', () => {
  it('estructuras completas: 6 funciones sociales, 3 objetivos cruzados, 3 niveles de servicios, 3 palancas', () => {
    expect(FUNCIONES_SOCIALES.length).toBe(6);
    expect(OBJETIVOS_CRUZADOS.length).toBe(3);
    expect(NIVELES_SERVICIOS.length).toBe(3);
    expect(PALANCAS_ACCESO.length).toBe(3);
  });

  it('las 6 funciones sociales son las del diseño ratificado, con subcategorías y fundamento', () => {
    const claves = FUNCIONES_SOCIALES.map((f) => f.clave);
    expect(claves).toEqual([
      'habitar',
      'trabajar',
      'abastecerse',
      'cuidarse',
      'aprender',
      'disfrutar',
    ]);
    for (const f of FUNCIONES_SOCIALES) {
      expect(f.subcategorias.length).toBeGreaterThanOrEqual(3);
      expect(f.fundamento.length).toBeGreaterThan(20);
      expect(f.rotulo.length).toBeGreaterThan(2);
    }
  });

  it('REGLA_DECLARACION: toda entrada lleva estado válido y fundamento', () => {
    const validos = ['referencia_teorica', 'sin_ingesta'];
    for (const estructura of ESTRUCTURAS_ESTADO) {
      for (const entrada of estructura) {
        expect(validos).toContain((entrada as EstadoEstructuraHqsl).estado);
      }
    }
    for (const n of NIVELES_SERVICIOS) {
      expect(n.umbralPerfil.length).toBeGreaterThan(20);
      expect(n.correlatoPlataforma.length).toBeGreaterThan(10);
    }
    expect(REGLA_DECLARACION).toContain('null ≠ 0');
  });

  it('anti-ranking estructural: sin campos orden, puntaje, ranking ni deseabilidad', () => {
    for (const estructura of ESTRUCTURAS_ESTADO) {
      for (const entrada of estructura) {
        const claves = Object.keys(entrada).map((k) => k.toLowerCase());
        for (const prohibido of CAMPOS_PROHIBIDOS) {
          expect(claves.some((k) => k.includes(prohibido))).toBe(false);
        }
      }
    }
    expect(REGLA_ANTI_RANKING.toLowerCase()).toContain('ordena, puntúa ni clasifica');
  });

  it('REGLA_ISOCRONAS: jamás distancia teórica como accesibilidad real', () => {
    expect(REGLA_ISOCRONAS).toContain('hipótesis de tiempo de recorrido');
    expect(REGLA_ISOCRONAS).toContain('jamás');
    for (const n of NIVELES_SERVICIOS) {
      expect(n.umbralPerfil.toLowerCase()).not.toContain('en línea recta');
    }
  });

  it('sin ingesta: la cobertura de nodos nace vacía declarada y sin valores calculados', () => {
    expect(COBERTURA_NIVELES_SIN_INGESTA).toContain('sin_ingesta');
    expect(COBERTURA_NIVELES_SIN_INGESTA).toContain('no es un cero');
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('compuerta');
  });

  it('uso de la fuente: formulación propia, sin citas literales (decisión DH, patrón IICA)', () => {
    expect(REGLA_USO_FUENTE).toContain('formulación propia');
    expect(REGLA_USO_FUENTE).toContain('patrón IICA');
    expect(PIE_FUENTE_MODULO).toContain('sin citas literales');
    // Gate de no-citas literales: ningún texto visible usa comillas de cita
    // tipográficas en los rótulos y fundamentos.
    const textos: string[] = [];
    for (const estructura of ESTRUCTURAS_ESTADO) {
      for (const entrada of estructura) {
        textos.push(entrada.rotulo ?? '', entrada.fundamento ?? '');
      }
    }
    for (const t of textos) {
      expect(t.includes('«')).toBe(false);
      expect(t.includes('»')).toBe(false);
    }
  });

  it('límite de rol: no ordena, no puntúa, no reemplaza instrumentos oficiales', () => {
    expect(LIMITE_DE_ROL).toContain('puntúa ni compara');
    expect(LIMITE_DE_ROL).toContain('null ≠ 0');
  });
});
