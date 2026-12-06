/**
 * DELocalSoy.AR — tests node-puros de lib/tema.ts (CARCASA-2 CA-R1, épica #799).
 * Sin React, sin DOM: transporte de lectura inyectado (patrón practicaAcreditacion.test.ts).
 */
import { describe, expect, it } from 'vitest';
import {
  OPCIONES_TEMA,
  TEMA_DEFAULT,
  TEMA_STORAGE_KEY,
  leerTemaGuardado,
  temaResuelto,
} from './tema';

describe('tema — lectura guardada (CA-R1)', () => {
  it('sin nada guardado cae en Automático sin lanzar', () => {
    expect(leerTemaGuardado(() => null)).toBe('auto');
    expect(leerTemaGuardado(() => '')).toBe('auto');
  });

  it('un valor inválido no rompe la app: cae en Automático', () => {
    expect(leerTemaGuardado(() => 'sepia')).toBe('auto');
    expect(leerTemaGuardado(() => 'DARK')).toBe('auto');
  });

  it('los 3 valores válidos se leen tal cual', () => {
    expect(leerTemaGuardado(() => 'light')).toBe('light');
    expect(leerTemaGuardado(() => 'dark')).toBe('dark');
    expect(leerTemaGuardado(() => 'auto')).toBe('auto');
  });

  it('un storage roto (que lanza) cae en Automático', () => {
    expect(leerTemaGuardado(() => { throw new Error('quota'); })).toBe('auto');
  });
});

describe('tema — resolución (CA-R1)', () => {
  it('Automático sigue al sistema, jamás un valor fijo', () => {
    expect(temaResuelto('auto', true)).toBe('dark');
    expect(temaResuelto('auto', false)).toBe('light');
  });

  it('Claro y Oscuro son directos aunque el sistema diga otra cosa', () => {
    expect(temaResuelto('light', true)).toBe('light');
    expect(temaResuelto('dark', false)).toBe('dark');
  });
});

describe('tema — contrato del selector (CA-R1)', () => {
  it('las 3 opciones tienen rótulo humano y valor crudo preservado', () => {
    expect(OPCIONES_TEMA.map((o) => o.valor)).toEqual(['light', 'dark', 'auto']);
    for (const o of OPCIONES_TEMA) {
      expect(o.titulo.length).toBeGreaterThan(0);
      expect(o.descripcion.length).toBeGreaterThan(0);
    }
  });

  it('la descripción de Automático dice que sigue al celular (sin jerga interna)', () => {
    const auto = OPCIONES_TEMA.find((o) => o.valor === 'auto');
    expect(auto?.descripcion).toMatch(/celular/);
    expect(auto?.descripcion).not.toMatch(/prefers-color-scheme|matchMedia|data-theme/i);
  });

  it('constantes públicas estables', () => {
    expect(TEMA_STORAGE_KEY).toBe('delocalsoy.tema');
    expect(TEMA_DEFAULT).toBe('auto');
  });
});
