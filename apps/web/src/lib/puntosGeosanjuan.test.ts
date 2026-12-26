// WP-1.6 (ADR-088, S1a): mientras el catálogo de la web y la base convivan, el
// punto de cada barrio y su ficha tienen que decir lo mismo en los dos. Si esta
// prueba falla, falta volver a correr
// packages/db/scripts/generar-puntos-geosanjuan.ts.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SUBNODOS_NAV_CATALOG } from './nodosSubnodosCatalog';
import { BARRIOS_REPETIDOS } from './nodosSubnodosRepetidos';

const SQL = readFileSync(
  new URL('../../../../packages/db/prisma/seed-subnodos-puntos-geosanjuan.sql', import.meta.url),
  'utf8'
);
const enBase = new Map(
  [...SQL.matchAll(/^ {2}\('([^']+)', (-?[\d.]+), (-?[\d.]+), '((?:[^']|'')+)'\),?$/gm)].map((m) => [
    m[1],
    { lat: Number(m[2]), lng: Number(m[3]), ficha: m[4].replace(/''/g, "'") },
  ])
);
// Los 15 repetidos ya no están en el catálogo, pero siguen en la base.
const barrios = [...SUBNODOS_NAV_CATALOG, ...BARRIOS_REPETIDOS].filter((s) => s.tipoLabel.startsWith('Barrio') && s.lat != null);

describe('puntos de GEOSanJuan: el catálogo y la base dicen lo mismo', () => {
  it('están los mismos barrios, con el mismo punto y la ficha que cita el catálogo', () => {
    expect(barrios.length).toBe(1141);
    expect(enBase.size).toBe(barrios.length);
    for (const b of barrios) {
      const fila = enBase.get(b.id);
      expect(fila, b.id + ' no está en el SQL').toBeDefined();
      expect(fila!.lat, b.id).toBe(b.lat);
      expect(fila!.lng, b.id).toBe(b.lng);
      expect(b.notaR15, b.id).toContain('Ficha: «' + fila!.ficha + '»');
    }
  });

  it('un lugar con el punto protegido no llega a la base', () => {
    for (const s of SUBNODOS_NAV_CATALOG.filter((x) => x.coordsProtected)) expect(enBase.has(s.id), s.id).toBe(false);
  });
});
