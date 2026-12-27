/**
 * Frenar los pedidos de un lugar (5.13, parte C): lo que se lee, lo que se manda
 * y cómo se dice. Quién puede lo controla el servidor.
 */
import { CUANDO_SE_MIRA, POR_QUE_SE_FRENA_UN_LUGAR, type AlcanceDeLugar, type CuandoSeMira, type PorQueSeFrenaUnLugar } from '@delocalsoy/contracts';
import { porQueNoLaCuenta } from './cuentaCobro';
import { nombreDepartamento } from './departamentos';
import { fechaYHora } from './fechas';
import { conPermiso, largoDelMotivo, MINIMO_DEL_MOTIVO } from './gestion';
import { leerCuerpo } from './lectura';
import type { Fallo } from './titulares';

export const FRENAR_UN_LUGAR = '#/gestion/frenar-un-lugar';

export interface Donde {
  alcance: AlcanceDeLugar;
  clave: string;
  /** Vacío si son todos. */
  lugar: string;
}
/** Lo que lee cualquiera. */
export interface FrenoALaVista extends Donde {
  causa: PorQueSeFrenaUnLugar;
  motivo: string | null;
  desde: string;
  revisar_en: string;
}
export interface FrenoPuesto extends FrenoALaVista {
  id: string;
  comercios: number;
}
export interface FrenoSacado extends FrenoALaVista {
  id: string;
  hasta: string;
}
export type OpcionDeLugar = Donde & { comercios: number };
export interface LosFrenos {
  donde: OpcionDeLugar[];
  puestos: FrenoPuesto[];
  sacados: FrenoSacado[];
}

const RUTA = '/api/gestion/frenos';
export const caminoDeFrenos = (lugar: string): string => `${RUTA}?lugar=${encodeURIComponent(lugar)}`;
export const caminoDeUnFreno = (id: string): string => `${RUTA}/${encodeURIComponent(id)}`;
export const PONER_UN_FRENO = RUTA;
export const leerFrenos = (camino: string): Promise<{ data: LosFrenos }> =>
  leerCuerpo<{ data: LosFrenos }>(camino, [], (ruta) => fetch(ruta, { headers: conPermiso() }));

export const CAUSAS_DE_LUGAR = Object.entries(POR_QUE_SE_FRENA_UN_LUGAR) as Array<[PorQueSeFrenaUnLugar, string]>;
export const CUANDOS = Object.entries(CUANDO_SE_MIRA) as Array<[CuandoSeMira, string]>;
export const enMinuscula = (t: string): string => t.charAt(0).toLowerCase() + t.slice(1);

/** «Centro», «Capital» o «Todos los lugares». */
export const nombreDe = ({ alcance, clave, lugar }: Donde): string =>
  alcance === 'todo' ? 'Todos los lugares' : alcance === 'departamento' ? (nombreDepartamento(clave) ?? lugar) : lugar;
const en = (d: Donde): string => (d.alcance === 'todo' ? 'en todos los lugares' : `en ${nombreDe(d)}`);
export const comoOpcion = (d: Donde): string =>
  d.alcance === 'lugar' ? `Solo en ${nombreDe(d)}` : d.alcance === 'departamento' ? `En todo ${nombreDe(d)}` : 'En todos los lugares';

const POR: Record<Exclude<PorQueSeFrenaUnLugar, 'otro'>, string> = {
  falla: 'una falla de la plataforma',
  emergencia: 'una emergencia en el lugar',
  engano: 'una sospecha de engaño',
};
type QueFreno = Donde & Pick<FrenoALaVista, 'causa' | 'motivo'>;
/** El motivo, para una fila de datos. */
export const porQue = ({ causa, motivo }: QueFreno): string => (causa === 'otro' ? (motivo ?? 'otro motivo') : POR[causa]);
/** «en Centro, por una falla de la plataforma.», o el motivo que se escribió en su propia frase. */
const dondeYPorQue = (f: QueFreno): string => {
  if (f.causa !== 'otro') return `${en(f)}, por ${POR[f.causa]}.`;
  const motivo = (f.motivo ?? '').trim();
  return `${en(f)}. ${motivo}${/[.!?…]$/.test(motivo) || motivo === '' ? '' : '.'}`.trim();
};

/** Las dos frases se muestran antes de frenar, tal como se van a leer. */
export const paraQuienCompra = (f: QueFreno): string =>
  `Por ahora no se pueden hacer pedidos ${dondeYPorQue(f)} Podés mirar y pasar por el local. Lo que ya te aceptaron sigue igual.`;
