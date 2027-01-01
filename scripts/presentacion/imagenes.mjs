/**
 * Dibuja la imagen del enlace compartido y los íconos en PNG (los teléfonos no
 * usan el SVG). Se corre a mano cuando cambia la marca:
 *
 *   node scripts/presentacion/imagenes.mjs
 */
import { fileURLToPath } from 'node:url';
import { chromium, ICONO, LETRAS } from './comun.mjs';

const publico = (nombre) => fileURLToPath(new URL(`../../apps/web/public/${nombre}`, import.meta.url));
const navegador = await chromium.launch();
const dibujar = async (archivo, ancho, alto, html) => {
  const pagina = await navegador.newPage({ viewport: { width: ancho, height: alto } });
  await pagina.setContent(html);
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.screenshot({ path: publico(archivo) });
  await pagina.close();
};

await dibujar('compartir.png', 1200, 630, `<style>${LETRAS}
  body { width: 1200px; height: 630px; padding: 72px; background: #0d0b08; color: #f5f1e8; font-family: Texto; display: flex; flex-direction: column; justify-content: space-between; }
  .marca { display: flex; align-items: center; gap: 24px; font-size: 40px; font-weight: 600; }
  .marca svg { width: 88px; height: 88px; }
  h1 { text-wrap: balance; font-family: Titulo; font-weight: 600; font-size: 92px; line-height: 1.06; letter-spacing: -1px; }
  p { font-size: 36px; color: #ffc72c; font-weight: 600; }
</style><div class="marca">${ICONO}DELocalSoy.AR</div><h1>Mirá qué pasa en tu lugar y contá lo que falta</h1><p>San Juan</p>`);

// El ícono del teléfono ya viene recortado por el sistema: acá va sin esquinas redondas.
const cuadrado = ICONO.replace(' rx="96"', '');
for (const lado of [180, 192, 512]) {
  await dibujar(`icono-${lado}.png`, lado, lado, `<style>body{margin:0}svg{display:block;width:${lado}px;height:${lado}px}</style>${cuadrado}`);
}
await navegador.close();
