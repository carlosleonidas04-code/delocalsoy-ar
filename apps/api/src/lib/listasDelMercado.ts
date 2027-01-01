import { createHash } from 'node:crypto';
import { MERCADO, TODO_SAN_JUAN, type DondeEmpieza, type FiltrosDeComercios, type FiltrosDeOfertas } from '@delocalsoy/contracts';
import { Prisma, prisma } from '@delocalsoy/db';
import { redisCommand } from '@delocalsoy/redis';
import { type Busqueda, buscar, CUANTO_SE_PARECE } from './busqueda.js';
import type { Escalera } from './escalera.js';
import { RUBROS_HABILITADOS } from './mercadoApertura.js';
import { PUNTO_A_LA_VISTA } from './punto-publico.js';
import { COMO_SE_NOMBRAN, rubroDeArriba } from './rubros.js';

/**
 * En qué orden va cada cosa en el mercado y cuántas hay (5.10, §3). De una sola
 * lista, ya ordenada para todo San Juan, salen la portada, la vidriera y las
 * cantidades de cada escalón: por eso dan siempre lo mismo.
 *
 * Lo que no entra en la cuenta: ventas, visitas, sello, fotos, promoción ni
 * vidriera. Nadie paga para aparecer primero.
 */
export interface EnLista {
  /** La oferta o, en la guía, el comercio. */
  id: string;
  comercio: string;
  /** En qué escalón está: 0 es el más chico. */
  n: number;
}
export interface OfertaOrdenada extends EnLista {
  aca: boolean;
  /** En «Más cerca»: lo que hace falta para seguir. */
  metros?: number;
  sorteo?: string;
}
export interface ComercioOrdenado extends EnLista {
  rubro_id: string;
  ofertas: number;
  metros?: number;
  sorteo?: string;
}
export interface Lista<F> {
  filas: F[];
  /** No había nada con esas palabras: son las que se escriben parecido. */
  parecidas: boolean;
}
/** La ubicación de quien mira, ya redondeada. Se usa y se descarta. */
export interface Desde {
  lat: number;
  lng: number;
}

// ── El día y la memoria ──

const TRES_HORAS = 3 * 3_600_000;
const DIA = 86_400_000;
/** El día de San Juan. El sorteo cambia con él. */
export const hoyEnSanJuan = (ahora = Date.now()): string => new Date(ahora - TRES_HORAS).toISOString().slice(0, 10);

/** Hasta un minuto, y nunca pasa de la medianoche: una promoción vencida no sigue. */
const SEGUNDOS = Number(process.env.MERCADO_MEMORIA_SEG ?? 60);
const MAX_FILAS = 200_000;
interface Guardada {
  lista: Promise<Lista<EnLista>>;
  vence: number;
  filas: number;
}
const memoria = new Map<string, Guardada>();

export const venceEn = (ahora: number, segundos = SEGUNDOS): number => Math.min(ahora + segundos * 1000, Math.floor((ahora - TRES_HORAS) / DIA + 1) * DIA + TRES_HORAS);

function recordar<F extends EnLista>(clave: string, armar: () => Promise<Lista<F>>): Promise<Lista<F>> {
  const ahora = Date.now();
  const esta = memoria.get(clave);
  if (esta !== undefined && esta.vence > ahora) return esta.lista as Promise<Lista<F>>;
  const nueva: Guardada = { lista: armar(), vence: venceEn(ahora), filas: 0 };
  memoria.delete(clave);
  memoria.set(clave, nueva);
  nueva.lista.then(
    ({ filas }) => {
      nueva.filas = filas.length + 100;
      let total = 0;
      for (const g of memoria.values()) total += g.filas;
      for (const [k, g] of memoria) {
        if (g.vence > Date.now() && total <= MAX_FILAS) continue;
        memoria.delete(k);
        total -= g.filas;
      }
    },
    () => {
      if (memoria.get(clave) === nueva) memoria.delete(clave);
    },
  );
  return nueva.lista as Promise<Lista<F>>;
}

// ── Qué entra ──

const rubrosDe = (rubro: string): string[] =>
  rubro.includes('.') || rubroDeArriba(rubro) !== rubro ? [rubro] : COMO_SE_NOMBRAN.map((r) => r.codigo).filter((c) => rubroDeArriba(c) === rubro);

/** Las ofertas que ve cualquiera y que no terminaron. Los de ejemplo no cuentan como comercios. */
const OFERTAS = Prisma.sql`"ofertas_publicas" v
  JOIN productos p ON p.id = v.id
  JOIN activos a ON a.id = v.activo_id AND NOT a.is_synthetic
  JOIN comercio_ficha cf ON cf.activo_id = a.id`;
