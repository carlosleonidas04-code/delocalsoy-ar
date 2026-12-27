/**
 * Los referentes del lugar (WP-3.9): proponer y ratificar, unir la cuenta con un
 * código y decir si uno conoce a una organización. Afuera se ve solo el alias.
 */
import {
  ReferenteAmbitoSchema,
  ReferentePropuestaSchema,
  ReferenteUnirSchema,
  type LoQueConfirmo,
  type OrganizacionPorConfirmar,
  type ReferenteAmbito,
  type ReferenteDeGestion,
  type ReferenteRespuesta,
} from '@delocalsoy/contracts';
import { ambitoEnPalabras } from './expediente';
import { fechaCorta } from './fechas';
import { conPermiso } from './gestion';
import { leerCuerpo, type Transporte } from './lectura';
import type { LugarElegido } from './lugarElegido';
import type { Fallo } from './titulares';

export type { LoQueConfirmo, OrganizacionPorConfirmar, ReferenteDeGestion, ReferenteRespuesta };

const RUTA = '/api/referentes';
export const REFERENTES = '#/gestion/referentes';
export const LO_QUE_CONFIRMO = '#/mi/confirmo';
export const RUTA_DE_REFERENTES = RUTA;
export const rutaDe = (id: string, que: 'ratificar' | 'no-ratificar' | 'codigo'): string => `${RUTA}/${encodeURIComponent(id)}/${que}`;
export const rutaDeRespuesta = (id: string): string => `${RUTA}/mio/organizaciones/${encodeURIComponent(id)}`;
export const RUTA_DE_UNIR = `${RUTA}/unir`;

const conSesion: Transporte = (ruta) => fetch(ruta, { headers: conPermiso() });
export const leerReferentes = async (_clave?: string, transporte = conSesion): Promise<ReferenteDeGestion[]> =>
  (await leerCuerpo<{ data: ReferenteDeGestion[] }>(`${RUTA}/gestion`, ['data'], transporte)).data;
/** null: la cuenta no es de un referente. */
export const leerLoMio = async (_clave?: string, transporte = conSesion): Promise<LoQueConfirmo | null> =>
  (await leerCuerpo<{ data: LoQueConfirmo | null }>(`${RUTA}/mio`, [], transporte)).data;

export const TEMAS: ReadonlyArray<readonly [ReferenteAmbito, string]> = ReferenteAmbitoSchema.options.map((a) => [a, ambitoEnPalabras(a)!]);
export const temaYLugar = ({ ambito, lugar }: Pick<ReferenteDeGestion, 'ambito' | 'lugar'>): string => `${ambitoEnPalabras(ambito)} · ${lugar.nombre}`;
/** «Referente de hábitat · Centro». */
export const comoSePresenta = ({ ambito, lugar }: LoQueConfirmo['referente']): string =>
  `Referente de ${ambitoEnPalabras(ambito)!.toLowerCase()} · ${lugar.nombre}`;

export const DATOS_DE_PERSONAS = 'Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.';
const LARGO_MINIMO = 10;

export const cuando = (iso: string): string => fechaCorta(iso) ?? 'sin fecha';

// ── Proponer ──

export interface Propuesta {
  alias: string;
  ambito: ReferenteAmbito | '';
  lugar: LugarElegido | null;
  porque: string;
  deAcuerdo: boolean;
  noEsFamilia: boolean;
}
export const PROPUESTA_VACIA: Propuesta = { alias: '', ambito: '', lugar: null, porque: '', deAcuerdo: false, noEsFamilia: false };

/** Qué falta para proponer, uno por vez. */
export function faltaEnPropuesta(p: Propuesta): string | null {
  const alias = p.alias.trim();
  if (alias === '') return 'Poné un alias.';
  if (/\s/.test(alias)) return 'El alias va sin espacios. No pongas nombre y apellido.';
  if (!ReferentePropuestaSchema.shape.alias.safeParse(alias).success) return 'El alias lleva entre 2 y 40 letras, números o guiones.';
  if (p.ambito === '') return 'Elegí un tema.';
  if (p.lugar === null) return 'Elegí un lugar.';
  if (p.porque.trim().length < LARGO_MINIMO) return 'Contalo en al menos 10 letras.';
  if (!p.deAcuerdo) return 'Preguntale primero y marcalo.';
  return p.noEsFamilia ? null : 'Marcá que no es de tu familia. Si lo es, que la proponga otra persona.';
}
export const cuerpoDe = ({ alias, ambito, lugar, porque }: Propuesta) => ({
  nodo_key: lugar!.departamento,
  ...(lugar!.lugar === null ? {} : { subnodo_key: lugar!.lugar.clave }),
  alias: alias.trim(),
  ambito,
  porque: porque.trim(),
  esta_de_acuerdo: true,
  no_es_familia: true,
});

