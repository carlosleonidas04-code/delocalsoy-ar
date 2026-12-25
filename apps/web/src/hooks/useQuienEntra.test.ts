import { describe, expect, it } from 'vitest';
import { SesionError } from '../lib/sesion';
import { causaDe } from './useQuienEntra';

describe('por qué no se pudo preguntar quién entra', () => {
  it.each([
    ['sin_conexion', 'sinConexion'],
    ['demasiados_intentos', 'demasiadosPedidos'],
    ['no_disponible', 'servidor'],
  ] as const)('%s se dice como %s', (codigo, causa) => {
    expect(causaDe(new SesionError(codigo, ''))).toBe(causa);
  });
});
