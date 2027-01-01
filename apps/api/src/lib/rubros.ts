import { MAPEO_CATEGORIAS_AGENT_GOOGLE_A_CANON, TAXONOMIA_CANONICA_DELOCALSOY, TAXONOMIA_DIRECTORIO_CANONICA } from '@delocalsoy/contracts';

/** El rubro se busca por su código, nunca por su nombre (ADR-035). */

const NOMBRES = new Map(TAXONOMIA_DIRECTORIO_CANONICA.flatMap((r) => [[r.code, r.name] as const, ...r.subcategories.map((s) => [s.code, s.name] as const)]));

/** Los 11 primero, después los viejos cat-*. Uno desconocido va sin nombre (R15). */
export function resolverRubro(rubroId: string): { id: string; rama: string | null; label: string | null } {
  const nombre = NOMBRES.get(rubroId);
  if (nombre !== undefined) return { id: rubroId, rama: null, label: nombre };
  const viejo = TAXONOMIA_CANONICA_DELOCALSOY.find((c) => c.idCategoria === rubroId);
  return { id: rubroId, rama: viejo?.rama ?? null, label: viejo?.nombre ?? null };
}

/** En cuál de los 11 está. Null: en ninguno. */
export const rubroDeArriba = (rubroId: string): string | null =>
  rubroId in MAPEO_CATEGORIAS_AGENT_GOOGLE_A_CANON ? MAPEO_CATEGORIAS_AGENT_GOOGLE_A_CANON[rubroId] : NOMBRES.has(rubroId.split('.')[0]) ? rubroId.split('.')[0] : null;

/** Cómo se nombra cada rubro, para el buscador. Uno de adentro no trae los nombres del de arriba: «bebidas» no es una carnicería. */
export const COMO_SE_NOMBRAN: ReadonlyArray<{ codigo: string; texto: string }> = [
  ...TAXONOMIA_DIRECTORIO_CANONICA.flatMap((r) => [{ codigo: r.code, texto: r.name }, ...r.subcategories.map((s) => ({ codigo: s.code, texto: [s.name, ...s.synonyms].join(' ') }))]),
  ...TAXONOMIA_CANONICA_DELOCALSOY.map((c) => ({ codigo: c.idCategoria, texto: [c.nombre, ...c.subcategorias].join(' ') })),
];
