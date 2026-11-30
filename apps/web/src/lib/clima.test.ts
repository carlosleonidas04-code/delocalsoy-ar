import { describe, expect, it } from 'vitest';
import {
  BANCO_AGUA,
  FASE_ENSO_ACTUAL,
  MODO_VERANO,
  PROTOCOLOS_ENLAZADOS,
  SIN_INGESTA_DE_SERVIDOR,
  VENTANA_VIGILANCIA,
} from './clima';

// Épica EXTENSIÓN GEOGRÁFICA #685 — M-CLIMA v0.1 (#686): la lib es fuente
// única de verdad, sin servidor. R15: los vacíos se declaran (null ≠ 0) y
// toda afirmación lleva fuente y fecha; «la plataforma no es sirena».

describe('M-CLIMA v0.1 (épica #685, #686)', () => {
  it('FASE_ENSO: la fase lleva fuente verificada, con enlace y fecha', () => {
    expect(FASE_ENSO_ACTUAL.fase).toContain('El Niño');
    expect(FASE_ENSO_ACTUAL.fuente.estado).toBe('verificada');
    expect(FASE_ENSO_ACTUAL.fuente.enlace).toMatch(/^https:\/\/icaa\.gov\.ar\//);
    expect(FASE_ENSO_ACTUAL.fuente.fecha).toBe('2026-11-05');
  });

  it('FASE_ENSO: la probabilidad es de PERMANENCIA en fase (formulación literal del boletín)', () => {
    expect(FASE_ENSO_ACTUAL.probabilidad_permanencia).toBe('100%');
    expect(FASE_ENSO_ACTUAL.traduccion).toContain('probabilidad de permanencia');
    expect(FASE_ENSO_ACTUAL.traduccion).toContain('no un pronóstico de lluvia');
  });

  it('FASE_ENSO: la vigencia caduca al fin del trimestre N-D-E y es posterior a la fuente', () => {
    expect(FASE_ENSO_ACTUAL.caduca_el).toBe('2027-01-31');
    expect(FASE_ENSO_ACTUAL.caduca_el > FASE_ENSO_ACTUAL.fuente.fecha).toBe(true);
  });

  it('VENTANA_VIGILANCIA: fechas declaradas con fuente verificada, cautela de secundaria y caducidad', () => {
    expect(VENTANA_VIGILANCIA.fechas_atencion).toEqual(['2026-11-29', '2026-12-01']);
    expect(VENTANA_VIGILANCIA.fuente.estado).toBe('verificada');
    expect(VENTANA_VIGILANCIA.cautela).toContain('fuente secundaria');
    expect(VENTANA_VIGILANCIA.caduca_el).toBe('2026-12-02');
  });

  it('BANCO_AGUA: los vacíos son null ≠ 0 con motivo declarado (R15)', () => {
    expect(BANCO_AGUA.length).toBeGreaterThan(0);
    for (const d of BANCO_AGUA) {
      expect(d.valor).toBeNull();
      expect(d.vacio).toBe('sin_fuente_ingestada');
      expect(d.fuente).toBeNull();
    }
  });

  it('PROTOCOLOS: enlazar no copiar; sin enlace declarado → unverified (R15)', () => {
    expect(PROTOCOLOS_ENLAZADOS.regla).toContain('no es sirena');
    for (const e of PROTOCOLOS_ENLAZADOS.enlaces) {
      if (e.enlace === null) {
        expect(e.estado).toBe('unverified');
      } else {
        expect(e.enlace).toMatch(/^https:\/\//);
        expect(e.estado).toBe('verificada');
      }
    }
  });

  it('MODO_VERANO: declara temporada fuera de plataforma y jamás avisa', () => {
    expect(MODO_VERANO.estado).toBe('fuera_de_plataforma_temporada_2026');
    expect(MODO_VERANO.texto).toContain('#697');
    expect(MODO_VERANO.destino).toBe('#reportar');
    expect(MODO_VERANO.no_es_sirena).toContain('no es sirena');
  });

  it('v0.1 sin ingesta de servidor (declaración del módulo)', () => {
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('no lee ni escribe al servidor');
  });
});
