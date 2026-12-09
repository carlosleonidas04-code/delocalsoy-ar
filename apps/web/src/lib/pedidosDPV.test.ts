import { describe, expect, it } from 'vitest';

// Tablero 8 (#775): lógica del dominio «pedidos al DPV» contra las formas
// reales de la API (apps/api/src/routes/pedidos.ts, main @ bbb3add4).
// R15: nada se inventa — 'sin_respuesta' llega DERIVADO de la API y la
// línea de tiempo es la de los sellos (ADR-038), jamás calculada acá.

import {
  etiquetaEstadoPedido,
  ETIQUETAS_ESTADO_PEDIDO,
  normalizarPedidoDetalle,
  normalizarTablero,
  NODO_PEDIDOS,
} from './pedidosDPV';

const TABLERO = {
  success: true,
  data: {
    esperados_documento: 15,
    presentados: 2,
    respondidos: 1,
    respondidos_en_plazo: 1,
    respondidos_tardio: 0,
    sin_respuesta: 1,
    en_espera: 0,
    fecha_corte: '2026-12-05',
    cobertura: '2 de 15 presentados · 1 respondidos (corte 2026-12-05)',
    fuente: 'documento vecinal interno (procedencia declarada, sin firmantes — ADR-027)',
    pedidos: [
      {
        key: 'ped-iglesia-001',
        nodo_key: 'iglesia',
        bloque: 'Ruta provincial 412',
        tema: 'Bacheo del acceso a Rodeo',
        destinatario: 'DPV San Juan',
        fecha_presentacion: '2026-11-10',
        plazo_dias: 30,
        estado: 'presentado',
        respondido_en: null,
        nota_respuesta: null,
        estado_efectivo: 'sin_respuesta',
      },
      {
        key: 'ped-iglesia-002',
        nodo_key: 'iglesia',
        bloque: 'Calle urbana',
        tema: 'Señalización del casco céntrico',
        destinatario: 'DPV San Juan',
        fecha_presentacion: '2026-10-01',
        plazo_dias: 30,
        estado: 'respondido_en_plazo',
        respondido_en: '2026-10-20',
        nota_respuesta: 'programado para la temporada 2027',
        estado_efectivo: 'respondido_en_plazo',
      },
    ],
  },
  count: 2,
};

describe('normalizarTablero (Tablero 8 #775 — GET /api/pedidos?nodo=iglesia)', () => {
  it('normaliza el tablero real con cobertura y estados efectivos', () => {
    const t = normalizarTablero(TABLERO);
    expect(t).not.toBeNull();
    expect(t?.presentados).toBe(2);
    expect(t?.sin_respuesta).toBe(1);
    expect(t?.cobertura).toContain('2 de 15');
    expect(t?.pedidos).toHaveLength(2);
    expect(t?.pedidos[0]?.estado_efectivo).toBe('sin_respuesta');
    expect(t?.pedidos[1]?.respondido_en).toBe('2026-10-20');
  });

  it('404/500 o cuerpo sin data → null honesto', () => {
    expect(normalizarTablero({ success: false, error: 'fallo al armar el tablero de pedidos' })).toBeNull();
    expect(normalizarTablero(null)).toBeNull();
    expect(normalizarTablero({})).toBeNull();
  });
});

describe('normalizarPedidoDetalle (Tablero 8 #775 — GET /api/pedidos/:key)', () => {
  const DETALLE = {
    success: true,
    data: {
      key: 'ped-iglesia-001',
      nodo_key: 'iglesia',
      bloque: 'Ruta provincial 412',
      tema: 'Bacheo del acceso a Rodeo',
      destinatario: 'DPV San Juan',
      fecha_presentacion: '2026-11-10',
      plazo_dias: 30,
      estado: 'presentado',
      respondido_en: null,
      nota_respuesta: null,
      estado_efectivo: 'sin_respuesta',
      evidencia: [
        { cluster_key: 'feat-123', titulo: 'Bache km 12 RP 412', estado: 'verified' },
        { cluster_key: 'feat-456', titulo: null, estado: null },
      ],
      transiciones: [
        { estado_nuevo: 'presentado', occurred_at: '2026-11-10T00:00:00.000Z' },
      ],
    },
  };

  it('normaliza el seguimiento con línea de tiempo y evidencia', () => {
    const d = normalizarPedidoDetalle(DETALLE);
    expect(d).not.toBeNull();
    expect(d?.key).toBe('ped-iglesia-001');
    expect(d?.transiciones).toHaveLength(1);
    expect(d?.transiciones[0]?.estado_nuevo).toBe('presentado');
    expect(d?.evidencia).toHaveLength(2);
    expect(d?.evidencia[1]?.titulo).toBeNull();
  });

  it('404/500 o cuerpo sin data → null honesto (sin eco)', () => {
    expect(normalizarPedidoDetalle({ success: false, error: 'Pedido no encontrado' })).toBeNull();
    expect(normalizarPedidoDetalle(null)).toBeNull();
    expect(normalizarPedidoDetalle({})).toBeNull();
  });
});

describe('etiquetaEstadoPedido (lenguaje de vecino, R15: los estados llegan de la API)', () => {
  it('cubre los 4 estados conocidos sin inventar ninguno', () => {
    expect(Object.keys(ETIQUETAS_ESTADO_PEDIDO).sort()).toEqual([
      'presentado',
      'respondido_en_plazo',
      'respondido_tardio',
      'sin_respuesta',
    ]);
    expect(etiquetaEstadoPedido('sin_respuesta')).toContain('Sin respuesta');
    expect(etiquetaEstadoPedido('algo_nuevo')).toBe('algo_nuevo');
  });

  it('el nodo de la pantalla es el del piloto (D8: solo Iglesia)', () => {
    expect(NODO_PEDIDOS).toBe('iglesia');
  });
});
