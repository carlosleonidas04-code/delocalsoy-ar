import { sinAcentos } from './territorio.js';

/** Palabras que no distinguen un lugar de otro. */
const COMUNES = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'en', 'n', 'nro', 'barrio']);

const palabras = (nombre: string): string[] =>
  sinAcentos(nombre)
    .split(/[^a-z0-9ñ]+/)
    .filter((p) => p !== '' && !COMUNES.has(p));

/**
 * El primero, por orden de nombre, que se llama casi igual: uno tiene todas las
 * palabras del otro, y comparten al menos dos o son la misma. «Plaza» sola no se
 * parece a todas las plazas.
 */
export function elQueSeParece<T extends { nombre: string }>(nombre: string, lugares: readonly T[]): T | null {
  const este = new Set(palabras(nombre));
  if (este.size === 0) return null;
  const seParece = ({ nombre: otroNombre }: T): boolean => {
    const otro = new Set(palabras(otroNombre));
    const comunes = [...este].filter((p) => otro.has(p)).length;
    return comunes === Math.min(este.size, otro.size) && (comunes >= 2 || (comunes === 1 && este.size === otro.size));
  };
  return [...lugares].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).find(seParece) ?? null;
}
