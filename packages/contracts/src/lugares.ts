import { z } from 'zod';
import type { LugarRef } from './territorio.js';

/** Hay barrios con claves de hasta 114 letras: con un tope de 60, a esos lugares no se llegaba. */
export const LARGO_MAXIMO_CLAVE_DE_LUGAR = 160;

// Un lugar público y sumar uno que falta (WP-3.8). Cualquiera con cuenta propone
// un lugar o cuenta lo que sabe de uno; nada se ve hasta que otra persona lo revisa.

/** Qué puede ser un lugar abierto a la comunidad. */
export const LUGAR_QUE_ES = ['cultura', 'deporte', 'salud', 'vecinal', 'educacion', 'plaza', 'otro'] as const;
export type LugarQueEs = (typeof LUGAR_QUE_ES)[number];

/** De qué se puede contar algo. `ya_no_esta`: cerró o se mudó. */
export const APORTE_DE_QUE = ['horario', 'entrada', 'banio', 'ya_no_esta', 'otra'] as const;
export type AporteDeQue = (typeof APORTE_DE_QUE)[number];

export const APORTE_ESTADOS = ['espera', 'publicado', 'no_publicado'] as const;
export type AporteEstado = (typeof APORTE_ESTADOS)[number];

// Postgres no guarda el carácter nulo.
const texto = (minimo: number, maximo: number) =>
  z.string().trim().min(minimo).max(maximo).refine((t) => !t.includes('\0'), 'carácter inválido');
const clave = z.string().regex(/^[a-z0-9_]{1,200}$/, 'lugar inválido');

export const LugarPropuestaSchema = z
  .object({
    /** La clave del departamento o del lugar de adentro donde está. */
    lugar: clave,
    nombre: texto(3, 120),
    que_es: z.enum(LUGAR_QUE_ES),
    donde: texto(3, 200),
    detalle: texto(1, 1000).optional(),
    /** Sin esto no se puede mandar: acá no entran casas ni comercios. */
    abierto_a_la_comunidad: z.literal(true),
  })
  .strict();

export const LugarAporteSchema = z.object({ de_que: z.enum(APORTE_DE_QUE), texto: texto(3, 500) }).strict();

export const AporteDecisionSchema = z.object({
  estado: z.enum(['publicado', 'no_publicado']),
  motivo: z.string().trim().min(10, 'el motivo necesita al menos 10 caracteres').max(500),
  desde: z.string().trim().max(40).optional(),
});

export const LUGARES_POR_PAGINA = 20;
export const LugaresQuerySchema = z.object({
  lugar: clave,
  tipo: texto(1, 120),
  pagina: z.coerce.number().int().min(1).max(10_000).default(1),
});
export const ParecidosQuerySchema = z.object({ lugar: clave, nombre: texto(3, 120) });

/** Qué pantalla abre: su ficha, la de patrimonio, la del comercio o ninguna. */
export type QueAbre = 'lugar' | 'patrimonio' | 'comercio' | null;

export interface LugarPublicado {
  id: string;
  nombre: string;
  abre: QueAbre;
  lugar: LugarRef;
  /** Se dice la zona y nunca el punto. */
  protegido: boolean;
}

export interface PaginaDeLugares {
  lugares: LugarPublicado[];
  pagina: number;
  paginas: number;
  total: number;
}

/** Lo que contó un vecino, ya revisado. Nunca dice quién. */
export interface AportePublicado {
  de_que: AporteDeQue;
  texto: string;
  /** El día en que se contó. */
  en: string;
}

export interface FichaDeLugar {
  id: string;
  nombre: string;
  tipo: string;
  lugar: LugarRef & { migas: LugarRef[] };
  protegido: boolean;
  donde: string | null;
  detalle: string | null;
  /** Del más nuevo al más viejo. */
  aportes: AportePublicado[];
  fuente: { nombre: string; fecha_corte: string | null } | null;
  /** Cuándo entró a la plataforma. */
  desde: string;
}

export interface LugarPropuesto {
  id: string;
  nombre: string;
  que_es: LugarQueEs;
  lugar: LugarRef;
  estado: 'propuesto' | 'aprobado' | 'rechazado' | 'archivado';
  motivo: string | null;
  creado_en: string;
}
