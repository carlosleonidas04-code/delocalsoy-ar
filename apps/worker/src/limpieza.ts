import { prisma } from '@delocalsoy/db';

/**
 * Borrado diario (D-MA-23): los datos de quien reclamó o fue titular de un
 * comercio, cuando vence su plazo, y el registro de quién miró un dato, al año.
 * Se puede repetir sin efecto. Dice cuántos borró, nunca cuáles.
 */
const UN_ANIO_MS = 365 * 86_400_000;

export interface Limpieza {
  titulares: number;
  accesos: number;
}

export async function limpiarVencidos(ahora = new Date()): Promise<Limpieza> {
  const [titulares, , accesos] = await prisma.$transaction([
    prisma.comercio_titulares.deleteMany({ where: { borrar_en: { lte: ahora } } }),
    // Un reclamo que quedó sin corregir: el comercio vuelve a no tener ninguno.
    prisma.$executeRaw`
      UPDATE comercio_ficha cf SET titularidad = '{"estado": "sin_reclamo"}'::jsonb
       WHERE cf.titularidad ->> 'estado' = 'reclamada'
         AND NOT EXISTS (SELECT 1 FROM comercio_titulares t
                          WHERE t.activo_id = cf.activo_id AND t.estado IN ('reclamado', 'a_corregir'))`,
    prisma.accesos_a_datos.deleteMany({ where: { en: { lt: new Date(ahora.getTime() - UN_ANIO_MS) } } }),
  ]);
  return { titulares: titulares.count, accesos: accesos.count };
}
