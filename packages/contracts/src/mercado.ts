/** La portada, la lista de ofertas, la guía de comercios y los rubros (5.10, parte A). */
import { z } from 'zod';
import { LARGO_MAXIMO_CLAVE_DE_LUGAR } from './lugares.js';
import { TIPOS_DE_OFERTA, type HOY, type UNIDADES_DE_OFERTA } from './ofertas.js';

/** Cuántas palabras de una búsqueda se miran, desde cuántos comercios empieza un escalón y de a cuántos se muestran. */
export const MERCADO = { palabras: 8, para_empezar: 5, ofertas: 20, comercios: 20, locales: 3, ofertas_por_local: 3 } as const;

const clave = z.string().trim().regex(/^[a-z0-9_]+$/).max(LARGO_MAXIMO_CLAVE_DE_LUGAR);
const rubro = z.string().trim().regex(/^[a-z][a-z0-9_-]*(\.[a-z0-9_-]+)?$/).max(60);
const si = z.literal('si').transform(() => true).optional();
/** La marca de la página siguiente: se devuelve como vino. */
const seguir = z.string().regex(/^[A-Za-z0-9_-]+$/).max(600).optional();

const DONDE = {
  /** El lugar que la persona eligió: un departamento o algo de adentro. Sin lugar, todo San Juan. */
  lugar: clave.optional(),
  /** Hasta qué escalón. Sin decirlo, lo elige el servidor. */
  hasta: clave.optional(),
};
const BUSCAR = { rubro: rubro.optional(), q: z.string().trim().min(2).max(60).optional() };
const FILTROS = {
  ...BUSCAR,
  tipo: z.enum(TIPOS_DE_OFERTA).optional(),
  hoy_hay: si,
  sin_cargo: si,
  promocion: si,
  /** Quién lo declara es el comercio. `departamento` es el del lugar elegido. */
  se_hace: z.enum(['departamento', 'san_juan']).optional(),
  /** «Me lo llevan» y «Con envío» llegan con el 5.17. */
  forma: z.enum(['en_el_local', 'por_encargo']).optional(),
};

export const ORDENES_DE_OFERTAS = ['lugar', 'nuevo', 'precio'] as const;
export const ORDENES_DE_COMERCIOS = ['lugar', 'nuevo'] as const;

/** Lo que va en la dirección. Una palabra que no se conoce se rechaza: si no, un filtro mal escrito parecería puesto. */
export const PedidoDeOfertasSchema = z.object({ ...DONDE, ...FILTROS, orden: z.enum(ORDENES_DE_OFERTAS).default('lugar'), seguir }).strict();
export const PedidoDeComerciosSchema = z.object({ ...DONDE, ...BUSCAR, orden: z.enum(ORDENES_DE_COMERCIOS).default('lugar'), seguir }).strict();
export const PedidoDeRubrosSchema = z.object(DONDE).strict();

/** «Más cerca»: la ubicación va en el cuerpo y el teléfono la manda redondeada. */
const DESDE = { lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) };
const siEnElCuerpo = z.literal(true).optional();
export const PedidoDeCercaSchema = z.discriminatedUnion('ver', [
  z.object({ ver: z.literal('ofertas'), ...DONDE, ...FILTROS, hoy_hay: siEnElCuerpo, sin_cargo: siEnElCuerpo, promocion: siEnElCuerpo, ...DESDE, seguir }).strict(),
  z.object({ ver: z.literal('comercios'), ...DONDE, ...BUSCAR, ...DESDE, seguir }).strict(),
]);

export type FiltrosDeOfertas = Partial<Omit<z.infer<typeof PedidoDeOfertasSchema>, 'lugar' | 'hasta' | 'orden' | 'seguir'>>;
export type FiltrosDeComercios = Pick<FiltrosDeOfertas, 'rubro' | 'q'>;

/** Cada escalón cuenta también lo de los anteriores. */
export interface EscalonDelMercado {
  clave: string;
  nombre: string;
  tipo: string;
}
export interface EscalonDeOfertas extends EscalonDelMercado {
  /** Comercios con alguna de estas ofertas. */
  con_ofertas: number;
  ofertas: number;
  /** Cuántas dicen que se hacen en San Juan. */
  hechas_aca: number;
}
export interface EscalonDeComercios extends EscalonDelMercado {
  /** Los de la guía, también los que no tienen ofertas. */
  comercios: number;
}
/** Dónde empieza, contado sin filtros, y los escalones más chicos que no llegaron a 5. */
export interface DondeEmpieza {
  en: string;
  no_alcanzan: string[];
}

interface DeQuien {
  id: string;
  titulo: string;
  nodo_key: string;
  departamento: string;
  subnodo_key: string | null;
  lugar: string | null;
  rubro: { id: string; rama: string | null; label: string | null };
}
export type Distancia = { cuadras: number } | { km: number };

export interface OfertaEnLista {
  id: string;
  nombre: string;
  tipo: (typeof TIPOS_DE_OFERTA)[number] | null;
  precio_centavos: number | null;
  precio_sin_impuestos_centavos: number | null;
  precio_antes_centavos: number | null;
  precio_por_medida_centavos: number | null;
  precio_por_medida: string | null;
  unidad: (typeof UNIDADES_DE_OFERTA)[number] | null;
  contenido_cantidad: number | null;
  contenido_medida: string | null;
  sin_cargo: boolean;
  promocion: Record<string, unknown> | null;
  hoy: (typeof HOY)[number] | null;
  hoy_confirmado: boolean;
  se_hace_en: string | null;
  formas: string[];
  falta_para_empezar: boolean;
  se_puede_pedir: boolean;
  comercio: DeQuien;
  /** Solo en «Más cerca» y solo de quien tiene local a la calle. */
  distancia?: Distancia | null;
}
export interface ComercioEnLista extends DeQuien {
  /** Cuántas tiene a la vista. */
  ofertas: number;
  /** Tiene un titular comprobado. */
  comprobado: boolean;
  habilitacion: string;
  local_a_la_calle: boolean;
  distancia?: Distancia | null;
}
export interface LocalEnPortada extends ComercioEnLista {
  /** El escalón más chico que lo incluye. */
  escalon: string;
  /** Cuántas de las suyas entran en lo que se eligió. */
  encontradas: number;
  primeras: OfertaEnLista[];
}
export interface RubroConCantidades {
  id: string;
  nombre: string;
  comercios: number;
  con_ofertas: number;
  ofertas: number;
}

/** Lo que trae la primera página de cualquiera de las listas. Las que siguen traen `data`, `en` y `siguiente`. */
export interface PrimeraPagina<T, X extends EscalonDelMercado> {
  data: T[];
  siguiente: string | null;
  /** El que eligió la persona. Null: todo San Juan. */
  lugar: EscalonDelMercado | null;
  /** Si en ese departamento ya se compra. */
  compras_abiertas: boolean;
  empieza: DondeEmpieza;
  en: string;
  se_amplio: boolean;
  parecidas: boolean;
  escalones: X[];
}
export type PaginaDeOfertas = PrimeraPagina<OfertaEnLista, EscalonDeOfertas>;
export type PaginaDeComercios = PrimeraPagina<ComercioEnLista, EscalonDeComercios>;
export type Portada = PrimeraPagina<LocalEnPortada, EscalonDeOfertas & { en_la_guia: number }>;
export interface RubrosDelMercado {
  data: Array<RubroConCantidades & { adentro: RubroConCantidades[] }>;
  lugar: EscalonDelMercado | null;
  en: string;
  escalones: EscalonDeComercios[];
}
