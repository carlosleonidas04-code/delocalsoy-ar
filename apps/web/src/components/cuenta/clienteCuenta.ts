/** El cliente de la cuenta con el transporte y la clave de este navegador. */
import { crearClienteMiCuenta } from '../../lib/miCuenta';
import { CLAVE_TOKEN_SESION } from '../../lib/sesion';

export const clienteCuenta = crearClienteMiCuenta({
  transporte: (ruta, init) => fetch(ruta, init),
  token: () => window.localStorage.getItem(CLAVE_TOKEN_SESION),
});
