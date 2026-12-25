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

export type Leida<D> = Lectura<D> & { reintentar: () => void };

export interface PropsSeccionDeLectura<D> {
  id: string;
  titulo: string;
  nivel?: 2 | 3;
  lectura: Leida<D>;
  /** Qué hace «Ingresar» si la sesión se venció. */
  alVencerse?: () => void;
  /** Qué se dice mientras se lee. */
  espera?: string;
  /** Qué se dice si no hay nada, y cómo se sabe. */
  vacio: string;
  estaVacia: (datos: D) => boolean;
  /** Lo leído, si hay algo; recibe el título para devolverle el foco. */
  lleno: (datos: D, encabezado: RefObject<HTMLHeadingElement>) => ReactNode;
  /** Lo que va entre el título y lo leído, como los filtros. */
  antes?: ReactNode;
  children?: ReactNode;
}

export function SeccionDeLectura<D>({
  id,
  titulo,
  nivel = 2,
  lectura: { estado, datos, falla, reintentar },
  alVencerse,
  espera = 'Cargando los datos…',
  vacio,
  estaVacia,
  lleno,
  antes,
  children,
}: PropsSeccionDeLectura<D>) {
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
      {antes}
      {estado === 'cargando' && <Esperando texto={espera} onReintentar={volverAPedir} />}
      {estado === 'falla' && (
        <FallaEnPalabras
          causa={falla.causa}
          detalle={{ camino: falla.camino, codigo: falla.codigo }}
          tomaElFoco={false}
          onReintentar={volverAPedir}
          onIngresar={alVencerse}
        />
      )}
      {estado === 'listo' && (estaVacia(datos) ? <p>{vacio}</p> : lleno(datos, encabezado))}
      {children}
    </section>
  );
}
