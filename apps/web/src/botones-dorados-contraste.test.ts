// WP-0.14 (plan de lanzamiento #1107): los botones dorados se leen en los dos
// temas. Hallazgo del recorrido de la alfa (22-dic-2026): «Crear cuenta y
// enviar» tomaba la tinta del tema y en oscuro quedaba casi blanca sobre
// dorado (1,38:1; WCAG 1.4.3 pide 4,5:1). Node pura (sin DOM, sin red).

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const leer = (ruta: string) => readFileSync(new URL(ruta, import.meta.url), 'utf8');

/** Reglas de la hoja con fondo dorado: selector y declaraciones. */
const doradas = [...leer('./styles.css').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, selector, cuerpo]) => ({ selector: selector.split('*/').pop()!.trim(), cuerpo }))
  .filter(({ cuerpo }) => /background(-color)?:\s*var\(--delocal-dorado\)/.test(cuerpo));

describe('botones dorados: la tinta no depende del tema', () => {
  it('cada regla con fondo dorado fija la tinta oscura de la paleta', () => {
    expect(doradas.map((r) => r.selector)).toEqual([
      '.reportar-destino__boton--primario',
      '.crear-cuenta-vecino__boton--primario',
      '.mis-reportes__boton--primario',
    ]);
    for (const { selector, cuerpo } of doradas) {
      expect(cuerpo, selector).toMatch(/(^|[;\s])color:\s*var\(--delocal-bg\)/);
    }
  });

  it('ni el dorado ni su tinta cambian en el tema claro', () => {
    const tokens = leer('./styles/tokens.css');
    // Mismo par que «Reportar» en la cabecera oscura: 12,60:1, ya probado en
    // cabecera-contraste-claro.test.ts.
    expect(tokens.match(/--delocal-dorado:\s*[^;]+/g)).toEqual(['--delocal-dorado: #ffc72c']);
    expect(tokens.match(/--delocal-bg:\s*[^;]+/g)).toEqual(['--delocal-bg: #0d0b08']);
  });
});
