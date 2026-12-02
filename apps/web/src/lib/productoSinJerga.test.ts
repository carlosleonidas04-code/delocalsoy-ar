import { describe, expect, it } from 'vitest';
import {
  CTA_REPORTAR,
  PIE_PRODUCTO,
  QUE_ES_PLATAFORMA,
  textoEstadoModeloFederado,
} from './productoTexto';

// OP-R1 (#725, épica #724): criterio rector ratificado — un extraño no ve
// ninguna sigla de ingeniería. La fuente única del texto visible al vecino
// es productoTexto.ts; esta prueba la guarda contra regresiones. R15: el
// resto del chunk se inventaría en CI de forma informativa (los artefactos
// A1–A4 y el DataSource sintético conservan códigos de contrato; su limpieza
// es slice posterior, declarado en el PR).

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

  it('los estados del modelo federado se expresan en claro (R5) y declaran el vacío', () => {
    expect(textoEstadoModeloFederado('sin_datos', null)).toContain('no está disponible');
    expect(textoEstadoModeloFederado('error', null)).toContain('No se pudo consultar');
  });

  it('el mensaje dinámico prevalece sobre el rótulo del estado', () => {
    expect(textoEstadoModeloFederado('error', 'mensaje específico')).toBe('mensaje específico');
  });

  it('el pie declara que la plataforma no es una alerta oficial (DL-13.2)', () => {
    expect(PIE_PRODUCTO).toContain('No es una alerta oficial');
  });
});
