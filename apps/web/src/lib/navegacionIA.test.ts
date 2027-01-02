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
  rutaNodoDesdeHash,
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

  it('itinerario de nodo: #nodo/:key y #nodo/:key/:sub resuelven al destino Mapa (IT-R5, WP-0.6·2)', () => {
    expect(destinoDesdeHash('#nodo/capital')).toBe('mapa');
    expect(destinoDesdeHash('#nodo/sj_capital_centro')).toBe('mapa');
    expect(destinoDesdeHash('#nodo/capital/centro')).toBe('mapa');
    // La FORMA con subnodo es válida aunque «extra» no esté en el catálogo:
    // la EXISTENCIA la valida App contra el catálogo (R15), no el parseo.
    expect(destinoDesdeHash('#nodo/capital/extra')).toBe('mapa');
    expect(destinoDesdeHash('#nodo/Capital')).toBeNull();
    expect(destinoDesdeHash('#nodo/')).toBeNull();
    expect(destinoDesdeHash('#nodo/capital/')).toBeNull();
    expect(destinoDesdeHash('#nodo/capital/centro/extra')).toBeNull();
    expect(destinoDesdeHash('#nodo/Capital/centro')).toBeNull();
    expect(destinoDesdeHash('#nodo/capital/Centro')).toBeNull();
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
  it('#comercio/:id abre la ficha y #lugar/:id va al Portal', () => {
    expect(destinoDesdeHash('#comercio/abc-123')).toBe('comercio');
    expect(destinoDesdeHash('#comercio/ABC_9')).toBe('comercio');
    expect(destinoDesdeHash('#lugar/xyz')).toBe('portalParte');
  });
  it('parseo estricto: sin id, con barras, con caracteres raros o demasiado largo no cambian el destino', () => {
    for (const h of ['#comercio/', '#comercio', '#comercio/a/b', '#comercio/a b', '#comercio/a%20b', '#lugar/', '#lugar/../x', '#lugar/<x>', '#COMERCIO/a']) {
      expect(destinoDesdeHash(h)).toBeNull();
    }
    expect(destinoDesdeHash('#comercio/' + 'a'.repeat(65))).toBeNull();
    expect(destinoDesdeHash('#comercio/' + 'a'.repeat(64))).toBe('comercio');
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

describe('WP-0.6·2 — un solo parseo de #nodo/:clave/:sub (H-2, ficha §3.1)', () => {
  it('rutaNodoDesdeHash: la misma forma que decide el destino alimenta la ruta de App', () => {
    expect(rutaNodoDesdeHash('#nodo/capital')).toEqual({ nodo: 'capital', sub: null });
    expect(rutaNodoDesdeHash('#nodo/capital/centro')).toEqual({ nodo: 'capital', sub: 'centro' });
    expect(rutaNodoDesdeHash('#nodo/sarmiento/alto-de-sierra-este')).toEqual({
      nodo: 'sarmiento',
      sub: 'alto-de-sierra-este',
    });
  });

  it('rutaNodoDesdeHash: parseo estricto, cualquier otra forma da null (R15)', () => {
    for (const h of [
      '',
      '#',
      '#mapa',
      '#lab',
      '#demo',
      '#nodo',
      '#nodo/',
      '#nodo/Capital',
      '#nodo/capital/',
      '#nodo/capital//centro',
      '#nodo/capital/centro/extra',
      'mapa',
    ]) {
      expect(rutaNodoDesdeHash(h)).toBeNull();
    }
    expect(rutaNodoDesdeHash(null)).toBeNull();
    expect(rutaNodoDesdeHash(undefined)).toBeNull();
  });

  it('tabla §4 del WP-2.1: cada forma de hash abre la pantalla de la tabla', () => {
    expect(destinoDesdeHash('')).toBe('inicio');
    expect(destinoDesdeHash('#')).toBe('inicio');
    expect(destinoDesdeHash('#inicio')).toBe('inicio');
    expect(destinoDesdeHash('#mapa')).toBe('mapa');
    expect(destinoDesdeHash('#preguntar')).toBe('preguntar');
    expect(destinoDesdeHash('#mas')).toBe('mas');
    expect(destinoDesdeHash('#portal')).toBe('portal');
    expect(destinoDesdeHash('#reportar')).toBe('reportar');
    expect(destinoDesdeHash('#nodo/capital')).toBe('mapa');
    expect(destinoDesdeHash('#nodo/capital/centro')).toBe('mapa');
    expect(destinoDesdeHash('#comercio/abc-123')).toBe('comercio');
    expect(destinoDesdeHash('#lugar/xyz-9')).toBe('portalParte');
    expect(destinoDesdeHash('#lab')).toBe('lab');
    // «#demo» no tiene pantalla hoy: parseo estricto, el destino no cambia.
    // Su fila de la tabla se monta con el router por tabla (WP-2.1).
    expect(destinoDesdeHash('#demo')).toBeNull();
  });

  it('anti-ranking: la ruta parseada no produce puntaje ni comparación', () => {
    const serializado = JSON.stringify(rutaNodoDesdeHash('#nodo/capital/centro')).toLowerCase();
    expect(serializado).not.toMatch(/puntaje|ranking|score|posicion|mejor|peor/);
  });
});
