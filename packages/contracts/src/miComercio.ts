import { z } from 'zod';

/**
 * Lo que maneja el titular de su comercio (5.8, parte D): el teléfono, dejar de
 * ser titular y en qué está cada oferta.
 */

/**
 * Diez cifras, sin el 0, el 15 ni el 54: «0264 15 456-7890» y «+54 9 264 456 7890»
 * son el mismo. Null si no es un teléfono argentino.
 */
export function telefonoArgentino(texto: string): string | null {
  if (!/^[\d\s().+-]+$/.test(texto)) return null;
  let n = texto.replace(/\D/g, '');
  n = n.replace(/^(?:00)?54/, '').replace(/^9(?=\d{10})/, '').replace(/^0/, '');
  if (n.length === 12) {
    // Dónde va el 15 depende de cuánto mide la característica: 11, 264 o 2646.
    const corte = n.startsWith('11') ? 2 : [3, 4].find((c) => n.slice(c, c + 2) === '15');
    if (corte === undefined || n.slice(corte, corte + 2) !== '15') return null;
    n = n.slice(0, corte) + n.slice(corte + 2);
  }
  return /^[123]\d{9}$/.test(n) ? n : null;
}

/** De la aplicación (6 cifras) o uno de repuesto. */
const Codigo = z.string().trim().min(6).max(20);

/** Lo que no viene, queda como está. El código hace falta salvo para apagar el WhatsApp. */
export const ContactoSchema = z
  .object({
    telefono: z
      .string()
      .trim()
      .max(30)
      .transform((t, ctx) => {
        const limpio = telefonoArgentino(t);
        if (limpio === null) ctx.addIssue({ code: 'custom', message: 'el teléfono lleva la característica y el número: 10 cifras en total' });
        return limpio ?? '';
      })
      .nullable()
      .optional(),
    mostrar_whatsapp: z.boolean().optional(),
    codigo: Codigo.optional(),
  })
  .strict()
  .refine((c) => c.telefono !== undefined || c.mostrar_whatsapp !== undefined, { message: 'falta qué cambiar: telefono o mostrar_whatsapp' });

export const DejarComercioSchema = z.object({ codigo: Codigo }).strict();

// ── En qué está cada oferta ──

export const GRUPOS_DE_OFERTAS = ['a_la_vista', 'en_revision', 'a_corregir', 'terminadas', 'no_se_ven', 'retiradas'] as const;
export type GrupoDeOfertas = (typeof GRUPOS_DE_OFERTAS)[number];

export interface OfertaParaAgrupar {
  estado: string;
  retirada: boolean;
  estado_vigencia: string | null;
  falta: readonly unknown[];
  pedido: string | null;
  freno: { estado: string } | null;
}

export const ofertaPuedeVolver = (o: OfertaParaAgrupar): boolean => o.estado === 'archivado' && o.retirada && o.freno?.estado !== 'sacada';

/** Lo usan «Mis ofertas» y el resumen: así las cantidades son las mismas. */
export function grupoDeOferta(o: OfertaParaAgrupar): GrupoDeOfertas {
  if (o.estado === 'archivado') return ofertaPuedeVolver(o) ? 'retiradas' : 'no_se_ven';
  if (o.estado !== 'aprobado' && o.estado !== 'propuesto') return 'no_se_ven';
  if (o.freno?.estado === 'a_corregir' || o.pedido !== null) return 'a_corregir';
  if (o.freno?.estado === 'espera') return 'en_revision';
  if (o.estado_vigencia === 'vencida') return 'terminadas';
  if (o.falta.length > 0) return 'a_corregir';
  return o.estado === 'aprobado' ? 'a_la_vista' : 'en_revision';
}

/** Lo que muestra «Mi comercio · resumen»: cantidades, sin el nombre de nadie que escriba o compre. */
export interface ResumenDeComercio {
  comercio_id: string;
  titulo: string;
  nodo_key: string;
  subnodo_key: string | null;
  mensajes: { cuantos: number; ultimo: string | null };
  ofertas: Record<GrupoDeOfertas, number>;
  /** De las que se ven, las que hace 15 días o más que nadie confirma. */
  sin_confirmar: number;
  promociones: { cuantas: number; termina_la_ultima: string | null };
  cuenta_cobro: 'sin_cuenta' | 'por_comprobar' | 'comprobada' | 'no_coincide';
  cuenta_comprobada_en: string | null;
  habilitacion: { estado: string; fecha: string | null };
  telefono: boolean;
  muestra_whatsapp: boolean;
}

// ── Mi vidriera (parte E) ──

export const TOLDOS = ['amarillo', 'celeste', 'verde', 'ladrillo'] as const;
export type Toldo = (typeof TOLDOS)[number];
export const VIDRIERA = { destacadas: 3, frase_letras: 80, frase_dias: 7 } as const;

/** Va entera: lo que no viene no se guarda a medias. */
export const VidrieraSchema = z
  .object({
    destacadas: z
      .array(z.string().min(1).max(64))
      .max(VIDRIERA.destacadas)
      .refine((ids) => new Set(ids).size === ids.length, { message: 'una oferta va una sola vez' }),
    toldo: z.enum(TOLDOS),
    frase: z
      .string()
      .trim()
      .max(VIDRIERA.frase_letras)
      // Un espacio invisible no es una frase.
      .transform((f) => (/[^\p{C}\p{Z}]/u.test(f) ? f : null))
      .nullable(),
  })
  .strict();

/** La de la ficha pública: solo lo que se ve ahora. */
export interface VidrieraPublica {
  toldo: Toldo;
  frase: string | null;
  /** Con los mismos nombres que cualquier oferta pública: la promoción en curso va con su precio de antes. */
  destacadas: Array<{
    id: string;
    nombre: string;
    tipo: string | null;
    precio_centavos: number | null;
    unidad: string | null;
    sin_cargo: boolean;
    promocion: unknown;
    precio_antes_centavos: number | null;
  }>;
}
/** La propia, con lo que se puede elegir. */
export interface MiVidriera {
  destacadas: string[];
  toldo: Toldo;
  frase: string | null;
  frase_hasta: string | null;
  /** La moderación está mirando lo que dice el comercio: la frase no se cambia. */
  en_revision: boolean;
  /** Y además no se ve. */
  frase_oculta: boolean;
  para_elegir: Array<{ id: string; nombre: string }>;
}
