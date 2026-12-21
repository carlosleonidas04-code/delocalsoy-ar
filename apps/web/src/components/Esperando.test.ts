// WP-0.6·1 (ficha §2.1 del destrabe de pantallas, DH 20-dic-2026): prueba de
// los cuatro tramos de «Esperando». Función pura sobre los umbrales de la
// ficha (300 ms / 8 s / 20 s) — mismo patrón que los tests de componentes
// base del repo.

import { describe, expect, it } from 'vitest';
import {
  MS_TRAMO_2,
  MS_TRAMO_3,
  MS_TRAMO_4,
  TEXTO_TRAMO_2,
  TEXTO_TRAMO_3,
  tramoDeEspera,
} from './Esperando';

describe('Esperando — cuatro tramos (WP-0.6·1, ficha §2.1)', () => {
  it('tramo 1: nada antes de los 300 ms (una carga rápida no parpadea)', () => {
    expect(tramoDeEspera(0)).toBe(1);
    expect(tramoDeEspera(299)).toBe(1);
  });

  it('tramo 2: «Cargando…» de 300 ms a 8 s', () => {
    expect(tramoDeEspera(300)).toBe(2);
    expect(tramoDeEspera(7_999)).toBe(2);
  });

  it('tramo 3: aviso de demora de 8 s a 20 s', () => {
    expect(tramoDeEspera(8_000)).toBe(3);
    expect(tramoDeEspera(19_999)).toBe(3);
  });

  it('tramo 4: botones Reintentar e Ir al inicio a partir de 20 s', () => {
    expect(tramoDeEspera(20_000)).toBe(4);
    expect(tramoDeEspera(120_000)).toBe(4);
  });

  it('los umbrales y los textos son los de la ficha (declarados, no inventados)', () => {
    expect(MS_TRAMO_2).toBe(300);
    expect(MS_TRAMO_3).toBe(8_000);
    expect(MS_TRAMO_4).toBe(20_000);
    expect(TEXTO_TRAMO_2).toBe('Cargando…');
    expect(TEXTO_TRAMO_3).toBe('Está tardando más de lo normal. Seguimos intentando.');
  });
});
