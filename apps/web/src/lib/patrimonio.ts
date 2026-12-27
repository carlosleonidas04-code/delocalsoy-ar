/**
 * DELocalSoy.AR — Patrimonio (WP-3.7, parte B): cómo se dice la ficha de cada
 * lugar, lo que la gente contó y qué cambió. Los textos son los de
 * docs/pantallas/FICHAS_PANTALLAS_PORTAL.md y FICHAS_PANTALLAS_ROLES.md.
 */
import type { CambioDePatrimonio } from '@delocalsoy/contracts';
import { nombreDepartamento } from './departamentos';
import { fechaCorta } from './fechas';
import { leerLista, leerUno, type Transporte } from './lectura';
import { dia } from './portal';
import type { Fallo } from './titulares';

export type Proteccion = 'municipal' | 'nacional_decreto' | 'nacional_ley' | 'provincial_ley' | 'sin_declaratoria';
/** Qué se muestra de la ubicación: el punto, solo la zona o nada. */
export type Ubicacion = 'public' | 'generalized' | 'restricted';

interface DondeEsta {
  /** null: la ubicación está en reserva. */
  nodo_key: string | null;
  lugar: string | null;
  visibilidad: Ubicacion;
}

export interface LugarConPatrimonio extends DondeEsta {
  activo_id: string;
  titulo: string;
  proteccion_nivel: Proteccion;
  demostracion: boolean;
}

export interface FichaDePatrimonio extends LugarConPatrimonio {
  proteccion_norma: string;
  conservacion_estado: string | null;
  reglas_acceso: { regla: string; fuente: string }[];
  cambios: { que: CambioDePatrimonio[]; motivo: string; creado_en: string }[];
}

export const LO_QUE_SE_VE = [
  ['cornisas', 'Cornisas'],
  ['grietas', 'Grietas'],
  ['maderos', 'Maderas'],
  ['muros', 'Muros'],
  ['techos', 'Techos'],
] as const;
export type LoQueSeVe = (typeof LO_QUE_SE_VE)[number][0];

export interface Testimonio {
  id: string;
  fecha_observacion: string;
  checklist: Partial<Record<LoQueSeVe, boolean>>;
  nota: string | null;
}

const RUTA = '/api/patrimonio';
const de = (id: string) => `${RUTA}/${encodeURIComponent(id)}`;
export const hashDePatrimonio = (id: string): string => `#lugar/${encodeURIComponent(id)}`;
export const hashDeCuidar = (id: string): string => `#/gestion/patrimonio/${encodeURIComponent(id)}`;
export const rutaDeTestimonios = (id: string): string => `${de(id)}/observaciones`;
export const rutaDeLaFicha = de;

export const leerPatrimonio = (_clave?: string, transporte?: Transporte): Promise<LugarConPatrimonio[]> =>
  leerLista<LugarConPatrimonio>(RUTA, transporte);
export const NO_ESTA = 'No encontramos este lugar. Puede que no tenga ficha o que la dirección esté incompleta.';

/** null: no hay ningún lugar con ficha en esa dirección. */
export const leerFichaDePatrimonio = (id: string, transporte?: Transporte): Promise<FichaDePatrimonio | null> =>
  leerUno<FichaDePatrimonio>(de(id), transporte);
export const leerTestimonios = (id: string, transporte?: Transporte): Promise<Testimonio[]> =>
  leerLista<Testimonio>(rutaDeTestimonios(id), transporte);

/** Quién la dio y por qué vía. */
const PROTECCIONES: Readonly<Record<Proteccion, { titulo: string; via: string | null }>> = {
  municipal: { titulo: 'Protección municipal', via: null },
  nacional_decreto: { titulo: 'Protección nacional', via: 'Por decreto' },
  nacional_ley: { titulo: 'Protección nacional', via: 'Por ley' },
  provincial_ley: { titulo: 'Protección provincial', via: 'Por ley' },
  sin_declaratoria: { titulo: 'Sin declaratoria registrada', via: null },
};
/** Las opciones para elegir, en el orden de la ficha. */
export const OPCIONES_DE_PROTECCION: readonly (readonly [Proteccion, string])[] = [
  ['municipal', 'Municipal'],
  ['nacional_decreto', 'Nacional, por decreto'],
  ['nacional_ley', 'Nacional, por ley'],
  ['provincial_ley', 'Provincial, por ley'],
  ['sin_declaratoria', 'Sin declaratoria registrada'],
];
export const OPCIONES_DE_UBICACION: readonly (readonly [Ubicacion, string])[] = [
  ['public', 'El punto exacto'],
  ['generalized', 'Solo la zona'],
  ['restricted', 'Nada: no sale en el mapa'],
];

export const proteccionDe = (nivel: Proteccion): { titulo: string; via: string | null } =>
  PROTECCIONES[nivel] ?? { titulo: 'Sin dato', via: null };

/** «Por ley. Norma: Ley 24.790.» o, sin declaratoria, que eso no le quita valor. */
export function detalleDeProteccion({ proteccion_nivel, proteccion_norma }: Pick<FichaDePatrimonio, 'proteccion_nivel' | 'proteccion_norma'>): string | null {
  if (proteccion_nivel === 'sin_declaratoria') return 'No quiere decir que no tenga valor.';
  const { via } = proteccionDe(proteccion_nivel);
  const norma = proteccion_norma.trim();
  const partes = [via, norma === '' ? null : `Norma: ${norma}`].filter((p) => p !== null);
  return partes.length === 0 ? null : partes.map((p) => (p.endsWith('.') ? p : `${p}.`)).join(' ');
}

