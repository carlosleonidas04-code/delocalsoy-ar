// WP-1.1 (Ola 1 — núcleo). Especificación: docs/rediseno/ESPECIFICACION_OLA1_NUCLEO.md §2.2.
// Ninguna ruta importa nucleo/ en este paquete (regla 1): el módulo se
// acredita con sus pruebas; la migración llega por WP-1.2/WP-1.3.
import { prisma, Prisma } from '@delocalsoy/db';
import { xaddEventReference } from '@delocalsoy/redis';
import { detectaPII } from '../lib/anti-pii.js';
import { hashSello } from './hash.js';

export type Tx = Prisma.TransactionClient;

export interface Sello {
  tipo: string;
  payload: Record<string, unknown>;
  /** Solo si la ruta ya usa un hash propio (de contenido, sin fecha); por defecto, hashSello(). */
  hash?: string;
  /** Por defecto, new Date(). */
  ocurrido?: Date;
}

export type Registro<T> =
  | { estado: 'creado'; fila: T; eventoId: string }
  | { estado: 'duplicado' };

function esP2002(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 'P2002'
  );
}

// PII en modo aviso (regla 3 del paquete): no bloquea y NUNCA escribe el
// payload en la salida — solo el tipo de sello y la categoría detectada
// (patrón de lib/acreditar.ts y del contrato de lib/anti-pii.ts: el valor
// sospechoso no se repite en stdout ni en la respuesta). El paso al modo
// bloqueo es una decisión aparte de la DH (§2.2).
function avisoPII(sello: Sello): void {
  const categoria = detectaPII(JSON.stringify(sello.payload));
  if (categoria !== null) {
    console.warn(`[nucleo] aviso PII (${categoria}) en el sello ${sello.tipo}; el payload no se registra`);
  }
}

/**
 * Dos sellos con el mismo contenido y en el mismo milisegundo tienen la misma huella: el
 * segundo no se guardaba, y con él lo que la persona hizo. Pasa con los que solo cuentan.
 * El segundo toma el milisegundo que sigue. Con huella o fecha propias no se toca: ahí
 * repetirla quiere decir que es el mismo hecho.
 */
async function huellaLibre(tx: Tx, sello: Sello): Promise<{ hash: string; ocurrido: Date }> {
  const ocurrido = sello.ocurrido ?? new Date();
  if (sello.hash !== undefined) return { hash: sello.hash, ocurrido };
  for (;;) {
    const hash = hashSello(sello.tipo, ocurrido, sello.payload);
    if (sello.ocurrido !== undefined) return { hash, ocurrido };
    // Si no la puede tomar, la está guardando otro pedido que todavía no terminó.
    const [{ libre }] = await tx.$queryRaw<Array<{ libre: boolean }>>`SELECT pg_try_advisory_xact_lock(hashtextextended(${'sello:' + hash}, 0)) AS libre`;
    if (libre && (await tx.events_raw.count({ where: { hash } })) === 0) return { hash, ocurrido };
    ocurrido.setTime(ocurrido.getTime() + 1);
  }
}

export async function registrar<T>(o: {
  escribir: (tx: Tx) => Promise<T>;
  sello: (fila: T) => Sello;
}): Promise<Registro<T>> {
  let resultado: {
    fila: T;
    evento: { id: string; type: string; hash: string; occurred_at: Date };
  };
  try {
    // El `prisma` exportado por @delocalsoy/db es un proxy (fix #949) tipado
    // `any`: sin la anotación, `tx` queda implícitamente `any` y el tsc
    // estricto del build lo rechaza. La anotación también activa el chequeo
    // real del sello contra el esquema generado (payload: InputJsonObject).
    resultado = await prisma.$transaction(
      async (tx: Tx) => {
        const fila = await o.escribir(tx);
        const sello = o.sello(fila);
        avisoPII(sello);
        const { hash, ocurrido } = await huellaLibre(tx, sello);
        const evento = await tx.events_raw.create({
          data: {
            type: sello.tipo,
            payload: sello.payload as Prisma.InputJsonObject,
            hash,
            occurred_at: ocurrido,
          },
        });
        return { fila, evento };
      },
      { timeout: 10_000 },
    );
  } catch (err) {
    // P2002 (único violado) en la tabla del dominio o en events_raw.hash:
    // duplicado, sin nada escrito (la transacción se deshace sola; hoy esa
    // limpieza la hace cada ruta a mano con acreditarORevertir y variantes).
    if (esP2002(err)) return { estado: 'duplicado' };
    throw err;
  }
  // Después del commit, fuera de la transacción (§2.2.4): publicación al
  // stream, fail-open (ADR-032) — si Redis no está, la respuesta sale igual.
  try {
    await xaddEventReference('events:raw', {
      event_id: resultado.evento.id,
      type: resultado.evento.type,
      hash: resultado.evento.hash,
      occurred_at: resultado.evento.occurred_at.toISOString(),
    });
  } catch (err) {
    console.error(
      '[nucleo] publicación al stream falló (fail-open, el reconciliador repone — AUD-08):',
      err instanceof Error ? err.message : String(err),
    );
  }
  return { estado: 'creado', fila: resultado.fila, eventoId: resultado.evento.id };
}
