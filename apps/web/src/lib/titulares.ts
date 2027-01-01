/**
 * Titular de un comercio (5.7, parte C): lo que se lee y se manda desde «Es mi
 * comercio», «Mis datos de quien vende», «Datos de quien vende» y «Comprobar
 * titulares». Lo que hay que completar lo dice el mismo esquema que usa el
 * servidor; acá se pone en palabras.
 */
import type { FrenoALaVista } from './frenosDeLugar';
import type { ComercioFichaPublica, FaltaParaRecibirPedidos, ObjetoDeAviso } from '@delocalsoy/contracts';
import { nombreDepartamento } from './departamentos';
import { fechaCorta } from './fechas';
import { conPermiso, YA_SE_DECIDIO, type Escritura } from './gestion';
import { leerCuerpo, type Transporte } from './lectura';

// ── Direcciones ──

export const MI_COMERCIO = '#mi-comercio';
export const hashEsMio = (id: string): string => `#/comercio/${encodeURIComponent(id)}/es-mio`;
export const hashQuienVende = (id: string): string => `#/comercio/${encodeURIComponent(id)}/quien-vende`;
export const hashMisDatos = (id: string): string => `#/mi/comercio/${encodeURIComponent(id)}/datos`;
export const hashCuentaCobro = (id: string): string => `#/mi/comercio/${encodeURIComponent(id)}/cobro`;
export const hashPasar = (id: string): string => `#/mi/comercio/${encodeURIComponent(id)}/pasar`;
/** Avisar que algo está mal (5.13, parte B). */
export const hashAvisar = (tipo: ObjetoDeAviso, id: string): string => `#/avisar/${tipo}/${encodeURIComponent(id)}`;
/** Bloquear (5.13, parte D): a un comercio, o a quien le escribió al comercio propio. */
export const hashBloquear = (id: string): string => `#/comercio/${encodeURIComponent(id)}/bloquear`;
export const hashBloquearPersona = (id: string, mensajeId: string): string => `#/mi/comercio/${encodeURIComponent(id)}/bloquear/${encodeURIComponent(mensajeId)}`;
export const hashBloqueadosDe = (id: string): string => `#/mi/comercio/${encodeURIComponent(id)}/bloqueados`;
export const A_QUIENES_BLOQUEE = '#/mi/bloqueados';
/** Qué se decidió sobre lo de cada comercio, y pedir otra revisión (5.13, parte B). */
export const LO_QUE_SE_DECIDIO = '#/mi/decisiones';
export const RECIBIR_UN_COMERCIO = '#/mi/recibir-comercio';

// ── Lo que se lee ──

export interface DatosDeQuienVende {
  nombre_legal: string | null;
  cuit: string | null;
  domicilio: string | null;
  domicilio_es_para_reclamos: boolean;
  correo_atencion: string | null;
  data_fiscal_url: string | null;
}

export interface MiComercio extends DatosDeQuienVende {
  comercio_id: string;
  titulo: string;
  nodo_key: string;
  subnodo_key?: string | null;
  estado: 'reclamado' | 'a_corregir' | 'comprobado' | 'no_comprobado';
  en_revision: boolean;
  metodo: 'expediente' | 'cuit';
  correccion_pedida: boolean;
  motivo: string | null;
  falta_para_publicar: FaltaParaRecibirPedidos[] | null;
  falta_para_recibir_pedidos: FaltaParaRecibirPedidos[] | null;
  /** Por qué no entran pedidos en su lugar, si están frenados. */
  frenos_de_lugar?: FrenoALaVista[];
}

export interface MisComercios {
  data: MiComercio[];
  segundo_paso_activo: boolean;
}

export type QuienVende =
  | { puede_vender: false }
  | ({ puede_vender: true; comprobado_en: string; cobra_por_aca: boolean; /** Diez cifras, si el comercio lo muestra. */ whatsapp: string | null } & DatosDeQuienVende);

