// WP-2.17: lo que dicen la bienvenida, la ayuda y «Cómo se ve», y que ningún enlace lleve a la nada.
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { COMO_VIENE, type ComoSeVe } from '../lib/comoSeVe';
import { resolverRuta } from '../rutas';
import PantallaAyuda from './PantallaAyuda';
import PantallaBienvenida from './PantallaBienvenida';
import PantallaComoSeVe from './PantallaComoSeVe';

const comoSeVe = (algo: Partial<ComoSeVe> = {}, guardado = true) =>
  renderToStaticMarkup(createElement(PantallaComoSeVe, { ajustes: { ...COMO_VIENE, ...algo }, cambiar: () => {}, guardado }));

describe('Lo básico', () => {
  it('todos los enlaces llevan a una pantalla que existe', () => {
    for (const archivo of ['PantallaBienvenida', 'PantallaAyuda', 'PantallaComoSeVe']) {
      const fuente = readFileSync(new URL(`./${archivo}.tsx`, import.meta.url), 'utf8');
      const hashes = [...fuente.matchAll(/(?:href|\ba)="(#[^"]*)"/g)].map((m) => m[1]);
      expect(hashes.length, archivo).toBeGreaterThan(0);
      for (const h of hashes) expect(resolverRuta(h)?.ruta.destino, `${archivo} ${h}`).toBeTruthy();
    }
  });

  it('Bienvenida: arranca en la parte 1, se puede saltear y no pide nada', () => {
    const html = renderToStaticMarkup(createElement(PantallaBienvenida));
    expect(html).toContain('Tu lugar, con datos a la vista');
    expect(html).toMatch(/href="#inicio">Saltear/);
    expect(html).not.toMatch(/<input|<form/);
  });

  it('Ayuda: la emergencia va antes que las preguntas, y se puede llamar', () => {
    const html = renderToStaticMarkup(createElement(PantallaAyuda));
    expect(html.indexOf('tel:911')).toBeLessThan(html.indexOf('<details'));
    expect(html).toContain('tel:100');
    expect(html.match(/<details/g)).toHaveLength(11);
    expect(html).not.toContain('<details open');
    // Un reporte se lee al instante, antes de que lo mire nadie (GET /nodos/:key/reportes): se avisa.
    expect(html).toContain('Se ve enseguida');
    expect(html).not.toMatch(/pedido al organismo|no lo publicaron/);
  });

  it('Cómo se ve: como viene no avisa nada; al cambiar algo dice que se guardó, o que no se pudo', () => {
    expect(comoSeVe()).not.toMatch(/Guardado en este|Volver a como/);
    expect(comoSeVe({ letra: 'grande' })).toMatch(/✓ Guardado en este teléfono\..*Volver a como estaba/s);
    expect(comoSeVe({ letra: 'grande' }, false)).toContain('No pudimos guardarlo en este teléfono.');
    expect(comoSeVe({ simples: true })).toContain('Arreglan la luz de la calle');
  });
});
