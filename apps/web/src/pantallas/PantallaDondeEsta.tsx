/**
 * Dónde está la plataforma (WP-3.2, F-8, `#/territorio`): los 19 departamentos
 * en orden alfabético, cada uno con su estado. No los compara ni los ordena (R5).
 */
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { EstadoDeLugar } from '../components/lugar/PiezasDeLugar';
import { useLectura } from '../hooks/useLectura';
import { ESTADOS, leerDepartamentos } from '../lib/expediente';
import { hashDeExpediente } from '../lib/lugarElegido';

const leer = () => leerDepartamentos();

export default function PantallaDondeEsta() {
  const lectura = useLectura(leer, 'san-juan');
  return (
    <div className="card pantalla-datos pantalla-lugar">
      <p>
        <a className="datos-enlace" href="#portal">
          <span aria-hidden="true">‹&nbsp;</span>Portal
        </a>
      </p>
      <TituloDePantalla>Dónde está la plataforma</TituloDePantalla>
      <section className="datos-seccion" aria-labelledby="donde-estados">
        <h2 id="donde-estados">Cómo se lee cada estado</h2>
        <ul className="lugar-leyenda">
          {ESTADOS.map(({ estado, ayuda }) => (
            <li key={estado}>
              <EstadoDeLugar estado={estado} />
              <span>{ayuda}</span>
            </li>
          ))}
        </ul>
      </section>
      <SeccionDeLectura
        id="donde-departamentos"
        titulo="San Juan"
        lectura={lectura}
        espera="Cargando los departamentos…"
        vacio="No hay departamentos cargados."
        estaVacia={({ lugares }) => lugares.length === 0}
        lleno={({ lugares, por_estado }) => (
          <>
            <p>
              {por_estado.activo} de {lugares.length} departamentos activos
            </p>
            <p className="datos-nota">En orden alfabético. No comparamos lugares.</p>
            <ul className="lugar-lista">
              {lugares.map((l) => (
                <li key={l.clave}>
                  <a href={hashDeExpediente(l.clave)}>
                    <span>{l.nombre}</span>
                    <EstadoDeLugar estado={l.estado} />
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      />
    </div>
  );
}
