/**
 * DELocalSoy.AR — Qué pasó, en una frase, por cada tipo de sello documentado
 * (WP-2.11, ficha §11). La frase se escribe junto al sello.
 */
import { SELLOS_DOCUMENTADOS } from './sellosDocumentados';

export const SELLOS_EN_PALABRAS: Readonly<Record<string, string>> = Object.fromEntries(
  SELLOS_DOCUMENTADOS.map((s) => [s.sello, s.frase]),
);

export const OTRO_SELLO = 'Otro tipo de registro.';

export const selloEnPalabras = (tipo: string): string =>
  Object.hasOwn(SELLOS_EN_PALABRAS, tipo) ? SELLOS_EN_PALABRAS[tipo] : OTRO_SELLO;
