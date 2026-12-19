import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { agregadoK, cobertura, K_ANON_MINIMO } from './cobertura.js';

describe('cobertura (WP-1.1 §2.5)', () => {
  it('arma «N de M» con el escalón', () => {
    expect(cobertura(3, 19, 'departamentos')).toEqual({
      n: 3,
      m: 19,
      escalon: 'departamentos',
      texto: '3 de 19 departamentos',
    });
    expect(cobertura(1, 8, 'barrios de Rawson').texto).toBe('1 de 8 barrios de Rawson');
  });

  it('agregadoK es el gate de siempre (ADR-069): <5 → insuficiente_datos', () => {
    expect(agregadoK(4)).toMatchObject({ estado: 'insuficiente_datos', valor: null });
    expect(agregadoK(5)).toMatchObject({ estado: 'publicada', valor: 5 });
    expect(K_ANON_MINIMO).toBe(5);
  });
});

describe('regla 1 del WP-1.1: ninguna ruta importa nucleo/', () => {
  it('routes/ no referencia nucleo/', () => {
    const routesDir = fileURLToPath(new URL('../routes/', import.meta.url));
    const archivos = readdirSync(routesDir).filter((f) => f.endsWith('.ts'));
    expect(archivos.length).toBeGreaterThan(0);
    for (const f of archivos) {
      const contenido = readFileSync(routesDir + f, 'utf8');
      expect(contenido.includes('nucleo/'), `${f} referencia nucleo/`).toBe(false);
    }
  });
});
