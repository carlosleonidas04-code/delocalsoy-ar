import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { presentacion, sitioDe } from '../presentacion';

// 9.3: cómo se ve el enlace cuando alguien lo comparte, y el ícono en el teléfono.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const publico = (ruta: string) => new URL('../public' + ruta, import.meta.url);

describe('el enlace compartido', () => {
  const etiquetas = (sitio: string | undefined) => {
    const armar = presentacion(sitio).transformIndexHtml as unknown as () => Array<{ attrs: { property: string; content: string } }>;
    return Object.fromEntries(armar().map(({ attrs }) => [attrs.property, attrs.content]));
  };

  it('el título y la frase hablan como un vecino, sin siglas internas', () => {
    expect(html).toContain('<title>DELocalSoy.AR · Mirá qué pasa en tu lugar</title>');
    expect(html).not.toMatch(/HITUB|Federada/);
  });

  it('con la dirección del sitio, la imagen va completa; sin ella, no va', () => {
    expect(etiquetas('https://ejemplo.ar/')['og:image']).toBe('https://ejemplo.ar/compartir.png');
    expect(etiquetas('https://ejemplo.ar')['og:url']).toBe('https://ejemplo.ar/');
    expect(etiquetas(undefined)).toEqual({});
    expect(() => sitioDe('http://ejemplo.ar')).toThrow('https');
  });

  it('todo lo que nombra existe', () => {
    const manifiesto = JSON.parse(readFileSync(publico('/manifest.webmanifest'), 'utf8')) as { icons: Array<{ src: string }> };
    const nombrados = [...html.matchAll(/<link[^>]*href="(\/[^"]+)"/g)].map((m) => m[1]);
    expect(nombrados).toContain('/manifest.webmanifest');
    for (const ruta of ['/compartir.png', ...nombrados, ...manifiesto.icons.map((i) => i.src)]) expect(existsSync(publico(ruta)), ruta).toBe(true);
  });
});
