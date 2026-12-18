// Slice 2 del rediseño del territorio — «Vitrina de comercios» en lenguaje de
// vecino. Prueba pura (sin DOM): ningún texto visible lleva jerga de
// ingeniería (OP-R1, épica #724), la ausencia se dice sin inventar (R15) y
// la historia nunca muestra hashes ni pseudónimos de personas (Ley 25.326).

import { describe, expect, it } from 'vitest';
import type { ComercioHistorialEntrada, ComercioItem } from './comercios';
import {
  EXPLICACION_HISTORIAL,
  INTRO_VITRINA,
  MENSAJE_CARGANDO_HISTORIAL,
  MENSAJE_CARGANDO_VITRINA,
  MENSAJE_ERROR_HISTORIAL,
  MENSAJE_ERROR_VITRINA,
  MENSAJE_HISTORIAL_VACIO,
  MENSAJE_VITRINA_VACIA,
  TITULO_VITRINA,
  descripcionHistorialVecino,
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

const T = '2026-12-01T10:00:00Z';
const ENTRADAS: ComercioHistorialEntrada[] = [
  { type: 'comercio.ingestado', occurred_at: T, sintetico: false },
  { type: 'comercio.estado_cambiado', estado_anterior: 'propuesto', estado_nuevo: 'aprobado', justificacion: 'ficha revisada', moderador_hash: 'abc123hash', occurred_at: T, sintetico: false },
  { type: 'comercio.titularidad_reclamada', metodo: 'expediente', occurred_at: T, sintetico: false },
  { type: 'comercio.titularidad_verificada', metodo: 'expediente', verificado_por_hash: 'zzz999hash', occurred_at: T, sintetico: false },
  { type: 'comercio.titularidad_desistida', metodo: null, occurred_at: T, sintetico: false },
  { type: 'comercio.habilitacion_actualizada', estado_anterior: 'en_tramite', estado_nuevo: 'verificada', fuente_key: 'fuente_interna_xyz', justificacion: 'presentó la habilitación', actualizado_por_hash: 'qqq777hash', occurred_at: T, sintetico: false },
  { type: 'comercio.atributos_editados', titular_hash: 'ttt555hash', occurred_at: T, sintetico: false },
];

function comercio(parcial: Partial<ComercioItem> = {}): ComercioItem {
  return {
    id: 'c1', titulo: 'Panadería La Esquina', descripcion: null, nodo_key: 'capital', subnodo_key: null,
    lat: null, lng: null, rubro: { id: 'food_drink', rama: null, label: 'Comida y bebida' },
    estado: 'aprobado', habilitacion_estado: 'verificada', titularidad_estado: 'sin_reclamo',
    estado_epistemico: 'verified', ...parcial,
  };
}

function textosVisibles(): string[] {
  return [
    TITULO_VITRINA, INTRO_VITRINA, MENSAJE_CARGANDO_VITRINA, MENSAJE_ERROR_VITRINA, MENSAJE_VITRINA_VACIA,
    MENSAJE_CARGANDO_HISTORIAL, MENSAJE_ERROR_HISTORIAL, MENSAJE_HISTORIAL_VACIO, EXPLICACION_HISTORIAL,
    ...TODAS_LAS_CLAVES_HABILITACION.map(etiquetaHabilitacionVecino),
    ...TODAS_LAS_CLAVES_TITULAR.map(etiquetaTitularVecino),
    ...TODOS_LOS_ESTADOS_FICHA.map(etiquetaEstadoFichaVecino),
    etiquetaOrigenVecino(true), etiquetaOrigenVecino(false),
    etiquetaNodoVecino('capital'), etiquetaNodoVecino('caucete'), etiquetaNodoVecino('iglesia'),
    textoCantidadComercios(0), textoCantidadComercios(1), textoCantidadComercios(5),
    ...ENTRADAS.map(descripcionHistorialVecino),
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

describe('Vitrina de comercios — privacidad del historial (Ley 25.326)', () => {
  it('ninguna entrada muestra hashes, pseudónimos ni claves internas', () => {
    for (const e of ENTRADAS) {
      const texto = descripcionHistorialVecino(e);
      for (const secreto of ['abc123hash', 'zzz999hash', 'qqq777hash', 'ttt555hash', 'fuente_interna_xyz', 'expediente']) {
        expect(texto.includes(secreto), 'se filtró "' + secreto + '" en: ' + texto).toBe(false);
      }
    }
  });

  it('cada cambio dice qué pasó y conserva el motivo público', () => {
    expect(descripcionHistorialVecino(ENTRADAS[1])).toContain('«propuesta» a «aprobada»');
    expect(descripcionHistorialVecino(ENTRADAS[1])).toContain('Motivo: «ficha revisada»');
    expect(descripcionHistorialVecino(ENTRADAS[5])).toContain('«Habilitación en trámite» a «Habilitación verificada»');
    expect(descripcionHistorialVecino(ENTRADAS[5])).toContain('Motivo: «presentó la habilitación»');
  });

  it('sin motivo no se inventa uno', () => {
    const sinMotivo: ComercioHistorialEntrada = { ...(ENTRADAS[1] as Extract<ComercioHistorialEntrada, { type: 'comercio.estado_cambiado' }>), justificacion: '  ' };
    expect(descripcionHistorialVecino(sinMotivo)).not.toContain('Motivo');
  });

  it('un estado de ficha desconocido se declara sin clasificar y no muestra el código', () => {
    const raro: ComercioHistorialEntrada = { ...(ENTRADAS[1] as Extract<ComercioHistorialEntrada, { type: 'comercio.estado_cambiado' }>), estado_nuevo: 'codigo_raro_42' };
    const texto = descripcionHistorialVecino(raro);
    expect(texto).toContain('sin clasificar');
    expect(texto).not.toContain('codigo_raro_42');
  });
});
