import { describe, expect, it } from 'vitest';

// Tablero O2 (#784): ficha pública + edición de oferta contra las formas
// reales de la API (MK-3b #426, main @ 233a84a5).

import {
  derivarEstadoVigencia,
  normalizarOferta,
} from './ofertas';

const FICHA = {
  success: true,
  data: {
    id: 'prod-001',
    nombre: 'Miel de monte (frasco 500 g)',
    estado: 'aprobado',
    categoria: 'alimentos',
    precio_centavos: 450000,
    vigencia_desde: '2026-11-01',
    vigencia_hasta: '2027-03-31',
    comercio: {
      id: 'com-001',
      titulo: 'Fecoa Valles Iglesianos',
      nodo_key: 'iglesia',
      subnodo_key: 'sn_rodeo',
      rubro: 'alimentos',
    },
  },
};

const HOY = '2026-12-06';

describe('normalizarOferta (Tablero O2 #784 — GET /api/productos/:id)', () => {
  it('normaliza la ficha real con comercio padre', () => {
    const f = normalizarOferta(FICHA);
    expect(f).not.toBeNull();
    expect(f?.id).toBe('prod-001');
    expect(f?.precio_centavos).toBe(450000);
    expect(f?.comercio?.titulo).toBe('Fecoa Valles Iglesianos');
    expect(f?.comercio?.nodo_key).toBe('iglesia');
  });

  it('404 sin eco → null honesto (ADR-036/R15)', () => {
    expect(normalizarOferta({ success: false, error: 'no disponible' })).toBeNull();
    expect(normalizarOferta(null)).toBeNull();
    expect(normalizarOferta({ success: true, data: {} })).toBeNull();
  });

  it('deriva el estado de vigencia en los 4 estados (MK-3b)', () => {
    expect(derivarEstadoVigencia(null, null, HOY)).toBe('sin_vigencia');
    expect(derivarEstadoVigencia('2027-01-01', null, HOY)).toBe('programada');
    expect(derivarEstadoVigencia('2026-11-01', '2027-03-31', HOY)).toBe('vigente');
    expect(derivarEstadoVigencia('2026-01-01', '2026-06-30', HOY)).toBe('vencida');
  });
});
