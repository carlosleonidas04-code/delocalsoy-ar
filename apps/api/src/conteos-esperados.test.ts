import { describe, expect, it } from 'vitest';

import { CONTEOS_ESPERADOS } from './conteos-esperados.js';

// ESPECIFICACION_SLICE_UNA_SOLA_FUENTE.md §5: CONTEOS_ESPERADOS es la fuente única de los conteos; este test
// pinea la consistencia INTERNA del módulo para que ningún PR la rompa
// silenciosamente (los valores se verifican contra la base en las suites
// que los importan).
describe('CONTEOS_ESPERADOS — consistencia interna', () => {
  it('capital: total = distritos + barrios (todo subnodo de capital es district o barrio)', () => {
    expect(CONTEOS_ESPERADOS.capital.total)
      .toBe(CONTEOS_ESPERADOS.capital.distritos + CONTEOS_ESPERADOS.capital.barrios);
  });

  it('un sello por subnodo sembrado: capital.sellos = capital.total', () => {
    expect(CONTEOS_ESPERADOS.capital.sellos).toBe(CONTEOS_ESPERADOS.capital.total);
  });
});
