/**
 * Qué está abierto en el mercado (D-MA-34 y D-MA-37). Cerrado por defecto: lo
 * que no figura acá, espera. Se cambia con un pedido de fusión que firma la DH.
 */

/** Departamentos donde ya se puede comprar. Ninguno todavía. */
const LUGARES_ABIERTOS: ReadonlySet<string> = new Set<string>();

/**
 * Rubros con los que se empieza y que ya tienen código en la taxonomía: comida
 * de todos los días, librería y artesanías. Faltan los códigos de ferretería,
 * bicicletería, costura y los oficios sin matrícula: llegan con el 5.8.
 */
const RUBROS_HABILITADOS: ReadonlySet<string> = new Set([
  'food_drink',
  'food_drink.grocery',
  'food_drink.cafe',
  'food_drink.restaurant',
  'retail.books',
  'local_production.crafts',
]);

export const lugarAbierto = (nodoKey: string): boolean => LUGARES_ABIERTOS.has(nodoKey);
export const rubroHabilitado = (rubroId: string): boolean => RUBROS_HABILITADOS.has(rubroId);

export const vendeComida = (rubroId: string): boolean => /^food_drink(\.|$)/.test(rubroId);
/** Comprobada o por silencio positivo. Esos dos estados los pone solo la moderación (5.13, §4). */
export const habilitado = (habilitacion: unknown): boolean =>
  ['verificada', 'silencio_positivo'].includes(String((habilitacion as { estado?: unknown } | null)?.estado));
