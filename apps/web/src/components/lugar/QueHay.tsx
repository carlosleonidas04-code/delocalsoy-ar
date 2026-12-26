/** «Qué hay» de un lugar (WP-3.2): por tipo, en orden alfabético y con su fuente. */
import {
  coberturaEnPalabras,
  cuantoHay,
  cuantosDeAdentro,
  deCuantasFuentes,
  fuenteEnPalabras,
  lugaresYServicios,
  type Expediente,
} from '../../lib/expediente';

export function QueHay({ expediente: { hay, hijos } }: { expediente: Expediente }) {
  if (hay.estado !== 'con_dato') {
    return (
      <section className="datos-seccion" aria-labelledby="lugar-hay">
        <h2 id="lugar-hay">Qué hay</h2>
        <p>Sin dato todavía.</p>
        <p>Nadie publicó datos de este lugar todavía. No quiere decir que no haya nada.</p>
        <div className="lugar-acciones">
          <a className="datos-boton" href="#reportar">
            Reportar algo de acá
          </a>
          <a className="datos-boton" href="#/territorio">
            Ver dónde hay datos
          </a>
        </div>
      </section>
    );
  }
  const fuentes = deCuantasFuentes(hay.fuentes);
  return (
    <section className="datos-seccion" aria-labelledby="lugar-hay">
      <h2 id="lugar-hay">Qué hay</h2>
      <p>
        <strong>{lugaresYServicios(cuantoHay(hay))}</strong>
        {fuentes !== null && `, de ${fuentes}`}.
      </p>
      {hijos.total > 0 && (
        <p>
          {hay.cobertura.con > 0
            ? `Hay datos de ${coberturaEnPalabras(hay.cobertura)} de adentro. En los demás no quiere decir que no haya nada: nadie lo cargó todavía.`
            : `Adentro hay ${cuantosDeAdentro(hay.cobertura)}, todavía sin datos propios. No quiere decir que no haya nada: nadie lo cargó todavía.`}
        </p>
      )}
      {hay.dato.por_tipo.map((t) => (
        // Con el mismo nombre se abren de a uno.
        <details key={t.tipo} name="lugar-tipos" className="lugar-tipo">
          <summary>
            {t.nombre} <span>· {t.cantidad}</span>
          </summary>
          <ul>
            {t.ejemplos.map((e, i) => (
              <li key={i}>
                <strong>{e.nombre}</strong>
                <span>{e.lugar.nombre}</span>
                {e.protegido && <span>Lugar protegido: mostramos la zona, no el punto exacto.</span>}
              </li>
            ))}
          </ul>
          {t.cantidad > t.ejemplos.length && (
            <p className="datos-nota">
              Van los primeros {t.ejemplos.length} de {t.cantidad}, en orden alfabético.
            </p>
          )}
          {t.fuentes.length === 0 ? (
            <p className="datos-nota">Fuente: sin dato.</p>
          ) : (
            t.fuentes.map((f) => (
              <p key={f.nombre} className="datos-nota">
                Fuente: {fuenteEnPalabras(f)}
              </p>
            ))
          )}
        </details>
      ))}
      <p className="datos-nota">Los tipos van en orden alfabético. Decimos qué hay, no si alcanza.</p>
      <div className="lugar-acciones">
        <a className="datos-boton" href="#mapa">
          Ver en el mapa
        </a>
        <a className="datos-boton" href="#/datos">
          De dónde salen los datos
        </a>
      </div>
    </section>
  );
}
