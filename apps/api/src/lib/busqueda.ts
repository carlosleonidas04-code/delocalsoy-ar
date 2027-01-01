import { MERCADO } from '@delocalsoy/contracts';
import { Prisma, prisma } from '@delocalsoy/db';
import { COMO_SE_NOMBRAN } from './rubros.js';

/**
 * Buscar en el mercado (5.10, §5). Cada palabra tiene que estar en la oferta, en su
 * rubro o en el nombre del comercio, sin acentos, y en singular o plural. No se guarda
 * ni se anota qué se buscó.
 */
export interface Busqueda {
  /** Con `productos p`, `activos a` y `comercio_ficha cf` en la consulta. */
  oferta: Prisma.Sql;
  /** Solo el nombre y el rubro del comercio. */
  comercio: Prisma.Sql;
}
const NADA: Busqueda = { oferta: Prisma.sql`false`, comercio: Prisma.sql`false` };

/** Desde acá dos palabras se parecen: «panderia» y «panadería» dan 0,58; «martiyo» y «martillo», 0,42. */
const SE_PARECE = 0.4;
/** Una palabra más corta se parece a cualquier cosa. */
const LARGO_MINIMO = 4;

const palabrasDe = (q: string): string[] =>
  [...new Set(q.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((p) => p !== ''))].slice(0, MERCADO.palabras);

/** `parecidas`: también lo que se escribe parecido. Se usa cuando la otra no encontró nada. */
export async function buscar(q: string, parecidas: boolean): Promise<Busqueda> {
  const palabras = palabrasDe(q);
  if (palabras.length === 0) return NADA;
  const codigos = COMO_SE_NOMBRAN.map((r) => r.codigo);
  const textos = COMO_SE_NOMBRAN.map((r) => r.texto);
  const filas = (await prisma.$queryRaw`
    WITH rubros AS MATERIALIZED (
      SELECT r.codigo, sin_acentos(r.texto) AS texto, para_buscar(r.texto) AS busqueda FROM unnest(${codigos}::text[], ${textos}::text[]) AS r(codigo, texto)
    )
    SELECT p.palabra, ARRAY(
      SELECT r.codigo FROM rubros r
       WHERE r.busqueda @@ plainto_tsquery('spanish', p.palabra)
          OR (${parecidas} AND length(p.palabra) >= ${LARGO_MINIMO} AND strict_word_similarity(p.palabra, r.texto) >= ${SE_PARECE}::float8)
    ) AS rubros
      FROM unnest(${palabras}::text[]) AS p(palabra)
     WHERE numnode(plainto_tsquery('spanish', p.palabra)) > 0`) as Array<{ palabra: string; rubros: string[] }>;
  // Quedaron solo palabras como «de» o «la».
  if (filas.length === 0) return NADA;
  const cada = filas.map(({ palabra, rubros }) => {
    const consulta = Prisma.sql`plainto_tsquery('spanish', ${palabra})`;
    const seParece = parecidas && palabra.length >= LARGO_MINIMO;
    const nombre = Prisma.sql`SELECT x.id FROM activos x WHERE para_buscar(x.titulo) @@ ${consulta} ${seParece ? Prisma.sql`UNION ALL SELECT x.id FROM activos x WHERE ${palabra} <<% sin_acentos(x.titulo)` : Prisma.empty}`;
    const comercio = Prisma.sql`a.id IN (${nombre}) OR cf.rubro_id = ANY(${rubros}::text[])`;
    return {
      comercio: Prisma.sql`(${comercio})`,
      oferta: Prisma.sql`(p.busqueda @@ ${consulta} OR ${comercio} ${seParece ? Prisma.sql`OR p.id IN (SELECT y.id FROM productos y WHERE ${palabra} <<% sin_acentos(y.nombre))` : Prisma.empty})`,
    };
  });
  return { oferta: Prisma.join(cada.map((c) => c.oferta), ' AND '), comercio: Prisma.join(cada.map((c) => c.comercio), ' AND ') };
}

/** «<<%» usa los índices y mira este número. Va en la misma transacción que la consulta. */
export const CUANTO_SE_PARECE = Prisma.sql`SELECT set_config('pg_trgm.strict_word_similarity_threshold', ${String(SE_PARECE)}, true)`;
