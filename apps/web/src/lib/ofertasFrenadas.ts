/**
 * Ofertas frenadas (5.13, parte A): por qué espera cada una, cómo se vería y qué
 * se puede decidir, en palabras. Quién puede lo controla el servidor.
 */
import type { CamposDelTitular, CausaDeFreno, DecisionDeOferta } from '@delocalsoy/contracts';
import { fechaYHora } from './fechas';
import { conPermiso } from './gestion';
import { leerCuerpo } from './lectura';
import type { Respuesta } from './titulares';

export interface OfertaParaMirar {
  id: string;
  nombre: string;
  categoria: string | null;
  descripcion?: string | null;
  precio_centavos: number | null;
  estado: string;
  comercio: string;
  comercio_id: string;
  comercio_frenado: boolean;
  publicada: string;
  freno: {
    causa: CausaDeFreno;
    palabra: string | null;
    estado: string;
    desde: string;
    /** Lo que quiere cambiar quien vende. La versión de antes sigue a la vista. */
    cambio: (Partial<CamposDelTitular> & { nombre?: string; categoria?: string; temporada_meses?: number[]; precio_centavos?: number | null; vigencia_desde?: string | null; vigencia_hasta?: string | null }) | null;
  } | null;
  /** En una en pausa: lo que el control encuentra en el texto de ahora. */
  alerta?: { causa: CausaDeFreno; palabra: string | null } | null;
  visto: string;
}

export interface PaginaDeOfertas {
  data: OfertaParaMirar[];
  total: number;
  por_pagina: number;
}

export type Ver = 'frenadas' | 'publicadas';
export type Accion = DecisionDeOferta['accion'];

export function caminoDeOfertas(ver: Ver, pagina: number, nombre = ''): string {
  const consulta = new URLSearchParams({ ver, pagina: String(pagina) });
  if (nombre.trim().length >= 2) consulta.set('q', nombre.trim());
  return `/api/gestion/ofertas-frenadas?${consulta}`;
}

export const leerOfertas = (camino: string): Promise<PaginaDeOfertas> =>
  leerCuerpo<PaginaDeOfertas>(camino, ['data'], (ruta) => fetch(ruta, { headers: conPermiso() }));

export const CAUSAS: Record<CausaDeFreno, string> = {
  no_se_vende: 'Nombra algo que no se vende',
  sin_comprobar: 'Promete que no tiene gluten',
  otra_persona: 'La cargó otra persona',
  comercio_frenado: 'La cambió un comercio frenado',
  moderacion: 'La sacó de la vista la moderación',
  avisada: 'Alguien avisó que está mal',
};

/** Por qué se frenó y qué tener en cuenta. */
export function porQueSeFreno(freno: { causa: CausaDeFreno; palabra: string | null } | null | undefined): string[] {
  switch (freno?.causa) {
    case 'no_se_vende':
      return [`Dice «${freno.palabra}», que está en la lista de lo que no se vende.`, 'La lista frena por palabras y a veces se equivoca.'];
    case 'sin_comprobar':
      return [`Dice «${freno.palabra}» y nadie lo comprobó.`, 'Para una persona celíaca es un riesgo. Si no lo podés comprobar, pedile que saque la frase.'];
    case 'otra_persona':
      return ['Quien la cargó no es titular comprobado.', 'Por eso siempre la mira una persona antes de que se vea.'];
    case 'comercio_frenado':
      return ['El comercio está frenado y cambió una oferta que ya se ve.', 'Lo de antes sigue a la vista hasta que alguien mire el cambio.'];
    default:
      return [];
  }
}

const dia = (fecha: string): string => fechaYHora(fecha)?.split(',')[0] ?? 'sin fecha';
export const desdeCuando = (o: OfertaParaMirar): string => (o.freno === null ? `cargada el ${dia(o.publicada)}` : `desde el ${dia(o.freno.desde)}`);

