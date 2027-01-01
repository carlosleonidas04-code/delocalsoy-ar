/**
 * Mi comercio · ofertas (5.8, parte B): lo que se lee, en qué está cada una y qué
 * se dice cuando algo no salió. Qué se puede publicar lo decide el servidor.
 */
import type { CausaDeFreno, FaltaEnLaOferta, FaltaParaPublicar, PromocionPropia } from '@delocalsoy/contracts';
import { enQueDifiere, queFaltaSegunElServidor, type Cuerpo, type OfertaParaEditar } from './cargarOferta';
import { conPermiso } from './gestion';
import { leerCuerpo } from './lectura';
import { leerMisComercios, mandar, type Fallo, type MiComercio } from './titulares';

// ── Direcciones ──

export const hashMisOfertas = (comercioId: string): string => `#/mi/comercio/${encodeURIComponent(comercioId)}/ofertas`;
export const hashNuevaOferta = (comercioId: string, tipo?: string): string => `${hashMisOfertas(comercioId)}/nueva${tipo === undefined ? '' : `/${tipo}`}`;
export const hashBorrador = (comercioId: string, id: string): string => `${hashMisOfertas(comercioId)}/borrador/${encodeURIComponent(id)}`;
export const hashEditarOferta = (comercioId: string, id: string): string => `${hashMisOfertas(comercioId)}/editar/${encodeURIComponent(id)}`;

// ── Lo que se lee ──

export interface FrenoPropio {
  causa: CausaDeFreno;
  palabra: string | null;
}

export type OfertaMia = OfertaParaEditar & {
  id: string;
  estado: string;
  version: number;
  se_lee: string;
  motivo: string | null;
  retirada: boolean;
  hoy_confirmado: boolean;
  hoy_confirmado_en: string | null;
  estado_vigencia: 'sin_vigencia' | 'programada' | 'vigente' | 'vencida' | null;
  falta: FaltaEnLaOferta[];
  /** Lo que pidió corregir la moderación de una que se sigue viendo. */
  pedido: string | null;
  /** La que no terminó, haya empezado o no. */
  promocion: PromocionPropia | null;
  freno: (FrenoPropio & { estado: string; motivo: string | null; cambio: Partial<OfertaParaEditar> | null }) | null;
};

export interface MisOfertas {
  /** El comercio, si está entre los propios. */
  mio: MiComercio | null;
  /** Solo las lee quien ya se comprobó como titular. */
  ofertas: OfertaMia[] | null;
}

const caminoDelComercio = (id: string): string => `/api/comercios/${encodeURIComponent(id)}/ofertas`;

export async function leerMisOfertas(id: string): Promise<MisOfertas> {
  const mio = await leerMiComercio(id);
  const ofertas =
    mio?.estado === 'comprobado'
      ? (await leerCuerpo<{ data: OfertaMia[] }>(caminoDelComercio(id), ['data'], (ruta) => fetch(ruta, { headers: conPermiso() }))).data
      : null;
  return { mio, ofertas };
}

export const leerMiComercio = async (id: string): Promise<MiComercio | null> => (await leerMisComercios()).data.find((c) => c.comercio_id === id) ?? null;

/** La oferta como la dejó quien la escribió: con el cambio que espera encima. */
export const conSuCambio = (o: OfertaMia): OfertaMia => ({ ...o, ...(o.freno?.estado === 'espera' || o.freno?.estado === 'a_corregir' ? o.freno.cambio : null) });

// ── En qué está cada una ──

export type Grupo = 'a_la_vista' | 'en_revision' | 'a_corregir' | 'terminadas' | 'no_se_ven' | 'retiradas';
export const GRUPOS: ReadonlyArray<readonly [Grupo, string]> = [
  ['a_la_vista', 'Publicadas'],
  ['en_revision', 'En revisión'],
  ['a_corregir', 'Para corregir o completar'],
  ['terminadas', 'Terminaron'],
  ['no_se_ven', 'No se ven'],
  ['retiradas', 'Retiradas por vos'],
];

export function grupoDe(o: OfertaMia): Grupo {
  if (o.estado === 'archivado') return sePuedeVolver(o) ? 'retiradas' : 'no_se_ven';
  if (o.estado !== 'aprobado' && o.estado !== 'propuesto') return 'no_se_ven';
  if (o.freno?.estado === 'a_corregir' || o.pedido !== null) return 'a_corregir';
  if (o.freno?.estado === 'espera') return 'en_revision';
  if (o.estado_vigencia === 'vencida') return 'terminadas';
  if (o.falta.length > 0) return 'a_corregir';
  return o.estado === 'aprobado' ? 'a_la_vista' : 'en_revision';
}

export const sePuedeVolver = (o: OfertaMia): boolean => o.estado === 'archivado' && o.retirada && o.freno?.estado !== 'sacada';
export const sePuedeRetirar = (o: OfertaMia): boolean => o.estado === 'aprobado' || o.estado === 'propuesto';
/** Con un toque: la misma comida, para otro día. */
export const sePuedeRepetir = (o: OfertaMia): boolean =>
  o.tipo === 'comida' && o.vigencia_hasta === null && typeof (o.detalle as { para_el?: unknown } | null)?.para_el === 'string';

