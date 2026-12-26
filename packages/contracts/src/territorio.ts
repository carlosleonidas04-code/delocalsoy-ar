import { z } from 'zod';

// WP-1.7 y WP-3.1: la lectura de un lugar, cualquiera sea su escalón
// (docs/rediseno/ESPECIFICACION_OLA3_EXPEDIENTE.md, §3 y §4.1). La API devuelve
// datos y no frases: el texto lo arma la pantalla.

/** Los escalones, de afuera hacia adentro. */
export const EscalonSchema = z.enum(['departamento', 'distrito', 'localidad', 'barrio', 'paraje', 'subparaje']);
export type Escalon = z.infer<typeof EscalonSchema>;

/** Del más bajo al más alto. Se calcula al leer y nunca se guarda (I4). */
export const EstadoActivacionSchema = z.enum(['mapeado', 'con_fuente', 'en_activacion', 'activo']);
export type EstadoActivacion = z.infer<typeof EstadoActivacionSchema>;

export const LugarRefSchema = z.object({
  clave: z.string(),
  nombre: z.string(),
  escalon: EscalonSchema,
});
export type LugarRef = z.infer<typeof LugarRefSchema>;

/** «N de M»: siempre con el escalón que cuenta. */
export const CoberturaSchema = z.object({
  con: z.number().int().nonnegative(),
  de: z.number().int().positive(),
  escalon: EscalonSchema,
});
export type Cobertura = z.infer<typeof CoberturaSchema>;

export const FuenteDeLugarSchema = z.object({ nombre: z.string(), fecha_corte: z.string().nullable() });
export type FuenteDeLugar = z.infer<typeof FuenteDeLugarSchema>;

/** Los que se publican: 'descartado' no (ADR-038). */
export const EstadoPublicoDeReporteSchema = z.enum(['received', 'evaluating', 'in_progress', 'resolved']);

/** Menos que esto no se publica como cifra del lugar (I6, ADR-069). */
export const MINIMO_REPORTES_PARA_CIFRA = 5;

// Un bloque nunca inventa un cero: sin dato es sin dato (R15).
const bloque = <T extends z.ZodType>(dato: T) => {
  const conDato = z.object({ dato, cobertura: CoberturaSchema, fuentes: z.array(FuenteDeLugarSchema) });
  return z.discriminatedUnion('estado', [
    conDato.extend({ estado: z.literal('con_dato') }),
    z.object({
      estado: z.literal('insuficiente_datos'),
      nivel_superior: conDato.extend({ lugar: LugarRefSchema }).nullable(),
    }),
    z.object({ estado: z.literal('sin_dato') }),
  ]);
};

/** Cuántos nombres trae cada tipo; el resto se ve en la lista completa. */
export const EJEMPLOS_POR_TIPO = 3;

export const QueHaySchema = z.object({
  por_tipo: z.array(
    z.object({
      tipo: z.string(),
      nombre: z.string(),
      cantidad: z.number().int().positive(),
      /** Los primeros por orden alfabético, sin elegir a nadie (R5). */
      ejemplos: z
        .array(
          z.object({
            nombre: z.string(),
            lugar: LugarRefSchema,
            /** Se dice la zona y nunca el punto. */
            protegido: z.boolean(),
          }),
        )
        .max(EJEMPLOS_POR_TIPO),
      fuentes: z.array(FuenteDeLugarSchema),
    }),
  ),
});
export type QueHay = z.infer<typeof QueHaySchema>;

export const QuePasaSchema = z.object({
  abiertos: z.number().int().nonnegative(),
  por_estado: z.array(
    z.object({
      estado: EstadoPublicoDeReporteSchema,
      cantidad: z.number().int().positive(),
    }),
  ),
});
export const QuienCuidaSchema = z.object({
  referentes: z.array(z.object({ alias: z.string(), ambito: z.string(), lugar: LugarRefSchema })),
  mediadores: z.array(z.object({ rol: z.string(), aval: z.string() })),
});

const PorEstadoSchema = z.object({
  mapeado: z.number().int().nonnegative(),
  con_fuente: z.number().int().nonnegative(),
  en_activacion: z.number().int().nonnegative(),
  activo: z.number().int().nonnegative(),
});

