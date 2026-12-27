import { prisma } from '@delocalsoy/db';

/**
 * El freno de los pedidos de un lugar no se saca solo (5.13, parte C). A la hora
 * elegida se le avisa a cada cuenta que administra; si nadie lo miró, a la media
 * hora, y después una vez por día. Elegir otra hora empieza de nuevo.
 */
const MEDIA_HORA = 30 * 60_000;
const DIA = 86_400_000;

/** Cuándo toca el que sigue, contando los que ya se mandaron. */
export const tocaRecordar = (revisar_en: Date, recordatorios: number): Date =>
  new Date(revisar_en.getTime() + (recordatorios === 0 ? 0 : recordatorios === 1 ? MEDIA_HORA : (recordatorios - 1) * DIA));

/** Devuelve de cuántos frenos se avisó. */
export async function recordarFrenos(ahora = new Date()): Promise<number> {
  const vencidos = ((await prisma.frenos_pedidos.findMany({
    where: { sacado_en: null, revisar_en: { lte: ahora } },
    select: { id: true, revisar_en: true, recordatorios: true },
  })) as Array<{ id: string; revisar_en: Date; recordatorios: number }>).filter((f) => tocaRecordar(f.revisar_en, f.recordatorios) <= ahora);
  let cuantos = 0;
  for (const f of vencidos) {
    // Con el worker parado varios días, uno solo por todos los que faltaron.
    let van = f.recordatorios + 1;
    while (tocaRecordar(f.revisar_en, van) <= ahora) van += 1;
    cuantos += await prisma.$transaction(async (tx: typeof prisma) => {
      // Si alguien lo sacó o eligió otra hora mientras tanto, no se avisa.
      const { count } = await tx.frenos_pedidos.updateMany({
        where: { id: f.id, sacado_en: null, revisar_en: f.revisar_en, recordatorios: f.recordatorios },
        data: { recordatorios: van },
      });
      if (count === 0) return 0;
      const administran: Array<{ id: string }> = await tx.$queryRaw`SELECT id FROM usuarios WHERE rol = 'admin' ORDER BY id FOR KEY SHARE`;
      await tx.avisos_propios.createMany({
        data: administran.map(({ id }) => ({
          usuario_id: id, clase: 'freno_por_mirar', objeto_tipo: 'freno', objeto_id: f.id, hecho: `${f.id}:${f.revisar_en.toISOString()}:${van}`,
        })),
        skipDuplicates: true,
      });
      return 1;
    });
  }
  return cuantos;
}
