import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PantallaMas from './PantallaMas';

// Quién entra lo contesta la API con la sesión guardada, aunque se llegue directo a Más o se recargue.
const quien = vi.hoisted(() => ({ puedeModerar: false }));
vi.mock('../hooks/useQuienEntra', () => ({ useQuienEntra: () => quien }));

const dibujar = (comercioId: string | null = null, ancla: string | null = null) =>
  renderToStaticMarkup(createElement(PantallaMas, { nodoKey: 'capital', comercioId, ancla }));

describe('Más, ordenado por planos (WP-2.15)', () => {
  beforeEach(() => {
    quien.puedeModerar = false;
    vi.stubGlobal('window', { localStorage: { getItem: () => null }, location: { hash: '#mas' } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('abre cerrado: ninguna sección desplegada ni pedida', () => {
    const html = dibujar();
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('aria-expanded="true"');
    expect(html).not.toContain('mas-panel');
    expect(html).not.toContain('Gestión');
  });

  it('pregunta quién entra al abrirse: quien modera ve «Gestión»', () => {
    quien.puedeModerar = true;
    expect(dibujar()).toContain('Gestión');
  });

  it.each([
    ['#comercio/:id', 'ABC_9', null, 'comercios'],
    ['#productos-comercio', null, 'productos-comercio', 'mi-comercio'],
  ])('«%s» abre Más con su fila desplegada, y solo esa', (_hash, comercioId, ancla, seccion) => {
    const html = dibujar(comercioId, ancla);
    expect(html.match(/aria-expanded="true"/g)).toHaveLength(1);
    expect(html).toContain(`aria-controls="mas-panel-${seccion}"`);
    expect(html).toContain('Cerrar<span class="sr-only">');
  });
});
