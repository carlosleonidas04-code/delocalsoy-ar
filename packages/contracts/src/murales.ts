import { z } from 'zod';
import type { LugarRef } from './territorio.js';

/**
 * Murales y arte del lugar (WP-3.10). Cualquiera con cuenta suma un mural; quien
 * lo pintó lo reclama y elige qué se muestra. Sin su sí no hay foto, ni mensajes,
 * ni aportes. La plataforma no toca la plata: solo muestra un alias comprobado.
 */

// Postgres no guarda el carácter nulo ni medio emoji.
const texto = (minimo: number, maximo: number) =>
  z.string().trim().min(minimo).max(maximo).refine((t) => !/\0|[\uD800-\uDFFF]/u.test(t), 'carácter inválido');
const opcional = (maximo: number) => texto(0, maximo).transform((t) => t || null).nullish().transform((t) => t ?? null);
const clave = z.string().regex(/^[a-z0-9_]{1,200}$/, 'lugar inválido');
const id = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/, 'código inválido');
/** Lo que tenía a la vista quien decide: si cambió, 409. */
const visto = z.string().min(1).max(64);
const codigo = z.string().trim().min(6).max(20);
const motivo = texto(10, 500);
const sinRelacion = z.literal(true);
/** De quiénes no se muestran las palabras que escribieron: insultan, piden plata o nombran a alguien. */
const sinPalabras = z.array(id).max(50).optional();

/** Cuántas pruebas se pueden mandar por reclamo. */
export const PRUEBAS_MAXIMAS = 6;
export const PRUEBAS = ['boceto', 'proceso', 'publicacion', 'firma'] as const;
export type PruebaDeMural = (typeof PRUEBAS)[number];
/** Hasta cuándo se puede pedir otra revisión y se guardan las pruebas y la foto de lo que no se publicó. */
export const DIAS_PARA_REVISAR = 90;
/** Lo que se muestra pasado este plazo si el alias reemplaza a otro ya comprobado (igual que la cuenta de un comercio). */
export const HORAS_ALIAS_NUEVO = 24;

/** Rectángulo que contiene a San Juan, con margen: el mismo del mapa de la web. */
const SAN_JUAN = { sur: -32.8, oeste: -70.9, norte: -28.2, este: -66.5 } as const;
const Punto = z
  .object({
    lat: z.number().min(SAN_JUAN.sur).max(SAN_JUAN.norte),
    lng: z.number().min(SAN_JUAN.oeste).max(SAN_JUAN.este),
  })
  .strict();

const DondeEsta = {
  lugar: clave,
  /** La esquina o la cuadra. */
  donde: texto(3, 120),
  punto: Punto.nullish().transform((p) => p ?? null),
  nombre: opcional(80),
  foto_id: id,
  se_ve_desde_la_calle: z.literal(true),
};

export const MuralesQuerySchema = z.object({ lugar: clave });

export const MuralSumarSchema = z.object({ ...DondeEsta, artista: opcional(80) }).strict();
export const MuralOtraFotoSchema = z.object({ foto_id: id }).strict();

const alias = z.string().trim().toLowerCase().regex(/^[a-z0-9.-]{6,20}$/, 'revisá el alias: de 6 a 20 letras, números, puntos o guiones');
const CuentaDelArtista = { nombre_completo: texto(5, 120), alias, codigo };
export const MuralCuentaSchema = z.object(CuentaDelArtista).strict();

export const MuralReclamarSchema = z
  .object({
    /** Uno que ya está, o uno nuevo. */
    mural_id: id.optional(),
    nuevo: z.object(DondeEsta).strict().optional(),
    pruebas: z.array(z.enum(PRUEBAS)).min(1).max(PRUEBAS.length),
    fotos: z.array(id).min(1).max(PRUEBAS_MAXIMAS),
    nombre_artistico: texto(2, 80),
    otras_personas: opcional(200),
    palabras: opcional(300),
    muestra_foto: z.boolean(),
    recibe_mensajes: z.boolean(),
    /** Con esto, recibe aportes: el nombre y el alias se comprueban aparte. */
    cuenta: z.object(CuentaDelArtista).strict().optional(),
    lo_pinte_yo: z.literal(true),
  })
  .strict()
  .refine((r) => (r.mural_id === undefined) !== (r.nuevo === undefined), { message: 'elegí cuál es', path: ['mural_id'] })
  .refine((r) => new Set(r.fotos).size === r.fotos.length && new Set(r.pruebas).size === r.pruebas.length, { message: 'hay algo repetido', path: ['fotos'] });

export const MuralMasPruebasSchema = z.object({ fotos: z.array(id).min(1).max(PRUEBAS_MAXIMAS), aclaracion: opcional(300) }).strict();
export const MuralOtraRevisionSchema = z.object({ por_que: motivo }).strict();