const A_LA_VISTA = Prisma.sql`NOT v.termino AND v.rubro_id = ANY(${RUBROS_HABILITADOS}::text[])`;

function losFiltros(f: FiltrosDeOfertas, departamento: string | null): Prisma.Sql[] {
  const y: Prisma.Sql[] = [];
  if (f.rubro !== undefined) y.push(Prisma.sql`cf.rubro_id = ANY(${rubrosDe(f.rubro)}::text[])`);
  if (f.tipo !== undefined) y.push(Prisma.sql`v.tipo = ${f.tipo}`);
  if (f.hoy_hay) y.push(Prisma.sql`v.hoy = 'disponible' AND NOT v.falta_para_empezar`);
  if (f.sin_cargo) y.push(Prisma.sql`v.sin_cargo`);
  if (f.promocion) y.push(Prisma.sql`v.promocion IS NOT NULL`);
  if (f.forma !== undefined) y.push(Prisma.sql`${f.forma} = ANY(v.formas)`);
  if (f.se_hace === 'san_juan') y.push(Prisma.sql`v.se_hace_en <> 'fuera'`);
  // Lo de «su lugar» y «su departamento» lleva la clave del lugar del comercio.
  if (f.se_hace === 'departamento') y.push(Prisma.sql`v.nodo_key = ${departamento} AND v.se_hace_en NOT IN ('fuera', 'san_juan')`);
  return y;
}

const escalonDe = (e: Escalera) =>
  Prisma.sql`COALESCE(l.n, CASE WHEN a.nodo_key = ${e.departamento} THEN ${e.escalones.length - 2}::int ELSE ${e.escalones.length - 1}::int END)`;
const LUGARES = (e: Escalera) => Prisma.sql`LEFT JOIN unnest(${e.lugares}::text[], ${e.en}::int[]) AS l(clave, n) ON l.clave = a.subnodo_key`;

/** Desde su punto, si se publica, o desde el centro de su lugar. */
const METROS = (d: Desde) => Prisma.sql`ST_DistanceSphere(
  CASE WHEN ${PUNTO_A_LA_VISTA} AND a.geom IS NOT NULL THEN a.geom ELSE ST_SetSRID(ST_MakePoint(COALESCE(s.lng, no.centro_lng), COALESCE(s.lat, no.centro_lat)), 4326) END,
  ST_SetSRID(ST_MakePoint(${d.lng}::float8, ${d.lat}::float8), 4326))`;
const CENTROS = Prisma.sql`LEFT JOIN subnodos s ON s.key = a.subnodo_key AND s.lat IS NOT NULL AND s.lng IS NOT NULL LEFT JOIN nodos no ON no.key = a.nodo_key`;

/** Igual para todos los que miran desde el mismo lugar, y distinto cada día. */
const sorteo = (dia: string, que: string, id: Prisma.Sql) => Prisma.sql`md5(${dia + '|' + que + '|'} || ${id}) COLLATE "C"`;

// ── Las listas ──

/** Por kilo, por docena… cada grupo con su título. */
export const UNIDADES_EN_ORDEN = ['kilo', 'docena', 'litro', 'unidad', 'porcion', 'metro', 'hora', 'trabajo'] as const;

async function conBusqueda<F>(q: string | undefined, consulta: (b: Busqueda | null) => Prisma.Sql): Promise<Lista<F>> {
  if (q === undefined) return { filas: (await prisma.$queryRaw(consulta(null))) as F[], parecidas: false };
  const filas = (await prisma.$queryRaw(consulta(await buscar(q, false)))) as F[];
  if (filas.length > 0) return { filas, parecidas: false };
  const [, otras] = (await prisma.$transaction([prisma.$queryRaw(CUANTO_SE_PARECE), prisma.$queryRaw(consulta(await buscar(q, true)))])) as [unknown, F[]];
  return { filas: otras, parecidas: otras.length > 0 };
}

const donde = (partes: Prisma.Sql[]) => Prisma.join(partes, ' AND ');

/**
 * Las ofertas, ordenadas. Una por comercio y vuelve a empezar: un comercio con 200 no
 * tapa a los demás. Por precio y por cercanía no hay vueltas, porque el orden es ese.
 */
