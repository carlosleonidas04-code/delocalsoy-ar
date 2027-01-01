// Slice 2 del rediseño del territorio — «Vitrina de comercios» en lenguaje de
// vecino. Prueba pura (sin DOM): ningún texto visible lleva jerga de
// ingeniería (OP-R1, épica #724), la ausencia se dice sin inventar (R15) y
// la historia nunca muestra hashes ni pseudónimos de personas (Ley 25.326).

import { describe, expect, it } from 'vitest';
import type { ComercioItem } from './comercios';
import {
  INTRO_VITRINA,
  MENSAJE_CARGANDO_VITRINA,
  MENSAJE_ERROR_VITRINA,
  MENSAJE_VITRINA_VACIA,
  TITULO_VITRINA,
  comoAtiende,
  etiquetaEstadoFichaVecino,
  etiquetaHabilitacionVecino,
  etiquetaNodoVecino,
  etiquetaOrigenVecino,
  etiquetaRubroVecino,
  etiquetaTitularVecino,
  etiquetaZonaVecino,
  fechaCortaVecino,
  textoCantidadComercios,
} from './comerciosVitrinaTexto';

const PROHIBIDAS = [
  'HITUB', 'PostGIS', 'SHA-256', 'Ed25519', 'CORE-0', 'Track A', 'Sincronizar núcleo',
  'ADR', 'R15', 'R5', 'MK-', 'MARKET-CAP', 'F-3', 'epistémic', 'sello', 'hash', 'pseudónim',
  'ingesta', 'append', 'null', 'seed', 'DataSource', 'Ley 25.326', 'VIG-',
];

const TODAS_LAS_CLAVES_HABILITACION = ['verificada', 'en_tramite', 'silencio_positivo', 'unknown', 'sin_dato', 'algo_nuevo'];
const TODAS_LAS_CLAVES_TITULAR = ['sin_reclamo', 'reclamada', 'verificada', 'desistida', 'rechazada', 'algo_nuevo'];
const TODOS_LOS_ESTADOS_FICHA = ['verified', 'community_validated', 'pending', 'synthetic_demo', 'algo_nuevo'];

function comercio(parcial: Partial<ComercioItem> = {}): ComercioItem {
  return {
    id: 'c1', titulo: 'Panadería La Esquina', descripcion: null, horario: null, vidriera: null, atributos: { venta_directa: false, delivery: false, pagos: [], accesibilidad: 'unknown' }, nodo_key: 'capital', subnodo_key: null,
    lat: null, lng: null, rubro: { id: 'food_drink', rama: null, label: 'Comida y bebida' },
    estado: 'aprobado', habilitacion_estado: 'verificada', titularidad_estado: 'sin_reclamo',
    estado_epistemico: 'verified', ...parcial,
  };
}

function textosVisibles(): string[] {
  return [
    TITULO_VITRINA, INTRO_VITRINA, MENSAJE_CARGANDO_VITRINA, MENSAJE_ERROR_VITRINA, MENSAJE_VITRINA_VACIA,
    ...TODAS_LAS_CLAVES_HABILITACION.map(etiquetaHabilitacionVecino),
    ...TODAS_LAS_CLAVES_TITULAR.map(etiquetaTitularVecino),
    ...TODOS_LOS_ESTADOS_FICHA.map(etiquetaEstadoFichaVecino),
    etiquetaOrigenVecino(true), etiquetaOrigenVecino(false),
    etiquetaNodoVecino('capital'), etiquetaNodoVecino('caucete'), etiquetaNodoVecino('iglesia'),
    textoCantidadComercios(0), textoCantidadComercios(1), textoCantidadComercios(5),
  ];
}

describe('Vitrina de comercios — lenguaje de vecino (OP-R1)', () => {
  it('ningún texto visible contiene jerga de ingeniería', () => {
    for (const texto of textosVisibles()) {
      for (const prohibida of PROHIBIDAS) {
        expect(texto.includes(prohibida), 'jerga "' + prohibida + '" en: ' + texto).toBe(false);
      }
    }
  });

  it('el reclamo rechazado por moderación tiene su texto (estado «rechazada», M-A #1037)', () => {
    expect(etiquetaTitularVecino('rechazada')).toBe('Reclamo de titular rechazado por moderación');
  });

it('un valor desconocido nunca muestra su código crudo (R15: se declara sin clasificar)', () => {
    expect(etiquetaHabilitacionVecino('algo_nuevo')).toBe('Habilitación sin dato');
    expect(etiquetaTitularVecino('algo_nuevo')).toBe('Titular sin dato');
    expect(etiquetaEstadoFichaVecino('algo_nuevo')).toBe('Estado sin clasificar');
  });
});

describe('Vitrina de comercios — honestidad de la ausencia (R15)', () => {
  it('el rubro sin etiqueta dice «sin dato» y no expone el código', () => {
    const sin = comercio({ rubro: { id: 'cat-123-legado', rama: null, label: null } });
    expect(etiquetaRubroVecino(sin)).toBe('Rubro sin dato');
    expect(etiquetaRubroVecino(sin)).not.toContain('cat-123');
    expect(etiquetaRubroVecino(comercio())).toBe('Comida y bebida');
  });

  it('la vitrina vacía se dice «todavía no hay», no «cero»', () => {
    expect(textoCantidadComercios(0)).toBe('Todavía no hay comercios publicados');
    expect(textoCantidadComercios(1)).toBe('1 comercio publicado');
    expect(textoCantidadComercios(3)).toBe('3 comercios publicados');
  });

  it('lo de demostración se declara siempre, y lo real se llama registro real', () => {
    expect(etiquetaOrigenVecino(true)).toBe('Ejemplo de demostración');
    expect(etiquetaOrigenVecino(false)).toBe('Registro real');
    expect(etiquetaEstadoFichaVecino('synthetic_demo')).toBe('Ejemplo de demostración');
  });

  it('la zona se vuelve legible sin inventar un nombre; sin subnodo no hay zona', () => {
    expect(etiquetaZonaVecino('centro-civico')).toBe('Zona Centro civico');
    expect(etiquetaZonaVecino(null)).toBeNull();
    expect(etiquetaZonaVecino('  ')).toBeNull();
  });

  it('el nodo conocido tiene nombre propio y el desconocido no se esconde', () => {
    expect(etiquetaNodoVecino('iglesia')).toBe('Nodo Valle de Iglesia');
    expect(etiquetaNodoVecino('otro')).toBe('Nodo otro');
  });

  it('la fecha corta solo sale de un instante legible', () => {
    expect(fechaCortaVecino('2026-12-01T10:00:00Z')).toBe('2026-12-01');
    expect(fechaCortaVecino('ayer')).toBeNull();
    expect(fechaCortaVecino('')).toBeNull();
  });
});

describe('Vitrina de comercios — cómo atiende', () => {
  it('dice solo lo que contó, y un pago que no conoce no se muestra', () => {
    const nada = { venta_directa: false, delivery: false, pagos: [], accesibilidad: 'unknown' };
    expect(comoAtiende(nada)).toBeNull();
    expect(comoAtiende({ ...nada, pagos: ['cripto'] })).toBeNull();
    expect(comoAtiende({ venta_directa: true, delivery: true, pagos: ['efectivo', 'qr', 'debito'], accesibilidad: 'no_tiene' })).toBe(
      'Vende en el local. Hace envíos. Se paga con efectivo, QR o débito. No puede entrar una silla de ruedas.',
    );
  });
});
