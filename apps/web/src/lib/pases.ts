/**
 * Pasar un comercio a otra persona (5.7, parte E): el código que crea quien es
 * titular y lo que manda quien lo recibe. El código se ve una sola vez: el
 * servidor guarda su huella.
 */
import { CodigoDePaseSchema } from '@delocalsoy/contracts';
import { conPermiso } from './gestion';
import { leerCuerpo } from './lectura';
import { leerMisComercios, porQueNo, type Fallo, type MiComercio } from './titulares';

export const caminoDelPase = (id: string): string => `/api/comercios/${encodeURIComponent(id)}/pasar`;

export interface EstadoDelPase {
  /** Hay uno sin usar. */
  codigo: { vence_en: string } | null;
  /** Alguien lo usó y falta que decida la moderación. */
  en_curso: { desde: string; a_corregir: boolean } | null;
}

export interface Pasar {
  /** El comercio, si está entre los propios. */
  mio: MiComercio | null;
  segundoPaso: boolean;
  /** Solo la tiene quien ya se comprobó como titular. */
  pase: EstadoDelPase | null;
}

export interface CodigoNuevo {
  pase: string;
  vence_en: string;
}

export async function leerPasar(id: string): Promise<Pasar> {
  const { data, segundo_paso_activo } = await leerMisComercios();
  const mio = data.find((c) => c.comercio_id === id) ?? null;
  const pase =
    mio?.estado === 'comprobado'
      ? (await leerCuerpo<{ data: EstadoDelPase }>(caminoDelPase(id), [], (ruta) => fetch(ruta, { headers: conPermiso() }))).data
      : null;
  return { mio, segundoPaso: segundo_paso_activo, pase };
}

export interface LoQueRecibis {
  comercio_id: string;
  comercio: string;
  nodo_key: string;
  lugar: string | null;
  segundo_paso_activo: boolean;
}

/** Qué está mal en el código que le pasaron, o null. */
export const revisarPase = (codigo: string): string | null =>
  CodigoDePaseSchema.safeParse(codigo).success ? null : 'Revisá el código: empieza con PC y sigue con 6 letras y números.';

const POR_CLAVE: Record<string, string> = {
  codigo: 'Ese código no es. Probá con el que ves ahora.',
  pase: 'Ese código no sirve: venció, ya se usó, se anuló o está mal escrito. Pedile otro a quien te lo pasó.',
  ya_titular: 'Ya sos titular de este comercio. El código es para otra persona.',
  ya_reclamado: 'Ya reclamaste este comercio. Dejá ese reclamo en Mi comercio y volvé a poner el código.',
  en_curso: 'Ya hay un cambio de titular en marcha. Volvé a abrir esta pantalla para verlo.',
  segundo_paso: 'No tenés activo el segundo paso. Activalo en Mi cuenta y volvé: el código sigue sirviendo.',
};

/** Por qué no salió. Nunca repite lo que contestó el servidor. */
export function porQueNoElPase(r: Fallo): string {
  const conClave = r.codigo === undefined ? undefined : POR_CLAVE[r.codigo];
  if (conClave !== undefined) return conClave;
  return r.estado === 503 ? 'Por ahora no se puede pasar un comercio y no se guardó nada. Probá más tarde.' : porQueNo(r);
}
