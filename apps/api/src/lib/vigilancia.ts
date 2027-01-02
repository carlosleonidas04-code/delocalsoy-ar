import { prisma } from '@delocalsoy/db';
import { pingRedis, redisCommand } from '@delocalsoy/redis';

/**
 * Qué está fallando (7.6). Da nombres, nunca cantidades ni mensajes: lo lee
 * cualquiera. Si falla algo de lo que depende lo demás, dice solo eso.
 */
const ESPERA_MS = 3_000;
const GUARDADO_MS = 10_000;
const MINUTO = 60_000;
const ATRASO_MS = 10 * MINUTO;
// El reconciliador reenvía lo de las últimas 24 horas. Lo de antes no se va a arreglar solo.
const VENTANA_MS = 24 * 60 * MINUTO;
const ERRORES = 5;
const ERRORES_MS = 10 * MINUTO;
/** La escribe `apps/worker/src/latido.ts` y vence a los 5 minutos. */
const CLAVE_LATIDO = 'vigilancia:worker';

// Cuándo fueron los últimos errores 500 de este proceso.
let errores: number[] = [];
export function anotarError(ahora = Date.now()): void {
  errores = [...errores, ahora].slice(-ERRORES);
}

function aTiempo<T>(promesa: Promise<T>): Promise<T> {
  let reloj: NodeJS.Timeout;
  const limite = new Promise<never>((_, no) => {
    reloj = setTimeout(() => no(new Error('no contestó a tiempo')), ESPERA_MS);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(reloj));
}

const baseAnda = (): Promise<boolean> => aTiempo(prisma.$queryRaw`SELECT 1`).then(() => true, () => false);

/** Si hay algo guardado hace más de diez minutos que el procesador todavía no tomó. */
async function hayAtraso(ahora: number): Promise<boolean> {
  const filas = await aTiempo<unknown[]>(prisma.$queryRaw`
    SELECT 1 FROM events_raw e
     WHERE e.ingested_at BETWEEN ${new Date(ahora - VENTANA_MS)} AND ${new Date(ahora - ATRASO_MS)}
       AND e.type NOT LIKE 'system.%'
       AND NOT EXISTS (SELECT 1 FROM event_projections p WHERE p.event_id = e.id)
     LIMIT 1`);
  return filas.length > 0;
}

async function mirar(ahora: number): Promise<string[]> {
  const [base, redis] = await Promise.all([baseAnda(), pingRedis()]);
  const caidas = [...(base ? [] : ['base']), ...(redis === 'ok' ? [] : ['redis'])];
  if (caidas.length > 0) {
    // Los errores de mientras tanto son por esto: no se vuelven a contar cuando vuelva.
    errores = [];
    return caidas;
  }
  let latido;
  try {
    latido = await redisCommand(['GET', CLAVE_LATIDO]);
  } catch {
    return ['redis'];
  }
  const fallas = typeof latido === 'string' ? (JSON.parse(latido) as string[]).map((tarea) => `tarea_${tarea}`) : ['procesador'];
  if (typeof latido === 'string' && (await hayAtraso(ahora))) fallas.push('atraso');
  if (errores.length === ERRORES && errores[0] > ahora - ERRORES_MS) fallas.push('errores');
  return fallas;
}

let guardado: { en: number; fallas: Promise<string[]> } | null = null;

/** Una sola consulta cada diez segundos, la pida quien la pida. */
export function mirarFallas(ahora = Date.now()): Promise<string[]> {
  if (guardado === null || ahora - guardado.en >= GUARDADO_MS) {
    // Si se cortó en el medio, la base dejó de contestar.
    guardado = { en: ahora, fallas: mirar(ahora).catch(() => ['base']) };
  }
  return guardado.fallas;
}
