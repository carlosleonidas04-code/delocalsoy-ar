import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { hashContenido, hashSello, seudonimo } from './hash.js';

// Compatibilidad (regla 2 del WP-1.1, aceptación §2.6): los formatos se
// reproducen EXACTAMENTE. Las dos redacciones vigentes (radiografía §1 de
// la especificación) son la misma fórmula con dos nombres; se copian acá
// verbatim como referencia congelada para que una deriva del núcleo rompa
// esta prueba antes de tocar una ruta.
const TIPO = 'activo.creado';
const OCURRIDO = new Date('2026-12-19T15:04:05.678Z');
const PAYLOAD = { subnodo_key: 'sj_rawson_b_algo', titulo: 'prueba del núcleo', cantidad: 3 };

describe('hashSello reproduce las dos redacciones vigentes', () => {
  it('redacción de routes/activos.ts (sellarEvento)', () => {
    // Verbatim de apps/api/src/routes/activos.ts.
    const type = TIPO;
    const occurredAt = OCURRIDO;
    const payload = PAYLOAD;
    const hash = createHash('sha256')
      .update(type + '|' + occurredAt.toISOString() + '|' + JSON.stringify(payload))
      .digest('hex');
    expect(hashSello(TIPO, OCURRIDO, PAYLOAD)).toBe(hash);
  });

  it('redacción de routes/alertas.ts (sellar, hash inline en el create)', () => {
    // Verbatim de apps/api/src/routes/alertas.ts.
    const tipoSello = TIPO;
    const occurredAt = OCURRIDO;
    const payloadSello = PAYLOAD;
    const hash = createHash('sha256')
      .update(tipoSello + '|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello))
      .digest('hex');
    expect(hashSello(TIPO, OCURRIDO, PAYLOAD)).toBe(hash);
  });

  it('hex entero de 64 caracteres y sensible a la fecha (propiedad vigente)', () => {
    const h = hashSello(TIPO, OCURRIDO, PAYLOAD);
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(hashSello(TIPO, new Date(OCURRIDO.getTime() + 1), PAYLOAD)).not.toBe(h);
  });
});

describe('seudonimo reproduce el formato de los 40 dominios', () => {
  it('sha256(usuarioId) hex cortado a 32, para tres ids de ejemplo', () => {
    for (const usuarioId of ['vecina-de-rawson-1', 'usuario.prueba.2', 'id-con-eñe-3']) {
      // Verbatim de routes/activos.ts y routes/alertas.ts.
      const esperado = createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
      const s = seudonimo(usuarioId);
      expect(s).toBe(esperado);
      expect(s).toMatch(/^[0-9a-f]{32}$/);
    }
  });
});

describe('hashContenido (idempotencia por contenido, sin fecha)', () => {
  it('sha256(texto) hex entero, igual para el mismo texto', () => {
    const texto = 'portafolio|alta|sj_rawson';
    expect(hashContenido(texto)).toBe(createHash('sha256').update(texto).digest('hex'));
    expect(hashContenido('a')).not.toBe(hashContenido('b'));
  });
});
