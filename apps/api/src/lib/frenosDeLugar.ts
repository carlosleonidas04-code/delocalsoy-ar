import type { AlcanceDeLugar, CuandoSeMira, PorQueSeFrenaUnLugar } from '@delocalsoy/contracts';
import type { Tx } from '../nucleo/index.js';
import { lugarAbierto } from './mercadoApertura.js';

/**
 * El freno de los pedidos de un lugar (5.13, parte C). Corta los pedidos nuevos
 * de todos los comercios de ese lugar y de lo que tiene adentro. La vidriera,
 * publicar y los pedidos aceptados siguen. No se saca solo.
 */

type Lector = Pick<Tx, '$queryRaw'>;

export interface FrenoDeLugar {
  id: string;
  alcance: AlcanceDeLugar;
  clave: string;
  nombre: string;
  causa: PorQueSeFrenaUnLugar;
  motivo: string | null;
  puesto_en: Date;
  revisar_en: Date;
  sacado_en: Date | null;
}

/** Lo que lee cualquiera: el lugar, por qué, desde cuándo y cuándo se mira. Sin quién lo puso. */
export const loQueSeLee = (f: FrenoDeLugar) => ({
  alcance: f.alcance,
  clave: f.clave,
  lugar: f.nombre,
  causa: f.causa,
  motivo: f.motivo,
  desde: f.puesto_en,
  revisar_en: f.revisar_en,
});

/** Los puestos que alcanzan a un lugar: el suyo, el de los que lo contienen, el del departamento y el general. */
export const frenosQueLeTocan = (base: Lector, nodo: string, subnodo: string | null): Promise<FrenoDeLugar[]> =>
  base.$queryRaw<FrenoDeLugar[]>`
    WITH RECURSIVE arriba AS (
      SELECT key, parent_key FROM subnodos WHERE key = ${subnodo}
      UNION
      SELECT s.key, s.parent_key FROM subnodos s JOIN arriba a ON s.key = a.parent_key
    )
    SELECT f.id, f.alcance, f.clave, f.causa, f.motivo, f.puesto_en, f.revisar_en, f.sacado_en, COALESCE(s.label, n.nombre, '') AS nombre
      FROM frenos_pedidos f
      LEFT JOIN subnodos s ON f.alcance = 'lugar' AND s.key = f.clave
      LEFT JOIN nodos n ON f.alcance = 'departamento' AND n.key = f.clave
     WHERE f.sacado_en IS NULL
       AND (f.alcance = 'todo' OR (f.alcance = 'departamento' AND f.clave = ${nodo})
            OR (f.alcance = 'lugar' AND f.clave IN (SELECT key FROM arriba)))
     ORDER BY f.puesto_en, f.id`;

/** Todos los puestos y los que se sacaron en los últimos 90 días. */
export const losFrenos = (base: Lector): Promise<FrenoDeLugar[]> =>
  base.$queryRaw<FrenoDeLugar[]>`
    SELECT f.id, f.alcance, f.clave, f.causa, f.motivo, f.puesto_en, f.revisar_en, f.sacado_en, COALESCE(s.label, n.nombre, '') AS nombre
      FROM frenos_pedidos f
      LEFT JOIN subnodos s ON f.alcance = 'lugar' AND s.key = f.clave
      LEFT JOIN nodos n ON f.alcance = 'departamento' AND n.key = f.clave
     WHERE f.alcance <> 'comercio' AND (f.sacado_en IS NULL OR f.sacado_en > ${new Date(Date.now() - 90 * 86_400_000)})
     ORDER BY f.sacado_en DESC NULLS FIRST, f.revisar_en, f.id
     LIMIT 200`;

/** Los puestos adentro de un lugar, de un departamento o, si son todos, en cualquier lado. Sin el que se mira. */
const frenosDeAdentro = (base: Lector, { id, alcance, clave }: Donde & { id: string }): Promise<FrenoDeLugar[]> =>
  base.$queryRaw<FrenoDeLugar[]>`
    WITH RECURSIVE adentro AS (
      SELECT key FROM subnodos WHERE ${alcance} = 'lugar' AND key = ${clave}
      UNION
      SELECT s.key FROM subnodos s JOIN adentro a ON s.parent_key = a.key
    )
    SELECT f.id, f.alcance, f.clave, f.causa, f.motivo, f.puesto_en, f.revisar_en, f.sacado_en, COALESCE(s.label, n.nombre, '') AS nombre
      FROM frenos_pedidos f
      LEFT JOIN subnodos s ON f.alcance = 'lugar' AND s.key = f.clave
      LEFT JOIN nodos n ON f.alcance = 'departamento' AND n.key = f.clave
     WHERE f.sacado_en IS NULL AND f.alcance <> 'comercio' AND f.id <> ${id}
       AND (${alcance} = 'todo' OR (f.alcance = 'lugar' AND ((${alcance} = 'departamento' AND s.nodo_key = ${clave}) OR f.clave IN (SELECT key FROM adentro))))
     ORDER BY nombre, f.id`;

