/**
 * Dar y sacar el rol de moderación o de administración (EV-363). Solo desde el
 * servidor (`scripts/equipo.ts`): ninguna ruta cambia un rol. El sello dice qué
 * cambió, nunca de quién (Ley 25.326).
 */
import { prisma } from '@delocalsoy/db';
import { registrar, turno, type Tx } from '../nucleo/index.js';
import type { Rol } from './auth.js';
import { permisoParaActivar } from './segundoPaso.js';

export const ROLES_DEL_EQUIPO = ['moderador', 'admin'] as const;
export type RolDelEquipo = (typeof ROLES_DEL_EQUIPO)[number];

export interface Cambio {
  id: string;
  antes: Rol;
  ahora: Rol;
  /** Para activar el segundo paso; null si ya lo tenía o si deja el equipo. */
  permiso: string | null;
}

/** Los motivos salen como `Error` con su frase: los lee quien opera. */
async function cambiar(correo: string, decidir: (cuenta: { rol: Rol; conSegundoPaso: boolean }, tx: Tx) => Promise<Rol>): Promise<Cambio> {
  const hecho = await registrar({
    escribir: async (tx) => {
      // De a uno: dos a la vez podrían sacar a las dos últimas cuentas de administración.
      await turno(tx, 'equipo');
      const cuenta = await tx.usuarios.findUnique({ where: { email: correo.trim() }, include: { segundo_paso: true } });
      if (cuenta === null) throw new Error('No hay una cuenta con ese correo.');
      const antes = cuenta.rol as Rol;
      const conSegundoPaso = cuenta.segundo_paso?.activo_en != null;
      const ahora = await decidir({ rol: antes, conSegundoPaso }, tx);
      // Cierra las sesiones: la que está abierta sigue diciendo el rol de antes.
      const { session_epoch } = await tx.usuarios.update({ where: { id: cuenta.id }, data: { rol: ahora, session_epoch: { increment: 1 } } });
      return { id: cuenta.id, antes, ahora, session_epoch, conSegundoPaso };
    },
    sello: (f) => ({ tipo: 'system.rol', payload: { antes: f.antes, ahora: f.ahora } }),
  });
  if (hecho.estado === 'duplicado') throw new Error('No se pudo dejar el sello: probá de nuevo.');
  const { id, antes, ahora, session_epoch, conSegundoPaso } = hecho.fila;
  const loNecesita = ahora !== 'ciudadano' && !conSegundoPaso;
  return { id, antes, ahora, permiso: loNecesita ? permisoParaActivar(id, session_epoch) : null };
}

/** `confirmado`: se comprobó con la persona que el segundo paso ya activo es suyo. */
export const darRol = (correo: string, rol: RolDelEquipo, confirmado = false): Promise<Cambio> =>
  cambiar(correo, async (cuenta, tx) => {
    if (cuenta.rol === 'visitante') throw new Error('Es una cuenta de visitante: tiene que crear una propia.');
    if (cuenta.rol === rol) throw new Error('Esa cuenta ya tiene ese rol.');
    if (cuenta.conSegundoPaso && !confirmado && cuenta.rol === 'ciudadano') {
      throw new Error('Esa cuenta ya tiene un segundo paso activo. Preguntale a la persona si lo activó ella: si es así, repetí el comando con --confirmado; si no, primero «segundo-paso quitar».');
    }
    if (cuenta.rol === 'admin') await quedaOtra(tx);
    return rol;
  });

export const sacarRol = (correo: string): Promise<Cambio> =>
  cambiar(correo, async (cuenta, tx) => {
    if (cuenta.rol !== 'moderador' && cuenta.rol !== 'admin') throw new Error('Esa cuenta no modera ni administra.');
    if (cuenta.rol === 'admin') await quedaOtra(tx);
    return 'ciudadano';
  });

async function quedaOtra(tx: Tx): Promise<void> {
  if ((await tx.usuarios.count({ where: { rol: 'admin' } })) < 2) throw new Error('Es la única cuenta que administra: primero dale el rol a otra.');
}
