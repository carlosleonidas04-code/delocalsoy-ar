/** Publicar y cambiar una oferta de un comercio (5.8, parte A). */
import { z } from 'zod';

export const TIPOS_DE_OFERTA = ['producto', 'comida', 'trabajo'] as const;
export const UNIDADES_DE_OFERTA = ['kilo', 'litro', 'metro', 'unidad', 'docena', 'porcion', 'hora', 'trabajo'] as const;
export const HOY = ['disponible', 'a_pedido', 'no_hay'] as const;
/** Lo que trae una comida. `no_se` es «No estoy seguro»; sin ninguno, «Sin dato». */
export const QUE_TIENE_UNA_COMIDA = ['gluten', 'leche', 'huevo', 'mani_o_frutos_secos', 'pescado_o_mariscos', 'soja', 'no_se'] as const;

/** Además del lugar del comercio y de su departamento, que van con su clave (5.2, §3). */
export const FUERA_DE_SU_LUGAR: readonly string[] = ['san_juan', 'fuera'];

/** En centavos: $ 20.000.000. Entra en un entero de la base. */
export const PRECIO_MAXIMO = 2_000_000_000;
export const LIMITES_DE_OFERTAS = { a_la_vista: 200, altas_por_dia: 50, cambios_por_dia: 200 } as const;

const centavos = z.number().int('el precio va en centavos, sin decimales').min(1).max(PRECIO_MAXIMO);
const dia = z.iso.date('escribila así: 2027-01-31');
const sinRepetir = <T extends z.ZodType>(de: T, maximo: number) =>
  z.array(de).max(maximo).refine((l) => new Set(l).size === l.length, 'hay uno repetido');

const DetalleDeComidaSchema = z
  .object({
    /** null: todos los días. */
    para_el: dia.nullable(),
    pedir_hasta: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'escribila así: 12:30'),
    contiene: sinRepetir(z.enum(QUE_TIENE_UNA_COMIDA), 7),
  })
  .strict();
const DetalleDeTrabajoSchema = z
  .object({
    cobra: z.enum(['presupuesto', 'hora', 'trabajo']),
    incluye: sinRepetir(z.enum(['materiales', 'visita']), 2),
    hasta_donde: z.enum(['su_lugar', 'su_departamento', 'otros_departamentos']),
  })
  .strict();

/** Lo que se suma a los datos de siempre de un producto. */
export const CAMPOS_DEL_TITULAR = {
  tipo: z.enum(TIPOS_DE_OFERTA),
  descripcion: z.string().trim().min(1).max(600).nullable(),
  unidad: z.enum(UNIDADES_DE_OFERTA).nullable(),
  contenido_cantidad: z.number().positive().max(100_000).nullable(),
  contenido_medida: z.enum(['g', 'kg', 'ml', 'l', 'cm', 'm']).nullable(),
  sin_cargo: z.boolean(),
  precio_sin_impuestos_centavos: centavos.nullable(),
  arrepentimiento: z.enum(['tiene', 'no_tiene']).nullable(),
  sin_arrepentimiento_por: z.enum(['se_echa_a_perder', 'a_medida', 'personal']).nullable(),
  condicion: z.enum(['nuevo', 'usado', 'se_consume']).nullable(),
  cuotas: z.object({ cantidad: z.number().int().min(2).max(36), monto_centavos: centavos, cft_anual: z.number().min(0).max(10_000) }).strict().nullable(),
  formas: sinRepetir(z.enum(['en_el_local', 'lo_llevo', 'por_encargo']), 3),
  anticipacion_dias: z.number().int().min(0).max(90).nullable(),
  grande: z.boolean(),
  hoy: z.enum(HOY).nullable(),
  se_hace_en: z.string().regex(/^[a-z0-9_]+$/).max(60).nullable(),
  detalle: z.union([DetalleDeComidaSchema, DetalleDeTrabajoSchema]).nullable(),
};
export type CamposDelTitular = { [C in keyof typeof CAMPOS_DEL_TITULAR]: z.infer<(typeof CAMPOS_DEL_TITULAR)[C]> };

/** Una oferta, como queda después de guardar. */
export type OfertaEntera = Omit<CamposDelTitular, 'tipo'> & { tipo: CamposDelTitular['tipo'] | null; precio_centavos: number | null };

/** Lo que la pantalla no pregunta (5.8, §4): sale de qué es. */
export const loQueSaleDelTipo = (tipo: OfertaEntera['tipo']): Partial<CamposDelTitular> =>
  tipo === 'comida'
    ? { condicion: 'se_consume', arrepentimiento: 'no_tiene', sin_arrepentimiento_por: 'se_echa_a_perder' }
    : tipo === 'trabajo'
      ? { condicion: null, arrepentimiento: 'tiene', sin_arrepentimiento_por: null, se_hace_en: null }
      : {};

export interface FaltaEnLaOferta {
  campo: keyof OfertaEntera;
  que: string;
}