// ── Decidir ──

export const faltaElCodigo = (codigo: string): string | null =>
  codigo.replace(/\s/g, '').length < 6 ? 'Poné los 6 números de tu aplicación.' : null;
export const faltaParaRatificar = (acta: string, codigo: string): string | null =>
  acta.trim().length < 3 ? 'Poné el número de acta.' : faltaElCodigo(codigo);
export const faltaEnMotivo = (motivo: string): string | null => (motivo.trim().length < LARGO_MINIMO ? 'Contalo en al menos 10 letras.' : null);

/** «Espera respuesta», «No se ratificó»… */
export const estadoEnPalabras = ({ estado }: Pick<ReferenteDeGestion, 'estado'>): string =>
  estado === 'propuesto' ? 'Espera respuesta' : estado === 'ratificado' ? 'Ratificado' : 'No se ratificó';
export const cuentaEnPalabras = (r: Pick<ReferenteDeGestion, 'con_cuenta' | 'codigo_vence_en'>): string =>
  r.con_cuenta
    ? 'Ya unió su cuenta y puede confirmar.'
    : r.codigo_vence_en !== null
      ? `Tiene un código sin usar. Vale hasta el ${cuando(r.codigo_vence_en)}.`
      : 'Todavía no unió su cuenta. Hasta entonces no puede confirmar nada.';

// ── Unir la cuenta y contestar ──

export const faltaEnCodigo = (codigo: string): string | null =>
  ReferenteUnirSchema.safeParse({ codigo }).success ? null : 'Revisá el código: empieza con RF y sigue con 10 letras y números.';

export const CONTESTASTE: Record<ReferenteRespuesta, string> = {
  confirma: 'Lo confirmaste',
  no_la_conoce: 'Dijiste que no la conocés',
  de_cerca: 'Dijiste que te toca de cerca',
};
export const POR_QUE_NO: ReadonlyArray<readonly [Exclude<ReferenteRespuesta, 'confirma'>, string]> = [
  ['no_la_conoce', 'No la conozco'],
  ['de_cerca', 'Me toca de cerca'],
];
/** «La cargaron el 14 dic 2026. Dice: «Organiza fútbol infantil.»» */
export const quienEs = ({ cargada_en, dice }: OrganizacionPorConfirmar): string => {
  const cuenta = dice === null ? '' : ` Dice: «${dice}»`;
  return `La cargaron el ${cuando(cargada_en)}.${cuenta}`;
};

/** Por qué no se guardó, en palabras. `que` dice qué se estaba haciendo. */
export function porQueNo({ estado, error, codigo }: Fallo, que: 'proponer' | 'decidir' | 'unir' | 'contestar'): string {
  if (codigo === 'segundo_paso') return 'No tenés activo el segundo paso. Activalo en Mi cuenta y volvé.';
  if (codigo === 'codigo') return 'Ese código no es. Probá con el que ves ahora.';
  switch (estado) {
    case 0:
      return 'Se cortó la conexión y no sabemos si llegó. Actualizá para ver cómo quedó.';
    case 400:
      return error.includes('datos personales') ? DATOS_DE_PERSONAS : 'Hay un dato que no podemos guardar así. Revisalo y probá de nuevo.';
    case 401:
      return 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo: lo que escribiste sigue acá.';
    case 403:
      if (que === 'unir') return 'Con esta cuenta no se puede: es de visitante, o es la que hizo la propuesta.';
      if (que === 'contestar') return 'Esto lo contesta otro referente de este lugar.';
      return que === 'decidir' ? 'La propusiste vos: la tiene que decidir otra persona.' : 'Esto lo hace solo quien administra.';
    case 404:
      if (que === 'unir') return 'Ese código no sirve: venció, ya se usó o está mal escrito. Pedí otro a quien te lo dio.';
      return 'Ya no está. Actualizá para ver cómo quedó.';
    case 409:
      if (que === 'proponer') return 'Ya hay alguien con ese alias en el departamento. Poné otro.';
      return que === 'unir' ? 'Tu cuenta ya es de un referente. Es una por persona.' : 'Esto cambió mientras lo mirabas. Actualizá para ver cómo quedó.';
    case 429:
      return 'Probaste muchas veces seguidas. Esperá y probá de nuevo más tarde.';
    default:
      return 'Algo salió mal de nuestro lado y no se guardó nada. Probá de nuevo en unos minutos.';
  }
}
