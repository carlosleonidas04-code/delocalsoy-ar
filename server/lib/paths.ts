import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Raíz del repositorio (/app/applet), independiente del módulo servidor que la importe.
 */
export const ROOT_DIR = path.resolve(__dirname, '..', '..');
