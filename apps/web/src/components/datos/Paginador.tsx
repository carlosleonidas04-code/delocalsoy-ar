/** «Mostrando 1 a 10 de 49», con sus botones si hay más de una página (WP-2.10 y WP-2.11). */
export interface PropsPaginador {
  /** El título de la lista, para anunciar la página. */
  titulo: string;
  pagina: number;
  porPagina: number;
  total: number;
  /** Hay un filtro puesto: el total es de lo filtrado, y se dice. */
  filtrado?: boolean;
  onPasar: (pagina: number) => void;
}

export function Paginador({ titulo, pagina, porPagina, total, filtrado = false, onPasar }: PropsPaginador) {
  const paginas = Math.ceil(total / porPagina);
  const desde = (pagina - 1) * porPagina + 1;
  return (
    <>
      <p className="datos-nota">
        Mostrando {desde} a {Math.min(total, desde + porPagina - 1)} de {total}
        {filtrado && ' con estos filtros'}
      </p>
      {paginas > 1 && (
        <div className="datos-paginas">
          <button type="button" className="datos-boton" disabled={pagina === 1} onClick={() => onPasar(pagina - 1)}>
            Anterior
          </button>
          <button type="button" className="datos-boton" disabled={pagina === paginas} onClick={() => onPasar(pagina + 1)}>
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
