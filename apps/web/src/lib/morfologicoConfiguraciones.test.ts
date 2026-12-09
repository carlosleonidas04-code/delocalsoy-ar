// LIC-05 LABORATORIO DE FUTUROS — MORF-R3: tests de las configuraciones
// semilla (#735). Patrón morfologicoMatriz.test.ts: aserciones estructurales
// sobre la fuente única, sin servidor y sin DOM.

import { describe, expect, it } from 'vitest';
import { DIMENSIONES } from './morfologico';
import {
  CONFIGURACIONES,
  REGLA_CASCADA,
  REGLA_CONFIGURACIONES,
  configuracionPorId,
  dimensionesFaltantes,
  estadosAnclados,
} from './morfologicoConfiguraciones';

describe('MORF-R3 — configuraciones semilla (#735, pasos M5-M6)', () => {
  it('declara exactamente las 6 configuraciones C0..C5 del diseño, con ids únicos', () => {
    expect(CONFIGURACIONES.map((c) => c.id)).toEqual(['C0', 'C1', 'C2', 'C3', 'C4', 'C5']);
    expect(new Set(CONFIGURACIONES.map((c) => c.id)).size).toBe(6);
  });

  it('cada configuración tiene trazabilidad dimensional completa: 1 estado × 12 dimensiones', () => {
    for (const c of CONFIGURACIONES) {
      expect(dimensionesFaltantes(c), 'faltan dimensiones en ' + c.id).toEqual([]);
      expect(Object.keys(c.estados).length).toBe(12);
      const anclados = estadosAnclados(c);
      expect(anclados.length).toBe(12);
      for (const a of anclados) {
        expect(a.estadoEtiqueta).not.toBe('ESTADO INEXISTENTE');
      }
    }
  });

  it('todo estado citado existe en el campo y es configurable (el vacío declarado no participa)', () => {
    const campo = new Map(DIMENSIONES.map((d) => [d.key, new Map(d.estados.map((e) => [e.key, e]))] as const));
    for (const c of CONFIGURACIONES) {
      for (const [dimKey, estadoKey] of Object.entries(c.estados)) {
        const estado = campo.get(dimKey)?.get(estadoKey);
        expect(estado, dimKey + '/' + estadoKey + ' de ' + c.id + ' inexistente').toBeDefined();
        expect(estado!.configurable, dimKey + '/' + estadoKey + ' no configurable').not.toBe(false);
      }
    }
  });

  it('C0 (línea base 2026) ancla los 7 estados evidenciados del campo', () => {
    const c0 = configuracionPorId('C0');
    expect(c0?.episteme).toBe('evidenciado');
    const evidenciados = DIMENSIONES.flatMap((d) => d.estados.filter((e) => e.episteme === 'evidenciado').map((e) => e.key));
    for (const k of evidenciados) {
      expect(Object.values(c0!.estados)).toContain(k);
    }
  });

  it('C4 es el futuro-rompedor declarado: cascada con clima extremo y crisis sanitaria', () => {
    const c4 = configuracionPorId('C4');
    expect(c4?.estados['D1']).toBe('agua-exceso');
    expect(c4?.estados['D2']).toBe('clima-extremos');
    expect(c4?.estados['D9']).toBe('sal-crisis');
    expect(REGLA_CASCADA).toContain('1944');
    expect(REGLA_CASCADA).toContain('rompedor');
  });

  it('C5 (nueva v0.2): los nutrientes maduran antes que los corredores', () => {
    const c5 = configuracionPorId('C5');
    expect(c5?.estados['D11']).toBe('edu-ecosistema-formado');
    expect(c5?.estados['D12']).toBe('ener-transicion');
    expect(c5?.estados['D6']).not.toBe('con-abiertos');
    expect(REGLA_CONFIGURACIONES).toContain('sin puntaje');
  });

  it('ninguna configuración declara orden, puntaje ni deseabilidad (anti-ranking estructural)', () => {
    // Palabras enteras: la prosa legítima («reordena», «coordenada») no es ranking.
    const prohibidas = /\b(orden|puntaje|prioridad|deseable|ranking|score)\b/i;
    for (const c of CONFIGURACIONES) {
      const texto = c.nombre + ' ' + c.descripcion;
      expect(prohibidas.test(texto), c.id + ' contiene término prohibido').toBe(false);
    }
  });

  it('cada configuración describe la trayectoria con contenido suficiente', () => {
    for (const c of CONFIGURACIONES) {
      expect(c.descripcion.length).toBeGreaterThanOrEqual(120);
      expect(['evidenciado', 'hipotesis', 'vacio_declarado']).toContain(c.episteme);
    }
  });
});
