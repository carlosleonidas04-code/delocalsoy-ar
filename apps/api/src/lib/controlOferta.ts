import { fraseSinTacc, palabraQueNoSeVende, type CausaDeFreno } from '@delocalsoy/contracts';
import { detectaPII } from './anti-pii.js';

/**
 * El control de lo que escribe un comercio (5.13, §3): qué no se guarda y qué
 * espera a que lo mire una persona. Corre al cargar una oferta y al editarla.
 */

// «.me» es también una palabra: cuenta con una barra detrás, o en wa.me y parecidos.
const ENLACE =
  /https?:|www\.|\b(?:wa|t|m)\.me\b|(?<![\w.])[\w-]+(?:\.[\w-]+)*\.(?:me\/|(?:com|ar|net|org|info|io|app|shop|store|link|ly|site|online|gle|gl|ee|be|xyz|uy|cl|tienda)\b(?!\.\w))/i;

// Tres palabras con puntos es como el banco arma un alias («mesa.perro.luna»); Mercado Pago lo termina en «.mp».
const ALIAS =
  /(?<![\w.])(?=[\d.-]*[a-z])(?:[a-z0-9-]{3,}\.[a-z0-9-]{3,}(?:\.[a-z0-9-]{2,})+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.mp)(?![\w.])/i;
const CBU = /(?<!\d)\d(?:[\s.-]?\d){21}(?!\d)/;
/** En una oferta alcanza con nombrarla. */
const NOMBRA_UNA_CUENTA = /\b(?:alias|cbu|cvu)\b|\btransfer(?:[ií]|ime|inos|ir|encia)\s+(?:a|al)\b|\btransfer(?:ime|inos)\b/i;
/** En una charla se puede preguntar por ella: frena recién cuando la da. */
const DA_UNA_CUENTA =
  /\bmi\s+(?:alias|cbu|cvu)\s+es\b|\b(?:alias|cbu|cvu)\s*[:=]\s*\w|\balias\s+(?:es\s+)?[a-z0-9-]+\.[a-z0-9]|\btransfer(?:ime|inos)\b|\btransfer[ií]\s+a\s+(?:mi|nuestra|esta)\s+cuenta\b/i;

/** «alias_juan_perez» se lee igual con espacios. */
const enPalabras = (texto: string): string => texto.replace(/_/g, ' ');

/** El enlace o la cuenta que trae, o null. */
function enlaceOCuenta(texto: string, cuenta: RegExp): string | null {
  const t = enPalabras(texto);
  if (cuenta.test(t) || ALIAS.test(t) || CBU.test(t)) return 'una cuenta para cobrar';
  return ENLACE.test(texto) ? 'un enlace' : null;
}

/** El control de un mensaje o de un motivo: preguntar cómo se paga no es dar una cuenta. */
export function loQueNoSeManda(texto: string): string | null {
  const pii = detectaPII(texto);
  if (pii !== null) return 'datos personales identificables (' + pii + ')';
  return enlaceOCuenta(texto, DA_UNA_CUENTA);
}

/** Qué hay que sacar de una oferta para poder guardarla, sin repetirlo. */
export function loQueNoSeGuarda(textos: Array<string | null | undefined>): string | null {
  const junto = textos.filter((t): t is string => typeof t === 'string');
  const pii = detectaPII(JSON.stringify([...junto, ...junto.map(enPalabras)]));
  if (pii !== null) return 'datos personales identificables (' + pii + ')';
  return junto.map((t) => enlaceOCuenta(t, NOMBRA_UNA_CUENTA)).find((q) => q !== null) ?? null;
}

export interface Freno {
  causa: CausaDeFreno;
  palabra: string | null;
}

/** Por qué tiene que mirarla una persona, o null. Lo que dice pesa más que quién la cargó. */
export function porQueEspera(oferta: { nombre: string; categoria: string | null; descripcion?: string | null }, deOtraPersona: boolean): Freno | null {
  const texto = [oferta.nombre, oferta.categoria ?? '', oferta.descripcion ?? ''].join(' . ');
  const palabra = palabraQueNoSeVende(texto);
  if (palabra !== null) return { causa: 'no_se_vende', palabra };
  const frase = fraseSinTacc(texto);
  if (frase !== null) return { causa: 'sin_comprobar', palabra: frase };
  return deOtraPersona ? { causa: 'otra_persona', palabra: null } : null;
}
