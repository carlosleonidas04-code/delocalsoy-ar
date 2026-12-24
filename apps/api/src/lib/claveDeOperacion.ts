import type { NextFunction, Request, Response } from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * Clave de operación (R8, #63): escrituras que no son de una persona con
 * cuenta sino de quien opera la plataforma. Viaja en la cabecera x-api-key y
 * se compara con una variable del entorno.
 */

// Está escrita en el código de la web, que es público: ponerla en un servidor
// sería dejar la ruta abierta. Si la variable la trae, vale como si faltara.
const CLAVES_PUBLICADAS = new Set(['delocalsoy-dev-write-token-r8']);

const resumen = (texto: string): Buffer => createHash('sha256').update(texto).digest();

/** Sin la variable, la ruta queda CERRADA: nunca abierta por defecto. */
export function exigirClave(variable: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const esperada = process.env[variable];
    const recibida = req.get('x-api-key');
    // El resumen iguala el largo; la comparación tarda lo mismo acierte o no.
    if (
      esperada &&
      recibida &&
      !CLAVES_PUBLICADAS.has(esperada) &&
      timingSafeEqual(resumen(recibida), resumen(esperada))
    ) {
      next();
      return;
    }
    res.status(401).json({
      success: false,
      error: `no autorizado: se requiere cabecera x-api-key y variable ${variable}`,
    });
  };
}
