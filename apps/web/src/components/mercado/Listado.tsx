/** La lista de ofertas o la guía de comercios, con su orden, su cantidad y la página que sigue (5.10). */
import { useState, type ReactNode } from 'react';
import { usePaginas } from '../../hooks/usePaginas';
import { leerCuerpo } from '../../lib/lectura';
import * as M from '../../lib/mercado';
import type { Punto } from '../../lib/murales';
import { Comercio, ComprasCerradas, EsperaOFalla, HastaDonde, Oferta, Ordenar, useFocoAlSeguir } from './Piezas';

type Pagina = M.PaginaDeOfertas | M.PaginaDeComercios;

export function Listado({ que, e, lugar, alCambiar, limpio, contar = 'ofertas', children }: {
  que: M.QueSeVe;
  e: M.Eleccion;
  lugar: string | null;
  alCambiar: (cambio: M.Eleccion) => void;
  /** La dirección sin filtros ni palabras; null si no hay nada puesto. */
  limpio: string | null;
  contar?: 'ofertas' | 'trabajos';
  /** Lo que va entre «¿Hasta dónde?» y el orden. */
  children?: ReactNode;
}) {
  // La ubicación vive acá: se va al cerrar la pantalla, y no llega a la dirección ni al teléfono.
  const [yo, setYo] = useState<Punto | null>(null);
  const orden: M.OrdenALaVista = yo !== null ? 'cerca' : que === 'comercios' && e.orden === 'precio' ? 'lugar' : (e.orden ?? 'lugar');
  const camino = M.camino(que, lugar, e);
  const { leido, falla, pidiendo, mas, reintentar } = usePaginas<Pagina>(yo === null ? camino : `cerca ${yo.lat} ${yo.lng} ${camino}`, (seguir) =>
    yo === null ? leerCuerpo(M.camino(que, lugar, e, seguir), ['data']) : M.pedirCerca<Pagina>(que, lugar, e, yo, seguir),
  );
  const { ref, enfocar } = useFocoAlSeguir<HTMLParagraphElement>();
  const p = leido?.primera ?? null;
  const ahi = p?.escalones.find((x) => x.clave === p.en);
  const cuantas = (x: Pagina['escalones'][number]) => ('comercios' in x ? x.comercios : x.ofertas);
  const [uno, varios] = que === 'comercios' ? ['comercio', 'comercios'] : contar === 'trabajos' ? ['trabajo', 'trabajos'] : ['oferta', 'ofertas'];
  const filas = (leido?.paginas.flat() ?? []) as Array<M.OfertaEnLista | M.ComercioEnLista>;
  const grupos = que === 'ofertas' && orden === 'precio' ? M.enGrupos(filas as M.OfertaEnLista[], M.grupoDePrecio) : [{ titulo: '', filas }];
  return (
    <>
      {p !== null && <ComprasCerradas abiertas={p.compras_abiertas} lugar={p.lugar} />}
      {p !== null && (
        <>
          <HastaDonde<Pagina['escalones'][number]> escalones={p.escalones} en={p.en} cuantos={(x) => ('comercios' in x ? M.cuantos(x.comercios, 'comercio', 'comercios') : M.cuantos(x.con_ofertas, 'comercio', 'comercios'))} alElegir={(hasta) => alCambiar({ hasta })} />
          {yo === null && <p className="datos-nota">{M.porQueEmpieza(p, e.hasta !== undefined, 'comercios')}</p>}
        </>
      )}
      {children}
      <Ordenar
        ordenes={que === 'ofertas' ? ['lugar', 'cerca', 'nuevo', 'precio'] : ['lugar', 'cerca', 'nuevo']}
        orden={orden}
        que={que}
        conLugar={lugar !== null}
        alUbicar={(punto) => setYo(M.redondear(punto))}
        alElegir={(o) => {
          setYo(null);
          alCambiar({ orden: o });
        }}
      />
      <section className="datos-seccion" aria-labelledby="mercado-cuantas">
        {p === null || ahi === undefined ? (
          <>
            <h2 id="mercado-cuantas">{que === 'comercios' ? 'Comercios' : 'Ofertas'}</h2>
            <EsperaOFalla falla={falla} espera="Cargando la vidriera…" alReintentar={reintentar} />
          </>
        ) : (
          <>
            <div role="status">
              <h2 id="mercado-cuantas">
                {M.cuantos(cuantas(ahi), uno, varios)} en {M.nombreDe(ahi)}
              </h2>
            </div>
            {M.seAmplio(p) !== null && <p>{M.seAmplio(p)}</p>}
            {p.parecidas && <p>No había nada escrito así. Buscamos también cosas parecidas.</p>}
            {'hechas_aca' in ahi && ahi.ofertas > 0 && contar === 'ofertas' && (
              <p>
                {ahi.hechas_aca} de {ahi.ofertas} {ahi.hechas_aca === 1 ? 'dice que se hace' : 'dicen que se hacen'} en San Juan. Lo declara cada comercio.
              </p>
            )}
            {filas.length === 0 && (
              <>
                <p>{limpio === null ? 'Todavía nadie cargó nada acá, ni en el resto de San Juan. No quiere decir que no haya.' : 'No hay nada con esa búsqueda, ni en el resto de San Juan.'}</p>
                {limpio !== null && (
                  <a className="datos-boton mercado-opcion" href={limpio}>
                    Sacar los filtros
                  </a>
                )}
              </>
            )}
            {grupos.map((g) => (
              <div key={g.titulo}>
                {g.titulo !== '' && <p className="datos-nota">{g.titulo}</p>}
                <ul className="mercado-lista">{g.filas.map((f) => ('titulo' in f ? <Comercio key={f.id} c={f} /> : <Oferta key={f.id} o={f} />))}</ul>
              </div>
            ))}
            <p ref={ref} tabIndex={-1} className="mercado-resultados datos-nota" role="status">
              {filas.length > 0 && `Se ven ${filas.length} de ${cuantas(ahi)}.`}
            </p>
            {falla !== null && <EsperaOFalla falla={falla} espera="" alReintentar={() => void mas()} />}
            {leido!.siguiente !== null && (
              <button type="button" className="datos-boton" aria-disabled={pidiendo} onClick={async () => void ((await mas()) && enfocar())}>
                {pidiendo ? 'Un momento…' : 'Ver más'}
              </button>
            )}
          </>
        )}
      </section>
    </>
  );
}
