import { seudonimo, type Tx } from '../nucleo/index.js';

/** Bloquear (5.13, parte D; D-MA-32). Quién bloqueó a quién no sale en ninguna respuesta. */
type Lector = Pick<Tx, 'bloqueos'>;
export type Lado = 'persona' | 'comercio';

/** Quién cortó entre esta cuenta y el comercio. Si fueron los dos, a la persona se le dice lo suyo. */
export async function quienBloqueo(base: Lector, activoId: string, usuarioId: string): Promise<Lado | null> {
  const lados = ((await base.bloqueos.findMany({ where: { activo_id: activoId, usuario_id: usuarioId }, select: { lo_puso: true } })) as Array<{ lo_puso: Lado }>).map((b) => b.lo_puso);
  return lados.includes('persona') ? 'persona' : (lados[0] ?? null);
}

/** Los seudónimos de las cuentas que bloqueó el comercio, para marcar sus mensajes. */
export async function aQuienesBloqueo(base: Lector, activoId: string): Promise<Set<string>> {
  const filas = (await base.bloqueos.findMany({ where: { activo_id: activoId, lo_puso: 'comercio' }, select: { usuario_id: true } })) as Array<{ usuario_id: string }>;
  return new Set(filas.map((f) => seudonimo(f.usuario_id)));
}
