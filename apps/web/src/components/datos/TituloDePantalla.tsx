/** El título de una pantalla que se abre desde otra: arranca arriba y con el foco (ficha §1.10). */
import { useEffect, useRef, type ReactNode } from 'react';

/** Con `nivel` 2 o 3 sirve para el paso siguiente adentro de la misma pantalla: también arranca arriba. */
export function TituloDePantalla({ children, nivel = 1 }: { children: ReactNode; nivel?: 1 | 2 | 3 }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // Sin animación: la de la hoja de estilos sigue subiendo aunque después se haya llegado a un bloque.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    titulo.current?.focus({ preventScroll: true });
  }, []);
  const Titulo = `h${nivel}` as const;
  return (
    <Titulo ref={titulo} tabIndex={-1}>
      {children}
    </Titulo>
  );
}
