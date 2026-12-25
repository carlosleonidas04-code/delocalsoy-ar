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

  it('los cuatro valores válidos se leen tal cual', () => {
    expect(leerTemaGuardado(() => 'light')).toBe('light');
    expect(leerTemaGuardado(() => 'dark')).toBe('dark');
    expect(leerTemaGuardado(() => 'auto')).toBe('auto');
    expect(leerTemaGuardado(() => 'contraste')).toBe('contraste');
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

  it('Mucho contraste se apoya en el oscuro, también con el teléfono en claro', () => {
    expect(temaResuelto('contraste', false)).toBe('dark');
  });
});

describe('tema — contrato del selector (CA-R1)', () => {
  it('las cuatro opciones, en el orden de la ficha (WP-2.17)', () => {
    expect(OPCIONES_TEMA.map((o) => o.titulo)).toEqual(['Automático', 'Oscuro', 'Claro', 'Mucho contraste']);
    expect(OPCIONES_TEMA.map((o) => o.valor)).toEqual(['auto', 'dark', 'light', 'contraste']);
  });

  it('constantes públicas estables', () => {
    expect(TEMA_STORAGE_KEY).toBe('delocalsoy.tema');
    expect(TEMA_DEFAULT).toBe('auto');
  });
});
