/**
 * DELocalSoy.AR — Una lista de «Datos abiertos» de a 10 (WP-2.10, ficha §10).
 * Al pasar de página el foco vuelve al título de la sección.
 */
import { useState, type ReactNode, type RefObject } from 'react';
import { Paginador } from './Paginador';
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
  const desde = (pagina - 1) * POR_PAGINA;
  return (
    <>
      <ul>
        {datos.slice(desde, desde + POR_PAGINA).map((dato) => {
          const { clave, contenido } = fila(dato);
          return <li key={clave}>{contenido}</li>;
        })}
      </ul>
      <Paginador
        titulo={titulo}
        pagina={pagina}
        porPagina={POR_PAGINA}
        total={datos.length}
        onPasar={(nueva) => {
          setPagina(nueva);
          encabezado.current?.focus();
        }}
      />
    </>
  );
}

export type PropsSeccionDeADiez<T> = Omit<PropsSeccionDeLectura<readonly T[]>, 'lleno' | 'estaVacia'> & {
  /** Cambia con el filtro: la lista vuelve a la primera página. */
  de?: string;
  fila: Fila<T>;
};

export function SeccionDeADiez<T>({ de, fila, ...seccion }: PropsSeccionDeADiez<T>) {
  return (
    <SeccionDeLectura
      {...seccion}
      estaVacia={(datos) => datos.length === 0}
      lleno={(datos, encabezado) => (
        <Paginas key={de} titulo={seccion.titulo} datos={datos} fila={fila} encabezado={encabezado} />
      )}
    />
  );
}