export const paraQuienVende = (f: QueFreno): string =>
  `Cortamos los pedidos nuevos ${dondeYPorQue(f)} No es por tu comercio y no te cuenta en contra. Entregá los que ya aceptaste.`;

export const siguenFrenados = (f: Donde): string => `Los pedidos nuevos están frenados ${en(f)}.`;
export const deQuienEs = (f: Donde): string => (f.alcance === 'todo' ? 'todos los lugares' : nombreDe(f));
const enLista = (nombres: string[]): string => (nombres.length < 2 ? nombres.join('') : `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`);

/** Lo que contesta el servidor al sacar uno. */
export interface FrenoQueSeSaco {
  desde: string;
  hasta: string;
  avisados: number;
  /** Los que todavía alcanzan a todo ese lugar, y los de una parte de adentro. */
  siguen: { encima: FrenoALaVista[]; adentro: FrenoALaVista[] };
}
/** Dónde entran pedidos y dónde no, después de sacar uno. */
export function comoQueda(f: Donde & { comercios: number }, { siguen: { encima, adentro } }: Pick<FrenoQueSeSaco, 'siguen'>): string {
  if (encima.length > 0) return `Todavía no entran pedidos ${en(f)}: sigue puesto el freno de ${enLista(encima.map(deQuienEs))}.`;
  const siguenAdentro = adentro.length === 0 ? '' : ` ${enLista(adentro.map(nombreDe))} ${adentro.length === 1 ? 'sigue frenado' : 'siguen frenados'}.`;
  if (f.comercios === 0) return `Ahí todavía no se puede comprar.${siguenAdentro}`;
  if (adentro.length === 0) return `✓ Ya entran pedidos ${en(f)}.`;
  return `✓ Ya entran pedidos ${f.alcance === 'todo' ? 'en los demás lugares' : `en el resto de ${nombreDe(f)}`}.${siguenAdentro}`;
}
export const cuantosComercios = (n: number): string => (n === 0 ? 'ninguno por ahora' : String(n));
/** Quien lleva más de uno recibe un solo aviso: no se cuentan avisos, se cuentan comercios. */
export const avisamosA = (n: number): string =>
  n === 0 ? 'No avisamos a nadie.' : n === 1 ? 'Avisamos a quien lleva 1 comercio.' : `Avisamos a quienes llevan ${n} comercios.`;
export const cuando = (fecha: string): string => fechaYHora(fecha) ?? 'sin fecha';
export const yaEsHora = (f: Pick<FrenoALaVista, 'revisar_en'>, ahora = Date.now()): boolean => new Date(f.revisar_en).getTime() <= ahora;

/** «2 horas y 10 minutos». */
export function cuantoDuro(desde: string, hasta: string): string {
  const minutos = Math.max(0, Math.round((new Date(hasta).getTime() - new Date(desde).getTime()) / 60_000));
  if (minutos === 0) return 'menos de un minuto';
  const de = (n: number, uno: string): string | null => (n === 0 ? null : `${n} ${uno}${n === 1 ? '' : 's'}`);
  const dias = Math.floor(minutos / 1440);
  const horas = Math.floor((minutos % 1440) / 60);
  return [de(dias, 'día'), de(horas, 'hora'), dias > 0 ? null : de(minutos % 60, 'minuto')].filter((t) => t !== null).join(' y ');
}

export interface PedidoDeFreno {
  donde: OpcionDeLugar | null;
  causa: PorQueSeFrenaUnLugar | null;
  motivo: string;
  revisar: CuandoSeMira | null;
}
/** Lo que falta para seguir, de a uno, o null. */
export function queFaltaParaFrenar({ donde, causa, motivo, revisar }: PedidoDeFreno): string | null {
  if (donde === null) return 'Elegí dónde.';
  if (causa === null) return 'Elegí por qué.';
  if (causa === 'otro' && largoDelMotivo(motivo) < MINIMO_DEL_MOTIVO) return `El motivo necesita al menos ${MINIMO_DEL_MOTIVO} letras.`;
  return revisar === null ? 'Elegí cuándo lo miramos de nuevo.' : null;
}

export function fallaDelFrenoDeLugar(r: Fallo): string {
  if (r.codigo === 'texto') return 'El motivo tiene un dato, un enlace o una cuenta, y lo va a leer cualquiera. Volvé y escribilo sin eso.';
  if (r.estado === 404) return 'No encontramos ese lugar. Volvé a abrir esta pantalla.';
  if (r.estado === 409 && r.codigo !== 'segundo_paso') return 'Alguien ya lo frenó, o sacó el freno, mientras lo mirabas. Volvé a abrir esta pantalla.';
  return porQueNoLaCuenta(r);
}
