/**
 * Avisar que algo está mal (5.13, parte B): lo que se lee y se manda al avisar,
 * lo que se avisó y lo que se decide en Gestión, en palabras.
 */
import { QUE_TIENE, type DecisionDeAviso, type ObjetoDeAviso, type QueTiene } from '@delocalsoy/contracts';
import { fechaCorta } from './fechas';
import { conPermiso } from './gestion';
import { leerCuerpo } from './lectura';
import { fallaAlDecidir } from './ofertasFrenadas';
import { leerFicha, type Fallo } from './titulares';

export const LO_QUE_AVISE = '#/avisar';

/** Lo que se avisa, para que la persona vea que es eso. */
export interface SobreQue {
  nombre: string;
  comercio: string | null;
  comercio_id: string | null;
}

export async function leerSobreQue(clave: string): Promise<SobreQue> {
  const [tipo, id] = clave.split('/');
  if (tipo === 'comercio') {
    const { titulo } = await leerFicha(id);
    return { nombre: titulo, comercio: null, comercio_id: id };
  }
  const { data } = await leerCuerpo<{ data: { nombre: string; comercio: { id: string; titulo: string } | null } }>(`/api/productos/${encodeURIComponent(id)}`, []);
  return { nombre: data.nombre, comercio: data.comercio?.titulo ?? null, comercio_id: data.comercio?.id ?? null };
}

/** Un comercio no «vende algo que no se puede»: eso se avisa en la oferta. */
export const queTieneDe = (tipo: ObjetoDeAviso): Array<[QueTiene, string]> =>
  (Object.entries(QUE_TIENE) as Array<[QueTiene, string]>).filter(([clave]) => tipo === 'oferta' || clave !== 'no_se_vende');

export interface Recibido {
  ya_estaba: boolean;
  oculto: boolean;
}

/** Qué pasa después de avisar. Sin cuenta no hay a quién contarle. */
export function quePasa(tipo: ObjetoDeAviso, r: Recibido, conCuenta: boolean): string[] {
  return [
    // Sin cuenta se mira la conexión, y puede haber sido otra persona de la casa.
    !r.ya_estaba ? '✓ Aviso recibido.' : conCuenta ? 'Ya lo habías avisado. Con una vez alcanza.' : 'Ya nos llegó este aviso desde tu conexión.',
    r.oculto
      ? tipo === 'oferta' ? 'La oferta queda oculta hasta que la revisen, hoy mismo.' : 'Lo que dice el comercio queda oculto hasta que lo revisen, hoy mismo.'
      : 'Lo revisan en 2 días hábiles. Mientras tanto se sigue viendo.',
    conCuenta
      ? 'Te contamos qué se decidió en «Lo que avisaste», con el motivo.'
      : 'Como avisaste sin tu cuenta, no vamos a poder contarte qué se decidió.',
  ];
}

export function porQueNoSeAviso({ estado, codigo }: Fallo, conCuenta = true): string {
  if (codigo === 'texto') return 'Parece que hay un teléfono, un correo u otro dato de una persona. Sacalo y probá de nuevo.';
  switch (estado) {
    case 0:
      return 'Se cortó la conexión y no sabemos si llegó. Mandalo de nuevo: si ya estaba, no se cuenta dos veces.';
    case 400:
      return 'No pudimos guardarlo así. Revisá lo que marcaste y probá de nuevo.';
    case 401:
      return 'Tu sesión se venció y no se mandó nada. Ingresá de nuevo: lo que escribiste sigue acá.';
    case 404:
      return 'Eso ya no está a la vista, así que no hace falta avisar.';
    case 429:
      return conCuenta
        ? 'Llegaste al máximo de avisos por hoy y este no se mandó. Probá mañana.'
        : 'Desde tu conexión ya se mandó el máximo de avisos sin cuenta por hoy, y este no se mandó. Podés ingresar con tu cuenta o probar mañana.';
    default:
      return 'Algo salió mal de nuestro lado y no se mandó nada. Probá de nuevo en unos minutos.';
  }
}

// ── Lo que avisé ──

export interface MiAviso {
  id: string;
  objeto_tipo: ObjetoDeAviso;
  comercio: string | null;
  que_tiene: QueTiene;
  creado_en: string;
  accion: DecisionDeAviso['accion'] | null;
  motivo: string | null;
  decidido_en: string | null;
}

const conSesion = (ruta: string) => fetch(ruta, { headers: conPermiso() });
export const leerMisAvisos = (_cuenta: string): Promise<{ data: MiAviso[] }> => leerCuerpo<{ data: MiAviso[] }>('/api/me/avisos-de-contenido', ['data'], conSesion);

export const sobreQueAvise = (a: MiAviso): string =>
  a.objeto_tipo === 'oferta' ? `Una oferta de ${a.comercio ?? 'un comercio'}` : (a.comercio ?? 'Un comercio');

