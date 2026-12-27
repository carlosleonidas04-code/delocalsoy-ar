/**
 * DELocalSoy.AR — Un lugar público y sumar uno que falta (WP-3.8): lo que se lee,
 * lo que se manda y cómo se dice. Textos de docs/pantallas/FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md.
 */
import type {
  AporteDeQue,
  AportePublicado,
  FichaDeLugar,
  LugarPropuesto,
  LugarPublicado,
  LugarQueEs,
  PaginaDeLugares,
  QueAbre,
} from '@delocalsoy/contracts';
import { fechaCorta } from './fechas';
import { conPermiso } from './gestion';
import { leerLista, leerUno, type Transporte } from './lectura';
import { hashDePatrimonio } from './patrimonio';
import type { Fallo } from './titulares';

export type { AportePublicado, FichaDeLugar, LugarPropuesto, LugarPublicado, PaginaDeLugares };

const RUTA = '/api/lugares';
const de = (id: string) => `${RUTA}/${encodeURIComponent(id)}`;
export const RUTA_DE_LUGARES = RUTA;
export const rutaDeAportes = (id: string): string => `${de(id)}/aportes`;
export const hashDeLugarPublico = (id: string): string => `#/que-hay/${encodeURIComponent(id)}`;
export const hashDeSumar = (clave: string): string => `#/territorio/${clave}/sumar`;

const ABRE: Readonly<Record<NonNullable<QueAbre>, (id: string) => string>> = {
  lugar: hashDeLugarPublico,
  patrimonio: hashDePatrimonio,
  comercio: (id) => `#comercio/${encodeURIComponent(id)}`,
};
/** A dónde lleva, o null si no tiene ficha. Una lectura guardada de antes no trae el código. */
export const direccionDe = ({ id, abre }: { id?: string; abre?: QueAbre }): string | null =>
  id === undefined || abre === undefined || abre === null ? null : ABRE[abre](id);

export const caminoDeLista = (lugar: string, tipo: string, pagina: number): string =>
  `${RUTA}?${new URLSearchParams({ lugar, tipo, pagina: String(pagina) })}`;
export const leerPagina = (camino: string, transporte?: Transporte): Promise<PaginaDeLugares | null> =>
  leerUno<PaginaDeLugares>(camino, transporte);
export const leerFicha = (id: string, transporte?: Transporte): Promise<FichaDeLugar | null> => leerUno<FichaDeLugar>(de(id), transporte);
export const leerMios = (
  _clave?: string,
  transporte: Transporte = (ruta) => fetch(ruta, { headers: conPermiso() }),
): Promise<LugarPropuesto[]> => leerLista<LugarPropuesto>(`${RUTA}/mios`, transporte);

/** Si falla no se dice nada: el aviso ayuda, pero no hace falta para seguir. */
export const buscarParecido = (lugar: string, nombre: string, transporte?: Transporte): Promise<LugarPublicado | null> =>
  leerUno<LugarPublicado>(`${RUTA}/parecidos?${new URLSearchParams({ lugar, nombre: nombre.trim() })}`, transporte).catch(() => null);

// ── La ficha ──

export const PROTEGIDO = 'Lugar protegido: mostramos la zona, no el punto exacto.';

const PARA_IR: ReadonlyArray<readonly [AporteDeQue, string]> = [
  ['horario', 'Horario'],
  ['entrada', 'Entrada accesible'],
  ['banio', 'Baño accesible'],
];
/** Lo último que contó un vecino de cada cosa; null si nadie contó nada. Vienen del más nuevo al más viejo. */
export const paraIr = (aportes: readonly AportePublicado[]) =>
  PARA_IR.map(([deQue, nombre]) => ({ deQue, nombre, dato: aportes.find((a) => a.de_que === deQue) ?? null }));
/** Lo que no va en «Para ir»: que ya no está, y lo demás. */
export const loDemas = (aportes: readonly AportePublicado[]): AportePublicado[] =>
  aportes.filter((a) => !PARA_IR.some(([deQue]) => deQue === a.de_que));

const cuando = (iso: string): string => fechaCorta(iso) ?? 'sin fecha';
export const contadoEl = ({ en }: Pick<AportePublicado, 'en'>): string => `Lo contó un vecino · ${cuando(en)}`;

const QUE_SE_SUMO: Readonly<Record<AporteDeQue, string>> = {
  horario: 'Se sumó el horario',
  entrada: 'Se sumó cómo es la entrada',
  banio: 'Se sumó cómo es el baño',
  ya_no_esta: 'Un vecino contó que ya no está o que se mudó',
  otra: 'Se sumó un dato',
};
/** Qué cambió y cuándo, del más nuevo al más viejo. Empieza cuando el lugar entró a la plataforma. */
export const historialDe = ({ aportes, desde }: Pick<FichaDeLugar, 'aportes' | 'desde'>): string[] => [
  ...aportes.map((a) => `${QUE_SE_SUMO[a.de_que]} · ${cuando(a.en)}`),
  `Se cargó en la plataforma · ${cuando(desde)}`,
];

