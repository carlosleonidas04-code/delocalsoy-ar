import { problemaDeDatabaseUrl } from '@delocalsoy/db';
import { problemaDeRedisUrl } from '@delocalsoy/redis';

const LARGO_MINIMO = 32;

/** Las claves sin las que la API arranca pero deja a la gente sin entrar, sin moderar o sin reclamar su comercio. */
const CLAVES = ['JWT_SECRET', 'SEGUNDO_PASO_KEY', 'TITULARES_KEY'];

function problemaDeClave(nombre: string): string | null {
  const valor = process.env[nombre] ?? '';
  if (valor === '') return `falta ${nombre}`;
  if (valor.startsWith('cambiar-por-')) return `${nombre} tiene el valor de ejemplo`;
  return valor.length < LARGO_MINIMO ? `${nombre} tiene que tener ${LARGO_MINIMO} caracteres o más` : null;
}

/** Qué le falta a la API para arrancar en producción. Nombra las variables, nunca su valor. */
export const problemasDeArranque = (): string[] =>
  [problemaDeDatabaseUrl(), problemaDeRedisUrl(), ...CLAVES.map(problemaDeClave)].filter((p) => p !== null);
