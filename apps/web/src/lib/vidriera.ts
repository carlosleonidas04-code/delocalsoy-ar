/** Mi vidriera (5.8, parte E): lo que se lee y se manda, y cómo se dice. */
import { TOLDOS, type MiVidriera, type Toldo } from '@delocalsoy/contracts';
import { hashResumen } from './comercioPropio';
import { conPermiso } from './gestion';
import { leerCuerpo } from './lectura';
import { leerMiComercio } from './misOfertas';
import { porQueNoLaCuenta } from './cuentaCobro';
import { mandar, type Fallo, type MiComercio } from './titulares';

export type { MiVidriera, Toldo };

export const hashMiVidriera = (id: string): string => `${hashResumen(id)}/vidriera`;
const camino = (id: string): string => `/api/comercios/${encodeURIComponent(id)}/vidriera`;
const conSesion = (ruta: string) => fetch(ruta, { headers: conPermiso() });

export const NOMBRE_DEL_TOLDO: Record<Toldo, string> = { amarillo: 'Amarillo', celeste: 'Celeste', verde: 'Verde', ladrillo: 'Ladrillo' };
export const OPCIONES_DE_TOLDO = TOLDOS.map((t) => [t, NOMBRE_DEL_TOLDO[t]] as const);

export interface MiVidrieraLeida {
  mio: MiComercio | null;
  /** Solo la lee quien ya se comprobó como titular. */
  vidriera: MiVidriera | null;
}
export async function leerMiVidriera(id: string): Promise<MiVidrieraLeida> {
  const mio = await leerMiComercio(id);
  return { mio, vidriera: mio?.estado === 'comprobado' ? (await leerCuerpo<{ data: MiVidriera }>(camino(id), [], conSesion)).data : null };
}

export type VidrieraEscrita = Pick<MiVidriera, 'destacadas' | 'toldo'> & { frase: string };
export const guardarVidriera = (id: string, v: VidrieraEscrita) => mandar<MiVidriera>('PUT', camino(id), { ...v, frase: v.frase.trim() || null });

export const ENTRAN_TRES = 'Entran tres. Sacá una para poner otra.';

/** Por qué no salió. Nunca repite lo que contestó el servidor. */
export function porQueNoLaVidriera(fallo: Fallo): string {
  switch (fallo.codigo) {
    case 'texto':
      return 'No se guardó. Parece que la frase tiene un teléfono, un correo, un enlace o una cuenta, o algo que no se puede ofrecer. Sacalo y probá de nuevo.';
    case 'sorteo':
      return 'No se puede atar un sorteo a una compra. Sacalo de la frase.';
    case 'la_saco_moderacion':
      return 'Esa frase la sacó la moderación. Escribí otra.';
    case 'en_revision':
      return 'La moderación está mirando lo que dice tu comercio. Esperá a que conteste para cambiar la frase.';
    case 'comercio_frenado':
      return 'Tu comercio está frenado. Mientras tanto no se puede poner una frase nueva.';
    case 'no_se_ve':
      return 'Una de las que elegiste ya no se ve. Volvé a abrir esta pantalla para ver cuáles quedan.';
    default:
      return porQueNoLaCuenta(fallo);
  }
}
