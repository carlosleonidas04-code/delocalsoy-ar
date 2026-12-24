/**
 * DELocalSoy.AR — Una sección que lee algo y lleva adentro su espera, su falla
 * y su vacío (WP-2.10, ficha §10). Como varias pueden fallar juntas al abrir la
 * pantalla, ninguna se lleva el foco: la falla se anuncia y, al reintentar, el
 * foco queda en el título de la sección.
 */
import { useRef, type ReactNode, type RefObject } from 'react';
import type { Lectura } from '../../hooks/useLectura';
import { Esperando } from '../Esperando';
import { FallaEnPalabras } from '../FallaEnPalabras';

export type Leida<T> = Lectura<readonly T[]> & { reintentar: () => void };

export interface PropsSeccionDeLectura<T> {
  id: string;
  titulo: string;
  nivel?: 2 | 3;
  lectura: Leida<T>;
  vacio: string;
  /** Lo leído, si hay algo; recibe el título para devolverle el foco. */
  lleno: (datos: readonly T[], encabezado: RefObject<HTMLHeadingElement>) => ReactNode;
  children?: ReactNode;
}

export function SeccionDeLectura<T>({
  id,
  titulo,
  nivel = 2,
  lectura: { estado, datos, falla, reintentar },
  vacio,
  lleno,
  children,
}: PropsSeccionDeLectura<T>) {
  const encabezado = useRef<HTMLHeadingElement>(null);
  const Titulo = nivel === 2 ? 'h2' : 'h3';
  const volverAPedir = () => {
    encabezado.current?.focus();
    reintentar();
  };
  return (
    <section className="datos-seccion" aria-labelledby={id}>
      <Titulo id={id} ref={encabezado} tabIndex={-1}>
        {titulo}
      </Titulo>
      {estado === 'cargando' && <Esperando texto="Cargando los datos…" onReintentar={volverAPedir} />}
      {estado === 'falla' && (
        <FallaEnPalabras
          causa={falla.causa}
          detalle={{ camino: falla.camino, codigo: falla.codigo }}
          tomaElFoco={false}
          onReintentar={volverAPedir}
        />
      )}
      {estado === 'listo' && (datos.length === 0 ? <p>{vacio}</p> : lleno(datos, encabezado))}
      {children}
    </section>
  );
}
