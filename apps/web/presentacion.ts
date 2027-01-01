import type { Plugin } from 'vite';

/**
 * Cómo se ve el enlace cuando alguien lo pega en un grupo (9.3). El título y la
 * frase están en index.html; la imagen y la dirección necesitan el sitio
 * completo, así que salen de SITIO_WEB al compilar. Sin esa variable no van:
 * mejor sin imagen que con una que no abre.
 */
export function sitioDe(valor: string | undefined): string | null {
  if (!valor) return null;
  const url = new URL(valor);
  if (url.protocol !== 'https:') throw new Error('SITIO_WEB tiene que empezar con https://');
  return url.origin;
}

export const presentacion = (valor: string | undefined): Plugin => ({
  name: 'delocalsoy-presentacion',
  apply: 'build',
  transformIndexHtml: () => {
    const sitio = sitioDe(valor);
    if (sitio === null) return [];
    const meta = (property: string, content: string) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' as const });
    return [
      meta('og:url', sitio + '/'),
      meta('og:image', sitio + '/compartir.png'),
      meta('og:image:width', '1200'),
      meta('og:image:height', '630'),
      meta('og:image:alt', 'DELocalSoy.AR: mirá qué pasa en tu lugar y contá lo que falta. San Juan.'),
    ];
  },
});
