/** Mandar algo y decir por qué no salió: lo que comparten los formularios de murales (WP-3.10). */
import { useState } from 'react';
import { porQueNoElMural } from '../lib/murales';
import type { Fallo, Respuesta } from '../lib/titulares';

export function useEnvio(porQue: (f: Fallo) => string = porQueNoElMural) {
  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  return {
    enviando,
    fallo,
    limpiar: () => setFallo(null),
    /** Lo que falta completar, de a una cosa. */
    falta: (texto: string) => setFallo({ texto, vencida: false }),
    /** null: no salió, y ya está dicho por qué. */
    enviar: async <T,>(pedido: () => Promise<Respuesta<T>>): Promise<T | null> => {
      if (enviando) return null;
      setFallo(null);
      setEnviando(true);
      const r = await pedido();
      setEnviando(false);
      if (r.ok) return r.datos;
      setFallo({ texto: porQue(r), vencida: r.estado === 401 });
      return null;
    },
  };
}