/** Sin centavos si son cero. */
export const precio = (centavos: number | null): string =>
  centavos === null
    ? 'a consultar'
    : (centavos / 100).toLocaleString('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: centavos % 100 === 0 ? 0 : 2 });
const nombreDelMes = (mes: number): string => new Date(2000, mes - 1, 1).toLocaleDateString('es-AR', { month: 'long' });
const fechaDeVigencia = (f: string | null | undefined): string | null => (f ? f.split('-').reverse().join('/') : null);

/** Cómo se vería si se publica: lo de ahora, con el cambio que espera encima. */
export function comoSeVeria(o: OfertaParaMirar): Array<[string, string]> {
  const cambio = o.freno?.cambio ?? {};
  const categoria = cambio.categoria ?? o.categoria;
  const descripcion = cambio.descripcion === undefined ? o.descripcion : cambio.descripcion;
  const desde = fechaDeVigencia(cambio.vigencia_desde);
  const hasta = fechaDeVigencia(cambio.vigencia_hasta);
  return [
    ['Nombre', cambio.nombre ?? o.nombre],
    ...(descripcion ? ([['Descripción', descripcion]] as Array<[string, string]>) : []),
    ['Precio', precio(cambio.precio_centavos === undefined ? o.precio_centavos : cambio.precio_centavos)],
    ...(categoria ? ([['Categoría', categoria.replace(/_/g, ' ')]] as Array<[string, string]>) : []),
    ...(cambio.temporada_meses ? ([['Meses', cambio.temporada_meses.map(nombreDelMes).join(', ') || 'sin dato']] as Array<[string, string]>) : []),
    ...(desde ? ([['Desde', desde]] as Array<[string, string]>) : []),
    ...(hasta ? ([['Hasta', hasta]] as Array<[string, string]>) : []),
  ];
}

export const pideMotivo = (accion: Accion): boolean => accion !== 'publicar' && accion !== 'volver_a_mostrar';

/** Las opciones, según dónde está. */
export function opcionesDeOferta(o: OfertaParaMirar, ver: Ver): Array<[Accion, string]> {
  if (ver === 'frenadas') {
    return [
      ['publicar', o.freno?.cambio ? 'Publicar el cambio' : 'Publicarla'],
      ['pedir_cambio', 'Pedir que la cambie'],
      ['no_publicar', o.freno?.cambio ? 'El cambio no se publica' : 'No se publica'],
    ];
  }
  return o.estado === 'pausado'
    ? [['volver_a_mostrar', 'Volver a mostrarla'], ['sacar', 'Sacarla']]
    : [['pausar', 'Pausarla mientras averiguo'], ['sacar', 'Sacarla']];
}

/** Cómo quedó, y qué pasa después. */
export function comoQuedo(accion: Accion, o: OfertaParaMirar): string[] {
  const conCambio = Boolean(o.freno?.cambio);
  switch (accion) {
    case 'publicar':
      // En pausa el cambio se guarda, pero no la muestra.
      return conCambio && o.estado === 'pausado'
        ? ['✓ El cambio quedó hecho. La oferta sigue en pausa.']
        : [conCambio ? '✓ Ya se ve con el cambio.' : '✓ Ya se ve.', 'Si tiene titular comprobado, le avisamos.'];
    case 'pedir_cambio':
      return ['✓ Le pedimos que la cambie.', 'Cuando la corrija, pasa otra vez por el control.'];
    case 'no_publicar':
      return [conCambio ? '✓ El cambio no se publica. La de antes sigue como estaba.' : '✓ No se publica.', 'El comercio lee el motivo.'];
    case 'pausar':
      return ['✓ En pausa. No se ve hasta que la vuelvas a mostrar.'];
    case 'sacar':
      return ['✓ Ya no se ve. El motivo quedó en el registro público.'];
    case 'volver_a_mostrar':
      return ['✓ Ya se ve de nuevo.'];
  }
}

/** Comida sin habilitación no se publica (5.8, §13). */
export const SIN_HABILITACION = 'Es comida y el comercio no tiene la habilitación comprobada: así no se puede publicar. Comprobala primero en la ficha del comercio, o decidí otra cosa.';

export function fallaAlDecidir(r: Extract<Respuesta, { ok: false }>): string {
  switch (r.estado) {
    case 0:
      return 'Se cortó la conexión y no sabemos si se guardó. Volvé a la lista para ver cómo está.';
    case 400:
      return r.codigo === 'texto'
        ? 'El motivo parece incluir un dato personal, un enlace o una cuenta. Sacalo y probá de nuevo.'
        : 'No pudimos guardarlo así. Revisá lo que marcaste y probá de nuevo.';
    case 401:
      return 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo: lo que escribiste sigue acá.';
    case 403:
      return r.error.includes('tu comercio') ? 'Es de tu comercio: la tiene que mirar otra persona del equipo.' : 'Tu cuenta no tiene permiso para decidir sobre esto.';
    case 404:
    case 409:
      if (r.codigo === 'tiene_aviso') return 'Alguien avisó algo de esta oferta y falta contestarle. Se decide en Gestión, «Avisos y segundas revisiones».';
      if (r.codigo === 'sin_habilitacion') return SIN_HABILITACION;
      return 'La oferta cambió, o alguien ya decidió, mientras la mirabas. Volvé a la lista y abrila de nuevo.';
    case 429:
      return 'Hiciste muchos pedidos seguidos. Esperá unos minutos y probá de nuevo.';
    default:
      return 'No pudimos guardarlo ahora. Probá de nuevo en unos minutos.';
  }
}
