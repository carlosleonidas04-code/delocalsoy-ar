/**
 * Llegar a un bloque de la pantalla que nombra la dirección (WP-2.15): lo trae
 * a la vista y le da el foco. Lo de arriba puede seguir cargando y correrlo:
 * se lo sigue hasta que la persona toca algo o pasan diez segundos.
 */
import { useEffect } from 'react';

const LO_SUELTA = ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const;
const LIMITE_MS = 10_000;

/** `id`: null, no hay a dónde ir. `listo`: el bloque ya está dibujado. */
export function useLlegarA(id: string | null, listo = true): void {
  useEffect(() => {
    const bloque = id === null || !listo ? null : document.getElementById(id);
    if (bloque === null) return;
    // El navegador también acomoda la página cuando crece lo de arriba, y a veces deja el bloque a mitad de camino.
    const pagina = document.documentElement.style;
    const anclaje = pagina.overflowAnchor;
    pagina.overflowAnchor = 'none';
    const llegar = () => bloque.scrollIntoView({ block: 'start' });
    if (!bloque.hasAttribute('tabindex')) bloque.setAttribute('tabindex', '-1');
    bloque.focus({ preventScroll: true });
    llegar();

    const observador = new ResizeObserver(llegar);
    observador.observe(document.body);
    const soltar = () => {
      observador.disconnect();
      pagina.overflowAnchor = anclaje;
      window.clearTimeout(plazo);
      for (const evento of LO_SUELTA) window.removeEventListener(evento, soltar);
    };
    const plazo = window.setTimeout(soltar, LIMITE_MS);
    for (const evento of LO_SUELTA) window.addEventListener(evento, soltar, { passive: true });
    return soltar;
  }, [id, listo]);
}
