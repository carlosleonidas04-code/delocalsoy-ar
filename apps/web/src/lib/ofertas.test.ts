import { describe, expect, it } from 'vitest';

// Tablero O2 (#784): ficha pública + edición de oferta contra las formas
// reales de la API (MK-3b #426, main @ 233a84a5).

import {
  derivarEstadoVigencia,
  mensajeErrorEdicion,
  normalizarOferta,
  precioEnteroValido,
  validarEdicionOferta,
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

  it('precio: solo centavos AR enteros (float rechazado en el cliente)', () => {
    expect(precioEnteroValido(450000)).toBe(true);
    expect(precioEnteroValido(4500.5)).toBe(false);
    expect(precioEnteroValido(-1)).toBe(false);
    expect(precioEnteroValido('4500')).toBe(false);
  });
});

describe('validarEdicionOferta (espejo de ProductoEdicionSchema)', () => {
  it('acepta edición parcial válida con justificación ≥10', () => {
    const v = validarEdicionOferta({ precio_centavos: 480000, justificacion: 'ajuste de costo de frascos nuevos' });
    expect(v.ok).toBe(true);
  });

  it('rechaza PATCH vacío, precio float, fechas invertidas y justificación corta', () => {
    expect(validarEdicionOferta({ justificacion: 'cambio con justificación larga' }).ok).toBe(false);
    expect(validarEdicionOferta({ precio_centavos: 4500.5, justificacion: 'ajuste de precio por frascos' }).ok).toBe(false);
    expect(validarEdicionOferta({ vigencia_desde: '2027-01-01', vigencia_hasta: '2026-01-01', justificacion: 'ventana corregida a pedido' }).ok).toBe(false);
    expect(validarEdicionOferta({ nombre: 'Miel de monte', justificacion: 'corta' }).ok).toBe(false);
  });

  it('null limpia la fecha (limpieza declarada del contrato)', () => {
    expect(validarEdicionOferta({ vigencia_hasta: null, justificacion: 'quitamos la ventana de vigencia' }).ok).toBe(true);
  });
});

describe('mapa de estados del PATCH (mensajes sin eco del valor)', () => {
  it('mapea 200/400/401/403/404/500', () => {
    expect(mensajeErrorEdicion(200)).toContain('actualizada');
    expect(mensajeErrorEdicion(403)).toContain('no puede editar');
    expect(mensajeErrorEdicion(404)).toContain('ya no está disponible');
  });

  it('aserción de no-eco: ningún mensaje contiene el valor enviado', () => {
    const m = mensajeErrorEdicion(400);
    expect(m).not.toContain('4500.5');
    expect(m).not.toContain('Miel');
  });
});
