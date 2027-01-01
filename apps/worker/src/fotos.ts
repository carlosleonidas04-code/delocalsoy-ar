import { prisma } from '@delocalsoy/db';
import { elDeposito, fotoDe, MEDIDAS, nombreDe, type Deposito } from '@delocalsoy/fotos';

/**
 * Las fotos que se van (5.9, §5): las sueltas a las 24 horas, las que se sacaron
 * y las que se quedaron sin su oferta, su comercio o su mural. Primero se borran los
 * archivos y recién después la fila: si el depósito no contesta, prueba de nuevo.
 */
const POR_VEZ = 500;
const UN_DIA_MS = 86_400_000;

export interface FotosBorradas {
  borradas: number;
  pendientes: number;
}

export async function borrarFotos(ahora = new Date(), deposito: Deposito | null = elDeposito()): Promise<FotosBorradas> {
  const seVan = {
    OR: [{ borrar_en: { lte: ahora } }, { uso: 'oferta', activo_id: null }, { estado: { in: ['puesta', 'oculta'] }, uso: 'oferta', producto_id: null },
      { estado: { not: 'suelta' }, uso: 'mural', mural_id: null }, { estado: { not: 'suelta' }, uso: 'prueba_mural', reclamo_id: null }],
  };
  const fotos = (await prisma.fotos.findMany({ where: seVan, select: { id: true }, orderBy: { borrar_en: 'asc' }, take: POR_VEZ })) as Array<{ id: string }>;
  if (fotos.length === 0) return { borradas: 0, pendientes: 0 };
  if (deposito === null) return { borradas: 0, pendientes: fotos.length };
  let borradas = 0;
  let pendientes = 0;
  for (const { id } of fotos) {
    // Si mientras tanto la pusieron en una oferta, ya no se va. Desde acá, nadie la ve ni la usa.
    const { count } = await prisma.fotos.updateMany({ where: { id, ...seVan }, data: { estado: 'borrada', borrar_en: ahora } });
    if (count === 0) continue;
    try {
      for (const medida of MEDIDAS) await deposito.borrar(nombreDe(id, medida));
    } catch {
      pendientes += 1;
      continue;
    }
    await prisma.fotos.deleteMany({ where: { id, estado: 'borrada' } });
    borradas += 1;
  }
  return { borradas, pendientes };
}

/** Archivos sin fila y filas sin archivo. Dice cuántos, no cuáles. Los de menos de un día pueden estar a medio subir. */
export async function compararFotos(ahora = new Date(), deposito: Deposito | null = elDeposito()): Promise<{ sobran: number; faltan: number } | null> {
  if (deposito === null) return null;
  const archivos = await deposito.listar();
  const filas = (await prisma.fotos.findMany({ select: { id: true, estado: true, creada_en: true } })) as Array<{ id: string; estado: string; creada_en: Date }>;
  const vieja = (desde: Date): boolean => desde.getTime() < ahora.getTime() - UN_DIA_MS;
  const conFila = new Set(filas.map((f) => f.id));
  const guardados = new Set(archivos.map((a) => a.nombre));
  return {
    sobran: archivos.filter((a) => vieja(a.desde) && !conFila.has(fotoDe(a.nombre)!)).length,
    faltan: filas.filter((f) => f.estado !== 'borrada' && vieja(f.creada_en)).flatMap((f) => MEDIDAS.map((m) => nombreDe(f.id, m))).filter((n) => !guardados.has(n)).length,
  };
}