export interface TitularPorRevisar {
  reclamo_id: string;
  que_es: 'primera_vez' | 'dos_personas' | 'cambio_de_titular' | 'cambio_de_datos';
  comercio_id: string;
  comercio: string;
  nodo_key: string;
  lugar: string | null;
  metodo: 'expediente' | 'cuit';
  /** Se lo pasó quien es titular, con su código. */
  con_codigo: boolean;
  entro: string;
  propio: boolean;
  ok_cuit: boolean | null;
  ok_comercio: boolean | null;
  ok_persona: boolean | null;
}

export interface PaginaDeTitulares {
  data: TitularPorRevisar[];
  total: number;
  por_pagina: number;
}

const conSesion: Transporte = (ruta) => fetch(ruta, { headers: conPermiso() });

export const leerMisComercios = (_cuenta?: string, transporte: Transporte = conSesion): Promise<MisComercios> =>
  leerCuerpo<MisComercios>('/api/me/comercios', ['data'], transporte);
export const leerTitulares = (camino: string): Promise<PaginaDeTitulares> =>
  leerCuerpo<PaginaDeTitulares>(camino, ['data'], conSesion);

export type FichaCorta = Pick<ComercioFichaPublica, 'id' | 'titulo'>;
export const leerFicha = async (id: string): Promise<FichaCorta> =>
  (await leerCuerpo<{ data: FichaCorta }>(`/api/comercios/${encodeURIComponent(id)}`, [])).data;
export const leerQuienVende = async (id: string): Promise<QuienVende> =>
  (await leerCuerpo<{ data: QuienVende }>(`/api/comercios/${encodeURIComponent(id)}/quien-vende`, [])).data;

// ── Lo que se manda ──

export type Respuesta<T = Record<string, unknown>> =
  | { ok: true; datos: T }
  | { ok: false; estado: number; error: string; falta: string[]; /** Qué pasó, si la ruta lo dice con una clave. */ codigo?: string };

/** Manda y devuelve lo que contestó. `estado` 0: se cortó la conexión y no se sabe si llegó. */
export async function mandar<T>(
  metodo: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  camino: string,
  cuerpo?: object,
  escribir: Escritura = (ruta, init) => fetch(ruta, init),
  permiso: () => Record<string, string> = conPermiso,
): Promise<Respuesta<T>> {
  let respuesta: Response;
  try {
    respuesta = await escribir(camino, {
      method: metodo,
      headers: { ...(cuerpo === undefined ? {} : { 'Content-Type': 'application/json' }), ...permiso() },
      ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
    });
  } catch {
    return { ok: false, estado: 0, error: '', falta: [] };
  }
  const leido = (await respuesta.json().catch(() => ({}))) as { data?: T; error?: unknown; falta?: unknown; codigo?: unknown };
  if (respuesta.ok && leido.data !== undefined) return { ok: true, datos: leido.data };
  return {
    ok: false,
    estado: respuesta.ok ? 500 : respuesta.status,
    error: String(leido.error ?? ''),
    falta: Array.isArray(leido.falta) ? leido.falta.map(String) : [],
    ...(typeof leido.codigo === 'string' ? { codigo: leido.codigo } : {}),
  };
}

export type Fallo = Extract<Respuesta, { ok: false }>;

/** Por qué no se guardó, en palabras. Nunca repite lo que contestó el servidor. */
export function porQueNo({ estado }: Fallo): string {
  switch (estado) {
    case 0:
      return 'Se cortó la conexión y no sabemos si llegó. Fijate en Mi comercio antes de mandarlo de nuevo.';
    case 400:
      return 'Hay un dato que no podemos guardar así. Revisalos y probá de nuevo.';
    case 401:
      return 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo: lo que escribiste sigue acá.';
    case 403:
      return 'Con una cuenta de visitante no se puede. Ingresá con una cuenta de vecino.';
    case 404:
      return 'No encontramos este comercio. Puede que ya no esté publicado.';
    case 409:
      return 'Esto cambió mientras lo mirabas. Fijate en Mi comercio cómo está.';
    case 429:
      return 'Hiciste muchos pedidos seguidos y no se guardó nada. Esperá y probá de nuevo más tarde.';
    case 503:
      return 'Por ahora no podemos comprobar con el expediente. Elegí el CUIT.';
    default:
      return 'Algo salió mal de nuestro lado y no se guardó nada. Probá de nuevo en unos minutos.';
  }
}

