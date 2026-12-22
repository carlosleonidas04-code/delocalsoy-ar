// WP-1.5 · vocabulario único de nodos (ADR-088 S2): los cuatro nombres del
// vocabulario son EL MISMO objeto Zod (archivo hoja vocabularioNodos.ts) y
// NodoIdCanónicoSchema queda como namespace propio del protocolo NCAP-R2.
import { describe, expect, it } from 'vitest';
import {
  ActorSocialNodoSchema,
  ComercioNodoKeySchema,
  NodoIdCanónicoSchema,
  NodoKeyAtlasSchema,
  SanJuanNodeSlugSchema,
} from '@delocalsoy/contracts';

const LOS_19 = [
  'capital', 'caucete', 'iglesia', 'albardon', 'angaco', 'calingasta',
  'chimbas', 'nueve_de_julio', 'san_martin', 'veinticinco_de_mayo',
  'sarmiento', 'valle_fertil', 'jachal', 'zonda', 'rivadavia', 'rawson',
  'santa_lucia', 'ullum', 'pocito',
];

describe('vocabulario único de nodos (WP-1.5, ADR-088 S2)', () => {
  it('1. los cuatro nombres son el MISMO objeto: sin copias locales', () => {
    expect(ComercioNodoKeySchema).toBe(SanJuanNodeSlugSchema);
    expect(ActorSocialNodoSchema).toBe(SanJuanNodeSlugSchema);
    expect(NodoKeyAtlasSchema).toBe(SanJuanNodeSlugSchema);
  });

  it('2. las 19 claves de los departamentos, en el orden canónico', () => {
    expect(SanJuanNodeSlugSchema.options).toEqual(LOS_19);
    expect(SanJuanNodeSlugSchema.options).toHaveLength(19);
  });

  it('3. los 19 departamentos pasan por los cuatro nombres (antes solo 3)', () => {
    for (const key of LOS_19) {
      expect(SanJuanNodeSlugSchema.safeParse(key).success).toBe(true);
      expect(ComercioNodoKeySchema.safeParse(key).success).toBe(true);
      expect(ActorSocialNodoSchema.safeParse(key).success).toBe(true);
      expect(NodoKeyAtlasSchema.safeParse(key).success).toBe(true);
    }
  });

  it('4. una clave fuera del vocabulario sigue rechazada (parseo estricto, R15)', () => {
    for (const schema of [SanJuanNodeSlugSchema, ComercioNodoKeySchema, ActorSocialNodoSchema, NodoKeyAtlasSchema]) {
      expect(schema.safeParse('ciudad_autonoma').success).toBe(false);
      expect(schema.safeParse('').success).toBe(false);
      expect(schema.safeParse('Capital').success).toBe(false);
    }
  });

  it('5. NodoIdCanónicoSchema queda como namespace propio (nodo-…, NCAP-R2)', () => {
    expect(NodoIdCanónicoSchema.options).toEqual([
      'nodo-capital-san-juan',
      'nodo-valle-de-iglesia',
      'nodo-caucete-este',
    ]);
    expect(NodoIdCanónicoSchema.safeParse('capital').success).toBe(false);
    expect(NodoIdCanónicoSchema.safeParse('nodo-capital-san-juan').success).toBe(true);
  });
});
