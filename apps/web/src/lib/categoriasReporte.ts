/**
 * DELocalSoy.AR — Nombre de la categoría de un reporte (WP-0.7; plan de
 * lanzamiento #1107, hallazgo de la prueba con la API real del 22-dic-2026).
 *
 * El contrato guarda la categoría como código del vocabulario del nodo
 * («broken_lamp»); quien reporta lee el nombre («Luminaria averiada»), que ya
 * viene en GET /api/nodos/:key/categorias. Este archivo solo cruza las dos
 * cosas: 0 rutas nuevas, 0 traducciones escritas a mano.
 *
 * R15: si el código no está en el vocabulario, la función devuelve null y el
 * componente lo declara; el código interno nunca se muestra.
 */
import type { CategoriaNodo } from './artefactoA1';

export function nombreCategoria(
  codigo: string,
  vocabulario: ReadonlyArray<CategoriaNodo> | null
): string | null {
  const nombre = vocabulario?.find((c) => c.code === codigo)?.label.trim();
  return nombre ? nombre : null;
}

/** Código de «Otro problema», la salida cuando ninguna categoría alcanza. Es
 * parte del vocabulario de los 19 departamentos (WP-0.9), no texto libre: la
 * API rechaza cualquier categoría que no esté en el vocabulario. */
export const CATEGORIA_OTRO_PROBLEMA = 'other_problem';

/** Orden en pantalla: por nombre, de la A a la Z (la API ordena por código,
 * que está en inglés), y «Otro problema» al final. */
export function ordenarCategorias(vocabulario: ReadonlyArray<CategoriaNodo>): CategoriaNodo[] {
  const alFinal = (c: CategoriaNodo) => Number(c.code === CATEGORIA_OTRO_PROBLEMA);
  return [...vocabulario].sort(
    (a, b) => alFinal(a) - alFinal(b) || a.label.localeCompare(b.label, 'es-AR')
  );
}

/** Vocabulario de cada nodo que aparece en una lista de reportes: una lectura
 * por nodo. El nodo que falla queda en null y no arrastra a los demás. */
export async function vocabulariosPorNodo(
  leer: (nodoKey: string) => Promise<CategoriaNodo[]>,
  nodos: ReadonlyArray<string | null>
): Promise<Record<string, CategoriaNodo[] | null>> {
  const claves = [...new Set(nodos)].filter((n): n is string => n !== null);
  const pares = await Promise.all(
    claves.map(async (clave) => [clave, await leer(clave).catch(() => null)] as const)
  );
  return Object.fromEntries(pares);
}
