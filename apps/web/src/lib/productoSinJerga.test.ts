import { describe, expect, it } from 'vitest';
import {
  CTA_REPORTAR,
  PIE_PRODUCTO,
  PORTAL_COMO_FUNCIONA,
  PORTAL_REPUTACION,
  PORTAL_TRANSPARENCIA,
  PORTAL_VACIOS,
  QUE_ES_PLATAFORMA,
  textoEstadoModeloFederado,
} from './productoTexto';
import { COMPONENTES_A1 } from './artefactoA1';
import { COMPONENTES_A3 } from './artefactoA3';
import { COMPONENTES_A4, MATRIZ_SELLOS_V0_2 } from './artefactoA4';
import { METADATOS_BLOQUE, SUPERFICIES_BLOQUE } from './atlasTerritorial';
import {
  FOCO_SINTETICO_NODO,
  HORIZONTE_EVIDENCIA_SINTETICA_1,
  HORIZONTE_EVIDENCIA_SINTETICA_2,
  TITULO_EVIDENCIA_SINTETICA_MAPA,
} from './dataSource';

// OP-R1 (#725, épica #724): criterio rector ratificado — un extraño no ve
// ninguna sigla de ingeniería. La fuente única del texto visible al vecino
// es productoTexto.ts; esta prueba la guarda contra regresiones. R15: el
// resto del chunk se inventaría en CI de forma informativa (los artefactos
// A1–A4 y el DataSource sintético conservan códigos de contrato; su limpieza
// es slice posterior, declarado en el PR).
//
// Slice posterior EJECUTADO (#733): la superficie visible de A1–A4, matriz
// de sellos, Atlas y modo sintético también queda bajo el gate (los
// comentarios de código, los identificadores de rol del contrato y el
// parámetro de algoritmo de WebCrypto NO son superficie de producto y
// conservan su traza de desarrollo).

const PROHIBIDAS = [
  'HITUB',
  'PostGIS',
  'SHA-256',
  'Ed25519',
  'CORE-0',
  'Track A',
  'Sincronizar núcleo',
];

const TEXTOS_DE_PRODUCTO: string[] = [
  QUE_ES_PLATAFORMA,
  PIE_PRODUCTO,
  CTA_REPORTAR,
  PORTAL_COMO_FUNCIONA,
  PORTAL_REPUTACION,
  PORTAL_TRANSPARENCIA,
  ...PORTAL_VACIOS.map((v) => v.modulo + ' ' + v.cubre + ' ' + v.noCubre),
  textoEstadoModeloFederado('cargando', null),
  textoEstadoModeloFederado('ok', null),
  textoEstadoModeloFederado('sin_datos', null),
  textoEstadoModeloFederado('error', null),
];

describe('OP-R1: producto sin jerga (épica #724, #725)', () => {
  it('ningún texto de producto contiene las 7 cadenas prohibidas', () => {
    for (const texto of TEXTOS_DE_PRODUCTO) {
      for (const prohibida of PROHIBIDAS) {
        expect(texto.includes(prohibida)).toBe(false);
      }
    }
  });

  it('los estados del mapa se expresan en claro (R5): «capas del mapa» (CA-R4) y declaran el vacío', () => {
    expect(textoEstadoModeloFederado('cargando', null)).toContain('capas del mapa');
    expect(textoEstadoModeloFederado('sin_datos', null)).toContain('no están disponibles');
    expect(textoEstadoModeloFederado('error', null)).toContain('No se pudo conectar');
    expect(textoEstadoModeloFederado('ok', null)).toContain('Capas del mapa');
  });

  it('el mensaje dinámico prevalece sobre el rótulo del estado', () => {
    expect(textoEstadoModeloFederado('error', 'mensaje específico')).toBe('mensaje específico');
  });

  it('el pie declara que la plataforma no es una alerta oficial (DL-13.2)', () => {
    expect(PIE_PRODUCTO).toContain('No es una alerta oficial');
  });

  it('#733: los catálogos A1–A4 visibles no contienen las cadenas prohibidas', () => {
    const textosVisibles: string[] = [
      ...COMPONENTES_A1.map((c) => c.titulo + ' ' + c.detalle),
      ...COMPONENTES_A3.map((c) => c.titulo + ' ' + c.resumen + ' ' + c.traza),
      ...COMPONENTES_A4.map((c) => c.titulo + ' ' + c.resumen + ' ' + c.traza),
      ...MATRIZ_SELLOS_V0_2.map((f) => f.sello + ' ' + f.dominio + ' ' + f.origen),
    ];
    for (const texto of textosVisibles) {
      for (const prohibida of PROHIBIDAS) {
        expect(texto.includes(prohibida), 'jerga "' + prohibida + '" en: ' + texto.slice(0, 80)).toBe(false);
      }
    }
  });

  it('#733: el Atlas (títulos y superficies) no contiene las cadenas prohibidas', () => {
    for (const bloque of Object.values(METADATOS_BLOQUE)) {
      for (const prohibida of PROHIBIDAS) {
        expect(bloque.titulo.includes(prohibida)).toBe(false);
        expect(bloque.descripcion.includes(prohibida)).toBe(false);
      }
    }
    for (const superficie of Object.values(SUPERFICIES_BLOQUE)) {
      for (const prohibida of PROHIBIDAS) {
        expect(superficie.superficie.includes(prohibida)).toBe(false);
      }
    }
  });

  it('#733: las etiquetas visibles del modo sintético no contienen las cadenas prohibidas', () => {
    const etiquetas = [
      FOCO_SINTETICO_NODO,
      TITULO_EVIDENCIA_SINTETICA_MAPA,
      HORIZONTE_EVIDENCIA_SINTETICA_1,
      HORIZONTE_EVIDENCIA_SINTETICA_2,
    ];
    for (const etiqueta of etiquetas) {
      for (const prohibida of PROHIBIDAS) {
        expect(etiqueta.includes(prohibida)).toBe(false);
      }
    }
  });
});