export function lasOfertas(e: Escalera, f: FiltrosDeOfertas, orden: 'lugar' | 'nuevo' | 'precio', dia: string): Promise<Lista<OfertaOrdenada>> {
  const comercio = sorteo(dia, e.lugar ?? '', Prisma.sql`a.id`);
  const oferta = sorteo(dia, 'oferta', Prisma.sql`v.id`);
  const porComercio = (porQue: Prisma.Sql) => Prisma.sql`row_number() OVER (PARTITION BY a.id ORDER BY ${porQue})`;
  const comoVa = {
    lugar: Prisma.sql`${escalonDe(e)}, ${porComercio(Prisma.sql`v.hoy_confirmado DESC, ${oferta}`)}, v.hoy_confirmado DESC, ${comercio}, a.id`,
    nuevo: Prisma.sql`${porComercio(Prisma.sql`p.publicada_en DESC, v.id`)}, p.publicada_en DESC, ${comercio}, v.id`,
    precio: Prisma.sql`CASE WHEN v.sin_cargo THEN 0 WHEN v.precio_centavos IS NULL THEN 99 ELSE COALESCE(array_position(${[...UNIDADES_EN_ORDEN]}::text[], v.unidad), 50) END, v.precio_centavos, ${comercio}, v.id`,
  }[orden];
  return recordar(JSON.stringify(['ofertas', e.lugar, orden, dia, Object.entries(f).sort()]), () =>
    conBusqueda<OfertaOrdenada>(
      f.q,
      (b) => Prisma.sql`
        SELECT v.id, a.id AS comercio, ${escalonDe(e)} AS n, COALESCE(v.se_hace_en <> 'fuera', false) AS aca
          FROM ${OFERTAS} ${LUGARES(e)}
         WHERE ${donde([A_LA_VISTA, ...losFiltros(f, e.departamento), ...(b === null ? [] : [b.oferta])])}
         ORDER BY ${comoVa}`,
    ),
  );
}

/** Los de la guía, también los que no tienen ofertas. Con una búsqueda, los que se llaman así, son de ese rubro o lo ofrecen. */
export function losComercios(e: Escalera, f: FiltrosDeComercios, orden: 'lugar' | 'nuevo', dia: string): Promise<Lista<ComercioOrdenado>> {
  return recordar(JSON.stringify(['comercios', e.lugar, orden, dia, f.rubro, f.q]), () => leerComercios(e, f, orden === 'nuevo' ? Prisma.sql`a.created_at DESC, a.id` : Prisma.sql`${escalonDe(e)}, COALESCE(o.confirmada, false) DESC, ${sorteo(dia, e.lugar ?? '', Prisma.sql`a.id`)}, a.id`));
}
const leerComercios = (e: Escalera, f: FiltrosDeComercios, comoVa: Prisma.Sql, suma: Prisma.Sql = Prisma.empty, desde: Prisma.Sql = Prisma.empty) =>
  conBusqueda<ComercioOrdenado>(
    f.q,
    (b) => Prisma.sql`
      SELECT a.id, a.id AS comercio, ${escalonDe(e)} AS n, cf.rubro_id, COALESCE(o.cuantas, 0)::int AS ofertas ${suma}
        FROM activos a
        JOIN comercio_ficha cf ON cf.activo_id = a.id
        LEFT JOIN (SELECT v.activo_id, count(*) AS cuantas, bool_or(v.hoy_confirmado) AS confirmada FROM "ofertas_publicas" v WHERE ${A_LA_VISTA} GROUP BY v.activo_id) o ON o.activo_id = a.id
        ${desde} ${LUGARES(e)}
       WHERE a.estado = 'aprobado' AND a.visibilidad = 'public' AND NOT a.is_synthetic
         ${f.rubro === undefined ? Prisma.empty : Prisma.sql`AND ${donde(losFiltros({ rubro: f.rubro }, null))}`}
         ${b === null ? Prisma.empty : Prisma.sql`AND (${b.comercio} OR a.id IN (SELECT v.activo_id FROM ${OFERTAS} WHERE ${A_LA_VISTA} AND ${b.oferta}))`}
       ORDER BY ${comoVa}`,
  );

/**
 * «Más cerca». No pasa por la memoria ni por la foto: el orden solo ya diría dónde está
 * quien mira. Tampoco hace falta, porque no hay vueltas: cada cosa tiene su lugar fijo.
 */
