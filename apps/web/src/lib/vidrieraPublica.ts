/** La vidriera de un comercio, como la lee cualquiera (5.8, parte E). */
import { TOLDOS, VIDRIERA, type Toldo, type VidrieraPublica } from '@delocalsoy/contracts';

export type { Toldo, VidrieraPublica };

/** La de la ficha pública. Si no se entiende, la ficha va sin vidriera. */
export function vidrieraDe(cruda: unknown): VidrieraPublica | null {
  const v = cruda as Partial<VidrieraPublica> | null | undefined;
  if (typeof v !== 'object' || v === null || !TOLDOS.includes(v.toldo as Toldo)) return null;
  return {
    toldo: v.toldo as Toldo,
    frase: typeof v.frase === 'string' && v.frase !== '' ? v.frase : null,
    destacadas: (Array.isArray(v.destacadas) ? v.destacadas : []).filter((o) => typeof o?.id === 'string' && typeof o.nombre === 'string').slice(0, VIDRIERA.destacadas),
  };
}
