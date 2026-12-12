// Slice 5 del rediseño del territorio — «Pedidos a Vialidad y seguimiento».
// Prueba pura (sin DOM): lenguaje de vecino (OP-R1, épica #724), ausencia dicha
// sin inventar (R15), sin puntaje ni ranking y nada técnico a la vista.

import { describe, expect, it } from 'vitest';
import * as P from './pedidosDPVTexto';

const PROHIBIDAS = [
  'HITUB', 'PostGIS', 'SHA-256', 'Ed25519', 'CORE-0', 'Track A', 'Sincronizar núcleo',
  'ADR', 'R15', 'R5', 'NCAP', 'VIG-', 'DPV', 'HTTP', 'null', 'sello', 'derivad', 'cluster', 'AMC', 'pc-',
];

describe('Pedidos a Vialidad — cantidades honestas', () => {
  it('el primer día dice «0 de 15», no una lista inventada', () => {
    expect(P.textoPresentados(0, 15)).toBe('0 de 15 pedidos presentados');
    expect(P.textoPresentados(1, 15)).toBe('1 de 15 pedidos presentados');
    expect(P.textoPresentados(7, 15)).toBe('7 de 15 pedidos presentados');
  });

  it('sin total esperado se dice solo lo presentado', () => {
    expect(P.textoPresentados(3, 0)).toBe('3 pedidos presentados');
  });

  it('el resumen va en orden fijo, con palabra y marca en «sin respuesta»', () => {
    const r = P.textosResumenPedidos({ en_espera: 2, respondidos_en_plazo: 1, respondidos_tardio: 0, sin_respuesta: 3, fecha_corte: '2026-12-11' });
    expect(r).toEqual([
      'En espera de respuesta: 2',
      '✓ Respondidos en plazo: 1',
      'Respondidos fuera de plazo: 0',
      '✕ Sin respuesta (venció el plazo): 3',
    ]);
  });

  it('los estados llevan palabra (nunca solo color) y «sin respuesta» lleva ✕', () => {
    expect(P.etiquetaEstadoPedidoVecino('sin_respuesta')).toContain('✕');
    expect(P.etiquetaEstadoPedidoVecino('sin_respuesta')).toContain('Sin respuesta');
    expect(P.etiquetaEstadoPedidoVecino('presentado')).toBe('En espera de respuesta');
  });

  it('un estado desconocido no se muestra crudo', () => {
    expect(P.etiquetaEstadoPedidoVecino('codigo_raro')).toBe('Estado sin clasificar');
  });

  it('declara que no hay puntajes ni comparaciones', () => {
    expect(P.NOTA_SIN_PUNTAJE).toContain('sin puntajes');
  });
});

describe('Pedidos a Vialidad — fechas y datos que faltan', () => {
  it('las fechas salen DD/MM/AAAA, de fecha o de instante', () => {
    expect(P.fechaPedido('2026-12-05')).toBe('05/12/2026');
    expect(P.fechaPedido('2026-12-05T14:30:00.000Z')).toBe('05/12/2026');
    expect(P.fechaPedido('ayer')).toBeNull();
    expect(P.textoCorte('2026-12-11')).toBe('Datos al 11/12/2026');
    expect(P.textoCorte('')).toBe('Datos sin fecha de corte');
    expect(P.textoPresentadoEl('x')).toBe('Fecha de presentación sin dato');
  });

  it('el plazo y la respuesta dicen lo que falta', () => {
    expect(P.textoPlazo(30)).toBe('Plazo: 30 días');
    expect(P.textoPlazo(1)).toBe('Plazo: 1 día');
    expect(P.textoPlazo(0)).toBe('Plazo sin dato');
    expect(P.textoRespondidoEl(null)).toBeNull();
    expect(P.textoRespondidoEl('2026-12-09')).toBe('Respondido el 09/12/2026');
  });

  it('el grupo solo se muestra si es una letra A–E', () => {
    expect(P.textoGrupo('B')).toBe('Grupo B');
    expect(P.textoGrupo('bloque-x')).toBeNull();
    expect(P.textoGrupo('')).toBeNull();
    expect(P.textoDestino({ bloque: 'A', destinatario: 'Vialidad Provincial' })).toBe('Vialidad Provincial · Grupo A');
    expect(P.textoDestino({ bloque: '', destinatario: ' ' })).toBe('Destinatario sin dato');
  });

  it('el seguimiento no muestra claves técnicas', () => {
    expect(P.tituloSeguimiento('Bacheo ruta 150')).toBe('Seguimiento: Bacheo ruta 150');
    expect(P.tituloSeguimiento(' ')).toBe('Seguimiento: pedido sin título');
    expect(P.textoTituloEvidencia(null)).toBe('Reporte sin título');
    expect(P.textoTituloEvidencia('  ')).toBe('Reporte sin título');
    expect(P.textoPaso('respondido_en_plazo', '2026-12-09T10:00:00Z')).toBe('09/12/2026 — ✓ Respondido en plazo');
    expect(P.textoPaso('xx', 'mal')).toBe('Fecha sin dato — Estado sin clasificar');
    expect(P.textoEvidenciaCantidad(1)).toBe('1 reporte de vecinos asociado');
    expect(P.textoEvidenciaCantidad(4)).toBe('4 reportes de vecinos asociados');
  });
});

describe('Pedidos a Vialidad — orden sin ranking', () => {
  it('ordena por fecha de presentación y desempata por tema, sin tocar la entrada', () => {
    const entrada = [
      { key: 'c', fecha_presentacion: '2026-12-09', tema: 'Banquinas' },
      { key: 'a', fecha_presentacion: '2026-12-01', tema: 'Zanjas' },
      { key: 'b', fecha_presentacion: '2026-12-09', tema: 'Alcantarillas' },
    ];
    expect(P.ordenarPedidos(entrada).map((x) => x.key)).toEqual(['a', 'b', 'c']);
    expect(entrada.map((x) => x.key)).toEqual(['c', 'a', 'b']);
  });
});

describe('Pedidos a Vialidad — lenguaje de vecino (OP-R1)', () => {
  it('ningún texto visible contiene jerga ni siglas de ingeniería', () => {
    const fijos = Object.values(P).filter((v): v is string => typeof v === 'string');
    const dinamicos = [
      ...['presentado', 'sin_respuesta', 'respondido_en_plazo', 'respondido_tardio', 'xyz'].map(P.etiquetaEstadoPedidoVecino),
      ...P.textosResumenPedidos({ en_espera: 0, respondidos_en_plazo: 0, respondidos_tardio: 0, sin_respuesta: 0, fecha_corte: '' }),
      P.textoPresentados(0, 15), P.textoCorte(''), P.textoPlazo(0), P.textoEvidenciaCantidad(2), P.textoTituloEvidencia(null),
    ];
    for (const t of [...fijos, ...dinamicos]) {
      for (const p of PROHIBIDAS) expect(t.includes(p), 'jerga "' + p + '" en: ' + t).toBe(false);
    }
  });
});