export const MuralMuestraSchema = z
  .object({ foto: z.boolean().optional(), mensajes: z.boolean().optional(), aportes: z.boolean().optional() })
  .strict()
  .refine((m) => Object.keys(m).length > 0, 'elegí qué cambiar');

export const MuralMensajeSchema = z.object({ artista_id: id, texto: texto(10, 500) }).strict();
export const MuralRespuestaSchema = z.object({ texto: texto(2, 500) }).strict();

/** Qué se puede avisar de un mural que está a la vista. */
export const QUE_TIENE_UN_MURAL = {
  ya_no_esta: 'Ya no está o lo taparon',
  danado: 'Está dañado',
  no_es_suyo: 'No es de quien dice',
  datos_de_persona: 'Muestra datos de una persona',
  insulta: 'Insulta o discrimina',
  estafa: 'Piden plata con engaños',
  otra: 'Otra cosa',
} as const;
export type QueTieneUnMural = keyof typeof QUE_TIENE_UN_MURAL;
export const MuralAvisoSchema = z
  .object({ que_tiene: z.enum(Object.keys(QUE_TIENE_UN_MURAL) as [QueTieneUnMural, ...QueTieneUnMural[]]), detalle: texto(0, 500).optional() })
  .strict()
  .refine((a) => a.que_tiene !== 'otra' || (a.detalle ?? '').length >= 10, { message: 'falta contar qué pasa', path: ['detalle'] });

// ── Lo que se decide ──

export const MuralDecisionSchema = z
  .object({
    accion: z.enum(['publicar', 'publicar_con_foto', 'otra_foto', 'no_publicar']),
    visto,
    /** Las tres cosas que se miran. */
    foto_limpia: z.boolean(),
    desde_la_calle: z.boolean(),
    no_esta: z.boolean(),
    motivo: motivo.optional(),
    /** Quién lo pintó y cuándo murió: solo con foto de dominio público. */
    autor: texto(2, 80).optional(),
    autor_murio: z.number().int().min(1500).max(2100).optional(),
    sin_relacion: sinRelacion,
  })
  .strict()
  .refine((d) => !d.accion.startsWith('publicar') || (d.foto_limpia && d.desde_la_calle && d.no_esta), { message: 'algo de lo que miraste no está bien: no se puede publicar', path: ['accion'] })
  .refine((d) => d.accion.startsWith('publicar') || d.motivo !== undefined, { message: 'falta el motivo', path: ['motivo'] })
  .refine((d) => d.accion !== 'publicar_con_foto' || (d.autor !== undefined && d.autor_murio !== undefined), { message: 'falta quién lo pintó y el año en que murió', path: ['autor'] });

/** Los 70 años se cuentan desde el 1 de enero que sigue a la muerte (ley 11.723, art. 5). */
export const esDeDominioPublico = (murio: number, ahora = new Date()): boolean => ahora.getUTCFullYear() > murio + 70;

const Marca = z.enum(['coincide', 'no_coincide', 'no_lo_vi']);
export const MuralReclamoDecisionSchema = z
  .object({
    accion: z.enum(['confirmar', 'pedir_mas', 'no_es']),
    visto,
    pruebas: Marca,
    firma: z.enum(['coincide', 'no_coincide', 'no_tiene']),
    motivo: motivo.optional(),
    sin_palabras: sinPalabras,
    sin_relacion: sinRelacion,
  })
  .strict()
  .refine((d) => d.accion !== 'confirmar' || (d.pruebas === 'coincide' && d.firma !== 'no_coincide'), { message: 'sin comparar las pruebas no se confirma', path: ['accion'] })
  .refine((d) => d.accion === 'confirmar' || d.motivo !== undefined, { message: 'falta el motivo', path: ['motivo'] });

export const MuralDisputaDecisionSchema = z
  .object({
    de_quien: z.enum(['una', 'todas', 'no_se_sabe']),
    reclamo_id: id.optional(),
    visto,
    motivo,
    sin_palabras: sinPalabras,
    sin_relacion: sinRelacion,
  })
  .strict()
  .refine((d) => (d.de_quien === 'una') === (d.reclamo_id !== undefined), { message: 'elegí de quién es', path: ['reclamo_id'] });

export const MuralCuentaDecisionSchema = z.object({ accion: z.enum(['coincide', 'no_coincide']), visto, sin_relacion: sinRelacion }).strict();

export const MuralAvisoDecisionSchema = z.object({ accion: z.enum(['dejar', 'sacar']), visto, motivo, sin_relacion: sinRelacion }).strict();

// ── Lo que se lee ──

