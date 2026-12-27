// Dónde se muestra un comercio (ADR-027, Ley 25.326). Quien vende desde su casa
// no tiene que publicar dónde vive, y el punto lo pudo cargar otra persona. Sale
// solo si quien es titular comprobado dijo que tiene local a la calle; si no, el
// comercio se ubica en su lugar, también al buscar por recuadro: si no, achicando
// el recuadro se encontraría la puerta. Lo mismo con un lugar del que se muestra
// «solo la zona» (ADR-036): su punto no sale por ninguna lectura.
import { Prisma } from '@delocalsoy/db';

export interface FichaConPunto {
  titularidad: unknown;
  local_a_la_calle_por?: string | null;
}

interface ActivoConPunto {
  tipo: string;
  lat: number | null;
  lng: number | null;
  visibilidad: string;
  comercio_ficha?: FichaConPunto | null;
}

/** Lo que hay que traer de la ficha para decidir. */
export const FICHA_CON_PUNTO = { select: { titularidad: true, local_a_la_calle_por: true } } as const;

/** Vale solo para quien lo dijo: si la titularidad cambia de persona, hay que volver a decirlo. */
export function tieneLocalALaCalle(ficha: FichaConPunto | null | undefined): boolean {
  const titularidad = (ficha?.titularidad ?? {}) as { estado?: string; reclamado_por_hash?: string };
  return (
    titularidad.estado === 'verificada' &&
    typeof ficha?.local_a_la_calle_por === 'string' &&
    ficha.local_a_la_calle_por === titularidad.reclamado_por_hash
  );
}

/** Un «local» o «prestador» cargado sin ficha de comercio es el mismo caso, y nadie pudo autorizarlo. */
const esComercio = (a: ActivoConPunto) => a.tipo === 'local' || a.tipo === 'prestador' || Boolean(a.comercio_ficha);

export function puntoPublico(activo: ActivoConPunto): { lat: number | null; lng: number | null } {
  if (activo.visibilidad !== 'public') return { lat: null, lng: null };
  if (esComercio(activo) && !tieneLocalALaCalle(activo.comercio_ficha)) return { lat: null, lng: null };
  return { lat: activo.lat ?? null, lng: activo.lng ?? null };
}

/** La misma regla en SQL. Pide `activos a` y `comercio_ficha cf` (LEFT JOIN) en la consulta. */
export const PUNTO_A_LA_VISTA = Prisma.sql`(a.visibilidad = 'public' AND (
  (a.tipo NOT IN ('local', 'prestador') AND cf.activo_id IS NULL)
  OR COALESCE(cf.titularidad ->> 'estado' = 'verificada'
     AND cf.local_a_la_calle_por = cf.titularidad ->> 'reclamado_por_hash', false)))`;

/** Está en el recuadro por su punto, si se publica, o por el centro de su lugar. */
export function enElRecuadro([minLng, minLat, maxLng, maxLat]: number[]) {
  const recuadro = Prisma.sql`ST_MakeEnvelope(${minLng}, ${minLat}, ${maxLng}, ${maxLat}, 4326)`;
  return Prisma.sql`(
    (${PUNTO_A_LA_VISTA} AND ST_Intersects(a.geom, ${recuadro}))
    OR (NOT ${PUNTO_A_LA_VISTA} AND EXISTS (
      SELECT 1 FROM subnodos s
      WHERE s.key = a.subnodo_key AND ST_Intersects(ST_SetSRID(ST_MakePoint(s.lng, s.lat), 4326), ${recuadro}))))`;
}
