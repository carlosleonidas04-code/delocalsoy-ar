import { fraseSinTacc, palabraQueNoSeVende, type CausaDeFreno } from '@delocalsoy/contracts';
import { detectaPII } from './anti-pii.js';

/**
 * El control de lo que escribe un comercio (5.13, §3): qué no se guarda y qué
 * espera a que lo mire una persona. Corre al cargar una oferta y al editarla.
 */

const ENLACE = /https?:|www\.|\bwa\.me\b|(?<![\w.])[\w-]+(?:\.[\w-]+)*\.(?:com|ar|net|org|info|io|me|app|shop|store|link|ly|site|online|gle|tienda)\b(?!\.\w)/i;
// Tres palabras con puntos es como el banco arma un alias («mesa.perro.luna»).
const CUENTA =
  /\b(?:alias|cbu|cvu)\b|\btransfer(?:[ií]|ime|inos|ir|encia)\s+(?:a|al)\b|\btransfer(?:ime|inos)\b|(?<![\w.])(?=[\d.-]*[a-z])[a-z0-9-]{3,}(?:\.[a-z0-9-]{3,}){2,}(?![\w.])|(?<!\d)\d(?:[\s.-]?\d){21}(?!\d)/i;

/** El mismo control para un mensaje: el enlace o la cuenta que trae, o null. */
export function enlaceOCuenta(texto: string): string | null {
  if (CUENTA.test(texto)) return 'una cuenta para cobrar';
  return ENLACE.test(texto) ? 'un enlace' : null;
}

/** Qué hay que sacar del texto para poder guardarlo, sin repetirlo. */
export function loQueNoSeGuarda(textos: Array<string | null | undefined>): string | null {
  const junto = textos.filter((t): t is string => typeof t === 'string');
  const pii = detectaPII(JSON.stringify(junto));
  if (pii !== null) return 'datos personales identificables (' + pii + ')';
  return junto.map(enlaceOCuenta).find((q) => q !== null) ?? null;
}

export interface Freno {
  causa: CausaDeFreno;
  palabra: string | null;
}

/** Por qué tiene que mirarla una persona, o null. Lo que dice pesa más que quién la cargó. */
export function porQueEspera(oferta: { nombre: string; categoria: string | null }, deOtraPersona: boolean): Freno | null {
  const texto = [oferta.nombre, oferta.categoria ?? ''].join(' . ');
  const palabra = palabraQueNoSeVende(texto);
  if (palabra !== null) return { causa: 'no_se_vende', palabra };
  const frase = fraseSinTacc(texto);
  if (frase !== null) return { causa: 'sin_comprobar', palabra: frase };
  return deOtraPersona ? { causa: 'otra_persona', palabra: null } : null;
}
