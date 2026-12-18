import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * WP-0.1 del rediseño (ADR-094, hallazgo 2 del montaje del 18-dic): el
 * <body> de index.html llevaba un estilo en línea de modo oscuro
 * (background #0D0B08 + texto #F5F1E8) que pisaba a los tokens
 * (styles/tokens.css) y volvía el texto invisible en modo claro. El tema lo
 * definen los tokens; este test pinea que el estilo en línea no vuelva y
 * que la descripción hable del producto en lenguaje de vecino (OP-R1), no
 * de modelos de IA ni criptografía.
 *
 * El contraste de los tokens se acredita aparte (calculado sobre
 * styles/tokens.css: claro #0e1b2a sobre #f4f8fc = 16,28:1; oscuro
 * #f5f1e8 sobre #0d0b08 = 17,44:1 — ambos ≥ 4,5:1, WCAG 2.2 AA 1.4.3).
 */
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const DESCRIPCION_PRODUCTO =
  'DELocalSoy.AR: lo que pasa en tu lugar de San Juan, con fuente y sin rankings.';

describe('index.html — hallazgo 2 (WP-0.1, rediseño ADR-094)', () => {
  it('el body no lleva estilo en línea: el tema lo definen los tokens', () => {
    expect(html).toMatch(/<body>/);
    expect(html).not.toMatch(/<body[^>]*\sstyle=/i);
  });

  it('la meta descripción habla del producto (OP-R1), sin jerga prohibida', () => {
    expect(html).toContain(`content="${DESCRIPCION_PRODUCTO}"`);
    // meta name="description" y og:description, una vez cada una.
    const apariciones = html.split(DESCRIPCION_PRODUCTO).length - 1;
    expect(apariciones).toBe(2);
    expect(html).not.toContain('criptográfica');
    expect(html).not.toContain('Gemini');
  });
});
