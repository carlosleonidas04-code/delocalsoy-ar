/**
 * Qué se decidió sobre lo que publicó un comercio, y pedir que lo mire otra
 * persona (5.13, parte B): lo que se lee, lo que se manda y cómo se dice.
 */
import { POR_QUE_DE_NUEVO, QUE_SE_DECIDIO, type DeDonde, type ObjetoDeAviso, type PorQueDeNuevo, type QueSeDecidio } from '@delocalsoy/contracts';
import { fechaCorta } from './fechas';
import { conPermiso } from './gestion';
import { leerCuerpo } from './lectura';
import { fallaAlDecidir, porQueSeFreno } from './ofertasFrenadas';
import type { Fallo } from './titulares';

const conSesion = (ruta: string) => fetch(ruta, { headers: conPermiso() });
const dia = (fecha: string | null): string => fechaCorta(fecha ?? '') ?? 'sin fecha';

// ── Quien vende ──

export interface MiDecision {
  de: DeDonde;
  decision_id: string;
  objeto_tipo: ObjetoDeAviso;
  nombre: string | null;
  era_un_cambio: boolean;
  comercio_id: string;
  comercio: string | null;
  que: QueSeDecidio;
  motivo: string | null;
  decidida_en: string;
  pedir_hasta: string | null;
  /** Ya no es titular de ese comercio. */
  ya_no?: boolean;
  /** El freno de un comercio ya se sacó, y por qué. */
  sacado: { en: string; motivo: string | null } | null;
  revision: {
    id: string;
    estado: 'espera' | 'retirada' | 'igual' | 'cambio';
    pedida_en: string;
    contestar_hasta: string;
    contestada_en: string | null;
    motivo: string | null;
    detalle: string | null;
    se_puede_retirar: boolean;
  } | null;
}

export const leerMisDecisiones = (_cuenta: string): Promise<{ data: MiDecision[] }> => leerCuerpo<{ data: MiDecision[] }>('/api/me/decisiones', ['data'], conSesion);

export const claveDeDecision = (d: MiDecision): string => [d.de, d.decision_id, d.decidida_en].join('|');
export const sobreQue = (d: Pick<MiDecision, 'de' | 'objeto_tipo' | 'nombre' | 'comercio'>): string =>
  d.de === 'freno' ? `Comercio ${d.comercio ?? 'sin nombre'}` : d.objeto_tipo === 'oferta' ? `Oferta «${d.nombre ?? 'sin nombre'}»` : `Lo que dice ${d.comercio ?? 'tu comercio'}`;

/** «Hay que cambiarla», o que el cambio no salió y lo de antes sigue. */
export function queSeDecidioEn(d: Pick<MiDecision, 'que' | 'era_un_cambio'> & Partial<Pick<MiDecision, 'sacado' | 'ya_no'>>): string {
  if (d.que === 'frenado' && d.ya_no) return 'Se frenó';
  if (d.sacado) return 'Estuvo frenado';
  if (!d.era_un_cambio) return QUE_SE_DECIDIO[d.que];
  return d.que === 'a_corregir' ? 'Hay que corregir el cambio. Lo de antes sigue igual' : 'El cambio no se publica. Lo de antes sigue igual';
}

/** En qué anda el pedido, para la lista. */
export function comoVa({ revision, pedir_hasta, sacado }: MiDecision): string {
  if (sacado !== null) return `El freno se sacó el ${dia(sacado.en)}`;
  switch (revision?.estado) {
    case 'espera':
      return `Pediste otra revisión: se contesta hasta el ${dia(revision.contestar_hasta)}`;
    case 'cambio':
      return 'Se miró de nuevo: cambió la decisión';
    case 'igual':
      return 'Se miró de nuevo: sigue igual';
    case 'retirada':
      return 'Retiraste el pedido';
    default:
      return pedir_hasta === null ? 'Ya pasaron los 30 días para pedir otra revisión' : `Podés pedir otra revisión hasta el ${dia(pedir_hasta)}`;
  }
}

export const RAZONES = Object.entries(POR_QUE_DE_NUEVO) as Array<[PorQueDeNuevo, string]>;

export function porQueNoSePidio({ estado, codigo }: Fallo): string {
  if (codigo === 'texto') return 'Parece que hay un teléfono, un correo, un enlace o una cuenta. Sacalo y probá de nuevo.';
  if (codigo === 'ya_pedida') return 'De esta decisión ya se pidió otra revisión. Volvé a la lista para ver cómo va.';
  switch (estado) {
    case 0:
      return 'Se cortó la conexión y no sabemos si llegó. Volvé a la lista para ver si quedó pedida.';
    case 400:
      return 'No pudimos guardarlo así. Revisá lo que marcaste y probá de nuevo.';
    case 401:
      return 'Tu sesión se venció y no se mandó nada. Ingresá de nuevo: lo que escribiste sigue acá.';
    case 404:
      return 'Tu cuenta ya no es titular de este comercio, así que no la puede pedir.';
    case 409:
      return 'Esto cambió mientras lo mirabas. Volvé a la lista y abrilo de nuevo.';
    case 429:
      return 'Hiciste muchos pedidos seguidos. Esperá unos minutos y probá de nuevo.';
    default:
      return 'Algo salió mal de nuestro lado y no se mandó nada. Probá de nuevo en unos minutos.';
  }
}

