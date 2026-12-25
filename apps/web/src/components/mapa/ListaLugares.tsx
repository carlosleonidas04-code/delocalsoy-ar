/**
 * DELocalSoy.AR — «Los lugares, en lista» (WP-2.5, ficha §8.2): lo mismo que
 * se ve en el mapa, en texto. De a 20 y en orden alfabético, sin ranking.
 */
import { useEffect, useRef, useState } from 'react';
import { llevarA } from '../../lib/llevarA';

export const POR_PAGINA = 20;
const SIN_LUGARES =
  'Todavía no hay lugares cargados para esto. Que no figure ninguno no quiere decir que no existan.';

export interface FilaLugar {
  id: string;
  nombre: string;
  detalle: string;
  /** La dirección que abre, si es un lugar con pantalla propia. */
  href?: string;
  /** Está en el mapa: al tocarla se muestra ahí. */
  enElMapa?: boolean;
}

export interface PropsListaLugares {
  filas: readonly FilaLugar[];
  /** Cambia con el lugar y las capas: la lista vuelve a la primera página. */
  de: string;
  /** Qué abarca la lista, si hace falta aclararlo. */
  nota?: string | null;
  /** Qué decir si no hay filas. */
  vacia?: string;
  onVerEnMapa: (id: string) => void;
}

export function ListaLugares({ filas, de, nota = null, vacia = SIN_LUGARES, onVerEnMapa }: PropsListaLugares) {
  const [pedida, setPedida] = useState({ de, pagina: 1 });
  const titulo = useRef<HTMLHeadingElement>(null);
  const paginas = Math.max(1, Math.ceil(filas.length / POR_PAGINA));
  const pagina = pedida.de === de ? Math.min(pedida.pagina, paginas) : 1;
  const desde = (pagina - 1) * POR_PAGINA;
  const aLaVista = filas.slice(desde, desde + POR_PAGINA);

  const pasar = useRef(false);
  useEffect(() => {
    if (pasar.current) titulo.current?.focus();
    pasar.current = false;
  }, [pagina]);
  const irA = (nueva: number) => {
    pasar.current = true;
    setPedida({ de, pagina: nueva });
  };

  return (
    <section className="lista-lugares" aria-labelledby="lista-lugares-titulo">
      <h3 id="lista-lugares-titulo" ref={titulo} tabIndex={-1}>
        Los lugares, en lista
      </h3>
      <p className="mapa-nota">Lo mismo que ves en el mapa, en texto.</p>
      {nota !== null && <p className="mapa-nota">{nota}</p>}
      {filas.length === 0 ? (
        <p>{vacia}</p>
      ) : (
        <>
          <ul>
            {aLaVista.map((f) => {
              const texto = (
                <>
                  <strong>{f.nombre}</strong>
                  <span>{f.detalle}</span>
                </>
              );
              return (
                <li key={f.id}>
                  {f.href !== undefined ? (
                    <a className="lista-lugares__fila" href={f.href}>{texto}</a>
                  ) : f.enElMapa ? (
                    <button type="button" className="lista-lugares__fila" onClick={() => onVerEnMapa(f.id)}>
                      {texto}
                    </button>
                  ) : (
                    <div className="lista-lugares__fila">{texto}</div>
                  )}
                </li>
              );
            })}
          </ul>
          <p>
            Mostrando {desde + 1} a {desde + aLaVista.length} de {filas.length}
            {paginas > 1 && ` · Página ${pagina} de ${paginas}`}
          </p>
          <p className="sr-only" role="status">
            {paginas > 1 ? `Página ${pagina} de ${paginas}` : ''}
          </p>
          {paginas > 1 && (
            <div className="mapa-botones">
              <button type="button" className="mapa-boton" disabled={pagina === 1} onClick={() => irA(pagina - 1)}>
                Anterior
              </button>
              <button type="button" className="mapa-boton" disabled={pagina === paginas} onClick={() => irA(pagina + 1)}>
                Siguiente
              </button>
            </div>
          )}
          <p className="mapa-nota">En orden alfabético.</p>
        </>
      )}
      {/* La lista queda debajo del mapa: esto vuelve arriba sin recorrerla entera. */}
      <button type="button" className="mapa-boton" onClick={() => llevarA('cartografia-entrada')}>
        Volver al mapa
      </button>
    </section>
  );
}