/** Por qué espera, dicho a quien la escribió. */
export function porQueEspera(freno: FrenoPropio): string {
  switch (freno.causa) {
    case 'no_se_vende':
      return `Dice «${freno.palabra}», y eso puede estar en la lista de lo que no se vende.`;
    case 'sin_comprobar':
      return `Dice «${freno.palabra}», y nadie lo comprobó. Para una persona celíaca es un riesgo.`;
    case 'otra_persona':
      return 'La cargó otra persona.';
    case 'comercio_frenado':
      return 'Tu comercio está frenado y cambiaste una oferta que ya se ve.';
    default:
      return 'La está mirando la moderación.';
  }
}

/** Si corrigiéndola sale sola. */
export const seArreglaCorrigiendo = ({ causa }: FrenoPropio): boolean => causa === 'no_se_vende' || causa === 'sin_comprobar';

/** Lo que hay que saber de cada una, renglón por renglón. */
export function queTiene(o: OfertaMia): string[] {
  const renglones: string[] = [];
  const { freno } = o;
  if (freno?.estado === 'espera') {
    renglones.push(porQueEspera(freno));
    if (o.estado === 'aprobado') renglones.push('Tu cambio lo mira una persona. Mientras tanto se ve la de antes.');
    else renglones.push('La mira una persona antes de que se vea.');
    if (seArreglaCorrigiendo(freno)) renglones.push('Si sacás eso, sale en el momento.');
  } else if (freno !== null && freno.motivo !== null) renglones.push(`Motivo: ${freno.motivo}`);
  else if (o.pedido !== null) renglones.push(`Motivo: ${o.pedido}`);
  else if (o.motivo !== null) renglones.push(`Motivo: ${o.motivo}`);
  if (freno?.estado === 'a_corregir' || o.pedido !== null) renglones.push('Cuando la corrijas, pasa otra vez por el control.');
  else if (freno === null && sePuedeRetirar(o)) {
    if (o.falta.length > 0) renglones.push(`Le falta: ${o.falta.map((f) => f.que).join('; ')}.`, 'Hasta que la completes no se puede pedir.');
    else if (o.estado === 'propuesto') renglones.push('Todavía no se ve. Abrila y guardala: si a tu comercio no le falta nada, sale en el momento.');
  }
  return renglones;
}

export function confirmada(o: Pick<OfertaMia, 'hoy' | 'hoy_confirmado' | 'hoy_confirmado_en'>, ahora = Date.now()): string {
  if (o.hoy === null) return 'Todavía no lo dijiste.';
  if (o.hoy_confirmado_en === null) return 'Sin confirmar.';
  const dias = Math.floor((ahora - Date.parse(o.hoy_confirmado_en)) / 86_400_000);
  const hace = dias <= 0 ? 'hace menos de un día' : dias === 1 ? 'hace un día' : `hace ${dias} días`;
  return o.hoy_confirmado ? `Lo confirmaste ${hace}. Tocá una opción si cambió.` : `Sin confirmar: la última vez fue ${hace}.`;
}

// ── Lo que se manda ──

export interface Salio {
  ok: true;
  oferta: OfertaParaEditar & Pick<OfertaMia, 'id' | 'estado' | 'version' | 'hoy_confirmado_en'>;
  camino: 'publicada' | 'espera' | 'guardada';
  freno: FrenoPropio | null;
  falta: FaltaParaPublicar[];
  /** Ya había llegado con la misma clave: lo que contesta es lo de antes. */
  yaEstaba: boolean;
}
export interface NoSalio {
  ok: false;
  /** La primera vez había llegado, y lo que se cambió después no se guardó. */
  quedoLaPrimera?: boolean;
  fallo: Fallo;
  /** Lo que le falta al comercio para publicar. */
  delComercio: FaltaParaPublicar[];
  /** Lo que le falta a la oferta. */
  deLaOferta: FaltaEnLaOferta[];
}

/** Como `mandar`, con lo que una oferta contesta de más: por dónde salió y qué falta. */
async function mandarOferta(metodo: 'POST' | 'PUT' | 'PATCH', camino: string, cuerpo: object): Promise<Salio | NoSalio> {
  let todo: { camino?: Salio['camino']; freno?: FrenoPropio; falta?: unknown; ya_estaba?: boolean } = {};
  const r = await mandar<Salio['oferta']>(metodo, camino, cuerpo, async (ruta, init) => {
    const respuesta = await fetch(ruta, init);
    todo = await respuesta
      .clone()
      .json()
      .then((x: unknown) => (x ?? {}) as typeof todo)
      .catch(() => ({}));
    return respuesta;
  });
  const falta: unknown[] = Array.isArray(todo.falta) ? todo.falta : [];
  const delComercio = falta.filter((f): f is FaltaParaPublicar => typeof f === 'string');
  if (!r.ok) return { ok: false, fallo: r, delComercio, deLaOferta: falta.filter((f): f is FaltaEnLaOferta => typeof f === 'object' && f !== null) };
  return { ok: true, oferta: r.datos, camino: todo.camino ?? 'guardada', freno: todo.freno ?? null, falta: delComercio, yaEstaba: todo.ya_estaba === true };
}

