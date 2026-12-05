import { describe, expect, it } from 'vitest';
import { ANCLAS_IT_METRO } from './metro';
import { ANCLAS_IT_ANDES } from './andes';
import { ANCLAS_IT_SUR } from './sur';
import {
  ASPECTOS_HIPOTESIS_GENERAL,
  CAMPO_TIPO_CARTOGRAFICO_CAPAS,
  CAMPOS_LUGAR_NODO,
  FASES_EIDT_MODULOS,
  CRUCE_M_RURAL_PENDIENTE,
  REGLA_ANCLAS_IT,
  REGLA_CAMPOS_LUGAR_NODO,
  REGLA_EIDT,
  CONCEPTOS_OIDTE,
  CONCEPTOS_STLOCUS,
  CRITERIOS_SKYPA,
  EJES_INTI,
  FASES,
  LIMITE_DE_ROL,
  MICRO_TRANSFORMACIONES,
  MOMENTOS_CARTOGRAFICOS,
  REGLA_DECLARACION,
  REGLA_MICRO_TRANSFORMACION,
  REGLA_NO_FUSION_ESTADOS,
  REGLA_TEST_EFICACIA,
  REGLA_USO_FUENTE,
  RANGOS_REGISTRO_STLOCUS,
  TIPOS_CARTOGRAFIA_PORTULANO,
  TIPOS_TERRITORIO,
  TRIANGULACIONES,
} from './it';

// MIT-R1 (épica #757) — la lib es fuente única de verdad, sin servidor.
// R15: los vacíos se declaran (null ≠ 0). Anti-ranking estructural: sin
// orden, puntaje ni comparación en ningún campo. Decisión DH: solo
// inspiración de diseño (patrón IICA): formulación propia, sin citas
// literales.

const ESTRUCTURAS_ESTADO = [
  TRIANGULACIONES,
  CRITERIOS_SKYPA,
  EJES_INTI,
] as const;

