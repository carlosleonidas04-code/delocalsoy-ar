/**
 * Oficios y servicios (5.10, parte B, `#/mercado/oficios`): quién arregla o hace un
 * trabajo. Las clases, los turnos y los alquileres se suman cuando existan.
 */
import { AL_MERCADO, Buscar, SUMAR_COMERCIO } from '../components/mercado/Piezas';
import { Listado } from '../components/mercado/Listado';
import { PantallaDelPortal } from '../components/portal/Piezas';
import * as M from '../lib/mercado';
import type { PropsDelMercado } from './PantallaMercado';

export default function PantallaOficios({ elegido, busqueda }: PropsDelMercado) {
  const lugar = M.lugarDe(elegido);
  const { q, hasta, orden } = M.leerEleccion(busqueda, lugar);
  const e: M.Eleccion = { ...(q && { q }), ...(hasta && { hasta }), ...(orden && { orden }) };
  const ir = (cambio: M.Eleccion) => {
    window.location.hash = M.hashDe('oficios', { ...e, ...cambio }, lugar);
  };
  return (
    <PantallaDelPortal titulo="Oficios y servicios" vuelve={AL_MERCADO}>
      <p>Arreglos y trabajos. El precio lo pone quien ofrece.</p>
      <Listado que="ofertas" contar="trabajos" e={{ ...e, tipo: 'trabajo' }} lugar={lugar} alCambiar={ir} limpio={q === undefined ? null : M.hashDe('oficios')}>
        <Buscar id="oficios-q" titulo="¿Qué hay que hacer?" ejemplo="Enchufes, ruedos, cámaras…" valor={q ?? ''} alBuscar={(nueva) => ir({ q: nueva })} />
      </Listado>
      <section className="datos-seccion" aria-labelledby="oficios-sumar">
        <h2 id="oficios-sumar">¿Sabés hacer algo?</h2>
        <div className="lugar-acciones">
          <a className="datos-boton" href={SUMAR_COMERCIO}>
            Sumar mi oficio
          </a>
        </div>
      </section>
    </PantallaDelPortal>
  );
}
