import { z } from 'zod';

/**
 * Enlace a una página, para publicarlo como tal. `z.string().url()` acepta
 * cualquier esquema, también los que ejecutan código al tocarlos
 * (`javascript:`) o abren un documento armado (`data:`): acá solo http y https.
 */
export const enlaceWeb = (mensaje = 'el enlace tiene que empezar con http:// o https://') =>
  z.string().trim().url(mensaje).regex(/^https?:\/\/[^\s]+$/i, mensaje);
