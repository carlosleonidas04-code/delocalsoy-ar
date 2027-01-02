/** La vidriera (5.10, parte B, `#/mercado/ofertas` y `#/mercado/comercios`): qué se ofrece y qué comercios hay. */
import { AL_MERCADO, Buscar, SUMAR_COMERCIO } from '../components/mercado/Piezas';
import { Filtros, nombreDelRubro } from '../components/mercado/Filtros';
import { Listado } from '../components/mercado/Listado';
import { PantallaDelPortal } from '../components/portal/Piezas';
import { nombreDepartamento } from '../lib/departamentos';
import * as M from '../lib/mercado';
import type { PropsDelMercado } from './PantallaMercado';

export default function PantallaVidriera({ elegido, busqueda, que }: PropsDelMercado & { que: M.QueSeVe }) {
  const lugar = M.lugarDe(elegido);
  const e = M.leerEleccion(busqueda, lugar);
  const esta = que === 'ofertas' ? 'vidriera' : 'guia';
  const ir = (cambio: M.Eleccion) => {
    window.location.hash = M.hashDe(esta, { ...e, ...cambio }, lugar);
  };
  const hayPuesto = e.q !== undefined || e.tipo !== undefined || (que === 'comercios' ? e.rubro !== undefined : M.cuantosPuestos(e) > 0);
  const rubro = e.rubro === undefined ? null : nombreDelRubro(e.rubro);
  return (
    <PantallaDelPortal titulo="La vidriera" vuelve={AL_MERCADO}>
      {/* El lugar, el rubro y la búsqueda se conservan al pasar de una a otra. */}
      <nav className="lugar-partes" aria-label="Qué se ve">
        {([['vidriera', 'Productos y servicios'], ['guia', 'Comercios']] as const).map(([p, texto]) => (
          <a key={p} href={M.hashDe(p, e, lugar)} aria-current={p === esta ? 'page' : undefined}>
            {texto}
          </a>
        ))}
      </nav>
      {rubro !== null && <p>{rubro}</p>}
      <Listado key={que} que={que} e={e} lugar={lugar} alCambiar={ir} limpio={hayPuesto ? M.hashDe(esta) : null}>
        <Buscar id="vidriera-q" titulo="Buscá por nombre" valor={e.q ?? ''} alBuscar={(q) => ir({ q })} />
        <Filtros e={e} que={que} departamento={nombreDepartamento(elegido?.departamento)} alCambiar={ir} />
      </Listado>
      <p>
        <a className="datos-enlace" href={SUMAR_COMERCIO}>
          Sumar un comercio
        </a>
      </p>
    </PantallaDelPortal>
  );
}
