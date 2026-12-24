/** Una lectura de la API que se repite al cambiar `clave`; con null no se pide nada. */
import { useCallback, useEffect, useState } from 'react';
import { FallaLectura } from '../lib/lectura';

export type Lectura<T> =
  | { estado: 'cargando'; datos: null; falla: null }
  | { estado: 'listo'; datos: T; falla: null }
  | { estado: 'falla'; datos: null; falla: FallaLectura };

const CARGANDO = { estado: 'cargando', datos: null, falla: null } as const;

/** `leer` tiene que ser estable: una función de módulo. */
export function useLectura<T>(
  leer: (clave: string) => Promise<T>,
  clave: string | null,
): Lectura<T> & { reintentar: () => void } {
  const [intento, setIntento] = useState(0);
  const [leida, setLeida] = useState<{ de: string; intento: number; lectura: Lectura<T> } | null>(null);

  useEffect(() => {
    if (clave === null) return;
    let vivo = true;
    setLeida(null);
    leer(clave).then(
      (datos) => vivo && setLeida({ de: clave, intento, lectura: { estado: 'listo', datos, falla: null } }),
      (error: unknown) => {
        const falla = error instanceof FallaLectura ? error : new FallaLectura('otra', '');
        if (vivo) setLeida({ de: clave, intento, lectura: { estado: 'falla', datos: null, falla } });
      },
    );
    return () => {
      vivo = false;
    };
  }, [leer, clave, intento]);

  const reintentar = useCallback(() => setIntento((n) => n + 1), []);
  // Lo leído de otro lugar, o antes de reintentar, no se muestra ni un instante como lo de ahora.
  const lectura = leida !== null && leida.de === clave && leida.intento === intento ? leida.lectura : CARGANDO;
  return { ...lectura, reintentar };
}