describe('MIT-R1 módulo M-IT (épica #757)', () => {
  it('estructuras completas: 5 triangulaciones, 5 fases, 8 criterios, 7 territorios, 7 conceptos de lugar, 4 tipos de mapa, 8 conceptos de observatorio, 6 ejes, 5 micro-transformaciones', () => {
    expect(TRIANGULACIONES.length).toBe(5);
    expect(FASES.length).toBe(5);
    expect(CRITERIOS_SKYPA.length).toBe(8);
    expect(TIPOS_TERRITORIO.length).toBe(7);
    expect(CONCEPTOS_STLOCUS.length).toBe(7);
    expect(TIPOS_CARTOGRAFIA_PORTULANO.length).toBe(4);
    expect(CONCEPTOS_OIDTE.length).toBe(8);
    expect(EJES_INTI.length).toBe(6);
    expect(MICRO_TRANSFORMACIONES.length).toBe(5);
  });

  it('REGLA_DECLARACION: toda entrada con estado lleva fundamento y estado válido', () => {
    for (const estructura of ESTRUCTURAS_ESTADO) {
      for (const entrada of estructura) {
        expect('estado' in entrada).toBe(true);
        expect(['referencia_teorica', 'sin_ingesta', 'sin_fuente_ingestada']).toContain(
          (entrada as { estado: string }).estado,
        );
      }
    }
    for (const t of TRIANGULACIONES) {
      expect(t.fundamento.length).toBeGreaterThan(20);
    }
    expect(REGLA_DECLARACION).toContain('null ≠ 0');
    for (const t of TIPOS_TERRITORIO) {
      expect(['referencia_teorica', 'sin_ingesta', 'sin_fuente_ingestada']).toContain(t.estadoCorrelato);
    }
  });

  it('anti-ranking estructural: sin campos orden, puntaje, ranking ni deseabilidad', () => {
    const prohibidos = ['orden', 'puntaje', 'ranking', 'deseabilidad'];
    for (const estructura of ESTRUCTURAS_ESTADO) {
      for (const entrada of estructura) {
        expect(Object.keys(entrada).some((k) => prohibidos.includes(k))).toBe(false);
      }
    }
    for (const f of FASES) {
      expect(Object.keys(f).some((k) => prohibidos.includes(k))).toBe(false);
    }
    expect(LIMITE_DE_ROL).toContain('anti-ranking');
  });

  it('eje género declarado sin fuente ingestada (R15: no es un cero)', () => {
    const genero = EJES_INTI.find((e) => e.key === 'eje-genero');
    expect(genero).toBeDefined();
    expect(genero?.estado).toBe('sin_fuente_ingestada');
    const otros = EJES_INTI.filter((e) => e.key !== 'eje-genero');
    for (const e of otros) {
      expect(e.estado).toBe('referencia_teorica');
    }
  });

  it('tipo inteligente de territorio: sin fuente ingestada, jamás calculado', () => {
    const inteligente = TIPOS_TERRITORIO.find((t) => t.key === 'ter-inteligente');
    expect(inteligente).toBeDefined();
    expect(inteligente?.estadoCorrelato).toBe('sin_fuente_ingestada');
    const conCorrelatoSinDato = TIPOS_TERRITORIO.filter((t) => t.estadoCorrelato === 'sin_ingesta');
    expect(conCorrelatoSinDato.length).toBe(6);
  });

  it('cada tipo de territorio tiene correlato de plataforma declarado', () => {
    for (const t of TIPOS_TERRITORIO) {
      expect(t.correlatoPlataforma.length).toBeGreaterThan(10);
    }
  });

  it('micro-transformación: la regla epistémica está declarada y es literal', () => {
    expect(REGLA_MICRO_TRANSFORMACION).toContain('la declara quien la vivió');
    expect(REGLA_MICRO_TRANSFORMACION).toContain('jamás la atribuye');
  });

  it('no-fusión de estados: la regla existe y menciona fase_oficial y estado_evidencia', () => {
    expect(REGLA_NO_FUSION_ESTADOS).toContain('fase_oficial');
    expect(REGLA_NO_FUSION_ESTADOS).toContain('estado_evidencia');
    // Ningún objeto del módulo mezcla ambas claves en el mismo campo.
    const todos = [...TRIANGULACIONES, ...CRITERIOS_SKYPA, ...TIPOS_TERRITORIO, ...EJES_INTI] as unknown as Array<Record<string, unknown>>;
    for (const o of todos) {
      expect('fase_oficial_evidencia' in o).toBe(false);
    }
  });

  it('estándar cartográfico: 4 tipos, 3 momentos y test de eficacia declarado', () => {
    expect(MOMENTOS_CARTOGRAFICOS.length).toBe(3);
    expect(RANGOS_REGISTRO_STLOCUS.length).toBe(3);
    expect(RANGOS_REGISTRO_STLOCUS).toContain('importante');
    expect(REGLA_TEST_EFICACIA).toContain('eficacia');
    for (const t of TIPOS_CARTOGRAFIA_PORTULANO) {
      expect(t.criterio.length).toBeGreaterThan(20);
    }
  });

  it('uso de fuente: inspiración de design declarada, sin RAG ni C6 (decisión IICA)', () => {
    expect(REGLA_USO_FUENTE).toContain('inspiración de diseño');
    expect(REGLA_USO_FUENTE).toContain('sin citas literales');
    expect(ASPECTOS_HIPOTESIS_GENERAL.length).toBe(4);
  });
});

describe('MIT-R2 protocolo Portulano (issue #759)', () => {
  it('el campo tipo_cartografico queda declarado con sus 4 valores y nace vacío declarado (R15)', () => {
    expect(CAMPO_TIPO_CARTOGRAFICO_CAPAS.campo).toBe('tipo_cartografico');
    expect(CAMPO_TIPO_CARTOGRAFICO_CAPAS.valores).toEqual(
      TIPOS_CARTOGRAFIA_PORTULANO.map((t) => t.nombre),
    );
    expect(CAMPO_TIPO_CARTOGRAFICO_CAPAS.estadoInicial).toContain('Vacío declarado');
    expect(CAMPO_TIPO_CARTOGRAFICO_CAPAS.estado).toBe('sin_ingesta');
  });
});

