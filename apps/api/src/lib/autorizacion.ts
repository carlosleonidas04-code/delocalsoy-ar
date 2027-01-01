/**
 * Quién puede usar cada operación de la API (RFC-006, #577).
 *
 * Se declara en un archivo por cada archivo de routes/, con el mismo nombre:
 * autorizacion/gestionFrenos.json es de routes/gestionFrenos.ts. Una ruta nueva
 * suma su archivo y no toca los demás. obje-rfc006-autorizacion.test.ts lo
 * compara, operación por operación, con las guardas del router ya armado.
 */
import { readdirSync, readFileSync } from 'node:fs';

export interface PermisosDeArchivo {
  /** El archivo de routes/. */
  archivo: string;
  /** «MÉTODO /camino» → «publica», «sesion», «clave» (de operación) o los roles que pasan, separados por coma. */
  operaciones: Record<string, string>;
  /** Por qué una escritura no pide cuenta ni clave. */
  publicas_que_escriben?: Record<string, string>;
  nota?: string;
}

export const DIRECTORIO_DE_PERMISOS = new URL('../autorizacion/', import.meta.url);
const ABIERTAS = new Set(['publica', 'sesion', 'clave']);

export const leerPermisos = (): PermisosDeArchivo[] =>
  readdirSync(DIRECTORIO_DE_PERMISOS)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ archivo: f.replace(/\.json$/, '.ts'), ...JSON.parse(readFileSync(new URL(f, DIRECTORIO_DE_PERMISOS), 'utf8')) }));

export const pideRol = (permiso: string): boolean => !ABIERTAS.has(permiso);
