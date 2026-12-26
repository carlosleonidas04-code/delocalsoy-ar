/**
 * La cuenta donde le pagan al comercio (5.7, parte D): lo que se lee, en qué
 * está y qué se dice cuando algo no salió. La controla el servidor: acá se
 * pone en palabras.
 */
import { CuentaCobroSchema } from '@delocalsoy/contracts';
import { fechaYHora } from './fechas';
import { conPermiso } from './gestion';
import { leerCuerpo } from './lectura';
import { leerMisComercios, type Fallo, type MiComercio } from './titulares';

export interface Cuenta {
  tipo: 'alias' | 'cbu';
  valor: string;
  enlace_pago: string | null;
  estado: 'por_comprobar' | 'comprobada';
  comprobada_en: string | null;
  visible_desde: string | null;
}

export interface MiCuenta {
  /** La que vale. */
  cuenta: Cuenta | null;
  /** La que se cargó y todavía no se mostró a nadie. */
  cambio: Cuenta | null;
  se_muestra: boolean;
  ultima: 'por_comprobar' | 'comprobada' | 'no_coincide' | 'frenada' | 'quitada' | null;
}

export interface Cobro {
  /** El comercio, si está entre los propios. */
  mio: MiComercio | null;
  segundoPaso: boolean;
  /** Solo la tiene quien ya se comprobó como titular. */
  cuenta: MiCuenta | null;
}

export const caminoDeLaCuenta = (id: string): string => `/api/comercios/${encodeURIComponent(id)}/cuenta-cobro`;

export async function leerCobro(id: string): Promise<Cobro> {
  const { data, segundo_paso_activo } = await leerMisComercios();
  const mio = data.find((c) => c.comercio_id === id) ?? null;
  const cuenta =
    mio?.estado === 'comprobado'
      ? (await leerCuerpo<{ data: MiCuenta }>(caminoDeLaCuenta(id), [], (ruta) => fetch(ruta, { headers: conPermiso() }))).data
      : null;
  return { mio, segundoPaso: segundo_paso_activo, cuenta };
}

export type EnQueEsta =
  /** Nunca cargó una. */
  | 'sin_cuenta'
  /** La quitó, o frenó la que esperaba y no tenía otra. */
  | 'no_cobra'
  | 'no_coincide'
  /** La primera: falta que la moderación mire a nombre de quién está. */
  | 'comprobando'
  /** Ya valía, y el titular cambió su nombre o su CUIT. */
  | 'de_nuevo'
  /** Reemplaza a una que ya se había comprobado: espera 24 horas. */
  | 'cambio'
  | 'cargada';

export function enQueEsta({ cuenta, cambio, ultima }: MiCuenta): EnQueEsta {
  if (cambio !== null) return cambio.visible_desde === null ? 'comprobando' : 'cambio';
  if (cuenta !== null) return cuenta.estado === 'comprobada' ? 'cargada' : 'de_nuevo';
  if (ultima === 'no_coincide') return 'no_coincide';
  return ultima === null ? 'sin_cuenta' : 'no_cobra';
}

/** Cuándo se empieza a ver la cuenta nueva. */
export function desdeCuando({ estado, visible_desde }: Cuenta, ahora = Date.now()): string {
  const cuando = visible_desde === null || Date.parse(visible_desde) <= ahora ? null : fechaYHora(visible_desde);
  if (estado === 'comprobada') return cuando ?? 'ahora';
  return cuando === null ? 'cuando la comprobemos' : `${cuando}, si ya la comprobamos`;
}

export const nombreDelTipo = (tipo: Cuenta['tipo']): string => (tipo === 'alias' ? 'Alias' : 'CBU o CVU');

/** Un número largo se lee y se compara mejor de a cuatro. */
export const enGrupos = ({ tipo, valor }: Pick<Cuenta, 'tipo' | 'valor'>): string =>
  tipo === 'cbu' ? valor.replace(/(\d{4})(?=\d)/g, '$1 ') : valor;

