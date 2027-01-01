import type { ComercioEnLista, Distancia, OfertaEnLista } from '@delocalsoy/contracts';
import { Prisma, prisma } from '@delocalsoy/db';
import type { Desde } from './listasDelMercado.js';
import { EN_RUBRO_ABIERTO } from './ofertasPublicas.js';
import { tieneLocalALaCalle } from './punto-publico.js';
import { resolverRubro } from './rubros.js';

/**
 * Lo que se lee de cada cosa en una lista del mercado (5.10): campos contados, sin
 * CUIT, sin teléfono y sin el punto en el mapa. Se lee en el momento, así lo que se
 * retiró o se ocultó no sale aunque el orden sea de hace un rato.
 */

/** Cuadras hasta 10, y después kilómetros enteros. */
export const enPalabras = (metros: number): Distancia => {
  const cuadras = Math.max(1, Math.round(metros / 100));
  return cuadras <= 10 ? { cuadras } : { km: Math.max(1, Math.round(metros / 1000)) };
};

interface FilaDeComercio {
  id: string;
  titulo: string;
  nodo_key: string;
  departamento: string | null;
  subnodo_key: string | null;
  lugar: string | null;
  rubro_id: string;
  habilitacion: { estado?: string } | null;
  titularidad: { estado?: string } | null;
  local_a_la_calle_por: string | null;
  ofertas: number;
  metros: number | null;
}
const quien = (c: FilaDeComercio) => ({
  id: c.id,
  titulo: c.titulo,
  nodo_key: c.nodo_key,
  departamento: c.departamento ?? c.nodo_key,
  subnodo_key: c.subnodo_key,
  lugar: c.lugar,
  rubro: resolverRubro(c.rubro_id),
});
/** La distancia se dice solo desde un local a la calle: con tres se llegaría a la puerta de una casa. */
const aCuanto = (c: FilaDeComercio): Distancia | null => (tieneLocalALaCalle(c) && c.metros !== null ? enPalabras(c.metros) : null);

async function losDatos(ids: string[], desde: Desde | null): Promise<Map<string, FilaDeComercio>> {
  const metros = desde === null ? Prisma.sql`NULL::float8` : Prisma.sql`ST_DistanceSphere(a.geom, ST_SetSRID(ST_MakePoint(${desde.lng}::float8, ${desde.lat}::float8), 4326))`;
  const filas = (await prisma.$queryRaw`
    SELECT a.id, a.titulo, a.nodo_key, n.nombre AS departamento, a.subnodo_key, s.label AS lugar, cf.rubro_id, cf.habilitacion, cf.titularidad, cf.local_a_la_calle_por, ${metros} AS metros,
           (SELECT count(*)::int FROM "ofertas_publicas" v WHERE v.activo_id = a.id AND NOT v.termino AND ${EN_RUBRO_ABIERTO}) AS ofertas
      FROM activos a
      JOIN comercio_ficha cf ON cf.activo_id = a.id
      LEFT JOIN nodos n ON n.key = a.nodo_key
      LEFT JOIN subnodos s ON s.key = a.subnodo_key
     WHERE a.id = ANY(${ids}::text[]) AND a.estado = 'aprobado' AND a.visibilidad = 'public' AND NOT a.is_synthetic`) as FilaDeComercio[];
  return new Map(filas.map((f) => [f.id, f]));
}

/** En el orden en que se piden. El que ya no se ve, no sale. */
export async function tarjetasDeComercios(ids: string[], desde: Desde | null = null): Promise<ComercioEnLista[]> {
  const datos = await losDatos(ids, desde);
  return ids.flatMap((id) => {
    const c = datos.get(id);
    if (c === undefined) return [];
    return [
      {
        ...quien(c),
        ofertas: c.ofertas,
        comprobado: c.titularidad?.estado === 'verificada',
        habilitacion: c.habilitacion?.estado ?? 'sin_dato',
        local_a_la_calle: tieneLocalALaCalle(c),
        ...(desde === null ? {} : { distancia: aCuanto(c) }),
      },
    ];
  });
}

export async function tarjetasDeOfertas(ids: string[], desde: Desde | null = null): Promise<OfertaEnLista[]> {
  const ofertas = (await prisma.$queryRaw`
    SELECT "id", "activo_id", "nombre", "tipo", "precio_centavos", "precio_sin_impuestos_centavos", "precio_antes_centavos", "precio_por_medida_centavos", "precio_por_medida",
           "unidad", "contenido_cantidad", "contenido_medida", "sin_cargo", "promocion", "hoy", "hoy_confirmado", "se_hace_en", "formas", "falta_para_empezar", "se_puede_pedir"
      FROM "ofertas_publicas" WHERE "id" = ANY(${ids}::text[]) AND NOT "termino" AND ${EN_RUBRO_ABIERTO}`) as Array<Omit<OfertaEnLista, 'comercio'> & { activo_id: string }>;
  const datos = await losDatos([...new Set(ofertas.map((o) => o.activo_id))], desde);
  const porId = new Map(ofertas.map((o) => [o.id, o]));
  return ids.flatMap((id) => {
    const o = porId.get(id);
    const c = o === undefined ? undefined : datos.get(o.activo_id);
    if (o === undefined || c === undefined) return [];
    const { activo_id: _suyo, ...publica } = o;
    return [{ ...publica, comercio: quien(c), ...(desde === null ? {} : { distancia: aCuanto(c) }) }];
  });
}
