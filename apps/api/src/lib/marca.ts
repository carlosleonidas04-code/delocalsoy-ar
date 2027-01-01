import { z } from 'zod';

/** La marca de la página siguiente: quien la recibe la devuelve como vino. */
export const escribirMarca = (datos: unknown): string => Buffer.from(JSON.stringify(datos)).toString('base64url');

/** Null: no es una marca de las nuestras. */
export function leerMarca<T extends z.ZodType>(marca: string, forma: T): z.infer<T> | null {
  try {
    return forma.parse(JSON.parse(Buffer.from(marca, 'base64url').toString('utf8')));
  } catch {
    return null;
  }
}

/** Un identificador: letras a la vista. El carácter nulo llegaba a la base y daba error. */
export const idDeMarca = z.string().regex(/^[!-~]{1,60}$/);

/** La de las listas que van de lo último a lo primero. */
const ULTIMA = z.object({ en: z.iso.datetime(), id: idDeMarca }).strict();
export const leerUltima = (marca: string): { en: Date; id: string } | null => {
  const leida = leerMarca(marca, ULTIMA);
  return leida === null ? null : { en: new Date(leida.en), id: leida.id };
};
/** Recibe una de más: así se sabe si sigue. */
export function cortar<F>(filas: F[], limite: number, clave: (f: F) => { en: Date; id: string }): { filas: F[]; siguiente: string | null } {
  const estas = filas.slice(0, limite);
  return { filas: estas, siguiente: filas.length > limite ? escribirMarca(clave(estas[limite - 1])) : null };
}
