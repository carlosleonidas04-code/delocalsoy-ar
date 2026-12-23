/** Tema elegido y su guardado (CARCASA-2 CA-R1, #799). WP-2.2: salió de App.tsx sin cambios. */
import { useEffect, useState } from 'react';
import { TEMA_DEFAULT, TEMA_STORAGE_KEY, leerTemaGuardado, temaResuelto } from '../lib/tema';

export function useTema() {
  const [tema, setTema] = useState<'light' | 'dark' | 'auto'>(() =>
    // CARCASA-2 CA-R1 (#799): el tema arranca en lo guardado por la DH y, si
    // no hay nada, en Automático (sigue al celular) — jamás en oscuro fijo.
    typeof window !== 'undefined'
      ? leerTemaGuardado(() => window.localStorage.getItem(TEMA_STORAGE_KEY))
      : TEMA_DEFAULT,
  );
  useEffect(() => {
    // CARCASA-2 CA-R1 (#799): «Automático» sigue al celular en vivo
    // (prefers-color-scheme) y el tema elegido se guarda para la próxima visita.
    if (typeof document === 'undefined') return;
    if (tema === 'auto') {
      const mq = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;
      const aplicarSistema = () => {
        document.documentElement.setAttribute('data-theme', temaResuelto('auto', mq?.matches ?? false));
      };
      aplicarSistema();
      mq?.addEventListener?.('change', aplicarSistema);
      return () => mq?.removeEventListener?.('change', aplicarSistema);
    }
    document.documentElement.setAttribute('data-theme', temaResuelto(tema, false));
  }, [tema]);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(TEMA_STORAGE_KEY, tema);
    } catch {
      // sin persistencia disponible: el tema sigue funcionando solo en memoria
    }
  }, [tema]);

  return [tema, setTema] as const;
}
