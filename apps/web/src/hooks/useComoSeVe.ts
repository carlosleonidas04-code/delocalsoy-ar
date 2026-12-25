/** Lo elegido en «Cómo se ve»: lo aplica a toda la página y lo guarda en el teléfono (WP-2.17). */
import { useCallback, useLayoutEffect, useState } from 'react';
import { atributosDe, guardarComoSeVe, leerComoSeVe, type ComoSeVe } from '../lib/comoSeVe';

export interface EstadoComoSeVe {
  ajustes: ComoSeVe;
  cambiar: (algo: Partial<ComoSeVe>) => void;
  /** false: el teléfono no dejó guardar, y vale hasta cerrar la página. */
  guardado: boolean;
}

export function useComoSeVe(): EstadoComoSeVe {
  const [ajustes, setAjustes] = useState<ComoSeVe>(() => leerComoSeVe(() => window.localStorage));
  const [guardado, setGuardado] = useState(true);

  // Antes de pintar: si no, la letra grande llega después y mueve todo.
  useLayoutEffect(() => {
    const oscuro = window.matchMedia('(prefers-color-scheme: dark)');
    const aplicar = () => {
      for (const [nombre, valor] of Object.entries(atributosDe(ajustes, oscuro.matches))) {
        if (valor === null) document.documentElement.removeAttribute(nombre);
        else document.documentElement.setAttribute(nombre, valor);
      }
    };
    aplicar();
    if (ajustes.tema !== 'auto') return;
    // «Automático» sigue al teléfono en vivo (CARCASA-2 CA-R1, #799).
    oscuro.addEventListener('change', aplicar);
    return () => oscuro.removeEventListener('change', aplicar);
  }, [ajustes]);

  const cambiar = useCallback(
    (algo: Partial<ComoSeVe>) => {
      const nuevos = { ...ajustes, ...algo };
      setAjustes(nuevos);
      setGuardado(guardarComoSeVe(nuevos, () => window.localStorage));
    },
    [ajustes],
  );

  return { ajustes, cambiar, guardado };
}
