// LIC-05 LABORATORIO DE FUTUROS — MORF-R2: tests de la matriz de consistencia
// (#735). Patrón morfologico.test.ts (MORF-R1): aserciones estructurales sobre
// la fuente única de verdad, sin servidor y sin DOM.

import { describe, expect, it } from 'vitest';
import { DIMENSIONES } from './morfologico';
import {
  CANTIDAD_PARES_ESPERADA,
  MATRIZ_CONSISTENCIA,
  REGLA_MATRIZ,
  ROTULO_SIGNO,
  VENTANA_DE_CONTRASTE,
  parPorClaves,
  paresFaltantes,
  paresPorDimension,
  resumenSignos,
  type ParConsistencia,
} from './morfologicoMatriz';

describe('MORF-R2 — matriz de consistencia (#735, paso M4)', () => {
  it('cubre exactamente los 66 pares C(12,2) sin duplicados ni faltantes', () => {
    expect(MATRIZ_CONSISTENCIA.length).toBe(CANTIDAD_PARES_ESPERADA);
    expect(MATRIZ_CONSISTENCIA.length).toBe((DIMENSIONES.length * (DIMENSIONES.length - 1)) / 2);
    expect(paresFaltantes()).toEqual([]);
    const unicos = new Set(MATRIZ_CONSISTENCIA.map((p) => p.a + '|' + p.b));
    expect(unicos.size).toBe(CANTIDAD_PARES_ESPERADA);
  });

  it('cada par ordena sus claves a<b según el orden de aparición del diseño (anti-ranking)', () => {
    const orden = new Map(DIMENSIONES.map((d, i) => [d.key, i] as const));
    for (const p of MATRIZ_CONSISTENCIA) {
      expect(orden.has(p.a), 'dimensión a inexistente: ' + p.a).toBe(true);
      expect(orden.has(p.b), 'dimensión b inexistente: ' + p.b).toBe(true);
      expect(orden.get(p.a)!, 'a debe preceder a b en ' + p.a + '|' + p.b).toBeLessThan(orden.get(p.b)!);
    }
  });

  it('cada par lleva signo válido, justificación con contenido y etiqueta epistémica', () => {
    const signos = ['+', '0', '-'];
    for (const p of MATRIZ_CONSISTENCIA as ParConsistencia[]) {
      expect(signos).toContain(p.signo);
      expect(p.resumen.length).toBeGreaterThanOrEqual(40);
      expect(['evidenciado', 'hipotesis', 'vacio_declarado']).toContain(p.episteme);
      expect(p.resumen.toLowerCase()).not.toContain('pendiente de definir');
    }
  });

  it('los pares con signo 0 se justifican como cruce débil o vacío, jamás como cero fabricado (R15)', () => {
    const ceros = MATRIZ_CONSISTENCIA.filter((p) => p.signo === '0');
    expect(ceros.length).toBeGreaterThan(0);
    for (const p of ceros) {
      expect(
        /sin interacción fuerte|vacio|vacío|cruce débil|no modifica|no depende|independiente de|se declara|se re-testea/i.test(p.resumen),
        'par 0 sin justificación honesta: ' + p.a + '|' + p.b,
      ).toBe(true);
    }
  });

  it('hay refuerzos y tensiones documentadas: la matriz no es trivialmente homogénea', () => {
    const r = resumenSignos();
    expect(r['+']).toBeGreaterThan(0);
    expect(r['-']).toBeGreaterThan(0);
    expect(r['0']).toBeGreaterThan(0);
    expect(r['+'] + r['0'] + r['-']).toBe(CANTIDAD_PARES_ESPERADA);
  });

  it('la matriz es simétrica de acceso: parPorClaves resuelve en ambos órdenes', () => {
    expect(parPorClaves('D1', 'D12')?.signo).toBe('+');
    expect(parPorClaves('D12', 'D1')?.signo).toBe('+');
    expect(parPorClaves('D5', 'D1')?.signo).toBe('-');
    expect(parPorClaves('D11', 'D12')?.episteme).toBe('vacio_declarado');
    expect(parPorClaves('D9', 'D3')).toEqual(parPorClaves('D3', 'D9'));
  });

  it('paresPorDimension devuelve exactamente 11 pares por dimensión', () => {
    for (const d of DIMENSIONES) {
      expect(paresPorDimension(d.key).length).toBe(DIMENSIONES.length - 1);
    }
  });

  it('reglas y rótulos declarados (anti-ranking en la semántica de la matriz)', () => {
    expect(REGLA_MATRIZ).toContain('refuerzo');
    expect(REGLA_MATRIZ).toContain('tensión');
    expect(REGLA_MATRIZ).toContain('jamás');
    expect(ROTULO_SIGNO['+']).toBe('se refuerzan');
    expect(ROTULO_SIGNO['0']).toBe('sin interacción fuerte en v0.2');
    expect(ROTULO_SIGNO['-']).toBe('tensión');
    expect(VENTANA_DE_CONTRASTE).toContain('diciembre 2026/27');
  });
});
