import { redisCommand } from '@delocalsoy/redis';

/**
 * El latido del worker (7.6): al final de cada vuelta deja en Redis que sigue
 * andando y qué tareas le vienen fallando. Vence solo: si el worker se cae o se
 * traba, desaparece y `GET /api/health/vigilancia` lo dice.
 */
export const CLAVE_LATIDO = 'vigilancia:worker';
const VENCE_SEG = 300;
// Un tropiezo suelto no cuenta: dos veces seguidas y con diez minutos en el medio.
const INSISTE_MS = 600_000;

export function crearLatido(ahora: () => number = Date.now) {
  const fallando = new Map<string, { desde: number; veces: number }>();
  const conFalla = (): string[] =>
    [...fallando].filter(([, f]) => f.veces >= 2 && ahora() - f.desde >= INSISTE_MS).map(([tarea]) => tarea).sort();
  return {
    /** null: no hubo nada que hacer, así que no se sabe. Lo anotado antes sigue. */
    anotar(tarea: string, anduvo: boolean | null): void {
      if (anduvo === null) return;
      if (anduvo) fallando.delete(tarea);
      else {
        const antes = fallando.get(tarea);
        fallando.set(tarea, { desde: antes?.desde ?? ahora(), veces: (antes?.veces ?? 0) + 1 });
      }
    },
    conFalla,
    async latir(): Promise<void> {
      await redisCommand(['SET', CLAVE_LATIDO, JSON.stringify(conFalla()), 'EX', String(VENCE_SEG)]);
    },
  };
}
