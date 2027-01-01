/** La placa para el muro (WP-3.10): una hoja A5 con el código que lleva a la ficha. */
import qrcode from 'qrcode-generator';

/** A5 a 300 puntos por pulgada. */
const ANCHO = 1748;
const ALTO = 2480;

export const ESCANEA = 'Escaneá para conocer a quien lo pintó, dejarle un mensaje o un aporte.';

/** Parte el texto en renglones que entren en el ancho. */
export function enRenglones(texto: string, entra: (renglon: string) => boolean): string[] {
  const renglones: string[] = [];
  for (const palabra of texto.split(/\s+/)) {
    const ultimo = renglones[renglones.length - 1];
    if (ultimo !== undefined && entra(`${ultimo} ${palabra}`)) renglones[renglones.length - 1] = `${ultimo} ${palabra}`;
    else renglones.push(palabra);
  }
  return renglones;
}

export function dibujarPlaca({ titulo, de, enlace }: { titulo: string; de: string; enlace: string }): Promise<Blob | null> {
  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO;
  lienzo.height = ALTO;
  const c = lienzo.getContext('2d')!;
  c.fillStyle = '#fff';
  c.fillRect(0, 0, ANCHO, ALTO);
  c.fillStyle = '#111';
  c.textAlign = 'center';
  c.textBaseline = 'top';
  const escribir = (texto: string, letra: number, peso: number, desde: number): number => {
    c.font = `${peso} ${letra}px system-ui, sans-serif`;
    const renglones = enRenglones(texto, (r) => c.measureText(r).width <= ANCHO - 320);
    renglones.forEach((r, i) => c.fillText(r, ANCHO / 2, desde + i * letra * 1.25, ANCHO - 200));
    return desde + renglones.length * letra * 1.25;
  };
  escribir('DELocalSoy.AR · Murales y arte', 60, 400, 160);
  const abajo = escribir(titulo, titulo.length > 40 ? 90 : 120, 700, 330);
  escribir(de, 70, 400, abajo + 30);

  // Nivel Q: aguanta un raspón o un poco de pintura encima.
  const codigo = qrcode(0, 'Q');
  codigo.addData(enlace);
  codigo.make();
  const n = codigo.getModuleCount();
  const punto = Math.floor(1000 / n);
  const x = Math.round((ANCHO - punto * n) / 2);
  const y = 1020;
  for (let f = 0; f < n; f++) for (let k = 0; k < n; k++) if (codigo.isDark(f, k)) c.fillRect(x + k * punto, y + f * punto, punto, punto);
  escribir(ESCANEA, 64, 400, 2130);
  return new Promise((listo) => lienzo.toBlob(listo, 'image/png'));
}
