/**
 * DELocalSoy.AR — WP-0.6·2 (H-2): deep link «#nodo/:clave/:sub» y lugar
 * inexistente. Lo que muestran las migas: components/selectorLugar.test.tsx. Ficha §3.1 de docs/rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md.
 *
 * Render real con react-dom/server (patrón destinosRender.test.tsx): la suite
 * web es node pura (sin jsdom) y los efectos no corren en SSR, así que el
 * panel no llama a la API — se cubre el vacío honesto del primer render.
 */
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { ItinerarioNodoPanel } from './components/ItinerarioNodoPanel';

describe('WP-0.6·2 — lugar inexistente en el deep link (R15: se declara, no se inventa)', () => {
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
});