describe('MIT-R3 método rector EIDT (issue #760)', () => {
  it('tres fases EIDT con módulos declarados y la regla de secuencia', () => {
    expect(FASES_EIDT_MODULOS.map((f) => f.fase)).toEqual(['Entendimiento', 'Inteligencia', 'Desarrollo']);
    for (const f of FASES_EIDT_MODULOS) {
      expect(f.modulos.length).toBeGreaterThan(0);
      expect(f.descripcion.length).toBeGreaterThan(20);
    }
    expect(REGLA_EIDT).toContain('simultáneos y acumulativos');
    const desarrollo = FASES_EIDT_MODULOS.find((f) => f.fase === 'Desarrollo');
    expect(desarrollo?.modulos.some((m) => m.includes('micro-logro'))).toBe(true);
  });
});

describe('MIT-R4 matriz Stlocus (issue #761)', () => {
  it('7 campos de lugar, uno por concepto, nacidos vacíos declarados (R15)', () => {
    expect(CAMPOS_LUGAR_NODO.length).toBe(CONCEPTOS_STLOCUS.length);
    expect(CAMPOS_LUGAR_NODO.map((c) => c.conceptoStlocus)).toEqual(
      CONCEPTOS_STLOCUS.map((c) => c.nombre),
    );
    expect(REGLA_CAMPOS_LUGAR_NODO).toContain('VACÍOS declarados');
    expect(REGLA_CAMPOS_LUGAR_NODO).toContain('jamás de memoria');
    for (const c of CAMPOS_LUGAR_NODO) {
      expect(c.descripcion.length).toBeGreaterThan(10);
    }
  });
});

describe('MIT-R5 anclas San Juan (issue #762)', () => {
  it('4+1 anclas unverified por cruce de clave, con fuente de capítulo y sin duplicar registros', () => {
    expect(ANCLAS_IT_METRO.length).toBe(2);
    expect(ANCLAS_IT_ANDES.length).toBe(2);
    expect(ANCLAS_IT_SUR.length).toBe(2);
    const todas = [...ANCLAS_IT_METRO, ...ANCLAS_IT_ANDES, ...ANCLAS_IT_SUR];
    for (const a of todas) {
      expect(a.estado_evidencia).toBe('unverified');
      expect(a.fuente_capitulo).toContain('EDULP');
      expect(a.detalle.length).toBeGreaterThan(40);
    }
  });

  it('no-fusión de estados: fase_oficial y estado_evidencia en campos separados', () => {
    const todas = [...ANCLAS_IT_METRO, ...ANCLAS_IT_ANDES, ...ANCLAS_IT_SUR];
    for (const a of todas) {
      expect(Object.keys(a).includes('fase_oficial')).toBe(true);
      expect(Object.keys(a).includes('estado_evidencia')).toBe(true);
      expect('fase_oficial_evidencia' in a).toBe(false);
    }
    const decreto = ANCLAS_IT_METRO.find((a) => a.id === 'metro-ancla-decreto-1719');
    expect(typeof decreto?.fase_oficial).toBe('string');
    expect(decreto?.estado_evidencia).toBe('unverified');
  });

  it('la regla de anclas declara UNSJ-fuera y el cruce pendiente a M-RURAL', () => {
    expect(REGLA_ANCLAS_IT).toContain('UNSJ-fuera');
    expect(REGLA_ANCLAS_IT).toContain('sin duplicar registros');
    expect(CRUCE_M_RURAL_PENDIENTE).toContain('sin aterrizaje en main');
  });
});
