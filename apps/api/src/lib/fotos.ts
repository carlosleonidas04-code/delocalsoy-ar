import sharp from 'sharp';
import { MEDIDAS, type Medida } from '@delocalsoy/fotos';

/**
 * Rearmar una foto (5.9, §4). La que llega vive solo en la memoria: se abre, se
 * gira según la cámara y se guarda otra hecha de nuevo, sin la ubicación ni
 * ningún otro dato adentro.
 */
const PIXELES = 24_000_000;
const SEGUNDOS = 10;

// Aunque los primeros bytes engañen, no hay otro lector que pueda abrirla.
sharp.block({ operation: ['VipsForeignLoad'] });
sharp.unblock({ operation: ['VipsForeignLoadJpegBuffer', 'VipsForeignLoadPngBuffer', 'VipsForeignLoadWebpBuffer'] });
sharp.cache(false);
sharp.concurrency(1);

/** Por los primeros bytes, no por el nombre ni por lo que dice el pedido. */
export function esFoto(datos: Buffer): boolean {
  if (datos.length < 12) return false;
  if (datos[0] === 0xff && datos[1] === 0xd8 && datos[2] === 0xff) return true;
  if (datos.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return true;
  return datos.toString('latin1', 0, 4) === 'RIFF' && datos.toString('latin1', 8, 12) === 'WEBP';
}

export interface FotoRearmada {
  ancho: number;
  alto: number;
  archivos: Array<[Medida, Buffer]>;
}

/** Lo que hicimos nosotros salió mal: no es culpa de la foto. */
export class QuedoConDatos extends Error {}

/** null si no se puede abrir, o si abierta es demasiado grande. */
export async function rearmar(datos: Buffer): Promise<FotoRearmada | null> {
  const archivos: Array<[Medida, Buffer]> = [];
  let [ancho, alto] = [0, 0];
  for (const medida of MEDIDAS) {
    let hecha: { data: Buffer; info: { width: number; height: number } };
    try {
      hecha = await sharp(datos, { limitInputPixels: PIXELES, pages: 1 })
        .timeout({ seconds: SEGUNDOS })
        .rotate()
        // El alto tiene tope para que una tira larguísima no pase.
        .resize({ width: medida, height: medida * 2, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer({ resolveWithObject: true });
    } catch {
      return null;
    }
    const { exif, xmp, iptc } = await sharp(hecha.data).metadata();
    if (exif !== undefined || xmp !== undefined || iptc !== undefined) throw new QuedoConDatos('la foto nueva todavía tiene datos adentro');
    archivos.push([medida, hecha.data]);
    [ancho, alto] = [hecha.info.width, hecha.info.height];
  }
  return { ancho, alto, archivos };
}
