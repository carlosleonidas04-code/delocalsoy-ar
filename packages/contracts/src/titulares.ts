/**
 * Titular de un comercio (paquete 5.7, ADR-095): los cuatro datos que ve quien
 * compra, cómo se reclaman y cómo los comprueba moderación.
 *
 * Son datos personales a propósito y van en campos propios: no pasan por el
 * control de texto libre. El motivo sí.
 */
import { z } from 'zod';

const PESOS_CUIT = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

/** 11 cifras y el dígito verificador (módulo 11). */
export function cuitValido(cuit: string): boolean {
  if (!/^\d{11}$/.test(cuit)) return false;
  const suma = PESOS_CUIT.reduce((total, peso, i) => total + peso * Number(cuit[i]), 0);
  // Con resto 1 el dígito sería 10: ARCA cambia el prefijo, así que ese número no existe.
  return (11 - (suma % 11)) % 11 === Number(cuit[10]);
}

/** Acepta guiones y espacios; se guarda sin ellos. */
export const CuitSchema = z
  .string()
  .max(20)
  .transform((s) => s.replace(/[\s-]/g, ''))
  .refine(cuitValido, 'ese CUIT no existe: revisá los números');

const ARCA = /(^|\.)(arca|afip)\.gob\.ar$/;

/** El enlace del Data Fiscal (formulario 960): solo https y del sitio de ARCA. */
export const DataFiscalSchema = z
  .string()
  .trim()
  .max(500)
  .refine((s) => {
    if (!URL.canParse(s)) return false;
    const u = new URL(s);
    return u.protocol === 'https:' && u.port === '' && u.username === '' && u.password === '' && ARCA.test(u.hostname);
  }, 'el enlace tiene que ser del sitio de ARCA y empezar con https://');

const LosCuatroDatos = {
  nombre_legal: z.string().trim().min(3).max(120),
  cuit: CuitSchema,
  /** Calle y número, o barrio, manzana y casa, o paraje y una referencia (D-MA-27). */
  domicilio: z.string().trim().min(8).max(160),
  correo_atencion: z.string().trim().toLowerCase().max(160).email(),
};
const Expediente = z.string().trim().min(4).max(60);

export const ReclamoTitularSchema = z
  .object({
    ...LosCuatroDatos,
    metodo: z.enum(['expediente', 'cuit']),
    expediente: Expediente.optional(),
    domicilio_es_para_reclamos: z.boolean().default(false),
    data_fiscal_url: DataFiscalSchema.optional(),
    declaracion_consentimiento: z.literal(true), // nunca viene marcado (ADR-027)
  })
  .strict()
  .refine((r) => (r.metodo === 'expediente') === (r.expediente !== undefined), {
    message: 'el número de expediente va solo si se comprueba con el expediente',
    path: ['expediente'],
  });

/** Sin las letras y los números que se confunden al dictarlo: 0, 1, I, L y O. */
export const LETRAS_DEL_PASE = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const PASE = new RegExp(`^PC([${LETRAS_DEL_PASE}]{6})$`);

/** El código para pasar un comercio: `PC-XXXXXX`, también en minúsculas o con espacios. Sale sin el PC, como se guarda. */
export const CodigoDePaseSchema = z
  .string()
  .max(20)
  .transform((s) => PASE.exec(s.replace(/[\s-]/g, '').toUpperCase())?.[1] ?? '')
  .refine((s) => s !== '', 'el código empieza con PC y sigue con 6 letras y números');

/** Quien es titular crea el código: pide el de la aplicación. */
export const PasarComercioSchema = z.object({ codigo: z.string().min(6).max(20) }).strict();
export const VerPaseSchema = z.object({ codigo: CodigoDePaseSchema }).strict();

/** Quien lo recibe. No elige con qué se comprueba: viene de quien ya es titular. */
export const RecibirComercioSchema = z
  .object({
    ...LosCuatroDatos,
    codigo: CodigoDePaseSchema,
    domicilio_es_para_reclamos: z.boolean().default(false),
    declaracion_consentimiento: z.literal(true), // nunca viene marcado (ADR-027)
  })
  .strict();

const algo = (o: object): boolean => Object.keys(o).length > 0;
const Editables = {
  nombre_legal: LosCuatroDatos.nombre_legal.optional(),
  cuit: LosCuatroDatos.cuit.optional(),
  domicilio: LosCuatroDatos.domicilio.optional(),
  domicilio_es_para_reclamos: z.boolean().optional(),
  correo_atencion: LosCuatroDatos.correo_atencion.optional(),
  data_fiscal_url: DataFiscalSchema.nullable().optional(),
};

/** Lo que edita el titular comprobado. */
export const DatosLegalesSchema = z.object(Editables).strict().refine(algo, 'falta qué cambiar');

/** Lo que corrige quien reclamó, cuando moderación se lo pidió. */
export const CorreccionReclamoSchema = z
  .object({ ...Editables, expediente: Expediente.optional() })
  .strict()
  .refine(algo, 'falta qué corregir');

export const COMPROBACIONES = ['ok_cuit', 'ok_comercio', 'ok_persona'] as const;

export const DecisionTitularSchema = z
  .object({
    accion: z.enum(['comprobar', 'pedir_correccion', 'no_comprobar']),
    /** Cuándo entró el reclamo que se miraba: si cambió, 409. */
    entro: z.string().datetime(),
    ok_cuit: z.boolean().optional(),
    ok_comercio: z.boolean().optional(),
    ok_persona: z.boolean().optional(),
    persona_como: z.enum(['visita', 'videollamada', 'llamada']).optional(),
    motivo: z.string().trim().min(10).max(500).optional(),
    /** Una de las dos: no tiene relación con el comercio, o es el suyo. */
    sin_relacion: z.literal(true).optional(),
    propio: z.literal(true).optional(),
  })
  .strict()
  .refine((d) => (d.sin_relacion === true) !== (d.propio === true), {
    message: 'decí si no tenés relación con el comercio o si es el tuyo',
    path: ['sin_relacion'],
  })
  .refine((d) => d.motivo !== undefined || (d.accion === 'comprobar' && d.propio !== true), {
    message: 'falta el motivo',
    path: ['motivo'],
  });

export const CompararExpedienteSchema = z.object({ expediente: Expediente }).strict();
export const GestionTitularesQuerySchema = z.object({ pagina: z.coerce.number().int().min(1).max(10_000).default(1) });

export type DecisionTitular = z.infer<typeof DecisionTitularSchema>;

/** Qué le falta a un comercio para publicar, y además para recibir pedidos (5.7, §5). */
export type FaltaParaPublicar =
  | 'titular'
  | 'datos_legales'
  | 'segundo_paso'
  /** Quien es titular lo está pasando y falta decidirlo. */
  | 'cambio_de_titular'
  | 'comercio_no_visible'
  /** Vende comida y la moderación todavía no comprobó su habilitación (5.13, §4). */
  | 'habilitacion'
  /** Lo frenó la moderación (5.13, §6). */
  | 'comercio_frenado'
  | 'rubro_en_espera';
export type FaltaParaRecibirPedidos = FaltaParaPublicar | 'lugar_sin_abrir' | 'lugar_frenado';
