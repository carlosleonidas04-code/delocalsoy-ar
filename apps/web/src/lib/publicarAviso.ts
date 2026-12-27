/**
 * DELocalSoy.AR — Publicar un aviso (WP-3.7, parte B): qué falta para mostrar
 * cómo queda, qué se manda y por qué no se publicó. Los textos son los de
 * docs/pantallas/FICHAS_PANTALLAS_ROLES.md; las reglas, las de AvisoAltaSchema.
 */
import { TODO_SAN_JUAN } from '@delocalsoy/contracts';
import type { AvisoPublico, CertezaAviso, TipoAviso } from './avisos';
import { DEPARTAMENTOS } from './departamentos';
import { enlaceWeb } from './enlaceWeb';
import { DATOS_DE_PERSONAS, hoyEnSanJuan } from './patrimonio';
import type { Fallo } from './titulares';

export const PUBLICAR_UN_AVISO = '#/gestion/publicar-aviso';
export const LUGARES_DE_UN_AVISO: readonly (readonly [string, string])[] = [
  [TODO_SAN_JUAN, 'Todo San Juan'],
  ...DEPARTAMENTOS.map(({ clave, nombre }) => [clave, nombre] as const),
];

export interface AvisoEscrito {
  tipo: TipoAviso;
  titulo: string;
  cuerpo: string;
  nodo_key: string;
  quien: string;
  enlace: string;
  fecha_corte: string;
  certeza: CertezaAviso | null;
  caduca_en: string;
}
export const EN_BLANCO: AvisoEscrito = {
  tipo: 'riesgo_climatico', titulo: '', cuerpo: '', nodo_key: TODO_SAN_JUAN, quien: '', enlace: '', fecha_corte: '', certeza: null, caduca_en: '',
};

export const puedeNoVencer = (tipo: TipoAviso): boolean => tipo === 'comunitario' || tipo === 'desmentido';
export const largo = (texto: string): number => texto.trim().length;

/** Qué falta para ver cómo queda, uno por vez y en el orden de la pantalla. */
export function faltaEnElAviso(a: AvisoEscrito, hoy = hoyEnSanJuan()): string | null {
  if (largo(a.titulo) < 8) return 'El título es muy corto.';
  if (largo(a.cuerpo) < 20) return 'Contá un poco más qué pasa.';
  if (largo(a.quien) < 3) return 'Decí quién lo dice. Sin fuente no hay aviso.';
  if (a.enlace.trim() !== '' && enlaceWeb(a.enlace.trim()) === undefined) return 'El enlace tiene que empezar con https://.';
  if (a.fecha_corte === '') return 'Poné la fecha de la fuente.';
  if (a.fecha_corte > hoy) return 'La fecha de la fuente todavía no llegó.';
  if (a.tipo !== 'desmentido' && a.certeza === null) return 'Elegí qué tan seguro es.';
  if (a.caduca_en === '') return puedeNoVencer(a.tipo) ? null : 'Poné hasta cuándo vale.';
  if (a.caduca_en < a.fecha_corte) return 'El vencimiento no puede ser antes que la fecha de la fuente.';
  return a.caduca_en < hoy ? 'Con ese vencimiento ya no vale. Poné hoy o un día que no llegó.' : null;
}

/** «Protección Civil» → «proteccion-civil»: la clave con la que se guarda la fuente. */
export const claveDeFuente = (quien: string): string =>
  quien.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 96).padEnd(3, '-');

export function cuerpoDelAviso(a: AvisoEscrito): Omit<AvisoPublico, 'id' | 'estado' | 'fuente' | 'creado_en' | 'caduca_en'> & AvisoPublico['fuente'] & { caduca_en?: string } {
  const enlace = a.enlace.trim();
  return {
    tipo: a.tipo,
    titulo: a.titulo.trim(),
    cuerpo: a.cuerpo.trim(),
    nodo_key: a.nodo_key,
    fuente_key: claveDeFuente(a.quien),
    fuente_nombre: a.quien.trim(),
    fecha_corte: a.fecha_corte,
    // Un desmentido va siempre como rumor descartado.
    certeza: a.tipo === 'desmentido' ? 'rumor_descartado' : a.certeza!,
    ...(enlace === '' ? {} : { fuente_url: enlace }),
    ...(a.caduca_en === '' ? {} : { caduca_en: a.caduca_en }),
  };
}

export function porQueNoSePublico({ estado, error }: Fallo): string {
  switch (estado) {
    case 0:
      return 'Se cortó la conexión y no sabemos si se publicó. Fijate en «Avisos» antes de probar de nuevo.';
    case 400:
      return error.includes('datos de personas') ? DATOS_DE_PERSONAS : 'Hay un dato que no podemos publicar así. Tocá «Corregir» y revisalo.';
    case 401:
      return 'Tu sesión se venció y no se publicó nada. Ingresá de nuevo: lo que escribiste sigue acá.';
    case 403:
      return 'Tu cuenta no tiene permiso para publicar avisos.';
    case 409:
      return 'Ese aviso ya está publicado, con la misma fuente y la misma fecha.';
    case 429:
      return 'Hiciste muchos pedidos seguidos y no se publicó nada. Esperá un minuto y probá de nuevo.';
    default:
      return 'Algo salió mal de nuestro lado y no se publicó nada. Probá de nuevo en unos minutos.';
  }
}
