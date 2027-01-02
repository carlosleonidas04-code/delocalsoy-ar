/** Una lista que sigue: la primera página trae las cantidades, y las otras se piden de a una (5.10). */
import { useCallback, useEffect, useRef, useState } from 'react';
import { FallaLectura } from '../lib/lectura';
import type { Pagina } from '../lib/mercado';

interface Leido<P extends { data: unknown[] }> {
  de: string;
  primera: P;
  paginas: Array<P['data']>;
  siguiente: string | null;
}
const comoFalla = (e: unknown): FallaLectura => (e instanceof FallaLectura ? e : new FallaLectura('otra', ''));

/** Con `clave` nueva se empieza otra vez. Null: todavía no hay qué pedir. */
export function usePaginas<P extends { data: unknown[]; siguiente: string | null }>(clave: string | null, leer: (seguir: string | null) => Promise<Pagina<P>>) {
  const [leido, setLeido] = useState<Leido<P> | null>(null);
  const [falla, setFalla] = useState<{ de: string; falla: FallaLectura } | null>(null);
  const [pidiendo, setPidiendo] = useState(false);
  const [intento, setIntento] = useState(0);
  const actual = useRef(clave);
  actual.current = clave;
  const pedir = useRef(leer);
  pedir.current = leer;

  useEffect(() => {
    if (clave === null) return;
    let vivo = true;
    setFalla(null);
    setPidiendo(false);
    pedir.current(null).then(
      (p) => vivo && setLeido({ de: clave, primera: p as P, paginas: [p.data], siguiente: p.siguiente }),
      (e: unknown) => vivo && setFalla({ de: clave, falla: comoFalla(e) }),
    );
    return () => {
      vivo = false;
    };
  }, [clave, intento]);

  const esDeAhora = leido !== null && leido.de === clave;
  const mas = useCallback(async (): Promise<boolean> => {
    if (leido === null || leido.siguiente === null || pidiendo) return false;
    setPidiendo(true);
    setFalla(null);
    try {
      const p = await pedir.current(leido.siguiente);
      if (actual.current !== leido.de) return false;
      setLeido({ ...leido, paginas: [...leido.paginas, p.data], siguiente: p.siguiente });
      return true;
    } catch (e) {
      if (actual.current === leido.de) setFalla({ de: leido.de, falla: comoFalla(e) });
      return false;
    } finally {
      if (actual.current === leido.de) setPidiendo(false);
    }
  }, [leido, pidiendo]);

  return {
    leido: esDeAhora ? leido : null,
    falla: falla !== null && falla.de === clave ? falla.falla : null,
    pidiendo,
    mas,
    reintentar: useCallback(() => {
      setLeido(null);
      setIntento((n) => n + 1);
    }, []),
  };
}
