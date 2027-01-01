/**
 * Afiche con QR, en A4 y listo para imprimir; agrandado a A3 no pierde nitidez.
 *
 *   node scripts/presentacion/afiche.mjs <dirección https> <archivo.pdf> [lugar]
 *
 * La dirección va escrita también debajo del QR: quien no lo puede leer, la tipea.
 * Antes de imprimir muchos, probarlo con dos teléfonos.
 */
import { chromium, ICONO, LETRAS, qrcode } from './comun.mjs';

const [direccion, archivo, lugar] = process.argv.slice(2);
if (!direccion || !archivo) throw new Error('uso: node scripts/presentacion/afiche.mjs <dirección https> <archivo.pdf> [lugar]');
const url = new URL(direccion);
if (url.protocol !== 'https:') throw new Error('la dirección tiene que empezar con https://');

const seguro = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
// H, el nivel que más aguanta: en la calle se gasta y le pegan cosas encima. Aun así, solo una parte chica.
const qr = qrcode(0, 'H');
qr.addData(url.href);
qr.make();

const navegador = await chromium.launch();
const pagina = await navegador.newPage();
await pagina.setContent(`<!doctype html><html lang="es"><title>Afiche de DELocalSoy.AR</title><style>${LETRAS}
  @page { size: A4; margin: 0; }
  body { width: 210mm; height: 296mm; padding: 16mm; background: #fff; color: #0e1b2a; font-family: Texto; display: flex; flex-direction: column; justify-content: space-between; -webkit-print-color-adjust: exact; }
  .marca { display: flex; align-items: center; gap: 5mm; font-size: 18pt; font-weight: 600; }
  .marca svg { width: 16mm; height: 16mm; }
  h1 { text-wrap: balance; font-family: Titulo; font-weight: 650; font-size: 50pt; line-height: 1.05; }
  .lugar { font-size: 20pt; font-weight: 600; margin-top: 5mm; color: #0d3b66; }
  .medio { display: flex; gap: 12mm; align-items: center; }
  .qr svg { width: 82mm; height: 82mm; display: block; }
  ol { padding-left: 8mm; font-size: 17pt; line-height: 1.35; }
  li { margin-bottom: 5mm; }
  li::marker { font-weight: 600; }
  .direccion { font-size: 20pt; font-weight: 600; overflow-wrap: anywhere; }
  .pie { border-top: .6mm solid #0e1b2a; padding-top: 5mm; font-size: 13pt; line-height: 1.45; }
</style>
<div class="marca">${ICONO}DELocalSoy.AR</div>
<div><h1>Mirá qué pasa en tu lugar y contá lo que falta</h1><p class="lugar">${seguro(lugar ?? 'San Juan')}</p></div>
<div class="medio"><div class="qr" role="img" aria-label="Código QR que abre ${seguro(url.href)}">${qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true })}</div>
<ol><li>Apuntá la cámara del teléfono al código.</li><li>Elegí tu lugar.</li><li>Mirá qué se contó, o contá un problema.</li></ol></div>
<p class="direccion">${seguro(url.host + (url.pathname === '/' ? '' : url.pathname) + url.search + url.hash)}</p>
<p class="pie">Para mirar no hace falta cuenta; para contar un problema, sí. Tu nombre no se muestra.<br>Si alguien corre peligro ahora, no lo cargues acá: llamá al 911.</p></html>`);
await pagina.evaluate(() => document.fonts.ready);
await pagina.pdf({ path: archivo, format: 'A4', printBackground: true, tagged: true });
await navegador.close();
console.log(`${archivo} → ${url.href}`);
