import { Prisma, prisma } from '@delocalsoy/db';
import { cortar } from './marca.js';
import { RUBROS_HABILITADOS } from './mercadoApertura.js';
import { resolverRubro } from './rubros.js';

/**
 * Lo que cualquiera puede leer de una oferta de un comercio (5.8, §3). Sale de la
 * vista `ofertas_publicas`, que trae el precio por medida, hasta cuándo se ofrece y
 * si se puede pedir. Ninguna ruta vuelve a hacer esas cuentas.
 */
interface FilaPublica {
  vigencia_desde: Date | null;
  vigencia_hasta: Date | null;
  termina_en: Date | null;
  termino: boolean;
  falta_para_empezar: boolean;
  id: string;
  created_at: Date;
  activo_id: string;
  comercio: string;
  nodo_key: string;
  subnodo_key: string | null;
  rubro_id: string;
  [campo: string]: unknown;
}

/** Un rubro que espera está en la guía, sin ofertas (D-MA-37). */
export const EN_RUBRO_ABIERTO = Prisma.sql`"rubro_id" = ANY(${RUBROS_HABILITADOS}::text[])`;

const dia = (d: Date | null): string | null => d?.toISOString().slice(0, 10) ?? null;

function ofertaPublica({ comercio, nodo_key, subnodo_key, rubro_id, termino, falta_para_empezar, ...p }: FilaPublica) {
  return {
    ...p,
    vigencia_desde: dia(p.vigencia_desde),
    vigencia_hasta: dia(p.vigencia_hasta),
    estado_vigencia: termino ? 'vencida' : falta_para_empezar ? 'programada' : p.vigencia_desde === null && p.termina_en === null ? 'sin_vigencia' : 'vigente',
    comercio: { id: p.activo_id, titulo: comercio, nodo_key, subnodo_key, rubro: resolverRubro(rubro_id) },
  };
}

const leer = async (donde: Prisma.Sql, limite: Prisma.Sql = Prisma.empty) =>
  ((await prisma.$queryRaw`SELECT * FROM "ofertas_publicas" WHERE ${EN_RUBRO_ABIERTO} AND ${donde} ORDER BY "created_at" DESC, "id" ${limite}`) as FilaPublica[]).map(ofertaPublica);

export interface FiltroDeOfertas {
  nodo?: string;
  subnodo?: string;
  rubro?: string;
  precio_max?: number;
  q?: string;
  /** Después de esta. */
  desde?: { en: Date; id: string };
}

/** Las que siguen en pie: lo que terminó se lee solo por su enlace. */
export async function ofertasALaVista(f: FiltroDeOfertas) {
  const donde = [Prisma.sql`NOT "termino"`];
  if (f.nodo !== undefined) donde.push(Prisma.sql`"nodo_key" = ${f.nodo}`);
  if (f.subnodo !== undefined) donde.push(Prisma.sql`"subnodo_key" = ${f.subnodo}`);
  if (f.rubro !== undefined) donde.push(Prisma.sql`"rubro_id" = ${f.rubro}`);
  if (f.precio_max !== undefined) donde.push(Prisma.sql`"precio_centavos" <= ${f.precio_max}`);
  if (f.q !== undefined) donde.push(Prisma.sql`strpos(sin_acentos("nombre"), sin_acentos(${f.q})) > 0`);
  if (f.desde !== undefined) donde.push(Prisma.sql`("created_at" < ${f.desde.en} OR ("created_at" = ${f.desde.en} AND "id" > ${f.desde.id}))`);
  return cortar(await leer(Prisma.join(donde, ' AND '), Prisma.sql`LIMIT 101`), 100, (o) => ({ en: o.created_at, id: o.id }));
}

export const ofertasDelComercio = (activoId: string) => leer(Prisma.sql`"activo_id" = ${activoId} AND NOT "termino"`);

export const ofertaPorId = async (id: string) => (await leer(Prisma.sql`"id" = ${id}`))[0] ?? null;