export const ExpedienteSchema = z.object({
  lugar: LugarRefSchema.extend({
    /** Del departamento al de arriba; vacío en un departamento. */
    migas: z.array(LugarRefSchema),
    activacion: z.object({ estado: EstadoActivacionSchema, desde: z.string().nullable() }),
    punto: z
      .union([
        z.object({ lat: z.number(), lng: z.number(), fuente: z.string() }),
        z.object({ protegido: z.literal(true) }),
      ])
      .nullable(),
  }),
  hay: bloque(QueHaySchema),
  pasa: bloque(QuePasaSchema),
  cuida: bloque(QuienCuidaSchema),
  /** Todos los lugares que están adentro, también los que están dentro de un distrito. */
  hijos: z.object({ total: z.number().int().nonnegative(), por_estado: PorEstadoSchema }),
  generado_en: z.string(),
});
export type Expediente = z.infer<typeof ExpedienteSchema>;

const LugarConEstadoSchema = LugarRefSchema.extend({ estado: EstadoActivacionSchema });
export type LugarConEstado = z.infer<typeof LugarConEstadoSchema>;

export const TerritorioSanJuanSchema = z.object({
  lugares: z.array(LugarConEstadoSchema),
  por_estado: PorEstadoSchema,
});
export type TerritorioSanJuan = z.infer<typeof TerritorioSanJuanSchema>;

export const HIJOS_POR_PAGINA = 50;
export const HijosDeLugarSchema = z.object({
  // `arriba`: el distrito en el que está, o null si depende directo del lugar
  // pedido. Hay barrios con el mismo nombre en distritos distintos.
  lugares: z.array(LugarConEstadoSchema.extend({ arriba: LugarRefSchema.nullable() })),
  pagina: z.number().int().positive(),
  paginas: z.number().int().positive(),
  total: z.number().int().nonnegative(),
});
export type HijosDeLugar = z.infer<typeof HijosDeLugarSchema>;
export const HijosQuerySchema = z.object({ pagina: z.coerce.number().int().min(1).max(1000).default(1) });

// WP-3.3: los reportes de un lugar y de los de adentro.
/** Desde 5 va el número (I6); por debajo no se dice cuántas. */
export const CorroboracionesPublicasSchema = z.union([z.number().int().min(MINIMO_REPORTES_PARA_CIFRA), z.literal('pocas')]);
export const REPORTES_POR_PAGINA = 20;
export const ReportesDeLugarQuerySchema = z.object({
  estado: z.enum(['abiertos', 'resueltos', 'todos']).default('abiertos'),
  pagina: z.coerce.number().int().min(1).max(1000).default(1),
});
export const ReportesDeLugarSchema = z.object({
  reportes: z.array(
    z.object({
      id: z.string(),
      /** El nombre de la categoría en su departamento, o null si ya no está en la lista. */
      categoria: z.string().nullable(),
      estado: EstadoPublicoDeReporteSchema,
      /** Alguien que pasó dice que sigue igual, y todavía no se revisó. */
      observado: z.boolean(),
      cambio_en: z.string(),
      lugar: LugarRefSchema,
      corroboraciones: CorroboracionesPublicasSchema,
    }),
  ),
  pagina: z.number().int().positive(),
  paginas: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  /** Qué categorías tienen reportes abiertos del último año, sin cifras; null si no llegan a dos. */
  convergencia: z.array(z.string()).nullable(),
});
export type ReportesDeLugar = z.infer<typeof ReportesDeLugarSchema>;

/**
 * WP-3.5: un reporte y todo lo que pasó con él. No lleva nada de quien lo cargó
 * ni de quien lo moderó: `.strict()` hace fallar la prueba si aparece un campo de más.
 */