/** Lo que le falta o no cierra para publicarse. Vacío: está completa. */
export function faltaEnLaOferta(o: OfertaEntera): FaltaEnLaOferta[] {
  const falta: FaltaEnLaOferta[] = [];
  const pedir = (bien: boolean, campo: keyof OfertaEntera, que: string) => {
    if (!bien) falta.push({ campo, que });
  };
  pedir(o.tipo !== null, 'tipo', 'decí qué es: un producto, una comida o un trabajo');
  pedir(o.formas.length > 0, 'formas', 'marcá al menos una forma de conseguirlo');
  pedir((o.anticipacion_dias !== null) === o.formas.includes('por_encargo'), 'anticipacion_dias', 'si es por encargo, decí con cuántos días de anticipación');
  pedir(o.arrepentimiento !== null, 'arrepentimiento', 'decí si se puede arrepentir');
  pedir((o.sin_arrepentimiento_por !== null) === (o.arrepentimiento === 'no_tiene'), 'sin_arrepentimiento_por', 'si no se puede arrepentir, decí por qué');
  pedir(o.tipo !== 'producto' || o.condicion !== null, 'condicion', 'decí si es nuevo, usado o se consume');
  pedir((o.contenido_cantidad === null) === (o.contenido_medida === null), 'contenido_cantidad', 'decí cuánto trae y en qué medida');
  const esDe = (campos: string[]) => o.detalle !== null && campos.every((c) => c in (o.detalle as object));
  pedir(o.tipo === 'comida' ? esDe(['pedir_hasta']) : o.tipo === 'trabajo' ? esDe(['cobra']) : o.detalle === null, 'detalle', 'faltan los datos de lo que ofrecés');
  if (o.precio_centavos === null) {
    pedir(o.precio_sin_impuestos_centavos === null, 'precio_centavos', 'falta el precio final');
    pedir(o.cuotas === null, 'cuotas', 'sin precio no hay cuotas');
    return falta;
  }
  pedir(!o.sin_cargo, 'sin_cargo', 'tiene precio: no es sin cargo');
  pedir(o.unidad !== null, 'unidad', 'decí de qué es el precio');
  pedir(o.precio_sin_impuestos_centavos !== null, 'precio_sin_impuestos_centavos', 'poné el precio sin impuestos nacionales: lo pide la ley');
  pedir((o.precio_sin_impuestos_centavos ?? 0) <= o.precio_centavos, 'precio_sin_impuestos_centavos', 'no puede ser mayor que el precio final');
  return falta;
}

/** Lo que una oferta nueva dice cuando no dice nada. */
export const OFERTA_VACIA: OfertaEntera = {
  tipo: null, descripcion: null, unidad: null, contenido_cantidad: null, contenido_medida: null, sin_cargo: false, precio_centavos: null,
  precio_sin_impuestos_centavos: null, arrepentimiento: null, sin_arrepentimiento_por: null, condicion: null, cuotas: null, formas: [],
  anticipacion_dias: null, grande: false, hoy: null, se_hace_en: null, detalle: null,
};

export const RetirarOfertaSchema = z.object({ version: z.number().int().min(1).optional() }).strict();
export const OfertaHoySchema = z.object({ hoy: CAMPOS_DEL_TITULAR.hoy }).strict();

// ── Promociones (5.8, parte C; D-MA-2) ──

export const FORMAS_DE_PROMOCION = ['precio', 'llevas_pagas'] as const;
/** Cuánto dura como mucho, con cuánta anticipación se deja lista y de qué sale el precio tachado. En días. */
export const PROMOCION = { dura: 30, antes: 30, tachado: 7, mirando: 30, lleva_hasta: 12, limite: 60 } as const;

const DATOS_DE_PROMOCION = {
  /** La de la oferta que se está mirando. */
  version: z.number().int().min(1).optional(),
  limite: z.string().trim().min(1).max(PROMOCION.limite).nullable().optional(),
  desde: dia,
  hasta: dia,
};
/** El precio tachado no se pide: si viene, no se lee. */
export const PromocionAltaSchema = z.discriminatedUnion('forma', [
  z.object({ forma: z.literal('precio'), precio_centavos: centavos, ...DATOS_DE_PROMOCION }),
  z.object({ forma: z.literal('llevas_pagas'), lleva: z.number().int().min(2).max(PROMOCION.lleva_hasta), paga: z.number().int().min(1), ...DATOS_DE_PROMOCION }),
]);
export type PromocionAlta = z.infer<typeof PromocionAltaSchema>;

/** Lo que mira quien la puso. */
export interface PromocionPropia {
  forma: (typeof FORMAS_DE_PROMOCION)[number];
  precio_centavos: number | null;
  lleva: number | null;
  paga: number | null;
  limite: string | null;
  precio_antes_centavos: number | null;
  desde: string;
  hasta: string;
}

const SORTEO = /\b(?:sorte(?:o|os|a|an|amos|ar|aremos)|rifas?|rifamos|premios?|bingos?|loterias?|raspaditas?)\b/;
/** Un sorteo no se ata a una compra (D-MA-2; decreto 274/2019). */
export const ataUnSorteo = (texto: string): boolean => SORTEO.test(texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase());
