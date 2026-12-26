import { z } from 'zod';

/**
 * La cuenta donde le pagan al comercio (5.7, parte B). La plata va directo: la
 * plataforma guarda a dónde y nunca la recibe (D-MA-3).
 */

/** El verificador de un bloque: los pesos 3, 1, 7, 9 desde la derecha. */
const cierra = (bloque: string): boolean => {
  const PESOS = [3, 1, 7, 9];
  const suma = [...bloque.slice(0, -1)].reverse().reduce((total, cifra, i) => total + Number(cifra) * PESOS[i % 4], 0);
  return (10 - (suma % 10)) % 10 === Number(bloque.at(-1));
};
/** CBU o CVU: 22 cifras en dos bloques, cada uno con su verificador. */
export const cbuValido = (cbu: string): boolean =>
  /^\d{22}$/.test(cbu) && !/^0+$/.test(cbu) && cierra(cbu.slice(0, 8)) && cierra(cbu.slice(8));

/**
 * Medios de cobro con enlace. Empieza vacía a propósito: se suma cada uno con su
 * host completo y un enlace real a la vista, en un pedido que firma la DH.
 */
export const MEDIOS_CON_ENLACE: ReadonlySet<string> = new Set<string>();

const EnlaceDePago = z
  .string()
  .trim()
  .max(500)
  .refine((s) => {
    if (!URL.canParse(s)) return false;
    const u = new URL(s);
    return u.protocol === 'https:' && u.port === '' && u.username === '' && u.password === '' && MEDIOS_CON_ENLACE.has(u.hostname);
  }, 'no conocemos ese medio de cobro: probá con el alias');

/** De la aplicación (6 cifras) o uno de repuesto. */
const Codigo = z.string().trim().min(6).max(20);

export const CuentaCobroSchema = z
  .object({
    tipo: z.enum(['alias', 'cbu']),
    valor: z.string().trim().max(40).transform((s) => s.replace(/\s/g, '').toLowerCase()),
    enlace_pago: EnlaceDePago.optional(),
    /** «La cuenta está a nombre de quien es titular del comercio». Nunca viene marcado. */
    es_del_titular: z.literal(true),
    codigo: Codigo,
  })
  .strict()
  .refine((c) => (c.tipo === 'cbu' ? cbuValido(c.valor) : /^[a-z0-9.-]{6,20}$/.test(c.valor)), {
    message: 'revisá el alias (6 a 20 letras, números, puntos o guiones) o el CBU (22 números)',
    path: ['valor'],
  });

export const QuitarCuentaSchema = z.object({ codigo: Codigo }).strict();
/** `no_fui_yo` cierra además todas las sesiones. Sin eso es «me arrepentí». */
export const FrenarCuentaSchema = z.object({ no_fui_yo: z.boolean() }).strict();

export const DecisionCuentaSchema = z
  .object({
    accion: z.enum(['coincide', 'no_coincide']),
    /** El `entro` de lo que se miraba: con otra cuenta u otro titular comprobado, 409. */
    entro: z.string().datetime(),
    motivo: z.string().trim().min(10).max(500).optional(),
    sin_relacion: z.literal(true).optional(),
    propio: z.literal(true).optional(),
  })
  .strict()
  .refine((d) => (d.sin_relacion === true) !== (d.propio === true), {
    message: 'decí si no tenés relación con el comercio o si es el tuyo',
    path: ['sin_relacion'],
  })
  .refine((d) => d.propio !== true || d.motivo !== undefined, { message: 'falta el motivo', path: ['motivo'] });
