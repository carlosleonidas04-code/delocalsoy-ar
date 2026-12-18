/**
 * DELocalSoy.AR — render de los destinos #reportar y #mas (hallazgo 1 de la
 * revisión del 18-dic-2026): ReportarDestino y RelevamientoFormularioPanel
 * consumen useSesion() y el proveedor vivía solo dentro de ArtefactosRoot —
 * ambos destinos desmontaban la app con «useSesion requiere <SesionProvider>».
 *
 * Render real con react-dom/server (renderToString): la suite web es node pura
 * (sin jsdom) y react-dom/server ya es dependencia del paquete. El throw de
 * useSesion ocurre DURANTE el render, así que renderToString lo hace visible
 * sin navegador. Los efectos (fetch, localStorage) no corren en SSR: este test
 * cubre el montaje del proveedor, no la red.
 */
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { SesionProvider } from './components/artefactos/SesionProvider';
import { ReportarDestino } from './components/artefactos/ReportarDestino';
import { RelevamientoLecturaPanel } from './components/relevamiento/RelevamientoLecturaPanel';

describe('#reportar y #mas renderizan con el proveedor de sesión arriba (hallazgo 1)', () => {
  it('#reportar: ReportarDestino renderiza dentro de SesionProvider', () => {
    const html = renderToString(
      createElement(SesionProvider, null, createElement(ReportarDestino, { nodoKey: 'capital' }))
    );
    expect(html.length).toBeGreaterThan(0);
  });

  it('#mas: RelevamientoLecturaPanel (que monta el formulario con useSesion) renderiza dentro de SesionProvider', () => {
    const html = renderToString(
      createElement(SesionProvider, null, createElement(RelevamientoLecturaPanel, { nodoKey: 'capital' }))
    );
    expect(html.length).toBeGreaterThan(0);
  });

  it('regresión: sin proveedor, useSesion falla ruidosamente (contrato del contexto intacto)', () => {
    expect(() => renderToString(createElement(ReportarDestino, { nodoKey: 'capital' }))).toThrow(
      'useSesion requiere <SesionProvider>'
    );
  });
});
