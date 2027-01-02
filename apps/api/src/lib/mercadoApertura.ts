/**
 * Qué está abierto en el mercado (D-MA-34 y D-MA-37). Cerrado por defecto: lo
 * que no figura acá, espera. Se cambia con un pedido de fusión que firma la DH.
 */

/** Departamentos donde ya se puede comprar. Ninguno todavía. */
const LUGARES_ABIERTOS: ReadonlySet<string> = new Set<string>();

/**
 * Rubros con los que se empieza (D-MA-37), con los que la DH sumó el 1-ene-2027.
 * Los demás figuran en la guía, sin ofertas.
 *
 * De lo sumado, falta abrir:
 * - Estética, y mascotas: su código las junta con masajes y depilación, que esperan al
 *   abogado, y con veterinaria. Hay que separarlos antes.
 * - Repuestos: su ficha incluye autopartes, y vender repuestos usados de automotores pide
 *   inscripción en el RUDAC y cada pieza identificada (ley 25.761, Disposición 730/2025).
 *   Se abre cuando esté escrito: solo nuevos, o usados con la inscripción comprobada.
 * - Florería y los arreglos que no son de teléfonos: no tienen código.
 * Vinos espera al abogado. Electricidad, gas y aire piden matrícula.
 */
export const RUBROS_HABILITADOS: readonly string[] = [
  'food_drink',
  'food_drink.grocery',
  'food_drink.cafe',
  'food_drink.butcher',
  'food_drink.regional',
  'food_drink.ice_cream',
  // Sin alcohol ni tabaco: no los vende nadie (D-MA-31) y quien los cargue pasa por una persona (`noSeVende.ts`).
  'food_drink.kiosk',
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
  'local_production.custom_furniture',
  'home_technical.bike_phone_repair',
  'home_technical.masonry_painting',
  'home_technical.carpentry_metalwork',
  'home_technical.gardening',
  'home_technical.house_cleaning',
  'health_wellness.hairdresser',
];

export const lugarAbierto = (nodoKey: string): boolean => LUGARES_ABIERTOS.has(nodoKey);
/** Si en ese departamento ya se compra. Sin departamento, si se compra en alguno. */
export const comprasAbiertas = (departamento: string | null): boolean => (departamento === null ? LUGARES_ABIERTOS.size > 0 : lugarAbierto(departamento));
export const rubroHabilitado = (rubroId: string): boolean => RUBROS_HABILITADOS.includes(rubroId);

export const vendeComida = (rubroId: string): boolean => /^(food_drink(\.|$)|cat-almacen-barrial$|cat-gastronomia-regional$)/.test(rubroId);
/** Comprobada o por silencio positivo. Esos dos estados los pone solo la moderación (5.13, §4). */
export const habilitado = (habilitacion: unknown): boolean =>
  ['verificada', 'silencio_positivo'].includes(String((habilitacion as { estado?: unknown } | null)?.estado));
