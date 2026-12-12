import { describe, expect, it } from 'vitest';

// Carcasa #945 (DH 2026-12-09): 5 destinos equivalentes en la barra +
// Reportar como acción primaria (no es el sexto par). Parseo estricto:
// un hash no reconocido NUNCA cambia el destino (R15). #reportar y #portal
// siguen resolviendo a una vista real.

import {
  ACCION_PRIMARIA,
  comercioIdDesdeHash,
  DESTINOS_IA,
  destinoDesdeHash,
  hashDeComercio,
  hashDeDestino,
  hashDeLugar,
  lugarIdDesdeHash,
  tituloDeDestino,
} from './navegacionIA';

describe('carcasa #945 — 5 destinos equivalentes + Reportar como acción primaria', () => {
  it('sin hash abre Inicio; la barra y la acción primaria y Transparencia resuelven', () => {
    expect(destinoDesdeHash('')).toBe('inicio');
    expect(destinoDesdeHash('#')).toBe('inicio');
    expect(destinoDesdeHash('#inicio')).toBe('inicio');
    expect(destinoDesdeHash('#mapa')).toBe('mapa');
    expect(destinoDesdeHash('#preguntar')).toBe('preguntar');
    expect(destinoDesdeHash('#mas')).toBe('mas');
    expect(destinoDesdeHash('#portal')).toBe('portal');
    expect(destinoDesdeHash('#reportar')).toBe('reportar');
    expect(destinoDesdeHash('#lab')).toBe('lab');
  });

  it('itinerario de nodo: #nodo/:key resuelve al destino Mapa (IT-R5, épica #607)', () => {
    expect(destinoDesdeHash('#nodo/capital')).toBe('mapa');
    expect(destinoDesdeHash('#nodo/sj_capital_centro')).toBe('mapa');
    expect(destinoDesdeHash('#nodo/Capital')).toBeNull();
    expect(destinoDesdeHash('#nodo/')).toBeNull();
    expect(destinoDesdeHash('#nodo/capital/extra')).toBeNull();
  });

  it('hash desconocido → null: el destino NO cambia (R15: jamás asume)', () => {
    expect(destinoDesdeHash('#demo')).toBeNull();
    expect(destinoDesdeHash('#plataforma-territorial-real')).toBeNull();
    expect(destinoDesdeHash('#nodos-federados')).toBeNull();
    expect(destinoDesdeHash('#NODO/capital')).toBeNull();
    expect(destinoDesdeHash('mapa')).toBeNull();
    expect(destinoDesdeHash('#PORTAL')).toBeNull();
  });

  it('round-trip de la barra, de Reportar y de Transparencia', () => {
    for (const d of DESTINOS_IA) {
      expect(destinoDesdeHash(d.hash)).toBe(d.id);
      expect(hashDeDestino(d.id)).toBe(d.hash);
    }
    expect(destinoDesdeHash(ACCION_PRIMARIA.hash)).toBe('reportar');
    expect(hashDeDestino('reportar')).toBe('#reportar');
    expect(destinoDesdeHash(hashDeDestino('lab'))).toBe('lab');
  });

  it('anti-ranking: 5 pares, orden fijo de los mockups, Reportar fuera de la barra', () => {
    expect(DESTINOS_IA).toHaveLength(5);
    expect(DESTINOS_IA.map((d) => d.id)).toEqual(['inicio', 'mapa', 'preguntar', 'mas', 'portal']);
    expect(DESTINOS_IA.some((d) => d.id === 'reportar')).toBe(false);
    expect(ACCION_PRIMARIA.id).toBe('reportar');
    expect(ACCION_PRIMARIA.titulo).toBe('Reportar');
    for (const d of DESTINOS_IA) {
      expect(d.titulo.length).toBeGreaterThanOrEqual(3);
      expect(/^(PIZ|REF|EV|ADR|PR|IT-|NCAP|VIG|MK)/.test(d.titulo)).toBe(false);
      expect(d.descripcion.length).toBeGreaterThanOrEqual(10);
    }
    const serializado = JSON.stringify(DESTINOS_IA).toLowerCase();
    expect(serializado).not.toMatch(/puntaje|ranking|score|posicion|mejor|peor/);
  });

  it('el título anunciado no cae al id crudo', () => {
    expect(tituloDeDestino('reportar')).toBe('Reportar');
    expect(tituloDeDestino('portal')).toBe('Portal');
    expect(tituloDeDestino('lab')).toBe('Transparencia');
    expect(tituloDeDestino('inicio')).toBe('Inicio');
  });
});

describe('F5 — enlaces a fichas concretas', () => {
  it('#comercio/:id va a Más y #lugar/:id va al Portal', () => {
    expect(destinoDesdeHash('#comercio/abc-123')).toBe('mas');
    expect(destinoDesdeHash('#comercio/ABC_9')).toBe('mas');
    expect(destinoDesdeHash('#lugar/xyz')).toBe('portal');
  });
  it('parseo estricto: sin id, con barras, con caracteres raros o demasiado largo no cambian el destino', () => {
    for (const h of ['#comercio/', '#comercio', '#comercio/a/b', '#comercio/a b', '#comercio/a%20b', '#lugar/', '#lugar/../x', '#lugar/<x>', '#COMERCIO/a']) {
      expect(destinoDesdeHash(h)).toBeNull();
    }
    expect(destinoDesdeHash('#comercio/' + 'a'.repeat(65))).toBeNull();
    expect(destinoDesdeHash('#comercio/' + 'a'.repeat(64))).toBe('mas');
  });
  it('lee y arma el id (round-trip) y rechaza ids no seguros', () => {
    expect(comercioIdDesdeHash('#comercio/c1')).toBe('c1');
    expect(comercioIdDesdeHash('#lugar/c1')).toBeNull();
    expect(lugarIdDesdeHash('#lugar/l_9')).toBe('l_9');
    expect(hashDeComercio('c1')).toBe('#comercio/c1');
    expect(hashDeLugar('l_9')).toBe('#lugar/l_9');
    expect(comercioIdDesdeHash(hashDeComercio('Ab-1') ?? '')).toBe('Ab-1');
    expect(hashDeComercio('a/b')).toBeNull();
    expect(hashDeLugar('')).toBeNull();
  });
});
