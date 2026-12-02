import { describe, expect, it } from 'vitest';
import {
  BANCO,
  LIMITE_DE_ROL,
  MINERIA,
  NODOS_ANDES,
  PATRIMONIO,
  REGLA_MINERIA,
  SIN_INGESTA_DE_SERVIDOR,
} from './andes';

// Épica EXTENSIÓN GEOGRÁFICA #685 — M-ANDES v0.1 (#692): la lib es fuente
// única de verdad, sin servidor. R15: los vacíos se declaran (null ≠ 0);
// geo sensible máxima, jamás geometría puntual; la plataforma describe,
// jamás certifica ni promueve.

describe('M-ANDES v0.1 (épica #685, #692)', () => {
  it('NODOS_ANDES: 3 nodos con rol altura|borde, sin ranking ni datos inventados', () => {
    expect(NODOS_ANDES.length).toBe(3);
    for (const n of NODOS_ANDES) {
      expect(n.datos_ingestados).toBeNull();
      expect(Object.keys(n).some((k) => k === 'orden' || k === 'puntaje')).toBe(false);
    }
    expect(NODOS_ANDES.filter((n) => n.rol === 'altura').length).toBe(2);
    expect(NODOS_ANDES.filter((n) => n.rol === 'borde').length).toBe(1);
  });

  it('PATRIMONIO: el tramo Angualasto–Colangüil queda not_demonstrated_inca', () => {
    expect(PATRIMONIO.nivel_angualasto_colanguil).toBe('not_demonstrated_inca');
    expect(PATRIMONIO.regla_qhapaq_nan).toContain('not_demonstrated_inca');
    expect(PATRIMONIO.fechados_14c).toBeNull();
    expect(PATRIMONIO.capa_federada).toBe('sin_fuente_ingestada');
  });

  it('MINERIA: 3 proyectos declarados; con URL → verificada, sin URL → unverified (R15)', () => {
    expect(MINERIA.length).toBe(3);
    for (const p of MINERIA) {
      if (p.fuente && p.fuente.enlace !== null) {
        expect(p.estado_evidencia).toBe('verificada');
        expect(p.fuente.enlace).toMatch(/^https:\/\//);
      } else {
        expect(p.estado_evidencia).toBe('unverified');
      }
      expect(p.estado_declarado.length).toBeGreaterThan(5);
    }
  });

  it('MINERIA: los 3 proyectos quedaron verificadas con fuente y fecha (ingesta)', () => {
    for (const p of MINERIA) {
      expect(p.fuente?.estado).toBe('verificada');
      expect(p.fuente?.enlace).toMatch(/^https:\/\//);
    }
  });

  it('MINERIA: la regla separa describir de certificar/promover', () => {
    expect(REGLA_MINERIA).toContain('jamás certifica');
    expect(LIMITE_DE_ROL).toContain('no es «habilitado»');
  });

  it('BANCO: una sola capa compartida con dos dueños declarados (sin duplicar)', () => {
    expect(BANCO.dueños.length).toBe(2);
    expect(BANCO.dueños).toContain('M-CLIMA (banco de agua)');
    expect(BANCO.capa_ingerida).toBeNull();
    expect(BANCO.vacio).toBe('sin_fuente_ingestada');
  });

  it('BANCO: Ley 26.639 con fuente oficial InfoLEG verificada (ingesta)', () => {
    expect(BANCO.referencia_normativa).toContain('26.639');
    expect(BANCO.fuente_normativa.enlace).toMatch(/^https:\/\/servicios\.infoleg\.gob\.ar\//);
    expect(BANCO.fuente_normativa.estado).toBe('verificada');
    expect(BANCO.fuente_normativa.fecha).toBe('2010-09-30');
  });

  it('v0.1 sin ingesta de servidor (declaración del módulo)', () => {
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('no lee ni escribe al servidor');
  });
});