// ── Los cuatro datos ──

export interface Escrito {
  nombre_legal: string;
  cuit: string;
  domicilio: string;
  domicilio_es_para_reclamos: boolean;
  correo_atencion: string;
  data_fiscal_url: string;
}

export const escritoDe = (d?: DatosDeQuienVende): Escrito => ({
  nombre_legal: d?.nombre_legal ?? '',
  cuit: d?.cuit ? cuitConGuiones(d.cuit) : '',
  domicilio: d?.domicilio ?? '',
  domicilio_es_para_reclamos: d?.domicilio_es_para_reclamos ?? false,
  correo_atencion: d?.correo_atencion ?? '',
  data_fiscal_url: d?.data_fiscal_url ?? '',
});

export const cuitConGuiones = (cuit: string): string => cuit.replace(/^(\d{2})(\d{8})(\d)$/, '$1-$2-$3');

const COMPLETA = 'Completá los cuatro datos que ve quien compra.';
const QUE_REVISAR: Partial<Record<string, string>> = {
  nombre_legal: 'El nombre o razón social necesita al menos 3 letras.',
  cuit: 'Ese CUIT no existe. Revisá los 11 números.',
  domicilio: 'El domicilio necesita al menos 8 letras: calle y número, o barrio, manzana y casa.',
  correo_atencion: 'El correo no está bien escrito.',
  data_fiscal_url: 'El enlace de la Data Fiscal tiene que ser del sitio de ARCA y empezar con https://.',
  expediente: 'Escribí el número completo.',
};

export type CampoDelTitular = keyof Escrito | 'expediente';
export interface QueFalta {
  campo: CampoDelTitular | 'metodo' | 'acepta';
  texto: string;
}

interface Revisable {
  safeParse(v: unknown): { success: true } | { success: false; error: { issues: { path: PropertyKey[] }[] } };
}

/** Lo primero que no está bien según el esquema del servidor, o null. */
export function queRevisar(esquema: Revisable, cuerpo: Record<string, unknown>): QueFalta | null {
  const vacio = (['nombre_legal', 'cuit', 'domicilio', 'correo_atencion'] as const).find(
    (campo) => typeof cuerpo[campo] === 'string' && (cuerpo[campo] as string).trim() === '',
  );
  if (vacio !== undefined) return { campo: vacio, texto: COMPLETA };
  const r = esquema.safeParse(cuerpo);
  if (r.success) return null;
  const campo = String(r.error.issues[0]?.path[0] ?? '') as CampoDelTitular;
  return { campo, texto: QUE_REVISAR[campo] ?? 'Hay un dato que no podemos guardar así.' };
}

// ── En palabras ──

export const lugarDe = (nodo: string, lugar: string | null = null): string =>
  [lugar, nombreDepartamento(nodo)].filter((x, i, todos) => x !== null && todos.indexOf(x) === i).join(', ');

export const ESTADO_DE_MI_COMERCIO = {
  reclamado: 'Reclamado · en revisión',
  a_corregir: 'Hay algo para corregir',
  comprobado: 'Titular comprobado',
  no_comprobado: 'No se pudo confirmar',
} as const satisfies Record<MiComercio['estado'], string>;

/** Cómo está, dicho por lo que hay que hacer: un titular comprobado también puede tener algo por corregir. */
export function comoEsta(c: MiComercio): string {
  if (c.estado !== 'comprobado') return ESTADO_DE_MI_COMERCIO[c.estado];
  if (c.correccion_pedida) return ESTADO_DE_MI_COMERCIO.a_corregir;
  return c.en_revision ? 'Titular comprobado · datos nuevos en revisión' : ESTADO_DE_MI_COMERCIO.comprobado;
}

