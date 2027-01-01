import { createHash } from 'node:crypto';
import { Rechazo, type Tx } from '../nucleo/index.js';
import { consumirIntentos } from './rate-limit.js';

/**
 * Los correos de la cuenta (8.2 y 8.3). La API los deja anotados y el worker los
 * manda. Los enlaces sirven una vez: usarlos borra su fila.
 */
export type ClaseConEnlace = 'contrasena' | 'confirmar' | 'cambiar' | 'no_fui_yo';
type Clase = ClaseConEnlace | 'aviso_cambio' | 'aviso_contrasena' | 'aviso_sin_segundo_paso' | 'aviso_no_comprobado';

/** Sin `usuario_id`, el worker mira si hay una cuenta con ese correo. */
export const pedirCorreo = (base: Tx, clase: Clase, para: string, usuario_id: string | null = null) => base.correos.create({ data: { clase, para, usuario_id } });

const huellaDe = (enlace: string): string => createHash('sha256').update(enlace).digest('hex');
const vigente = (clase: ClaseConEnlace, enlace: string) => ({ clase, huella: huellaDe(enlace), vence_en: { gt: new Date() } });

export const enlaceSirve = async (base: Tx, clase: ClaseConEnlace, enlace: string): Promise<boolean> => (await base.correos.count({ where: vigente(clase, enlace) })) === 1;

export const yaNoSirve = (): Rechazo => new Rechazo(410, 'ese enlace ya no sirve: venció, ya se usó o se pidió otro después');

/**
 * La fila de la cuenta, antes que sus correos y sus sesiones: todo lo que cambia la
 * contraseña o el correo la toma primero, así dos pedidos a la vez esperan y no se traban.
 */
export async function tomarCuenta(tx: Tx, id: string): Promise<void> {
  await tx.$queryRaw`SELECT 1 FROM usuarios WHERE id = ${id} FOR UPDATE`;
}

/** Lo gasta y devuelve de qué cuenta es y a qué correo fue. Dos a la vez con el mismo: entra uno. */
export async function usarEnlace(tx: Tx, clase: ClaseConEnlace, enlace: string): Promise<{ usuario_id: string; para: string }> {
  const fila = await tx.correos.findFirst({ where: vigente(clase, enlace), select: { id: true, usuario_id: true, para: true } });
  if (!fila?.usuario_id) throw yaNoSirve();
  await tomarCuenta(tx, fila.usuario_id);
  if ((await tx.correos.deleteMany({ where: { id: fila.id } })).count !== 1) throw yaNoSirve();
  return { usuario_id: fila.usuario_id, para: fila.para };
}

/**
 * Cambió la contraseña: lo que se había pedido antes ya no vale. Así, quien ve que
 * le quieren cambiar el correo lo frena cambiando la contraseña.
 */
export async function anularEnlaces(tx: Tx, { id, email }: { id: string; email: string }): Promise<void> {
  await tx.correos.deleteMany({ where: { clase: { in: ['contrasena', 'cambiar'] }, OR: [{ usuario_id: id }, { para: email, clase: 'contrasena' }] } });
  await anularRecuperacion(tx, id);
}

/** El pedido de sacar el segundo paso se hizo con la contraseña y el correo de antes (8.1). */
export const anularRecuperacion = (tx: Tx, usuario_id: string) => tx.recuperaciones.deleteMany({ where: { usuario_id, cerrada_en: null } });

const POR_HORA = 10;
/**
 * Cuántos correos salen hacia una dirección en una hora, los pida quien los pida:
 * si no, serviría para llenarle la casilla a otra persona. No cuenta el aviso de que
 * cambió la contraseña, que sale siempre. Devuelve los segundos que hay que esperar, o 0.
 */
export async function esperaPara(para: string): Promise<number> {
  const { permitido, reintentoSeg } = await consumirIntentos('correo-a:' + huellaDe(para).slice(0, 32), POR_HORA, 3600);
  return permitido ? 0 : reintentoSeg;
}