export const ReporteDetalleSchema = z
  .object({
    id: z.string(),
    categoria: z.string().nullable(),
    descripcion: z.string(),
    estado: EstadoPublicoDeReporteSchema,
    observado: z.boolean(),
    /** Si ahora se puede contar cómo está (D-O3-6). */
    admite_confirmar: z.boolean(),
    /** Cuántas personas dicen que se arregló. */
    se_arreglo: CorroboracionesPublicasSchema,
    creado_en: z.string(),
    lugar: LugarRefSchema.extend({ migas: z.array(LugarRefSchema) }).strict(),
    punto: z.object({ lat: z.number(), lng: z.number() }).strict().nullable(),
    /** Del cambio más viejo al más nuevo. */
    historial: z.array(z.object({ de: z.string(), a: z.string(), en: z.string(), justificacion: z.string() }).strict()),
    /** Qué comprobó quien modera después de un «sigue igual». */
    revisiones: z.array(z.object({ en: z.string(), justificacion: z.string() }).strict()),
    corroboraciones: CorroboracionesPublicasSchema,
  })
  .strict();
export type ReporteDetalle = z.infer<typeof ReporteDetalleSchema>;

// WP-3.4a: «¿Pasaste por ahí?».
export const RespuestaConfirmacionSchema = z.enum(['se_arreglo', 'sigue_igual', 'cambio_parcial']);
export type RespuestaConfirmacion = z.infer<typeof RespuestaConfirmacionSchema>;
/** Sin cambios en este tiempo, un reporte en evaluación o en gestión también admite respuestas (D-O3-6). */
export const DIAS_SIN_CAMBIOS = 30;
export const LARGO_NOTA_CONFIRMACION = 280;
export const ConfirmacionAltaSchema = z
  .object({
    respuesta: RespuestaConfirmacionSchema,
    estaba_cerca: z.boolean().nullable().default(null),
    nota: z.string().trim().max(LARGO_NOTA_CONFIRMACION).optional(),
  })
  .strict();

/** Quien modera revisa un «sigue igual» y cuenta en público qué comprobó. */
export const RevisionDeObservacionSchema = z
  .object({
    /** La observación que tenía a la vista: si después llegó otra, 409 y se vuelve a mirar. */
    observado_desde: z.string().datetime(),
    justificacion: z.string().trim().min(10).max(500),
  })
  .strict();

/** Lo que ve quien modera: las cantidades exactas y las notas. Nunca quién respondió. */
export const ConfirmacionesDeReporteSchema = z.object({
  observado_desde: z.string().nullable(),
  confirmaciones: z.array(
    z
      .object({
        respuesta: RespuestaConfirmacionSchema,
        en: z.string(),
        estaba_cerca: z.boolean().nullable(),
        nota: z.string().nullable(),
        es_autor: z.boolean(),
      })
      .strict(),
  ),
});
export type ConfirmacionesDeReporte = z.infer<typeof ConfirmacionesDeReporteSchema>;

export const ReporteSeguidoSchema = z.object({
  id: z.string(),
  categoria: z.string().nullable(),
  estado: z.enum([...EstadoPublicoDeReporteSchema.options, 'descartado']),
  observado: z.boolean(),
  lugar: LugarRefSchema,
  /** null si todavía no tuvo cambios. */
  ultimo_cambio: z.object({ a: z.string(), en: z.string(), justificacion: z.string() }).nullable(),
  relacion: z.array(z.enum(['reporte', 'corroboracion', 'confirmacion'])).min(1),
});
export type ReporteSeguido = z.infer<typeof ReporteSeguidoSchema>;

export const TOPE_BUSQUEDA_LUGARES = 20;
export const BuscarLugarQuerySchema = z.object({ q: z.string().trim().min(2).max(80) });
export const BusquedaDeLugaresSchema = z.object({
  lugares: z.array(LugarRefSchema.extend({ migas: z.array(LugarRefSchema) })),
});
export type BusquedaDeLugares = z.infer<typeof BusquedaDeLugaresSchema>;

/** Cuántos lugares hay en cada estado, con los cuatro siempre presentes. */
export function contarPorEstado(lugares: readonly { estado: EstadoActivacion }[]): Record<EstadoActivacion, number> {
  const cuenta: Record<EstadoActivacion, number> = { mapeado: 0, con_fuente: 0, en_activacion: 0, activo: 0 };
  for (const l of lugares) cuenta[l.estado] += 1;
  return cuenta;
}