/**
 * Lo que sigue frenado al sacar uno: los que alcanzan a todo ese lugar, y los
 * de una parte de adentro. Sin esto se diría que ya entran pedidos donde no.
 */
export async function losQueSiguen(tx: Tx, freno: Donde & { id: string }): Promise<{ encima: FrenoDeLugar[]; adentro: FrenoDeLugar[] }> {
  const adentro = await frenosDeAdentro(tx, freno);
  if (freno.alcance === 'todo') return { encima: [], adentro };
  const nodo =
    freno.alcance === 'departamento'
      ? freno.clave
      : ((await tx.subnodos.findUniqueOrThrow({ where: { key: freno.clave }, select: { nodo_key: true } })) as { nodo_key: string }).nodo_key;
  const encima = await frenosQueLeTocan(tx, nodo, freno.alcance === 'lugar' ? freno.clave : null);
  return { encima: encima.filter((f) => f.id !== freno.id), adentro };
}

export interface QuienVendeAhi {
  activo_id: string;
  usuario_id: string;
}
export type Donde = Pick<FrenoDeLugar, 'alcance' | 'clave'>;

/** Los comercios con titular comprobado que ya pueden recibir pedidos ahí: con el lugar sin abrir, ninguno. */
export async function quienesVendenEn(base: Lector, { alcance, clave }: Donde): Promise<QuienVendeAhi[]> {
  const filas = await base.$queryRaw<Array<QuienVendeAhi & { nodo_key: string }>>`
    WITH RECURSIVE adentro AS (
      SELECT key FROM subnodos WHERE ${alcance} = 'lugar' AND key = ${clave}
      UNION
      SELECT s.key FROM subnodos s JOIN adentro a ON s.parent_key = a.key
    )
    SELECT a.id AS activo_id, t.usuario_id, a.nodo_key
      FROM comercio_titulares t JOIN activos a ON a.id = t.activo_id
     WHERE t.estado = 'comprobado' AND t.usuario_id IS NOT NULL AND a.estado = 'aprobado' AND a.visibilidad = 'public'
       AND (${alcance} = 'todo' OR (${alcance} = 'departamento' AND a.nodo_key = ${clave}) OR a.subnodo_key IN (SELECT key FROM adentro))
     ORDER BY a.id`;
  return filas.filter((f) => lugarAbierto(f.nodo_key)).map(({ activo_id, usuario_id }) => ({ activo_id, usuario_id }));
}

/**
 * Avisa a los comercios a los que este freno les cambia algo: si otro ya los
 * alcanza, no les cambia nada. Devuelve a cuántos comercios.
 */
export async function avisarEnElLugar(tx: Tx, freno: Donde & { id: string }, clase: 'lugar_frenado' | 'lugar_sin_freno'): Promise<number> {
  const otros = (await tx.frenos_pedidos.findMany({
    where: { alcance: { not: 'comercio' }, sacado_en: null, id: { not: freno.id } },
    select: { alcance: true, clave: true },
  })) as Donde[];
  const ya = new Set<string>();
  for (const otro of otros) for (const c of await quienesVendenEn(tx, otro)) ya.add(c.activo_id);
  const comercios = (await quienesVendenEn(tx, freno)).filter((c) => !ya.has(c.activo_id));
  if (comercios.length === 0) return 0;
  // Quien está borrando su cuenta termina primero, y ya no se le avisa.
  const vivas = await tx.$queryRaw<Array<{ id: string }>>`
    SELECT id FROM usuarios WHERE id = ANY(${comercios.map((c) => c.usuario_id)}) ORDER BY id FOR KEY SHARE`;
  const siguen = new Set(vivas.map((v) => v.id));
  await tx.avisos_propios.createMany({
    data: comercios
      .filter((c) => siguen.has(c.usuario_id))
      .map((c) => ({ usuario_id: c.usuario_id, clase, objeto_tipo: 'comercio', objeto_id: c.activo_id, hecho: freno.id })),
    skipDuplicates: true,
  });
  return comercios.length;
}

const HORA = 3_600_000;
/** «Mañana a las 8» es la hora de San Juan, que no cambia en el año: las 11 UTC. */
export function cuandoSeMira(cuando: CuandoSeMira, ahora = new Date()): Date {
  if (cuando !== 'manana') return new Date(ahora.getTime() + (cuando === 'una_hora' ? 1 : 4) * HORA);
  const alla = new Date(ahora.getTime() - 3 * HORA);
  return new Date(Date.UTC(alla.getUTCFullYear(), alla.getUTCMonth(), alla.getUTCDate() + 1, 11));
}
