/** El título de una pantalla que se abre desde otra: arranca arriba y con el foco (ficha §1.10). */
import { useEffect, useRef, type ReactNode } from 'react';

export function TituloDePantalla({ children }: { children: ReactNode }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // Sin animación: la de la hoja de estilos sigue subiendo aunque después se haya llegado a un bloque.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    titulo.current?.focus({ preventScroll: true });
  }, []);
  return (
    <h1 ref={titulo} tabIndex={-1}>
      {children}
    </h1>
  );
}