export function queSeDecidio(a: MiAviso): string {
  const cuando = fechaCorta(a.decidido_en ?? '') ?? 'sin fecha';
  switch (a.accion) {
    case 'sacar':
      return `Se sacó el ${cuando}.`;
    case 'corregir':
      return `El ${cuando} le pedimos que lo corrija.`;
    case 'dejar':
      return `Se dejó como está el ${cuando}.`;
    default:
      return 'Todavía lo estamos mirando.';
  }
}

// ── Gestión ──

export type AccionDeAviso = DecisionDeAviso['accion'];

export interface CasoParaMirar {
  id: string;
  objeto_tipo: ObjetoDeAviso;
  objeto_id: string;
  comercio: string;
  nodo_key: string;
  nombre: string | null;
  categoria: string | null;
  descripcion: string | null;
  /** La de la vidriera de un comercio. */
  frase: string | null;
  estado: 'espera' | 'a_corregir';
  oculto: boolean;
  desde: string;
  avisos: number;
  que_tiene: QueTiene[];
  detalles: string[];
  pedido: string | null;
  alerta: Parameters<typeof import('./ofertasFrenadas').porQueSeFreno>[0];
  se_puede_corregir: boolean;
  /** Lo avisó quien está mirando, y hay otra persona que puede decidir. */
  le_toca_a_otra: boolean;
  visto: string;
}

export interface PaginaDeCasos {
  data: CasoParaMirar[];
  total: number;
  por_pagina: number;
}

export const caminoDeCasos = (pagina: number): string => `/api/gestion/avisos-de-contenido?pagina=${pagina}`;
export const leerCasos = (camino: string): Promise<PaginaDeCasos> => leerCuerpo<PaginaDeCasos>(camino, ['data'], conSesion);

export const tituloDelCaso = (c: CasoParaMirar): string => (c.objeto_tipo === 'oferta' ? `Oferta «${c.nombre}»` : `Lo que dice ${c.comercio}`);
export const queDicen = (c: CasoParaMirar): string => c.que_tiene.map((q) => QUE_TIENE[q]).join(' · ');
export const cuantosAvisos = (n: number): string => (n === 1 ? '1 aviso' : `${n} avisos`);

/** Cómo está ahora, para quien decide. */
export const comoEsta = (c: CasoParaMirar): string =>
  c.estado === 'a_corregir'
    ? `Esperamos que lo corrija${c.oculto ? ' · está oculta' : ''}`
    : c.oculto
      ? 'Está oculta mientras la mirás'
      : 'Sigue a la vista';

export function opcionesDelCaso(c: CasoParaMirar): Array<[AccionDeAviso, string]> {
  if (c.objeto_tipo === 'comercio') {
    if (c.frase) return [['sacar', c.descripcion ? 'Sacar la descripción y la frase' : 'Sacar la frase'], ['dejar', c.oculto ? 'Volver a mostrar lo que dice' : 'Dejarlo como está']];
    return c.descripcion ? [['sacar', 'Sacar la descripción'], ['dejar', c.oculto ? 'Volver a mostrarla' : 'Dejarla como está']] : [['dejar', 'Cerrar el aviso: no hay descripción que sacar']];
  }
  return [
    ['sacar', 'Sacarla'],
    ...(c.se_puede_corregir ? ([['corregir', 'Pedir que la corrija']] as Array<[AccionDeAviso, string]>) : []),
    ['dejar', c.oculto ? 'Dejarla como está y volver a mostrarla' : 'Dejarla como está'],
  ];
}

export function comoQuedoElCaso(accion: AccionDeAviso, c: CasoParaMirar): string[] {
  const que = c.objeto_tipo === 'oferta' ? 'La oferta' : c.frase ? 'Lo que dice el comercio' : 'La descripción';
  const avisamos = 'Les llega a quien lo publicó y a quienes avisaron con su cuenta.';
  switch (accion) {
    case 'sacar':
      return [`✓ ${que} ya no se ve.`, avisamos];
    case 'corregir':
      return [c.oculto ? '✓ Le pedimos que la corrija. Sigue oculta.' : '✓ Le pedimos que la corrija. Mientras tanto se sigue viendo.', 'Cuando cambie el texto, vuelve a esta lista.', avisamos];
    case 'dejar':
      if (c.objeto_tipo === 'comercio' && !c.descripcion && !c.frase) return ['✓ El aviso quedó cerrado.', avisamos];
      return [c.oculto ? `✓ ${que} se ve de nuevo.` : `✓ ${que} queda como está.`, 'Hasta que cambie el texto, otro aviso no la oculta.', avisamos];
  }
}

export const LO_AVISASTE = 'Lo avisaste con tu cuenta: lo tiene que mirar otra persona del equipo.';
export function fallaDelCaso(r: Fallo): string {
  if (r.estado === 403 && r.error.includes('lo avisaste')) return LO_AVISASTE;
  if (r.codigo === 'sin_habilitacion') return fallaAlDecidir(r);
  return r.estado === 404 || r.estado === 409 ? 'Cambió, o alguien ya decidió, mientras lo mirabas. Volvé a la lista y abrilo de nuevo.' : fallaAlDecidir(r);
}
