import { describe, expect, it } from 'vitest';
import { NODOS_NAV_ITEMS, SUBNODOS_NAV_CATALOG, getNodoNavItem, getSubnodosByNode } from './nodosSubnodosCatalog';

// EXPANSIÓN 19 NODOS (mandato DH 14/12/2026): catálogo de 3 → 19 nodos con
// 238 entidades nuevas (77 distritos + 129 parajes + 32 barrios GSN).
// Honestidad R15: sin centroides re-verificados → lat/lng null en todas
// las entradas nuevas, sin pines inventados.

const PER_NODE: Record<string, number> = {
  "albardon": 8,
  "angaco": 8,
  "calingasta": 36,
  "chimbas": 1,
  "jachal": 37,
  "nueve_de_julio": 8,
  "pocito": 13,
  "rawson": 15,
  "rivadavia": 12,
  "san_martin": 10,
  "santa_lucia": 10,
  "sarmiento": 19,
  "ullum": 11,
  "veinticinco_de_mayo": 15,
  "valle_fertil": 21,
  "zonda": 8
};

describe('nodosSubnodosCatalog — expansión 19 nodos', () => {
  it('19 nodos en el nav: los 3 originales primero + 16 nuevos alfabéticos', () => {
    expect(NODOS_NAV_ITEMS.length).toBe(19);
    expect(NODOS_NAV_ITEMS.slice(0, 3).map((n) => n.slug)).toEqual(['capital', 'caucete', 'iglesia']);
    const nuevos = NODOS_NAV_ITEMS.slice(3).map((n) => n.slug);
    expect([...nuevos].sort()).toEqual(Object.keys(PER_NODE).sort());
    expect(new Set(nuevos)).toEqual(new Set(Object.keys(PER_NODE)));
  });

  it('catálogo: 19 + 249 entradas (7 existentes + lotes expansión + tanda 1 asentamientos)', () => {
    expect(SUBNODOS_NAV_CATALOG.length).toBe(19 + 249);
  });

  it('cada nodo nuevo tiene su count de subnodos en el catálogo', () => {
    for (const [slug, n] of Object.entries(PER_NODE)) {
      const nodo = getNodoNavItem('nodo-' + slug + '-san-juan');
      expect(nodo.slug, 'nodo ' + slug).toBe(slug);
      expect(getSubnodosByNode(nodo.id).length, 'subnodos de ' + slug).toBe(n);
    }
  });

  it('los 3 nodos previos conservan sus entradas (capital 4+8 barrios, caucete 8+9 tanda 1, iglesia 7)', () => {
    expect(getSubnodosByNode('nodo-capital-san-juan').length).toBe(12); // 4 existentes + 8 barrios
    expect(getSubnodosByNode('nodo-caucete-este').length).toBe(17);
    expect(getSubnodosByNode('nodo-valle-de-iglesia').length).toBe(7);
  });

  it('TODAS las entradas nuevas: lat/lng null, coordsProtected, sin ids duplicados (R15)', () => {
    const ids = new Set<string>();
    for (const s of SUBNODOS_NAV_CATALOG) {
      expect(ids.has(s.id), 'id duplicado: ' + s.id).toBe(false);
      ids.add(s.id);
      // Caucete publica centroides Georef oficiales (ADR-036, dato ya
      // verificado pre-expansión); las entradas NUEVAS son null honesto (R15).
      if (s.id.startsWith('sj_') && !s.id.startsWith('sj_caucete_')) {
        expect(s.lat, s.id).toBeNull();
        expect(s.lng, s.id).toBeNull();
        expect(s.coordsProtected, s.id).toBe(true);
        expect(s.matchIds).toContain(s.id);
      }
    }
  });

  it('veredictos DH reflejados en el catálogo: Tierra Adentro y Alto de Sierra Este en 9 de Julio', () => {
    const nj = getSubnodosByNode('nodo-nueve_de_julio-san-juan').map((s) => s.id);
    expect(nj).toContain('sj_nueve_de_julio_tierra_adentro');
    expect(nj).toContain('sj_nueve_de_julio_alto_de_sierra_este');
    const sl = getSubnodosByNode('nodo-santa_lucia-san-juan').map((s) => s.id);
    expect(sl).toContain('sj_santa_lucia_alto_de_sierra');
    expect(sl).not.toContain('sj_nueve_de_julio_alto_de_sierra_este');
    const rawson = getSubnodosByNode('nodo-rawson-san-juan');
    expect(rawson.find((s) => s.id === 'sj_rawson_medano_de_oro')?.nombreCorto).toBe('Médano de Oro');
  });
});
