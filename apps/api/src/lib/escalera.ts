import { TODO_SAN_JUAN, type EscalonDelMercado } from '@delocalsoy/contracts';
import { prisma } from '@delocalsoy/db';

/**
 * La escalera (D-MA-5 y D-MA-9): el lugar elegido, lo que lo contiene, su
 * departamento y todo San Juan. Ordena y no esconde.
 */
export interface Escalera {
  lugar: string | null;
  departamento: string | null;
  escalones: EscalonDelMercado[];
  /** Cada lugar de adentro y en qué escalón cae: el más chico que lo contiene. */
  lugares: string[];
  en: number[];
}

const TODO: EscalonDelMercado = { clave: TODO_SAN_JUAN, nombre: 'San Juan', tipo: 'provincia' };

/** Null: ese lugar no existe. */
export async function escaleraDe(lugar: string | undefined): Promise<Escalera | null> {
  if (lugar === undefined) return { lugar: null, departamento: null, escalones: [TODO], lugares: [], en: [] };
  const arriba = (await prisma.$queryRaw`
    WITH RECURSIVE arriba AS (
      SELECT key, label, type, nodo_key, parent_key, 0 AS n FROM subnodos WHERE key = ${lugar}
      UNION ALL
      SELECT s.key, s.label, s.type, s.nodo_key, s.parent_key, a.n + 1 FROM subnodos s JOIN arriba a ON s.key = a.parent_key WHERE a.n < 10
    )
    SELECT key, label, type, nodo_key, n FROM arriba ORDER BY n`) as Array<{ key: string; label: string; type: string; nodo_key: string }>;
  const nodo = (await prisma.nodos.findUnique({ where: { key: arriba[0]?.nodo_key ?? lugar }, select: { key: true, nombre: true } })) as { key: string; nombre: string } | null;
  if (nodo === null) return null;
  const claves = arriba.map((a) => a.key);
  const adentro = (await prisma.$queryRaw`
    WITH RECURSIVE adentro AS (
      SELECT k.key, k.n::int - 1 AS n FROM unnest(${claves}::text[]) WITH ORDINALITY AS k(key, n)
      UNION
      SELECT s.key, a.n FROM subnodos s JOIN adentro a ON s.parent_key = a.key WHERE s.key <> ALL(${claves}::text[])
    )
    SELECT key, n FROM adentro`) as Array<{ key: string; n: number }>;
  return {
    lugar,
    departamento: nodo.key,
    escalones: [...arriba.map((a) => ({ clave: a.key, nombre: a.label, tipo: a.type })), { clave: nodo.key, nombre: nodo.nombre, tipo: 'departamento' }, TODO],
    lugares: adentro.map((a) => a.key),
    en: adentro.map((a) => a.n),
  };
}