const caminoDe = (id: string): string => `/api/productos/${encodeURIComponent(id)}`;
const publicar = (comercioId: string, clave_alta: string, cuerpo: object) =>
  mandarOferta('POST', `/api/activos/${encodeURIComponent(comercioId)}/productos`, { clave_alta, ...cuerpo });
export const cambiarOferta = (id: string, version: number, cambio: object) => mandarOferta('PATCH', caminoDe(id), { version, ...cambio });

/**
 * Publica. Si se había cortado la conexión y la primera ya estaba, lo que se
 * cambió antes de tocar de nuevo va como un cambio: si no, se perdería.
 */
export async function publicarOferta(comercioId: string, clave_alta: string, cuerpo: Cuerpo): Promise<Salio | NoSalio> {
  const r = await publicar(comercioId, clave_alta, cuerpo);
  if (!r.ok || !r.yaEstaba) return r;
  const cambio = enQueDifiere(cuerpo, r.oferta);
  if (Object.keys(cambio).length === 0) return r;
  const c = await cambiarOferta(r.oferta.id, r.oferta.version, cambio);
  return c.ok ? c : { ...c, quedoLaPrimera: true };
}
export const decirComoEsta = (id: string, hoy: OfertaMia['hoy']) => mandarOferta('PUT', `${caminoDe(id)}/hoy`, { hoy });
export const retirarOferta = (id: string) => mandarOferta('POST', `${caminoDe(id)}/retirar`, {});
export const volverAPublicar = (id: string) => mandarOferta('POST', `${caminoDe(id)}/volver`, {});

/** Por qué no salió, en palabras. Nunca repite lo que contestó el servidor. */
export function porQueNoLaOferta(r: NoSalio, que: 'nueva' | 'cambio' | 'accion'): string {
  // Sin conexión se toca de nuevo y sigue desde donde quedó.
  return (r.quedoLaPrimera === true && r.fallo.estado !== 0 ? 'La oferta ya nos había llegado como estaba antes, y lo que cambiaste después no se guardó. ' : '') + elMotivo(r, que);
}
function elMotivo({ fallo, deLaOferta }: NoSalio, que: 'nueva' | 'cambio' | 'accion'): string {
  const CUAL = 'Mis ofertas';
  switch (fallo.codigo) {
    case 'oferta_incompleta':
      return que === 'accion'
        ? 'A la oferta le falta un dato para publicarse. Abrila con «Editar» y completala.'
        : queFaltaSegunElServidor(deLaOferta[0]?.campo ?? '').texto;
    case 'texto':
      return 'No se guardó: parece que hay un teléfono, un correo, un enlace o una cuenta. Sacalo y probá de nuevo.';
    case 'falta_para_publicar':
      return 'No se publicó: a tu comercio le falta algo.';
    case 'comercio_frenado':
      return 'No se publicó: tu comercio está frenado.';
    case 'muchas_ofertas':
      return 'Ya tenés 200 ofertas a la vista, que es el máximo. Retirá una y probá de nuevo.';
    case 'ya_termino':
      return que === 'accion' ? 'Ya terminó. Abrila con «Editar» y cambiale la fecha o la hora.' : 'Esa fecha o esa hora ya pasó. Cambiala y probá de nuevo.';
    case 'cambio_concurrente':
      return `Esta oferta cambió en otro teléfono y lo tuyo no se guardó. Abrila de nuevo desde «${CUAL}» para ver cómo quedó.`;
    case 'con_promocion':
      return 'Esta oferta tiene una promoción sin terminar: mientras dure, el precio y cuánto trae no se cambian. Apagala en «Promociones» y probá de nuevo.';
    case 'la_saco_moderacion':
      return 'La sacó la moderación: no se puede volver a publicar desde acá.';
    case 'ya_esta':
    case 'no_se_ve':
      return `Esto cambió mientras lo mirabas. Volvé a abrir «${CUAL}».`;
    case 'no_es_titular':
      return 'Ya no figurás como titular de este comercio. Fijate en Mi comercio.';
  }
  switch (fallo.estado) {
    case 0:
      return que === 'nueva'
        ? 'Se cortó la conexión y no sabemos si llegó. Tocá el botón de nuevo: no se publica dos veces.'
        : `Se cortó la conexión y no sabemos si llegó. Fijate en «${CUAL}» antes de probar de nuevo.`;
    case 400:
      return 'Hay un dato que no podemos guardar así. Revisalos y probá de nuevo.';
    case 401:
      return que === 'accion' ? 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo.' : 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo: lo que escribiste sigue acá.';
    case 403:
      return 'Tu cuenta no puede hacer esto.';
    case 404:
      return 'No encontramos esta oferta. Puede que ya no esté.';
    case 429:
      return 'Hiciste muchos cambios hoy y este no se guardó. Probá de nuevo más tarde.';
    default:
      return 'Algo salió mal de nuestro lado y no se guardó nada. Probá de nuevo en unos minutos.';
  }
}
