/**
 * DELocalSoy.AR — Una lista de «Datos abiertos» de a 10 (WP-2.10, ficha §10).
 * Al pasar de página el foco vuelve al título de la sección.
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { SeccionDeLectura, type PropsSeccionDeLectura } from './SeccionDeLectura';

export const POR_PAGINA = 10;

type Fila<T> = (dato: T) => { clave: string; contenido: ReactNode };

function Paginas<T>({
  titulo,
  datos,
  fila,
  encabezado,
}: {
  titulo: string;
  datos: readonly T[];
  fila: Fila<T>;
  encabezado: RefObject<HTMLHeadingElement>;
}) {
  const [pagina, setPagina] = useState(1);
  const paginas = Math.ceil(datos.length / POR_PAGINA);
  const desde = (pagina - 1) * POR_PAGINA;
  const aLaVista = datos.slice(desde, desde + POR_PAGINA);

  const pasar = useRef(false);
  useEffect(() => {
    if (pasar.current) encabezado.current?.focus();
    pasar.current = false;
  }, [pagina, encabezado]);
  const irA = (nueva: number) => {
    pasar.current = true;
    setPagina(nueva);
  };

  return (
    <>
      <ul>
        {aLaVista.map((dato) => {
          const { clave, contenido } = fila(dato);
          return <li key={clave}>{contenido}</li>;
        })}
      </ul>
      <p className="datos-nota">
        Mostrando {desde + 1} a {desde + aLaVista.length} de {datos.length}
      </p>
      {paginas > 1 && (
        <div className="datos-paginas">
          <button type="button" className="datos-boton" disabled={pagina === 1} onClick={() => irA(pagina - 1)}>
            Anterior
          </button>
          <button type="button" className="datos-boton" disabled={pagina === paginas} onClick={() => irA(pagina + 1)}>
            Siguiente
          </button>
        </div>
      )}
      <p className="sr-only" role="status">
        {paginas > 1 ? `${titulo}: página ${pagina} de ${paginas}` : ''}
      </p>
    </>
  );
}

export type PropsSeccionDeADiez<T> = Omit<PropsSeccionDeLectura<T>, 'lleno'> & {
  /** Cambia con el filtro: la lista vuelve a la primera página. */
  de?: string;
  fila: Fila<T>;
};

export function SeccionDeADiez<T>({ de, fila, ...seccion }: PropsSeccionDeADiez<T>) {
  return (
    <SeccionDeLectura
      {...seccion}
      lleno={(datos, encabezado) => (
        <Paginas key={de} titulo={seccion.titulo} datos={datos} fila={fila} encabezado={encabezado} />
      )}
    />
  );
}