export interface MuralEnLista {
  id: string;
  nombre: string | null;
  donde: string;
  lugar: LugarRef;
  punto: { lat: number; lng: number } | null;
  /** Vacío: espera a su artista. */
  artistas: string[];
  /** Solo si su artista dijo que sí, o si es de dominio público. */
  foto_id: string | null;
  dominio_publico: boolean;
  /** De una obra de dominio público. */
  autor: string | null;
}
export interface MuralesDelLugar {
  lugar: LugarRef;
  /** Su clave: el mapa para marcar el punto se abre ahí. */
  departamento: string;
  /** Desde dónde se mide la cercanía si no se sabe dónde está quien mira. */
  centro: { lat: number; lng: number } | null;
  murales: MuralEnLista[];
}

export interface ArtistaDeUnMural {
  id: string;
  nombre: string;
  palabras: string | null;
  comprobado_en: string;
  recibe_mensajes: boolean;
  recibe_aportes: boolean;
  /** Solo comprobado a su nombre. */
  alias: string | null;
}
export interface FichaDeMural extends Omit<MuralEnLista, 'artistas'> {
  artistas: ArtistaDeUnMural[];
}

export interface MiMensaje {
  id: string;
  para: string;
  texto: string;
  en: string;
  respuesta: string | null;
  respondido_en: string | null;
}
/** Lo de una cuenta con un mural. */
export interface MuralConmigo {
  es_mio: boolean;
  ya_di_gracias: boolean;
  /** Cómo le va a llegar firmado un mensaje: «alguien de Centro». */
  firma: string;
  mensajes: MiMensaje[];
}

export type EstadoDeMural = 'espera' | 'otra_foto' | 'publicado' | 'no_publicado' | 'sacado';
export interface MuralSumado {
  id: string;
  nombre: string | null;
  donde: string;
  lugar: LugarRef;
  estado: EstadoDeMural;
  motivo: string | null;
  sumado_en: string;
}

export type EstadoDeReclamo = 'espera' | 'pide_mas' | 'comprobado' | 'no_comprobado';
export type EstadoDeAlias = 'por_comprobar' | 'comprobado' | 'no_coincide';
export interface MiMural {
  /** El código del reclamo, no el del mural. */
  id: string;
  mural_id: string;
  nombre: string | null;
  donde: string;
  lugar: LugarRef;
  nombre_artistico: string;
  estado: EstadoDeReclamo;
  mural_estado: EstadoDeMural;
  motivo: string | null;
  puede_pedir_otra_revision: boolean;
  mandado_en: string;
  comprobado_en: string | null;
  pruebas: number;
  se_ve_la_foto: boolean;
  sin_contestar: number;
  muestra: { foto: boolean; mensajes: boolean; aportes: boolean };
  /** La moderación no muestra las palabras que escribió. */
  sin_palabras: boolean;
}
export interface MensajeRecibido {
  id: string;
  firma: string;
  texto: string;
  en: string;
  respuesta: string | null;
}
export interface MiMuralEntero extends MiMural {
  gracias: number;
  mensajes: MensajeRecibido[];
  alias: { valor: string | null; estado: EstadoDeAlias; comprobado_en: string | null; visible_desde: string | null } | null;
  segundo_paso: boolean;
}

export type CasoDeMural =
  | { tipo: 'sugerido' | 'reclamo' | 'disputa' | 'cuenta' | 'aviso'; id: string; nombre: string | null; donde: string; lugar: LugarRef; entro: string; es_parte: boolean };
export interface PaginaDeMurales {
  data: CasoDeMural[];
  total: number;
  por_pagina: number;
}
export interface MuralParecido {
  nombre: string | null;
  donde: string;
  /** Su artista pidió sacarlo: no se vuelve a sumar sin su permiso. */
  sacado: boolean;
}
export interface SugeridoPorDecidir {
  visto: string;
  foto_id: string | null;
  artista_dicho: string | null;
  lo_reclama: boolean;
  /** Por qué pidieron que lo mire otra persona. */
  otra_revision: string | null;
  parecidos: MuralParecido[];
}
export interface ReclamoPorDecidir {
  id: string;
  mandado_en: string;
  nombre_artistico: string;
  otras_personas: string | null;
  /** Al confirmar, las lee cualquiera en la ficha. */
  palabras: string | null;
  aclaracion: string | null;
  pruebas: PruebaDeMural[];
  cuantas: number;
  pide: { foto: boolean; mensajes: boolean; aportes: boolean };
  ya_comprobado: boolean;
  otra_revision: string | null;
}
export interface ReclamosPorDecidir {
  visto: string;
  foto_id: string | null;
  artista_dicho: string | null;
  reclamos: ReclamoPorDecidir[];
}
export interface CuentaDeMuralPorDecidir {
  visto: string;
  nombre_completo: string;
  alias: string;
}
export interface AvisoDeMuralPorDecidir {
  visto: string;
  mural_id: string;
  /** Si es por un mensaje que le mandaron al artista. */
  mensaje: string | null;
  que_tiene: QueTieneUnMural[];
  detalles: string[];
}
