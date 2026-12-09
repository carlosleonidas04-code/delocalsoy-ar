// P0 del recorrido vecino (épica OPERATIVA #724): vocabulario de estados
// en lenguaje de vecino — los 5 estados del contrato, null para lo
// desconocido (R15: null ≠ 0) y la última justificación de la línea de
// tiempo. Test node-puro (sin DOM, sin red).

import { describe, expect, it } from 'vitest';
import {
  ultimaJustificacion,
  vozEstadoReporte,
  VOCABULARIO_ESTADOS_REPORTE,
} from './estadosReporteVecino';

describe('estadosReporteVecino — vocabulario de estados (pantallas 5 y 6)', () => {
  it('los 5 estados del contrato tienen texto, glifo y token de color', () => {
    const estados = VOCABULARIO_ESTADOS_REPORTE.map((v) => v.estado);
    expect(estados).toEqual(['received', 'evaluating', 'in_progress', 'resolved', 'descartado']);
    for (const v of VOCABULARIO_ESTADOS_REPORTE) {
      expect(v.texto.length).toBeGreaterThan(0);
      expect(v.glifo.length).toBeGreaterThan(0);
      expect(v.tokenColor.startsWith('state-')).toBe(true);
    }
  });

  it('el color nunca es la única señal: textos y glifos son distintos entre estados', () => {
    const textos = new Set(VOCABULARIO_ESTADOS_REPORTE.map((v) => v.texto));
    const glifos = new Set(VOCABULARIO_ESTADOS_REPORTE.map((v) => v.glifo));
    expect(textos.size).toBe(VOCABULARIO_ESTADOS_REPORTE.length);
    expect(glifos.size).toBe(VOCABULARIO_ESTADOS_REPORTE.length);
  });

  it('estado desconocido → null (R15: jamás se asume ni se traduce)', () => {
    expect(vozEstadoReporte('received')).not.toBeNull();
    expect(vozEstadoReporte('descartado')).not.toBeNull();
    expect(vozEstadoReporte('estado_inexistente')).toBeNull();
    expect(vozEstadoReporte('')).toBeNull();
  });

  it('ultimaJustificacion: la del último movimiento; sin transiciones → null', () => {
    expect(ultimaJustificacion([])).toBeNull();
    expect(
      ultimaJustificacion([
        { justificacion: 'primera revisión' },
        { justificacion: '  se derivó a vialidad  ' },
      ])
    ).toBe('se derivó a vialidad');
    expect(ultimaJustificacion([{ justificacion: '   ' }])).toBeNull();
  });
});
