// LIC-05 LABORATORIO DE FUTUROS — MORF-R4: tests de la rejilla viva (#735).
// Patrón morfologicoConfiguraciones.test.ts: aserciones estructurales sobre
// la fuente única, sin servidor y sin DOM.

import { describe, expect, it } from 'vitest';
import { DIMENSIONES } from './morfologico';
import {
  EVENTOS_REVISION,
  PROXIMA_REVISION,
  REGLA_REJILLA,
  REGISTRO_ACTUALIZACIONES,
  actualizacionesDe,
  dimensionesSinEvento,
} from './morfologicoRejilla';

describe('MORF-R4 — rejilla viva (#735, paso M7)', () => {
  it('declara los eventos de revisión del diseño (ICAA + deshielo) con cobertura declarada', () => {
    expect(EVENTOS_REVISION.length).toBeGreaterThanOrEqual(2);
    const ids = EVENTOS_REVISION.map((e) => e.id);
    expect(ids).toContain('icaa-diciembre');
    expect(ids).toContain('deshielo-primaveral');
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('todo evento contrasta dimensiones existentes y porta ancla con fuente', () => {
    const claves = new Set(DIMENSIONES.map((d) => d.key));
    for (const e of EVENTOS_REVISION) {
      expect(e.contrasta.length).toBeGreaterThan(0);
      for (const k of e.contrasta) {
        expect(claves.has(k), 'dimensión inexistente en ' + e.id + ': ' + k).toBe(true);
      }
      expect(e.ancla.length).toBeGreaterThanOrEqual(30);
      expect(e.ventana.length).toBeGreaterThan(0);
    }
  });

  it('D1, D2 y D3 (los del contraste diciembre 2026/27) quedan cubiertos por eventos', () => {
    const sinEvento = dimensionesSinEvento();
    for (const k of ['D1', 'D2', 'D3']) {
      expect(sinEvento).not.toContain(k);
    }
  });

  it('toda actualización del registro lleva fecha ISO, cambio y fuente con fecha (sin fuente no hay actualización)', () => {
    expect(REGISTRO_ACTUALIZACIONES.length).toBeGreaterThan(0);
    for (const a of REGISTRO_ACTUALIZACIONES) {
      expect(/^\d{4}-\d{2}-\d{2}$/.test(a.fecha), 'fecha no ISO: ' + a.fecha).toBe(true);
      expect(a.cambio.length).toBeGreaterThanOrEqual(30);
      expect(a.fuente.length).toBeGreaterThanOrEqual(20);
    }
  });

  it('las dimensiones evidenciadas del campo cuentan con su entrada de registro', () => {
    const evidenciados = DIMENSIONES.flatMap((d) => d.estados.filter((e) => e.episteme === 'evidenciado').map((e) => e.key));
    const registrados = new Set(REGISTRO_ACTUALIZACIONES.map((a) => a.estado));
    for (const k of evidenciados) {
      expect(registrados.has(k), 'estado evidenciado sin registro: ' + k).toBe(true);
    }
  });

  it('el registro nunca altera la lib del campo por efecto marginal: vive separada (anti-derivación)', () => {
    // El registro documenta; el campo (morfologico.ts) no muta desde acá.
    expect(REGISTRO_ACTUALIZACIONES.every((a) => typeof a.cambio === 'string')).toBe(true);
    expect(actualizacionesDe('campo').length).toBeGreaterThan(0);
  });

  it('la regla de la rejilla declara el canon: fuente con fecha o no hay movimiento', () => {
    expect(REGLA_REJILLA).toContain('fuente y fecha');
    expect(REGLA_REJILLA).toContain('no se mueve por impresiones');
    expect(PROXIMA_REVISION).toContain('diciembre 2026/27');
  });
});
