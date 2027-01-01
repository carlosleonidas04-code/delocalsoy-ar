/**
 * Qué está abierto en el mercado (D-MA-34 y D-MA-37). Cerrado por defecto: lo
 * que no figura acá, espera. Se cambia con un pedido de fusión que firma la DH.
 */

/** Departamentos donde ya se puede comprar. Ninguno todavía. */
const LUGARES_ABIERTOS: ReadonlySet<string> = new Set<string>();

/**
 * Rubros con los que se empieza (D-MA-37): comida de todos los días, librería,
 * ferretería, bicicletería, costura, artesanías y los oficios de la casa que no
 * piden matrícula. Los demás figuran en la guía, sin ofertas.
 *
 * Los seis que la DH sumó el 1-ene-2027 todavía no se abren acá, cada uno por lo suyo:
 * - Kiosco, peluquería y muebles a medida: la regla escrita está en el #1228, sin firmar,
 *   y al kiosco le falta cómo dejar afuera el alcohol y el tabaco.
 * - Estética y masajes, y veterinaria, forrajería y mascotas: cada código junta algo
 *   permitido con algo que espera. Hay que separarlos antes.
 * - Arreglos: la parte de teléfonos ya está abierta, con bicicletería. Lo demás no tiene código.
 * - Florería: no tiene código.
 * Vinos espera al abogado. Electricidad, gas y aire piden matrícula.
 */
export const RUBROS_HABILITADOS: readonly string[] = [
  'food_drink',
  'food_drink.grocery',
  'food_drink.cafe',
  'food_drink.butcher',
  'food_drink.regional',
  'food_drink.ice_cream',
  'food_drink.bakery',
  'food_drink.restaurant',
  'food_drink.takeaway',
  'food_drink.greengrocer',
  // Los dos códigos viejos de comida: dicen lo mismo que «food_drink».
  'cat-almacen-barrial',
  'cat-gastronomia-regional',
  'retail.books',
  'retail.hardware',
  'local_production.crafts',
  'local_production.sewing',
  'home_technical.bike_phone_repair',
  'home_technical.masonry_painting',
  'home_technical.carpentry_metalwork',
  'home_technical.gardening',
  'home_technical.house_cleaning',
];

export const lugarAbierto = (nodoKey: string): boolean => LUGARES_ABIERTOS.has(nodoKey);
export const rubroHabilitado = (rubroId: string): boolean => RUBROS_HABILITADOS.includes(rubroId);

export const vendeComida = (rubroId: string): boolean => /^(food_drink(\.|$)|cat-almacen-barrial$|cat-gastronomia-regional$)/.test(rubroId);
/** Comprobada o por silencio positivo. Esos dos estados los pone solo la moderación (5.13, §4). */
export const habilitado = (habilitacion: unknown): boolean =>
  ['verificada', 'silencio_positivo'].includes(String((habilitacion as { estado?: unknown } | null)?.estado));