/** «Angualasto, Iglesia», o null si está en reserva. */
export function dondeQueda({ nodo_key, lugar }: DondeEsta): string | null {
  const departamento = nombreDepartamento(nodo_key);
  if (lugar === null || lugar === departamento) return departamento;
  return departamento === null ? lugar : `${lugar}, ${departamento}`;
}

/** El estado de conservación se muestra solo si alguien lo cargó con su motivo: el informe técnico (ficha «Patrimonio»). */
export const conservacionComprobada = ({ conservacion_estado, cambios }: FichaDePatrimonio): string | null =>
  cambios.some((c) => c.que.includes('conservacion')) ? conservacion_estado : null;

const QUE_CAMBIO: Readonly<Record<CambioDePatrimonio, string>> = {
  proteccion: 'la protección',
  norma: 'la norma',
  conservacion: 'el estado de conservación',
  acceso: 'cómo se accede',
  ubicacion: 'qué se muestra de la ubicación',
};
export function queCambio(que: readonly CambioDePatrimonio[]): string {
  const partes = que.map((q) => QUE_CAMBIO[q]).filter((p) => p !== undefined);
  if (partes.length === 0) return 'Se actualizó la ficha';
  return `Cambió ${[partes.slice(0, -1).join(', '), partes[partes.length - 1]].filter((p) => p !== '').join(' y ')}`;
}
export const cuandoCambio = (creado_en: string): string => fechaCorta(creado_en) ?? 'Sin fecha';

/** «Vio grietas y muros · 19 oct 2026». Lo que no se marcó no se nombra: no afirma que esté sano. */
export function queVio({ checklist, fecha_observacion }: Testimonio): string {
  const vistas = LO_QUE_SE_VE.filter(([clave]) => checklist[clave] === true).map(([, texto]) => texto.toLowerCase());
  const vio = vistas.length === 0 ? null : `Vio ${[vistas.slice(0, -1).join(', '), vistas[vistas.length - 1]].filter((v) => v !== '').join(' y ')}`;
  return [vio, dia(fecha_observacion) ?? 'sin fecha'].filter((p) => p !== null).join(' · ');
}

/** El día de hoy en San Juan, «2026-12-27»: es el tope de la fecha de un testimonio. */
export const hoyEnSanJuan = (ahora = new Date()): string =>
  ahora.toLocaleDateString('en-CA', { timeZone: 'America/Argentina/San_Juan' });

export const DATOS_DE_PERSONAS = 'Parece que hay un teléfono, un DNI o un correo. Sacalo y probá de nuevo.';

/** Las cinco casillas. `false` es «no se marcó», nunca «está bien»: por eso ninguna pantalla lo nombra. */
export const casillas = (vistas: readonly LoQueSeVe[]): Testimonio['checklist'] =>
  Object.fromEntries(LO_QUE_SE_VE.map(([clave]) => [clave, vistas.includes(clave)]));

/** Qué falta para mandar el testimonio, uno por vez. */
export function faltaEnTestimonio(fecha: string, nota: string, hoy = hoyEnSanJuan()): string | null {
  if (fecha === '') return 'Decí qué día lo viste.';
  if (fecha > hoy) return 'Ese día todavía no llegó. Decí qué día lo viste.';
  return nota.trim() === '' ? 'Contá qué viste.' : null;
}

export interface CambioEscrito {
  proteccion_nivel: Proteccion;
  proteccion_norma: string;
  conservacion_estado: string;
  visibilidad: Ubicacion;
  sensible_nota: string;
}
export const escritoDe = (f: FichaDePatrimonio): CambioEscrito => ({
  proteccion_nivel: f.proteccion_nivel,
  proteccion_norma: f.proteccion_norma,
  conservacion_estado: f.conservacion_estado ?? '',
  visibilidad: f.visibilidad,
  sensible_nota: '',
});
/** Solo lo que cambió: lo demás lo pudo tocar otra persona mientras tanto. */
export function cambiosDe(antes: CambioEscrito, ahora: CambioEscrito): Partial<CambioEscrito> {
  const claves = Object.keys(ahora) as (keyof CambioEscrito)[];
  return Object.fromEntries(claves.filter((c) => ahora[c].trim() !== antes[c].trim()).map((c) => [c, ahora[c].trim()]));
}

/** Por qué no se guardó, en palabras. `que`: «tu testimonio» o «el cambio». */
export function porQueNoSeGuardo({ estado, error }: Fallo, que: 'testimonio' | 'cambio'): string {
  switch (estado) {
    case 0:
      return que === 'testimonio'
        ? 'Se cortó la conexión y no sabemos si llegó. Probá de nuevo: no se guarda dos veces.'
        : 'Se cortó la conexión y no sabemos si se guardó. Fijate en la ficha antes de probar de nuevo.';
    case 400:
      if (error.includes('datos personales')) return DATOS_DE_PERSONAS;
      return error.includes('no cambia nada') ? 'No cambiaste nada de la ficha.' : 'Hay un dato que no podemos guardar así. Revisalo y probá de nuevo.';
    case 401:
      return que === 'testimonio'
        ? 'Para dejar tu testimonio, ingresá con tu cuenta. Lo que escribiste sigue acá.'
        : 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo: lo que escribiste sigue acá.';
    case 403:
      return 'Tu cuenta no tiene permiso para esto.';
    case 404:
      return 'No encontramos este lugar. Puede que ya no esté publicado.';
    case 429:
      return 'Hiciste muchos pedidos seguidos y no se guardó nada. Esperá un minuto y probá de nuevo.';
    default:
      return 'Algo salió mal de nuestro lado y no se guardó nada. Probá de nuevo en unos minutos.';
  }
}
