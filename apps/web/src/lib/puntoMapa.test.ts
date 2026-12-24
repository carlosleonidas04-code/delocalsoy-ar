// WP-0.13 (plan de lanzamiento #1107): leer un punto escrito a mano y saber
// si cae en San Juan. Node pura (sin DOM, sin red).

import { describe, expect, it } from 'vitest';
import { enSanJuan, leerPunto } from './puntoMapa';

describe('leerPunto', () => {
  it('acepta el punto y la coma decimal, y los espacios de alrededor', () => {
    expect(leerPunto('-31.65', '-68.28')).toEqual({ lat: -31.65, lng: -68.28 });
    expect(leerPunto(' -31,65 ', '-68,28')).toEqual({ lat: -31.65, lng: -68.28 });
  });

  it('sin un número en cada campo no hay punto: no se completa con cero (R15)', () => {
    expect(leerPunto('', '')).toBeNull();
    expect(leerPunto('-31.65', '')).toBeNull();
    expect(leerPunto('-31.65', '   ')).toBeNull();
    expect(leerPunto('cerca de la plaza', '-68.28')).toBeNull();
  });
});

describe('enSanJuan', () => {
  it('los pueblos de las puntas de la provincia quedan adentro', () => {
    const puntas = {
      Capital: { lat: -31.5375, lng: -68.5364 },
      Barreal: { lat: -31.6432, lng: -69.4742 },
      Rodeo: { lat: -30.2154, lng: -69.1396 },
      'San Agustín de Valle Fértil': { lat: -30.6335, lng: -67.4682 },
      'Media Agua': { lat: -31.9822, lng: -68.4276 },
    };
    for (const [nombre, punto] of Object.entries(puntas)) expect(enSanJuan(punto), nombre).toBe(true);
  });

  it('Mendoza y los errores de tipeo quedan afuera', () => {
    const afuera = {
      Mendoza: { lat: -32.8895, lng: -68.8458 },
      'sin el signo menos': { lat: 31.65, lng: 68.28 },
      'latitud y longitud al revés': { lat: -68.28, lng: -31.65 },
    };
    for (const [nombre, punto] of Object.entries(afuera)) expect(enSanJuan(punto), nombre).toBe(false);
  });
});
