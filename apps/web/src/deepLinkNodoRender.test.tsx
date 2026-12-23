/**
 * DELocalSoy.AR — WP-0.6·2 (H-2): deep link «#nodo/:clave/:sub» y lugar
 * inexistente. Ficha §3.1 de docs/rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md.
 *
 * Render real con react-dom/server (patrón destinosRender.test.tsx): la suite
 * web es node pura (sin jsdom) y los efectos no corren en SSR, así que el
 * panel no llama a la API — se cubre el vacío honesto del primer render.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { ItinerarioNodoPanel } from './components/ItinerarioNodoPanel';
import { TerritorialNavStrip } from './components/TerritorialNavStrip';
import { pedirCatalogoLugares } from './lib/catalogoLugares';

describe('WP-0.6·2 — lugar inexistente en el deep link (R15: se declara, no se inventa)', () => {
  // WP-2.3a: los lugares se descargan aparte.
  beforeAll(() => pedirCatalogoLugares());

  it('clave inexistente: el itinerario declara «No encontramos ese lugar.» y la clave pedida', () => {
    const html = renderToString(
      createElement(ItinerarioNodoPanel, {
        nodoKey: 'marte',
        nodo: null,
        cargandoDirectorio: false,
        onEnfocarSobreMapa: () => {},
      })
    );
    expect(html).toContain('No encontramos ese lugar.');
    expect(html).toContain('marte');
  });

  it('clave inexistente: la franja queda sin lugar elegido (nada la disfraza de Capital)', () => {
    const html = renderToString(
      createElement(TerritorialNavStrip, {
        activeNodeId: null,
        activeSubnodoId: null,
        onSelectNode: () => {},
        onSelectSubnodo: () => {},
      })
    );
    expect(html).toContain('San Juan');
    expect(html).not.toContain('Capital');
    expect(html).not.toContain('Ruta territorial');
  });

  it('deep link con subnodo: las migas muestran Capital y Centro', () => {
    const html = renderToString(
      createElement(TerritorialNavStrip, {
        activeNodeId: 'nodo-capital-san-juan',
        activeSubnodoId: 'capital-centro',
        onSelectNode: () => {},
        onSelectSubnodo: () => {},
      })
    );
    expect(html).toContain('Ruta territorial');
    expect(html).toContain('Capital');
    expect(html).toContain('Centro');
    expect(html).toContain('aria-current="location"');
  });
});
