import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const deRecorridos = createRequire(new URL('../../apps/recorridos/package.json', import.meta.url));
const deWeb = createRequire(new URL('../../apps/web/package.json', import.meta.url));
export const { chromium } = deRecorridos('@playwright/test');
export const qrcode = deRecorridos('qrcode-generator');

const fuente = (ruta) => `data:font/woff2;base64,${readFileSync(deWeb.resolve(ruta)).toString('base64')}`;
/** Las letras de la plataforma, incrustadas: el dibujo no depende de lo que haya instalado. */
export const LETRAS = `
  @font-face { font-family: Titulo; src: url(${fuente('@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2')}); font-weight: 100 900; }
  @font-face { font-family: Texto; src: url(${fuente('@fontsource/inter/files/inter-latin-400-normal.woff2')}); font-weight: 400; }
  @font-face { font-family: Texto; src: url(${fuente('@fontsource/inter/files/inter-latin-600-normal.woff2')}); font-weight: 600; }
  * { box-sizing: border-box; margin: 0; }`;
export const ICONO = readFileSync(new URL('../../apps/web/public/icono-delocalsoy.svg', import.meta.url), 'utf8');
