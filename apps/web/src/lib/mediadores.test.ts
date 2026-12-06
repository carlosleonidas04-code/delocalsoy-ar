import { describe, expect, it } from 'vitest';

// Tablero MED (#791): lectura pública de mediadores VIG-011 contra la forma
// real de la API (apps/api/src/routes/mediadores.ts, main @ b169d14a).
// Nace VACÍO (R15): el 0 es real, ninguna fila se siembra.

import { etiquetaAval, normalizarMediadores } from './mediadores';

describe('normalizarMediadores (Tablero MED #791 — GET /api/mediadores)', () => {
  it('normaliza la lista real con aval y nodo (sin PII)', () => {
    const l = normalizarMediadores({
      success: true,
      data: [
        { key: 'med-alias-01', label: 'alias-comunitario-01', aval: 'asamblea', nodo_key: 'iglesia' },
        { key: 'med-alias-02', label: 'alias-comunitario-02', aval: 'comision_vecinal', nodo_key: 'iglesia' },
      ],
      count: 2,
    });
    expect(l).toHaveLength(2);
    expect(l[0]?.aval).toBe('asamblea');
    expect(l[1]?.nodo_key).toBe('iglesia');
    // jamás hay campo de nombre o contacto en la forma normalizada
    expect(Object.keys(l[0] ?? {}).sort()).toEqual(['aval', 'key', 'label', 'nodo_key']);
  });

  it('registro nacido vacío → lista vacía honesta (0 real, R15)', () => {
    expect(normalizarMediadores({ success: true, data: [], count: 0 })).toEqual([]);
    expect(normalizarMediadores({ success: false, error: 'fallo al listar los mediadores' })).toEqual([]);
    expect(normalizarMediadores(null)).toEqual([]);
    expect(normalizarMediadores({})).toEqual([]);
  });

  it('descarta filas sin key sin inventar datos', () => {
    expect(normalizarMediadores({ success: true, data: [{ label: 'sin key' }] })).toEqual([]);
  });

  it('etiquetas de aval en claro (comunitario, no gubernamental)', () => {
    expect(etiquetaAval('asamblea')).toContain('asamblea');
    expect(etiquetaAval('comision_vecinal')).toContain('comisión vecinal');
    expect(etiquetaAval(null)).toBe('aval sin dato');
  });
});
