import { VIDRIERA, VidrieraSchema, ataUnSorteo, type MiVidriera, type Toldo, type VidrieraPublica } from '@delocalsoy/contracts';
import { prisma } from '@delocalsoy/db';
import type { z } from 'zod';
import type { Tx } from '../nucleo/index.js';
import { casoAbierto, fraseDeHoy, turnoDeLosAvisos } from './avisosDeContenido.js';
import { loQueNoSeGuarda, porQueEspera } from './controlOferta.js';
import { NoSeGuarda, sinFreno } from './ofertasDelTitular.js';
import { EN_RUBRO_ABIERTO } from './ofertasPublicas.js';
import { miTitularidad, turnoDelComercio } from './titular.js';

/** Lo que el comercio elige mostrar primero en su propia ficha (5.8, parte E). No mueve nada en las listas. */

interface Fila {
  activo_id: string;
  destacadas: string[];
  toldo: string;
  frase: string | null;
  frase_hasta: Date | null;
}
type Elegible = VidrieraPublica['destacadas'][number] & { activo_id: string };

/** Las que ve cualquiera y no terminaron: una retirada sale sola de la vidriera. */
const aLaVistaDe = (base: Pick<Tx, '$queryRaw'>, comercios: string[]) =>
  base.$queryRaw`SELECT "id", "activo_id", "nombre", "tipo", "precio_centavos", "unidad", "sin_cargo", "promocion", "precio_antes_centavos" FROM "ofertas_publicas" WHERE ${EN_RUBRO_ABIERTO} AND "activo_id" = ANY(${comercios}) AND NOT "termino" ORDER BY "nombre", "id"` as Promise<Elegible[]>;

/** Las de una lista de comercios, en tres lecturas. Con el texto en revisión, la frase no sale. */
export async function vidrierasDe(comercios: string[]): Promise<Map<string, VidrieraPublica>> {
  const filas = (await prisma.comercio_vidrieras.findMany({ where: { activo_id: { in: comercios }, titular: { estado: 'comprobado' } } })) as Fila[];
  if (filas.length === 0) return new Map();
  const ids = filas.map((f) => f.activo_id);
  const [ofertas, ocultos] = await Promise.all([
    aLaVistaDe(prisma, ids),
    prisma.casos_de_contenido.findMany({ where: { objeto_tipo: 'comercio', objeto_id: { in: ids }, oculto: true, frase: { not: null }, estado: { not: 'cerrado' } }, select: { objeto_id: true } }) as Promise<Array<{ objeto_id: string }>>,
  ]);
  const enRevision = new Set(ocultos.map((c) => c.objeto_id));
  return new Map(
    filas.map((f) => [
      f.activo_id,
      {
        toldo: f.toldo as Toldo,
        frase: enRevision.has(f.activo_id) ? null : fraseDeHoy(f),
        destacadas: f.destacadas.flatMap((id) => {
          const o = ofertas.find((x) => x.id === id && x.activo_id === f.activo_id);
          if (o === undefined) return [];
          const { activo_id: _suyo, ...publica } = o;
          return [publica];
        }),
      },
    ]),
  );
}

export async function miVidriera(base: Pick<Tx, 'comercio_vidrieras' | 'casos_de_contenido' | '$queryRaw'>, activoId: string): Promise<MiVidriera> {
  const fila = (await base.comercio_vidrieras.findUnique({ where: { activo_id: activoId } })) as Fila | null;
  const ofertas = await aLaVistaDe(base, [activoId]);
  const caso = await casoAbierto(base, 'comercio', activoId);
  const frase = fraseDeHoy(fila);
  return {
    destacadas: (fila?.destacadas ?? []).filter((id) => ofertas.some((o) => o.id === id)),
    toldo: (fila?.toldo as Toldo | undefined) ?? 'amarillo',
    frase,
    frase_hasta: frase === null ? null : fila!.frase_hasta!.toISOString(),
    en_revision: caso?.oculto === true,
    frase_oculta: caso?.oculto === true && caso.frase !== null,
    para_elegir: ofertas.map(({ id, nombre }) => ({ id, nombre })),
  };
}

async function revisarLaFrase(tx: Tx, activoId: string, frase: string): Promise<void> {
  const no = (codigo: string, error: string) => new NoSeGuarda(400, { codigo, error });
  // Nadie la mira antes de que se vea: lo que en una oferta espera, acá no se guarda.
  if (loQueNoSeGuarda([frase]) !== null || porQueEspera({ nombre: frase, categoria: null }, false) !== null) {
    throw no('texto', 'no se guardó: la frase dice algo que no se puede mostrar. Sacalo y probá de nuevo');
  }
  if (ataUnSorteo(frase)) throw no('sorteo', 'no se puede atar un sorteo a una compra');
  const sacada = { objeto_tipo: 'comercio', objeto_id: activoId, estado: 'cerrado', accion: 'sacar', frase };
  if ((await tx.casos_de_contenido.count({ where: sacada })) > 0) throw new NoSeGuarda(403, { codigo: 'la_saco_moderacion', error: 'esa frase la sacó la moderación: escribí otra' });
}

/** Null si no cambió nada: ahí no hay sello. */
export async function cambiarLaVidriera(tx: Tx, activoId: string, usuarioId: string, pedido: z.infer<typeof VidrieraSchema>): Promise<MiVidriera | null> {
  await turnoDelComercio(tx, activoId);
  await turnoDeLosAvisos(tx, activoId);
  const titular = await miTitularidad(tx, activoId, usuarioId);
  const antes = await miVidriera(tx, activoId);
  const fila = (await tx.comercio_vidrieras.findUnique({ where: { activo_id: activoId } })) as Fila | null;
  if (pedido.destacadas.some((id) => !antes.para_elegir.some((o) => o.id === id))) {
    throw new NoSeGuarda(409, { codigo: 'no_se_ve', error: 'una de las que elegiste ya no se ve: mirá cómo quedó la lista' });
  }
  const otraFrase = pedido.frase !== antes.frase;
  if (otraFrase && antes.en_revision) throw new NoSeGuarda(409, { codigo: 'en_revision', error: 'la moderación está mirando lo que dice tu comercio: esperá a que conteste' });
  if (otraFrase && pedido.frase !== null) {
    await sinFreno(tx, activoId);
    await revisarLaFrase(tx, activoId, pedido.frase);
  }
  if (fila !== null && !otraFrase && pedido.toldo === antes.toldo && JSON.stringify(pedido.destacadas) === JSON.stringify(antes.destacadas)) return null;
  const datos = {
    titular_id: titular.id,
    destacadas: pedido.destacadas,
    toldo: pedido.toldo,
    // La misma frase no gana días por cambiar otra cosa.
    ...(otraFrase || antes.frase === null ? { frase: pedido.frase, frase_hasta: pedido.frase === null ? null : new Date(Date.now() + VIDRIERA.frase_dias * 86_400_000) } : {}),
  };
  await tx.comercio_vidrieras.upsert({ where: { activo_id: activoId }, create: { activo_id: activoId, ...datos }, update: datos });
  return miVidriera(tx, activoId);
}
