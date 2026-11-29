import { describe, expect, it } from 'vitest';
import {
  ActivoVisibilidadSchema,
  ClasificacionSensibilidadSchema,
  COMPUERTAS_VIGENTES,
  DEFINICIONES_NIVEL,
  nivelDesdeEstadoPatrimonio,
  nivelDesdeVisibilidadActivo,
  NivelSensibilidadSchema,
  PatrimonioSensibleStatusSchema,
  RegistroSensibilidadSchema,
  REGISTRO_SENSIBILIDAD_VACIO,
} from '@delocalsoy/contracts';

// OBJE-CAMPUS RFC-025 (#592, épica #531): Gobernanza de Datos y Auditoría —
// slice v0.1: clasificación transversal de sensibilidad (contracts-only,
// MODELO sin rutas). Sin base de datos: no hay tablas nuevas — suite pura de
// contratos. R15: el registro nace VACÍO; declarar la estructura NO es
// simular datos.

describe('contratos de sensibilidad (RFC-025, #592)', () => {
  it('el nivel transversal es un enum cerrado de 4 valores (R15)', () => {
    expect(NivelSensibilidadSchema.options).toEqual(['publica', 'generalizada', 'restringida', 'sensible']);
    expect(NivelSensibilidadSchema.safeParse('mundial').success).toBe(false);
  });

  it('cada nivel declara la compuerta vigente que lo respalda (sin compuerta no hay nivel)', () => {
    expect(DEFINICIONES_NIVEL).toHaveLength(4);
    const niveles = DEFINICIONES_NIVEL.map((d) => d.nivel).sort();
    expect(niveles).toEqual(['generalizada', 'publica', 'restringida', 'sensible']);
    for (const d of DEFINICIONES_NIVEL) {
      expect(d.definicion.length).toBeGreaterThan(20);
      expect(d.compuerta.length).toBeGreaterThan(3);
      expect(d.compuerta).toMatch(/ADR-\d+/);
    }
  });

  it('la matriz de compuertas vive en orden fijo de declaración, sin orden ni puntaje (anti-ranking R5/ADR-036)', () => {
    expect(COMPUERTAS_VIGENTES.map((c) => c.regla)).toEqual([
      'anti_pii_ingesta',
      'restricted_sin_eco',
      'sellos_sin_pii',
      'k_anonimato_lectura',
      'salud_prohibida',
      'atlas_solo_lectura',
    ]);
    for (const c of COMPUERTAS_VIGENTES) {
      expect(Object.keys(c)).not.toContain('orden');
      expect(Object.keys(c)).not.toContain('puntaje');
      expect(NivelSensibilidadSchema.safeParse(c.resguarda).success).toBe(true);
      expect(c.ancla.length).toBeGreaterThan(3);
      expect(c.alcance.length).toBeGreaterThan(20);
    }
  });

  it('la clasificación exige objetivo, nivel, justificación y fuente (VIG-000); fecha sin dato = null (R15)', () => {
    const base = {
      objetivo: 'capa:amenaza-sismica',
      nivel: 'restringida',
      justificacion: 'Geometría del relevamiento comunitario bajo custodia (ADR-036).',
      fuente: 'ADR-036; decisión DH 2026-10-14',
      fecha_revision: null,
    };
    expect(ClasificacionSensibilidadSchema.safeParse(base).success).toBe(true);
    expect(ClasificacionSensibilidadSchema.safeParse({ ...base, justificacion: "corta" }).success).toBe(false);
    expect(ClasificacionSensibilidadSchema.safeParse({ ...base, fuente: "" }).success).toBe(false);
    expect(ClasificacionSensibilidadSchema.safeParse({ ...base, nivel: "oculta" }).success).toBe(false);
    expect(ClasificacionSensibilidadSchema.safeParse({ ...base, fecha_revision: "2026-11-29" }).success).toBe(true);
    expect(ClasificacionSensibilidadSchema.safeParse({ ...base, fecha_revision: "pronto" }).success).toBe(false);
  });

  it('los mapeos de los vocabularios existentes no inventan niveles (validados contra los enums REALES del paquete)', () => {
    for (const v of ActivoVisibilidadSchema.options) {
      expect(NivelSensibilidadSchema.safeParse(nivelDesdeVisibilidadActivo(v)).success).toBe(true);
    }
    expect(nivelDesdeVisibilidadActivo('restricted')).toBe('restringida');
    for (const s of PatrimonioSensibleStatusSchema.options) {
      expect(NivelSensibilidadSchema.safeParse(nivelDesdeEstadoPatrimonio(s)).success).toBe(true);
    }
    expect(nivelDesdeEstadoPatrimonio('relevado_restringido')).toBe('restringida');
  });

  it('el registro transversal nace VACÍO y honesto (R15: null ≠ 0, sin seed simulada)', () => {
    expect(REGISTRO_SENSIBILIDAD_VACIO.clasificaciones).toHaveLength(0);
    expect(RegistroSensibilidadSchema.safeParse(REGISTRO_SENSIBILIDAD_VACIO).success).toBe(true);
  });
});