// ── Contar algo ──

export const QUE_SABES: ReadonlyArray<readonly [AporteDeQue, string]> = [
  ['horario', 'El horario'],
  ['entrada', 'Si se puede entrar sin escalones'],
  ['banio', 'Si el baño es accesible'],
  ['ya_no_esta', 'Ya no está o se mudó'],
  ['otra', 'Otra cosa'],
];
/** Cómo se dice en Gestión de qué habla lo que contaron. */
export const deQueHabla = (deQue: string | null): string | null => QUE_SABES.find(([clave]) => clave === deQue)?.[1] ?? null;

export const DATOS_DE_PERSONAS = 'Parece que hay un teléfono, un DNI o un correo. Sacalo y probá de nuevo.';

/** Qué falta para mandarlo, uno por vez. */
export function faltaEnAporte(deQue: AporteDeQue | null, texto: string): string | null {
  if (deQue === null) return 'Elegí de qué se trata.';
  return texto.trim().length < 3 ? 'Contá un poco más.' : null;
}

// ── Sumar un lugar ──

export const QUE_ES: ReadonlyArray<readonly [LugarQueEs, string]> = [
  ['cultura', 'Biblioteca o cultura'],
  ['deporte', 'Cancha o club'],
  ['salud', 'Centro de salud'],
  ['vecinal', 'Centro vecinal'],
  ['educacion', 'Escuela o jardín'],
  ['plaza', 'Plaza o parque'],
  ['otro', 'Otro'],
];
/** «Cancha o club. Queda en: Frente a la plaza», de lo que manda la bandeja. */
export function queEsYDonde(tambien: string | null): string | null {
  if (tambien === null) return null;
  const corte = tambien.indexOf('|');
  const que = QUE_ES.find(([clave]) => clave === tambien.slice(0, corte))?.[1];
  return que === undefined ? null : `${que}. Dónde queda: ${tambien.slice(corte + 1)}`;
}

export interface Propuesta {
  nombre: string;
  que_es: LugarQueEs | '';
  donde: string;
  detalle: string;
  abierto: boolean;
}
export const PROPUESTA_VACIA: Propuesta = { nombre: '', que_es: '', donde: '', detalle: '', abierto: false };

/** Qué falta para mandarla, uno por vez y en el orden de la pantalla. */
export function faltaEnPropuesta(p: Propuesta): string | null {
  if (p.nombre.trim().length < 3) return 'Decí cómo se llama.';
  if (p.que_es === '') return 'Elegí qué es.';
  if (p.donde.trim().length < 3) return 'Decí dónde queda.';
  return p.abierto ? null : 'Marcá la casilla si es un lugar abierto a la comunidad.';
}

export const cuerpoDe = (lugar: string, p: Propuesta) => ({
  lugar,
  nombre: p.nombre.trim(),
  que_es: p.que_es,
  donde: p.donde.trim(),
  ...(p.detalle.trim() === '' ? {} : { detalle: p.detalle.trim() }),
  abierto_a_la_comunidad: p.abierto,
});

const ESTADOS: Readonly<Record<LugarPropuesto['estado'], string>> = {
  propuesto: 'En revisión',
  aprobado: 'Publicado',
  rechazado: 'No se publicó',
  archivado: 'Ya no se muestra',
};
export const estadoDePropuesta = ({ estado }: Pick<LugarPropuesto, 'estado'>): string => ESTADOS[estado] ?? 'Sin clasificar';

/** Por qué no se guardó, en palabras. */
export function porQueNoLlego({ estado, error }: Fallo): string {
  switch (estado) {
    case 0:
      return 'Se cortó la conexión y no sabemos si llegó. Probá de nuevo: no se guarda dos veces.';
    case 400:
      return error.includes('datos personales') ? DATOS_DE_PERSONAS : 'Hay un dato que no podemos guardar así. Revisalo y probá de nuevo.';
    case 401:
      return 'Para mandarlo, ingresá con tu cuenta. Lo que escribiste sigue acá.';
    case 404:
      return 'No encontramos este lugar. Puede que ya no esté publicado.';
    case 429:
      return 'Hiciste muchos pedidos seguidos y no se guardó nada. Esperá un minuto y probá de nuevo.';
    default:
      return 'Algo salió mal de nuestro lado y no se guardó nada. Probá de nuevo en unos minutos.';
  }
}
