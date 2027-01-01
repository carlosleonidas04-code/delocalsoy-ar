import type { Request, Response } from 'express';
import { prisma } from '@delocalsoy/db';
import { HORAS_SUELTA } from '@delocalsoy/contracts';
import { elDeposito, nombreDe } from '@delocalsoy/fotos';
import { Rechazo, type Tx } from '../nucleo/index.js';
import { esFoto, rearmar } from './fotos.js';

const enHoras = (horas: number): Date => new Date(Date.now() + horas * 3_600_000);

/** De a una por copia de la API, sea del uso que sea: rearmarla usa memoria y procesador. */
let ocupado = false;

/**
 * Lo que es igual para todos los usos (5.9, §4): la foto que llegó en el cuerpo
 * se rearma, se guarda y queda suelta. `antes` y `despues` corren adentro de cada
 * transacción y cortan con un `Rechazo` si esa cuenta no puede.
 */
export async function guardarFoto(
  req: Request,
  res: Response,
  o: {
    deQuien: { uso: 'oferta'; activo_id: string } | { uso: 'mural' | 'prueba_mural'; usuario_id: string };
    antes: (tx: Tx) => Promise<void>;
    despues: (tx: Tx) => Promise<void>;
  },
): Promise<void> {
  const deposito = elDeposito();
  if (deposito === null) throw new Rechazo(503, 'por ahora no se pueden subir fotos');
  if (!Buffer.isBuffer(req.body) || !esFoto(req.body)) throw new Rechazo(400, 'no pudimos leer esa foto: tiene que ser JPG, PNG o WebP');
  if (ocupado) {
    res.set('Retry-After', '2');
    throw new Rechazo(503, 'estamos con otra foto: probá de nuevo en un momento');
  }
  ocupado = true;
  try {
    const foto = await rearmar(req.body);
    if (foto === null) throw new Rechazo(400, 'no pudimos leer esa foto: probá con otra');
    const { ancho, alto } = foto;
    // Primero la fila, ya marcada para irse: si algo se corta, el worker encuentra los archivos.
    const { id } = (await prisma.$transaction(async (tx: Tx) => {
      await o.antes(tx);
      return tx.fotos.create({ data: { ...o.deQuien, ancho, alto, estado: 'borrada', borrar_en: enHoras(1) } });
    })) as { id: string };
    try {
      for (const [medida, datos] of foto.archivos) await deposito.guardar(nombreDe(id, medida), datos);
    } catch {
      throw new Rechazo(503, 'no se pudo guardar la foto: probá de nuevo en un rato');
    }
    await prisma.$transaction(async (tx: Tx) => {
      await o.despues(tx);
      await tx.fotos.update({ where: { id }, data: { estado: 'suelta', borrar_en: enHoras(HORAS_SUELTA) } });
    });
    res.status(201).json({ success: true, data: { id, ancho, alto } });
  } finally {
    ocupado = false;
  }
}
