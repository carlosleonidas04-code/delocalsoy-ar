/**
 * Lo que no se vende (D-MA-31; 5.13, §4): diez categorías, con su nombre para la
 * gente y las palabras que hacen que una persona mire la oferta. Una palabra no
 * rechaza nada. Cambiar esta lista pide `r9-ratificado`.
 */
export interface LoQueNoSeVende {
  nombre: string;
  palabras: readonly string[];
  /** Pegado a la palabra, no frena: «pistola de silicona». */
  salvo?: readonly string[];
}

export const NO_SE_VENDE: readonly LoQueNoSeVende[] = [
  {
    nombre: 'Armas',
    palabras: ['armas', 'arma de fuego', 'arma blanca', 'pistola', 'revólver', 'escopeta', 'rifle', 'carabina', 'munición', 'cartucho'],
    salvo: ['de silicona', 'de pintar', 'de calor', 'de tinta', 'de tóner'],
  },
  { nombre: 'Pirotecnia', palabras: ['pirotecnia', 'petardo', 'cohete', 'bengala', 'cañita voladora'] },
  { nombre: 'Garrafas y combustibles', palabras: ['garrafa', 'nafta', 'gasoil', 'querosén'] },
  { nombre: 'Agroquímicos', palabras: ['agroquímico', 'glifosato', 'herbicida', 'plaguicida', 'pesticida'] },
  {
    nombre: 'Medicamentos',
    palabras: ['medicamento', 'remedio', 'antibiótico', 'ibuprofeno', 'paracetamol', 'amoxicilina', 'clonazepam'],
  },
  {
    nombre: 'Animales',
    palabras: ['cachorro', 'gatito', 'pollito', 'animal vivo'],
    salvo: ['para cachorros', 'para gatitos', 'alimento', 'de peluche'],
  },
  {
    nombre: 'Tabaco y vapeadores',
    // Las marcas que son también otra cosa («camel» es un color) van con lo que las acompaña.
    palabras: [
      'tabaco', 'cigarrillo', 'vapeador', 'vaper', 'vape', 'cigarro', 'habano', 'pucho', 'atado de 10', 'atado de 12', 'atado de 20', 'atado x 10', 'atado x 20', 'box de 20', 'box x 20',
      'marlboro', 'philip morris', 'lucky strike', 'pall mall', 'rothmans', 'viceroy', 'red point', 'camel box', 'camel 20', 'chesterfield box', 'chesterfield 20', 'parliament box', 'parliament 20',
    ],
    salvo: ['color', 'cuero'],
  },
  {
    nombre: 'Bebidas con alcohol',
    palabras: [
      'vino', 'cerveza', 'fernet', 'whisky', 'vodka', 'gin', 'licor', 'sidra', 'espumante',
      'champagne', 'champaña', 'champán', 'ron', 'tequila', 'vermut', 'vermú', 'vermouth', 'birra', 'aguardiente', 'pisco', 'cachaza', 'mezcal', 'brandy', 'coñac', 'cognac', 'whiskey', 'bebida alcohólica',
      'malbec', 'cabernet', 'syrah', 'bonarda', 'torrontés', 'merlot', 'chardonnay', 'tannat', 'sauvignon', 'moscato',
      'quilmes', 'brahma', 'heineken', 'stella artois', 'budweiser', 'amstel', 'corona extra', 'andes origen',
      'gancia', 'campari', 'cinzano', 'martini', 'aperol', 'smirnoff', 'absolut', 'baileys', 'branca', 'jack daniels', 'johnnie walker', 'dr lemon',
    ],
    salvo: [
      'vinagre de', 'copa de', 'copas de', 'levadura de', 'helado de', 'helado al', 'bombones de', 'bombones al', 'con pasas', 'sabor', 'sabor a', 'color', 'uva', 'vaso', 'vaso de', 'copa', 'remera', 'remera de', 'camiseta', 'camiseta de',
    ],
  },
  { nombre: 'Réplicas de marcas', palabras: ['réplica', 'imitación', 'símil', 'triple A'], salvo: ['símil cuero', 'símil madera'] },
  // No va por palabras: lo resuelve la habilitación del comercio.
  { nombre: 'Comida casera sin habilitación', palabras: [] },
];

/** Solo la moderación la da por comprobada: hasta entonces, la frase escrita a mano espera. */
const SIN_TACC = ['sin TACC', 'sin T.A.C.C.', 'sin gluten', 'libre de gluten', 'celíaco', 'celíaca'];

/** Sin acentos, sin mayúsculas y con un solo espacio entre palabras. */
const llano = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Cada palabra de la frase, también en plural. */
const enPlural = (frase: string): string =>
  llano(frase)
    .split(' ')
    .map((p) => p + '(?:s|es)?')
    .join(' ');

const donde = (frase: string, texto: string): Array<{ desde: number; hasta: number }> =>
  [...texto.matchAll(new RegExp(`(?<![a-z0-9])${enPlural(frase)}(?![a-z0-9])`, 'g'))].map((m) => ({
    desde: m.index,
    hasta: m.index + m[0].length,
  }));

/** La palabra de la lista que está en el texto, como la lee la gente, o null. */
export function palabraQueNoSeVende(texto: string): string | null {
  const t = llano(texto);
  for (const { palabras, salvo = [] } of NO_SE_VENDE) {
    const permitido = salvo.flatMap((s) => donde(s, t));
    for (const palabra of palabras) {
      // Encimada o separada por un solo espacio: «vinagre de vino», pero no «vinagre de vino y vino tinto».
      const suelta = donde(palabra, t).some((p) => !permitido.some((s) => s.desde <= p.hasta + 1 && s.hasta >= p.desde - 1));
      if (suelta) return palabra;
    }
  }
  return null;
}

/** La frase que promete que no tiene gluten, o null. */
export const fraseSinTacc = (texto: string): string | null => {
  const t = llano(texto);
  return SIN_TACC.find((f) => donde(f, t).length > 0) ?? null;
};
