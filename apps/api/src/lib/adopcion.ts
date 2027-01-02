import { Prisma } from '@delocalsoy/db';
import { K_ANON_MINIMO } from './kanon.js';
import { ZONA } from './territorio.js';

/**
 * Las cinco medidas del piloto (9.4), contadas con totales de la plataforma:
 * nada por persona, por lugar ni comparado. Los días y las semanas son los de
 * San Juan: a las 21 ya sería mañana con la hora del servidor.
 */
export type Cuenta = number | 'menos_de_5';
export interface Medida {
  hoy: Cuenta | null;
  total: Cuenta | null;
  serie: { semana: number; valor: Cuenta }[];
}
export interface PanelDeAdopcion {
  inicio: string | null;
  semanas: number;
  medidas: Record<'cuentas' | 'reportes' | 'corroboradores' | 'avanzaron' | 'resueltos', Medida>;
}
type Base = Pick<Prisma.TransactionClient, '$queryRaw'>;

/** El día de San Juan de una hora guardada en UTC. */
const dia = (columna: Prisma.Sql): Prisma.Sql => Prisma.sql`((${columna} AT TIME ZONE 'UTC') AT TIME ZONE ${ZONA})::date`;

/** La primera vez que un reporte real llegó a uno de estos estados. */
const llegaronA = (...estados: string[]): Prisma.Sql => Prisma.sql`
  SELECT r.id AS clave, ${dia(Prisma.sql`min(e.occurred_at)`)} AS dia
    FROM events_raw e JOIN reportes r ON r.id = e.payload->>'reporte_id'
   WHERE e.type = 'reporte.estado_cambiado' AND e.payload->>'estado_nuevo' IN (${Prisma.join(estados)}) AND NOT r.is_synthetic
   GROUP BY r.id`;

/**
 * Las respuestas a un reporte se ven con su fecha: un «1» diría que todas son de
 * la misma persona. De 1 a 4 personas no sale el número (ADR-069).
 */
const sinIdentificar = (n: Cuenta | null): Cuenta | null => (typeof n === 'number' && n > 0 && n < K_ANON_MINIMO ? 'menos_de_5' : n);
const sinIdentificarA = (m: Medida): Medida => ({
  hoy: sinIdentificar(m.hoy),
  total: sinIdentificar(m.total),
  serie: m.serie.map((s) => ({ semana: s.semana, valor: sinIdentificar(s.valor) as Cuenta })),
});

export async function medirAdopcion(base: Base, ahora = new Date()): Promise<PanelDeAdopcion> {
  const hoy = ahora.toLocaleDateString('en-CA', { timeZone: ZONA });
  // La serie arranca el primer día con un reporte real (DH, 1-ene-2027).
  const [{ inicio }] = (await base.$queryRaw`
    SELECT min(${dia(Prisma.sql`created_at`)})::text AS inicio FROM reportes WHERE NOT is_synthetic`) as [{ inicio: string | null }];
  const semanas = inicio === null ? 0 : Math.floor((Date.parse(hoy) - Date.parse(inicio)) / (7 * 86_400_000)) + 1;

  /** `hechos` da una fila por cosa contada, con su clave y su día. */
  const medir = async (hechos: Prisma.Sql, acumulada = false): Promise<Medida> => {
    // Sin dato no es cero (R15).
    if (inicio === null) return { hoy: null, total: null, serie: [] };
    const [[cuenta], serie] = (await Promise.all([
      base.$queryRaw`
        SELECT count(DISTINCT clave)::int AS total, count(DISTINCT clave) FILTER (WHERE dia = ${hoy}::date)::int AS hoy
          FROM (${hechos}) h`,
      base.$queryRaw`
        SELECT s.semana::int AS semana, count(DISTINCT h.clave)::int AS valor
          FROM generate_series(1, ${semanas}::int) AS s(semana)
          LEFT JOIN (${hechos}) h
            ON h.dia < ${inicio}::date + s.semana::int * 7
           AND (${acumulada} OR h.dia >= ${inicio}::date + (s.semana::int - 1) * 7)
         GROUP BY s.semana ORDER BY s.semana`,
    ])) as [[{ total: number; hoy: number }], Medida['serie']];
    return { ...cuenta, serie };
  };

  const [cuentas, reportes, corroboradores, avanzaron, resueltos] = await Promise.all([
    medir(Prisma.sql`SELECT id AS clave, ${dia(Prisma.sql`created_at`)} AS dia FROM usuarios`, true),
    medir(Prisma.sql`SELECT id AS clave, ${dia(Prisma.sql`created_at`)} AS dia FROM reportes WHERE NOT is_synthetic`),
    // Solo se responde sobre reportes reales (lib/confirmaciones.ts).
    medir(Prisma.sql`SELECT confirmante_hash AS clave, ${dia(Prisma.sql`creado_en`)} AS dia FROM confirmaciones WHERE objeto_tipo = 'reporte'`),
    medir(llegaronA('evaluating', 'in_progress', 'resolved')),
    medir(llegaronA('resolved')),
  ]);
  return { inicio, semanas, medidas: { cuentas, reportes, corroboradores: sinIdentificarA(corroboradores), avanzaron, resueltos } };
}