// ── Cargarla ──

export interface CuentaEscrita {
  tipo: Cuenta['tipo'];
  valor: string;
  es_del_titular: true;
}

export type RevisionDeCuenta = { bien: CuentaEscrita } | { campo: 'valor' | 'es_del_titular'; texto: string };

export function revisarCuenta(valor: string, esDelTitular: boolean): RevisionDeCuenta {
  const limpio = valor.replace(/\s/g, '').toLowerCase();
  const escrita: CuentaEscrita = { tipo: /^\d+$/.test(limpio) ? 'cbu' : 'alias', valor: limpio, es_del_titular: true };
  // El código se pide después: acá va uno cualquiera para mirar el resto.
  if (!CuentaCobroSchema.safeParse({ ...escrita, codigo: '000000' }).success) {
    return {
      campo: 'valor',
      texto: 'Revisá el alias: de 6 a 20 letras, números, puntos o guiones. El CBU tiene 22 números.',
    };
  }
  if (!esDelTitular) {
    return { campo: 'es_del_titular', texto: 'La cuenta tiene que ser de quien es titular. Marcá la casilla si es así.' };
  }
  return { bien: escrita };
}

export type TipoDeCodigo = 'aplicacion' | 'repuesto';

/** Qué está mal en el código, o null. */
export function revisarCodigo(codigo: string, tipo: TipoDeCodigo): string | null {
  const limpio = codigo.replace(/[\s-]/g, '');
  if (tipo === 'aplicacion') return /^\d{6}$/.test(limpio) ? null : 'El código tiene 6 números.';
  return /^[a-z2-7]{10}$/i.test(limpio) ? null : 'El código de repuesto tiene 10 letras y números.';
}

/** Por qué no salió. Nunca repite lo que contestó el servidor. */
export function porQueNoLaCuenta({ estado, codigo }: Fallo): string {
  if (codigo === 'codigo') return 'Ese código no es. Probá con el que ves ahora.';
  if (codigo === 'segundo_paso') return 'Ya no tenés activo el segundo paso. Activalo desde Mi cuenta y volvé.';
  switch (estado) {
    case 0:
      return 'Se cortó la conexión y no sabemos si llegó. Volvé a abrir esta pantalla antes de probar de nuevo.';
    case 400:
      return 'Hay un dato que no podemos guardar así. Volvé y revisalo.';
    case 401:
      return 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo.';
    case 403:
      return 'Tu cuenta no puede hacer esto.';
    case 404:
      return 'Ya no figurás como titular de este comercio. Fijate en Mi comercio.';
    case 409:
      return 'Esto cambió mientras lo mirabas. Volvé a abrir esta pantalla para ver cómo está.';
    case 429:
      return 'Hiciste muchos intentos y no se guardó nada. Esperá y probá de nuevo más tarde.';
    case 503:
      return 'Por ahora no podemos comprobar códigos y no se guardó nada. Probá más tarde.';
    default:
      return 'Algo salió mal de nuestro lado y no se guardó nada. Probá de nuevo en unos minutos.';
  }
}

// ── Para quien modera ──

export interface CuentaPorRevisar {
  cuenta_id: string;
  comercio_id: string;
  comercio: string;
  nodo_key: string;
  subnodo_key: string | null;
  entro: string;
  propio: boolean;
}

export interface PaginaDeCuentas {
  data: CuentaPorRevisar[];
  total: number;
  por_pagina: number;
}

export interface CuentaAbierta {
  nombre_legal: string;
  cuit: string;
  tipo: Cuenta['tipo'];
  valor: string;
  enlace_pago: string | null;
  entro: string;
}

export const leerCuentasPorRevisar = (camino: string): Promise<PaginaDeCuentas> =>
  leerCuerpo<PaginaDeCuentas>(camino, ['data'], (ruta) => fetch(ruta, { headers: conPermiso() }));