export const porQueNoSeRetiro = (r: Fallo): string =>
  r.estado === 409
    ? 'Ya la contestaron. Volvé a la lista para leer qué se decidió.'
    : r.estado === 401
      ? 'Tu sesión se venció y el pedido sigue en pie. Ingresá y probá de nuevo.'
      : r.estado === 0
        ? 'Se cortó la conexión y no sabemos si se retiró. Volvé a la lista para ver cómo está.'
        : 'No pudimos retirarlo ahora. Probá de nuevo en unos minutos.';

// ── Quien modera ──

export interface RevisionParaMirar {
  id: string;
  de: DeDonde;
  objeto_tipo: ObjetoDeAviso;
  comercio: string;
  nodo_key: string;
  nombre: string | null;
  categoria: string | null;
  descripcion: string | null;
  /** La de la vidriera de un comercio, si se sacó. */
  frase: string | null;
  cambio: { nombre?: string; categoria?: string; descripcion?: string | null } | null;
  que: QueSeDecidio;
  motivo_primero: string | null;
  decidida_en: string;
  por_que: PorQueDeNuevo;
  detalle: string;
  pedida_en: string;
  contestar_hasta: string;
  se_puede_cambiar: boolean;
  alerta: Parameters<typeof porQueSeFreno>[0];
  es_tuyo: boolean;
  la_decidiste: boolean;
  le_toca_a_otra: boolean;
  visto: string;
}

export interface PaginaDeRevisiones {
  data: RevisionParaMirar[];
  total: number;
  por_pagina: number;
}

export const caminoDeRevisiones = (pagina: number): string => `/api/gestion/segundas-revisiones?pagina=${pagina}`;
export const leerRevisiones = (camino: string): Promise<PaginaDeRevisiones> => leerCuerpo<PaginaDeRevisiones>(camino, ['data'], conSesion);

export const hastaCuando = (r: RevisionParaMirar, ahora = Date.now()): string =>
  new Date(r.contestar_hasta).getTime() < ahora ? `Había que contestarla antes del ${dia(r.contestar_hasta)}` : `Hasta el ${dia(r.contestar_hasta)}`;

/** Por qué no la puede contestar quien la está mirando, o null. */
export function porQueLeTocaAOtra(r: RevisionParaMirar): string | null {
  if (r.es_tuyo) return 'Es de tu comercio: la tiene que mirar otra persona del equipo.';
  if (!r.le_toca_a_otra) return null;
  return `${r.la_decidiste ? 'La primera decisión fue tuya' : 'Lo avisaste con tu cuenta'}: la tiene que mirar otra persona del equipo.`;
}

/** Qué pasa si se cambia, dicho antes de elegir. */
export function siSeCambia(r: RevisionParaMirar): string {
  if (r.de === 'freno') return 'Se saca el freno del comercio.';
  if (r.objeto_tipo === 'comercio') {
    const vuelve = r.descripcion === null && r.frase !== null ? [] : ['La descripción se ve de nuevo.'];
    return [...vuelve, ...(r.frase === null ? [] : ['La frase no vuelve sola: el comercio la puede escribir de nuevo.'])].join(' ');
  }
  return r.cambio === null ? 'La oferta queda a la vista.' : 'Se hace el cambio que se había frenado.';
}

export const comoQuedoLaRevision = (resultado: 'cambio' | 'igual', r: RevisionParaMirar): string[] => [
  resultado === 'cambio' ? `✓ Cambió la decisión. ${siSeCambia(r)}` : '✓ La decisión queda como estaba.',
  'Le avisamos a quien la pidió, con el motivo.',
];

export function fallaDeLaRevision(r: Fallo): string {
  if (r.estado === 403 && r.error.includes('fue tuya')) return 'La primera decisión fue tuya: la tiene que mirar otra persona del equipo.';
  if (r.estado === 409 && r.error.includes('avisó')) return 'Alguien avisó algo de esta oferta y falta contestarle. Decidilo primero en «Avisos».';
  if (r.estado === 403 && r.error.includes('lo avisaste')) return 'Lo avisaste con tu cuenta: la tiene que mirar otra persona del equipo.';
  if (r.codigo === 'sin_habilitacion') return fallaAlDecidir(r);
  return r.estado === 404 || r.estado === 409 ? 'Cambió, la retiraron o alguien ya contestó mientras la mirabas. Volvé a la lista.' : fallaAlDecidir(r);
}
