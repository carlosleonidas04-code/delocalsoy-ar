import { describe, expect, it } from 'vitest';
import {
  CUENCA_JACHAL,
  CUENCA_SAN_JUAN,
  EROGACION_COEM,
  MONITORIO,
  REGLA_GESTION,
  SIN_CARTOGRAFIA_PROPIA,
  SIN_INGESTA_DE_SERVIDOR,
  Z4_ALIMENTA_DOS_CUENCAS,
} from './cuencas';

// Épica EXTENSIÓN GEOGRÁFICA #685 — M-CUENCA v0.1 (#688): estructura por
// diseño con fuente o vacío declarado; caso COEM verificado; anti-ranking;
// sin cartografía propia; «la plataforma no es sirena».

describe('M-CUENCA v0.1 (épica #685, #688)', () => {
  it('CUENCA_SAN_JUAN: orden cabeza → cola, sin puntaje ni ranking', () => {
    expect(CUENCA_SAN_JUAN.length).toBeGreaterThanOrEqual(4);
    expect(CUENCA_SAN_JUAN[0].rol).toBe('cabezal');
    expect(CUENCA_SAN_JUAN[CUENCA_SAN_JUAN.length - 1].rol).toBe('cola');
  });

  it('CUENCA_JACHAL: incluye el Cuesta del Viento en el cabezal y Guanacache como deuda en la cola', () => {
    expect(CUENCA_JACHAL[0].nombre).toContain('Cuesta del Viento');
    expect(CUENCA_JACHAL[CUENCA_JACHAL.length - 1].nombre).toContain('Guanacache');
  });

  it('tramos estructurales: por diseño, con operador declarado solo donde existe (EPSE)', () => {
    for (const t of [...CUENCA_SAN_JUAN, ...CUENCA_JACHAL]) {
      expect(t.estado).toBe('por_diseno');
      expect(t.fuente).toBeNull();
    }
    const embalses = CUENCA_SAN_JUAN.find((t) => t.rol === 'embalse');
    expect(embalses?.operador).toBe('EPSE');
  });

  it('EROGACION_COEM: caso docente con fuente verificada, enlace y cautela de secundaria', () => {
    expect(EROGACION_COEM.fecha).toBe('2026-11-16');
    expect(EROGACION_COEM.fuente.estado).toBe('verificada');
    expect(EROGACION_COEM.fuente.enlace).toMatch(/^https:\/\//);
    expect(EROGACION_COEM.cautela).toContain('fuente secundaria');
  });

  it('MONITORIO: enlazar no copiar; sin enlace → unverified (R15)', () => {
    expect(MONITORIO.regla).toContain('no es sirena');
    for (const e of MONITORIO.enlaces) {
      if (e.enlace === null) expect(e.estado).toBe('unverified');
      else expect(e.enlace).toMatch(/^https:\/\//);
    }
  });

  it('REGLA_GESTION y Z4: reglas declaradas como diseño ratificado, no como dato externo', () => {
    expect(REGLA_GESTION).toContain('diseño ratificado');
    expect(Z4_ALIMENTA_DOS_CUENCAS).toContain('diseño ratificado');
  });

  it('declaraciones del módulo: sin servidor y sin cartografía propia', () => {
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('no lee ni escribe al servidor');
    expect(SIN_CARTOGRAFIA_PROPIA).toContain('jamás de memoria');
  });
});
