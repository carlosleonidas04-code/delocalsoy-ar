import { prisma } from '@delocalsoy/db';
import { aQuienesBloqueo } from './bloqueos.js';

/** Los mensajes que puede leer el titular. Los cuentan igual la bandeja y el resumen. */

// Vacío honesto (null ≠ 0, R15). take 100 = recorte honesto declarado (MK-0 §2.5).
// Los que se le escribieron al titular anterior no pasan al nuevo (D-MA-32).
export const mensajesDe = async (comercioId: string) => {
  const ficha = await prisma.comercio_ficha.findUnique({ where: { activo_id: comercioId }, select: { mensajes_desde: true } });
  const filas = (await prisma.comercio_relay.findMany({
    where: { comercio_id: comercioId, ...(ficha?.mensajes_desde ? { created_at: { gt: ficha.mensajes_desde } } : {}) },
    orderBy: { created_at: 'asc' },
    take: 100,
    select: { id: true, mensaje: true, creado_por_hash: true, created_at: true },
  })) as Array<{ id: string; mensaje: string; creado_por_hash: string; created_at: Date }>;
  const bloqueados = await aQuienesBloqueo(prisma, comercioId);
  // Quién escribió no sale, ni con seudónimo (5.13, §11).
  return filas.map(({ creado_por_hash, ...m }) => ({ ...m, bloqueada: bloqueados.has(creado_por_hash) }));
};
