import type { Plugin } from 'vite';

/**
 * Política de contenido de la web compilada. Lo principal es `script-src`: solo
 * corre el código que sale del propio sitio. Si alguna vez se cuela un texto
 * con código, en un enlace o en la página, el navegador no lo ejecuta.
 *
 * Va escrita en el HTML para que valga en cualquier servidor. Un servicio nuevo
 * de afuera (otro mapa, otra API) se agrega acá, o el navegador lo bloquea.
 */
export const POLITICA_CONTENIDO = [
  "default-src 'self'",
  "script-src 'self'",
  // Los estilos en línea los usan React, el mapa y los gráficos.
  "style-src 'self' 'unsafe-inline'",
  // Fondo del mapa (IGN), fotos elegidas en el teléfono e íconos incrustados.
  "img-src 'self' data: blob: https://wms.ign.gob.ar",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

/** Lo que no se puede pedir desde el HTML: el servidor de producción tiene que mandarlas también. */
export const CABECERAS_WEB = {
  'Content-Security-Policy': "frame-ancestors 'self'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

export const politicaContenido = (): Plugin => ({
  name: 'delocalsoy-politica-contenido',
  // En desarrollo no: la recarga en vivo usa código en línea.
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: POLITICA_CONTENIDO }, injectTo: 'head-prepend' },
  ],
});
