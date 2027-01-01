import { describe, expect, it } from 'vitest';
import type { SpatialGeometryRecord } from '../data/federatedModel';
import { MAP_GEOMETRY_LAYER_GROUPS, classifySpatialGeometryLayer, nombreCapa } from './capasMapa';

const geometria = (domain: string) => ({ domain }) as unknown as SpatialGeometryRecord;

describe('las capas del Mapa (WP-2.5, ficha §8.1; IT-R3 #612)', () => {
  it('son cinco, en orden fijo y con los nombres de la ficha', () => {
    expect(MAP_GEOMETRY_LAYER_GROUPS.map((c) => c.label)).toEqual([
      'Recursos del lugar',
      'Problemas reportados',
      'Espacio público y comunidad',
      'Murales',
      'Corredores (trazado provisional)',
    ]);
  });

  it('solo los corredores son provisionales, y lo dicen', () => {
    expect(MAP_GEOMETRY_LAYER_GROUPS.filter((c) => c.boundaryStatus === 'provisional').map((c) => c.key)).toEqual(['corredores']);
    expect(nombreCapa('corredores')).toContain('provisional');
    expect(MAP_GEOMETRY_LAYER_GROUPS[4].vacia).toBe('Trazado provisional: todavía no lo confirmó el territorio.');
  });

  it('cada dominio va a su capa', () => {
    const capas = ['corredores', 'problems', 'public_space', 'community', 'assets', 'health', 'production', 'tourism'].map((d) =>
      classifySpatialGeometryLayer(geometria(d)),
    );
    expect(capas).toEqual(['corredores', 'problems', 'public_space', 'public_space', 'assets', 'assets', 'assets', 'assets']);
  });

  it('ninguna puntúa ni compara lugares (ADR-036)', () => {
    expect(JSON.stringify(MAP_GEOMETRY_LAYER_GROUPS)).not.toMatch(/puntaje|ranking|score|mejor|peor/i);
  });
});
