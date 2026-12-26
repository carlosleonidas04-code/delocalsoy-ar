/**
 * «Quién lo cuida» de un lugar (WP-3.2): con alias y nunca con nombre, sin
 * teléfonos ni correos. Si no hay nadie propio, va quién cuida el departamento,
 * aparte y con su nombre.
 */
import { useLectura } from '../../hooks/useLectura';
import {
  ambitoEnPalabras,
  avalEnPalabras,
  departamentoDe,
  leerExpediente,
  quienesCuidan,
  type ConDato,
  type Expediente,
} from '../../lib/expediente';
import { DatoDeArriba } from './PiezasDeLugar';

const leer = (clave: string) => leerExpediente(clave);

/** Hasta que una fuente diga quién mantiene cada cosa, no se nombra a nadie. */
const COSAS = ['Acequias y desagües', 'Árboles de la vereda', 'Luces de la calle', 'Plazas y parques', 'Veredas'];

function Personas({ cuida, departamento }: { cuida: ConDato<Expediente['cuida']>; departamento: string }) {
  const { referentes, mediadores } = cuida.dato;
  return (
    <>
      <p>Se muestran con un alias, nunca con su nombre.</p>
      {referentes.length > 0 && (
        <section className="datos-seccion" aria-labelledby="lugar-referentes">
          <h3 id="lugar-referentes">Referentes</h3>
          <p>Conocen el lugar y ayudan a que la plataforma sirva acá. No representan al municipio.</p>
          <ul>
            {referentes.map((r) => (
              <li key={`${r.alias}/${r.lugar.clave}`}>
                <strong>{r.alias}</strong>
                <span>{[ambitoEnPalabras(r.ambito), r.lugar.nombre].filter(Boolean).join(' · ')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {mediadores.length > 0 && (
        <section className="datos-seccion" aria-labelledby="lugar-mediacion">
          <h3 id="lugar-mediacion">Mediación</h3>
          <p>Cargan reportes de vecinos que no usan la plataforma.</p>
          <ul>
            {mediadores.map((m, i) => (
              <li key={i}>
                <strong>{m.rol}</strong>
                <span>{departamento}</span>
                <span>✓ {avalEnPalabras(m.aval)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export function QuienLoCuida({ expediente }: { expediente: Expediente }) {
  const { lugar, cuida } = expediente;
  const departamento = departamentoDe(expediente);
  const sinNadie = cuida.estado !== 'con_dato';
  const arriba = useLectura(leer, sinNadie && departamento.clave !== lugar.clave ? departamento.clave : null);
  const deArriba = arriba.datos?.cuida;
  return (
    <section className="datos-seccion" aria-labelledby="lugar-cuida">
      <h2 id="lugar-cuida">Quién lo cuida</h2>
      {sinNadie ? (
        <>
          <p>Todavía no hay referentes ni mediadores en este lugar.</p>
          <p>Los reportes de acá los revisa la moderación de {departamento.nombre}.</p>
          {deArriba?.estado === 'con_dato' && (
            <DatoDeArriba
              nombre={departamento.nombre}
              nota={
                deArriba.dato.mediadores.length > 0
                  ? 'Cuidan todo el departamento. Este lugar todavía no tiene a nadie propio.'
                  : 'Son de otros lugares del departamento. Este todavía no tiene a nadie propio.'
              }
            >
              {quienesCuidan(deArriba)}
            </DatoDeArriba>
          )}
        </>
      ) : (
        <>
          <Personas cuida={cuida} departamento={departamento.nombre} />
          <section className="datos-seccion" aria-labelledby="lugar-revisa">
            <h3 id="lugar-revisa">Quién revisa los reportes</h3>
            <p>La moderación de {departamento.nombre}.</p>
            <p>Cada decisión lleva un motivo que puede leer cualquiera.</p>
          </section>
        </>
      )}
      <section className="datos-seccion" aria-labelledby="lugar-mantiene">
        <h3 id="lugar-mantiene">Quién mantiene cada cosa</h3>
        <dl className="lugar-pares">
          {COSAS.map((cosa) => (
            <div key={cosa}>
              <dt>{cosa}</dt>
              <dd>A confirmar</dd>
            </div>
          ))}
        </dl>
        <p className="datos-nota">
          Se completa cuando haya una fuente que lo diga, con su fecha. Mientras tanto no nombramos a ningún organismo.
        </p>
      </section>
      <section className="datos-seccion" aria-labelledby="lugar-contacto">
        <h3 id="lugar-contacto">Cómo llegar a estas personas</h3>
        <p>No publicamos teléfonos ni correos. Si algo está mal en el lugar, reportalo: lo ven quienes lo cuidan.</p>
        <div className="lugar-acciones">
          <a className="datos-boton" href="#reportar">
            Reportar algo de acá
          </a>
          <a className="datos-boton" href="#preguntar">
            Preguntar
          </a>
        </div>
      </section>
      <details className="lugar-tipo">
        <summary>Cómo se elige a cada persona</summary>
        <p>
          <strong>Referente:</strong> lo propone la administración y lo ratifica la dirección de la plataforma.
        </p>
        <p>
          <strong>Mediación:</strong> le da su aval la asamblea o la comisión vecinal, que también se lo puede retirar.
        </p>
      </details>
    </section>
  );
}
