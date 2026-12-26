/**
 * «Lugares dentro de Capital» (WP-3.2): en orden alfabético, primero 5 y con
 * «Ver más» el resto, de a una página de la API.
 */
import { useEffect, useRef, useState } from 'react';
import { ESTADOS, leerHijos, nombreEscalon, type Expediente, type HijosDeLugar } from '../../lib/expediente';
import { FallaLectura } from '../../lib/lectura';
import { hashDeExpediente } from '../../lib/lugarElegido';
import { Esperando } from '../Esperando';
import { FallaEnPalabras } from '../FallaEnPalabras';
import { EstadoDeLugar } from './PiezasDeLugar';

const AL_ABRIR = 5;

export function LugaresDeAdentro({ lugar, hijos }: Pick<Expediente, 'lugar' | 'hijos'>) {
  const [lista, setLista] = useState<HijosDeLugar['lugares']>([]);
  const [pagina, setPagina] = useState(1);
  const [intento, setIntento] = useState(0);
  const [abierta, setAbierta] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [falla, setFalla] = useState<FallaLectura | null>(null);
  const cuenta = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (hijos.total === 0) return;
    let vivo = true;
    setCargando(true);
    setFalla(null);
    leerHijos(lugar.clave, pagina)
      .then(
        ({ lugares }) => {
          if (!vivo) return;
          setLista((antes) => [...antes, ...lugares.filter((l) => !antes.some((a) => a.clave === l.clave))]);
        },
        (error: unknown) => vivo && setFalla(error instanceof FallaLectura ? error : new FallaLectura('otra', '')),
      )
      .finally(() => vivo && setCargando(false));
    return () => {
      vivo = false;
    };
  }, [lugar.clave, pagina, intento, hijos.total]);

  if (hijos.total === 0) {
    return (
      <section className="datos-seccion">
        <p>Este lugar no tiene otros adentro.</p>
      </section>
    );
  }
  const aLaVista = abierta ? lista : lista.slice(0, AL_ABRIR);
  const verMas = () => {
    if (!abierta) setAbierta(true);
    else setPagina((n) => n + 1);
    // El botón puede no volver a estar: el foco queda en la cuenta, que es lo que cambió.
    cuenta.current?.focus();
  };
  return (
    <section className="datos-seccion" aria-labelledby="lugar-adentro">
      <h2 id="lugar-adentro">Lugares dentro de {lugar.nombre}</h2>
      <p>
        {hijos.total - hijos.por_estado.mapeado} de {hijos.total} con datos.{' '}
        {ESTADOS.filter(({ estado }) => hijos.por_estado[estado] > 0)
          .map(({ estado, texto }) => `${texto} ${hijos.por_estado[estado]}`)
          .join(' · ')}
      </p>
      <p className="datos-nota">En orden alfabético. No comparamos lugares.</p>
      <ul className="lugar-lista">
        {aLaVista.map((l) => (
          <li key={l.clave}>
            <a href={hashDeExpediente(l.clave)}>
              <span>{l.nombre}</span>
              <span>
                {[nombreEscalon(l.escalon), l.arriba?.nombre].filter(Boolean).join(' · ')} · <EstadoDeLugar estado={l.estado} />
              </span>
            </a>
          </li>
        ))}
      </ul>
      {cargando && lista.length === 0 && <Esperando texto="Cargando los lugares…" onReintentar={() => setIntento((n) => n + 1)} />}
      {falla !== null && (
        <FallaEnPalabras
          causa={falla.causa}
          detalle={{ camino: falla.camino, codigo: falla.codigo }}
          tomaElFoco={false}
          onReintentar={() => setIntento((n) => n + 1)}
        />
      )}
      {lista.length > 0 && (
        <p ref={cuenta} tabIndex={-1} role="status" className="datos-nota">
          {cargando ? 'Cargando más lugares…' : `Mostrando ${aLaVista.length} de ${hijos.total}.`}
        </p>
      )}
      {falla === null && lista.length > 0 && aLaVista.length < hijos.total && (
        <button type="button" className="datos-boton" disabled={cargando} onClick={verMas}>
          Ver más
        </button>
      )}
      <p>
        <a className="datos-enlace" href="#/territorio">
          Buscar otro lugar
        </a>
      </p>
    </section>
  );
}