/** Qué falta, y dónde se resuelve si ya hay una pantalla para eso. */
export const FALTA_EN_PALABRAS: Record<FaltaParaRecibirPedidos, { texto: string; enlace?: (id: string) => string; ir?: string }> = {
  titular: { texto: 'Que se compruebe al titular.' },
  datos_legales: { texto: 'Los datos de quien vende: completos y comprobados.', enlace: hashMisDatos, ir: 'Ver mis datos' },
  segundo_paso: { texto: 'El segundo paso para entrar.', enlace: () => '#/mi/segundo-paso', ir: 'Activarlo' },
  cambio_de_titular: { texto: 'Que se decida el cambio de titular que está en marcha.', enlace: hashPasar, ir: 'Ver cómo va' },
  comercio_no_visible: { texto: 'Que se publique la ficha del comercio. La revisa la moderación.' },
  habilitacion: { texto: 'La habilitación, comprobada por la moderación: vendés comida.' },
  comercio_frenado: { texto: 'Que se saque el freno que le puso la moderación.', enlace: () => LO_QUE_SE_DECIDIO, ir: 'Ver por qué' },
  rubro_en_espera: { texto: 'Que se abra tu rubro. Por ahora aparece en la guía, sin ofertas ni pedidos.' },
  lugar_frenado: { texto: 'Que se saque el freno de los pedidos de tu lugar. No es por tu comercio.' },
  lugar_sin_abrir: { texto: 'Que abran las compras en tu lugar.' },
};

export const QUE_ES: Record<TitularPorRevisar['que_es'], string> = {
  primera_vez: 'Primera vez',
  dos_personas: 'Dos personas lo reclaman',
  cambio_de_titular: 'Cambia de titular',
  cambio_de_datos: 'Cambió sus datos',
};

export const cuandoReclamo = (t: TitularPorRevisar): string => {
  const cuando = fechaCorta(t.entro) ?? 'sin fecha';
  if (t.que_es === 'cambio_de_titular') return `Pidió el cambio el ${cuando}`;
  return t.que_es === 'cambio_de_datos' ? `Los mandó el ${cuando}` : `Reclamó el ${cuando}`;
};

/** Lo que el servidor dice que falta para confirmar, en palabras de quien modera. */
export const FALTA_PARA_CONFIRMAR: Record<string, string> = {
  segundo_paso: 'Todavía no activó el segundo paso para entrar. Pedile que lo active: sin eso no se puede confirmar.',
  datos_legales: 'Le falta alguno de los cuatro datos. Pedile que los complete.',
  cuenta: 'La cuenta que reclamó ya no existe. No se puede confirmar.',
};

/** Por qué no se guardó lo que decidió quien modera. */
export function enPalabrasDeModeracion(r: Fallo): string {
  if (r.falta.length > 0) {
    return r.falta.map((f) => FALTA_PARA_CONFIRMAR[f]).find((t) => t !== undefined) ?? 'Faltan comprobaciones.';
  }
  switch (r.estado) {
    case 0:
      return 'Se cortó la conexión y no sabemos si se guardó. Volvé a la lista para ver cómo está.';
    case 400:
      if (r.error.includes('datos personales')) return 'El motivo parece incluir datos personales. Sacalos y probá de nuevo.';
      if (r.error.includes('también reclamaste')) return 'También reclamaste este comercio. Volvé a la lista y abrilo de nuevo para decidir diciéndolo.';
      return 'No pudimos guardarlo así. Revisá lo que marcaste y probá de nuevo.';
    case 401:
      return 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo: lo que marcaste sigue acá.';
    case 403:
      return 'Tu cuenta no tiene permiso para decidir sobre esto.';
    case 404:
    case 409:
      return YA_SE_DECIDIO;
    case 429:
      return 'Hiciste muchos pedidos seguidos. Esperá unos minutos y probá de nuevo.';
    case 503:
      return 'Al servidor le falta la llave para comparar. Avisale a quien lo administra.';
    default:
      return 'Algo salió mal de nuestro lado y no se guardó nada. Probá de nuevo en unos minutos.';
  }
}