export function lasDeCerca(e: Escalera, f: FiltrosDeOfertas, d: Desde, dia: string): Promise<Lista<OfertaOrdenada>> {
  return conBusqueda<OfertaOrdenada>(
    f.q,
    (b) => Prisma.sql`
      SELECT v.id, a.id AS comercio, ${escalonDe(e)} AS n, COALESCE(v.se_hace_en <> 'fuera', false) AS aca, ${METROS(d)} AS metros, ${sorteo(dia, 'cerca', Prisma.sql`a.id`)} AS sorteo
        FROM ${OFERTAS} ${CENTROS} ${LUGARES(e)}
       WHERE ${donde([A_LA_VISTA, ...losFiltros(f, e.departamento), ...(b === null ? [] : [b.oferta])])}
       ORDER BY metros, sorteo, v.id COLLATE "C"`,
  );
}
export const losDeCerca = (e: Escalera, f: FiltrosDeComercios, d: Desde, dia: string): Promise<Lista<ComercioOrdenado>> =>
  leerComercios(e, f, Prisma.sql`metros, sorteo`, Prisma.sql`, ${METROS(d)} AS metros, ${sorteo(dia, 'cerca', Prisma.sql`a.id`)} AS sorteo`, CENTROS);

/** La primera que va después de la marca, aunque esa ya no esté. */
export function despuesDe(filas: Array<OfertaOrdenada | ComercioOrdenado>, m: { metros: number; sorteo: string; id: string }): number {
  const i = filas.findIndex((x) => x.metros! > m.metros || (x.metros === m.metros && (x.sorteo! > m.sorteo || (x.sorteo === m.sorteo && x.id > m.id))));
  return i === -1 ? filas.length : i;
}

// ── Los escalones ──

/** En el más chico con 5 comercios o más que tengan algo a la vista. Se cuenta sin filtros, para que no salte al tocar uno. */
export function dondeEmpieza(e: Escalera, todos: ComercioOrdenado[]): DondeEmpieza {
  const cuantos = e.escalones.map((_, n) => todos.filter((c) => c.n <= n && c.ofertas > 0).length);
  const i = cuantos.findIndex((c) => c >= MERCADO.para_empezar);
  const en = i === -1 ? e.escalones.length - 1 : i;
  return { en: e.escalones[en].clave, no_alcanzan: e.escalones.slice(0, en).map((x) => x.clave) };
}

/** Hasta qué escalón se muestra. Si ahí no hay nada, sigue en el que sigue. */
export function hastaDonde(e: Escalera, pedido: string, filas: EnLista[]): { en: string; n: number; se_amplio: boolean } {
  const n = e.escalones.findIndex((x) => x.clave === pedido);
  const primero = filas.reduce((m, f) => Math.min(m, f.n), Infinity);
  const llega = primero === Infinity ? n : Math.max(n, primero);
  return { en: e.escalones[llega].clave, n: llega, se_amplio: llega !== n };
}

export const esEscalon = (e: Escalera, clave: string): boolean => e.escalones.some((x) => x.clave === clave);

// ── La foto: que nada salga dos veces ──

/**
 * Con vueltas, una oferta nueva corre a las demás del mismo comercio, y una que ya se
 * vio volvería a salir en otra página. Por eso la segunda página no se calcula de nuevo:
 * se guarda el orden de la primera, un rato. Son solo identificadores de lo publicado.
 */
const FOTO_SEG = 1800;
const claveDeFoto = (ver: string, id: string) => `mercado:foto:${ver}:${id}`;

/** Null: no se pudo guardar. La página siguiente se calcula de nuevo, con el mismo día. */
async function sacarFoto(ver: string, ids: string[]): Promise<string | null> {
  const orden = ids.join(' ');
  // El nombre sale de lo que dice: el mismo orden se guarda una sola vez, aunque se arme cada minuto.
  const id = createHash('sha256').update(orden).digest('hex').slice(0, 32);
  const clave = claveDeFoto(ver, id);
  try {
    if (Number(await redisCommand(['EXPIRE', clave, String(FOTO_SEG)])) !== 1) await redisCommand(['SET', clave, orden, 'EX', String(FOTO_SEG)]);
    return id;
  } catch {
    return null;
  }
}
export async function mirarFoto(ver: string, id: string): Promise<string[] | null> {
  const clave = claveDeFoto(ver, id);
  const ids = await redisCommand(['GET', clave]).catch(() => null);
  if (typeof ids !== 'string') return null;
  // Mientras se sigue mirando, no se vence.
  await redisCommand(['EXPIRE', clave, String(FOTO_SEG)]).catch(() => null);
  return ids.split(' ');
}

/** Una sola foto por lista y por escalón, aunque la miren muchos a la vez. */
const fotos = new WeakMap<object, Map<string, Promise<string | null>>>();
export function fotoDe(lista: object, ver: string, en: string, ids: () => string[]): Promise<string | null> {
  const suyas = fotos.get(lista) ?? new Map<string, Promise<string | null>>();
  fotos.set(lista, suyas);
  const clave = ver + '|' + en;
  const foto = suyas.get(clave) ?? sacarFoto(ver, ids());
  suyas.set(clave, foto);
  return foto;
}
