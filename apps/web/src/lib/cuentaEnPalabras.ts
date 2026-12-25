/** Lo que «Mi cuenta» dice de la persona, en palabras (WP-2.9). */
import type { CausaFalla } from '../components/FallaEnPalabras';
import type { ReporteMio } from './artefactoA1';
import { nombreDepartamento } from './departamentos';
import { conPermiso } from './gestion';
import { leerLista } from './lectura';
import type { Lugar } from './lugarElegido';
import { ErrorMiCuenta, perfilDeCuenta, type CodigoErrorMiCuenta } from './miCuenta';
import type { UsuarioSesion } from './sesion';

/** «Centro, Capital», o solo el nombre si es el del departamento. */
export function nombreDeZona(lugar: Lugar): string {
  const departamento = nombreDepartamento(lugar.departamento);
  return departamento === null || departamento === lugar.nombre ? lugar.nombre : `${lugar.nombre}, ${departamento}`;
}

/** Una frase según la cuenta. `zona` es null mientras no se sepa el nombre del lugar. */
export function fraseDePerfil(usuario: UsuarioSesion, zona: string | null): string {
  switch (perfilDeCuenta(usuario)) {
    case 'vecino':
      return `Sos vecino de ${zona ?? 'la zona que declaraste'}. Lo declaraste vos: la plataforma no lo verifica y nunca guarda tu domicilio.`;
    case 'visitante':
      return `Tu cuenta es de visitante: solo podés mirar. Tu alias es ${usuario.display_name ?? 'sin dato'} y tu zona de tránsito, ${zona ?? 'la que declaraste'}. Las declaraste vos y la plataforma nunca te ubica.`;
    default:
      return 'Tu cuenta todavía no tiene zona. Podés declararla en «Dónde vivís».';
  }
}

export function fraseDePractica(acreditada: boolean | null | undefined): string {
  if (acreditada === true) return 'Acreditación de tu práctica: sí. Podés cargar relevamientos con evidencia.';
  if (acreditada === false) {
    return 'Acreditación de tu práctica: todavía no. La da la dirección de hito con tu código de cuenta.';
  }
  return 'Acreditación de tu práctica: sin dato.';
}

const CAUSAS: Record<CodigoErrorMiCuenta, CausaFalla> = {
  credenciales: 'sesionVencida',
  rol: 'visitante',
  datos: 'noExiste',
  demasiados_intentos: 'demasiadosPedidos',
  sin_conexion: 'sinConexion',
  no_disponible: 'servidor',
};
export const causaDeCuenta = (error: unknown): CausaFalla =>
  error instanceof ErrorMiCuenta ? CAUSAS[error.codigo] : 'otra';

/** Los reportes propios, del más nuevo al más viejo, como los devuelve el servidor. */
export const leerMisReportes = (_cuenta?: string): Promise<ReporteMio[]> =>
  leerLista<ReporteMio>('/api/reportes/mios', (ruta) => fetch(ruta, { headers: conPermiso() }));
