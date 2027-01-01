/** «Tus datos» de Mi cuenta (WP-2.9): descargarlos, corregirlos, el segundo paso, cerrar todas las sesiones y borrar la cuenta. */
import { useRef, useState } from 'react';
import { borrarTodosLosBorradores, cuantosBorradores } from '../../lib/borradoresDeOfertas';
import { causaDeCuenta } from '../../lib/cuentaEnPalabras';
import { FallaEnPalabras, type CausaFalla } from '../FallaEnPalabras';
import { clienteCuenta } from './clienteCuenta';
import { descargarCopia } from './descargarCopia';

export interface PropsTusDatos {
  /** De quién es: sus borradores están en este teléfono. */
  cuenta: string;
  esVisitante: boolean;
  /** Las sesiones ya están cerradas: también esta. */
  alCerrarTodas: () => void;
  alVencerse: () => void;
}

export function TusDatos({ cuenta, esVisitante, alCerrarTodas, alVencerse }: PropsTusDatos) {
  const [descarga, setDescarga] = useState<'nada' | 'bajando' | 'lista'>('nada');
  const [preguntando, setPreguntando] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const [borrarBorradores, setBorrarBorradores] = useState(false);
  const borradores = preguntando ? cuantosBorradores(cuenta) : 0;
  const [falla, setFalla] = useState<{ causa: CausaFalla; de: 'descarga' | 'cierre' } | null>(null);
  const botonDescarga = useRef<HTMLButtonElement>(null);
  const botonCerrar = useRef<HTMLButtonElement>(null);

  const descargar = async () => {
    if (descarga === 'bajando') return;
    setFalla(null);
    setDescarga('bajando');
    try {
      await descargarCopia();
      setDescarga('lista');
    } catch (error) {
      setDescarga('nada');
      setFalla({ causa: causaDeCuenta(error), de: 'descarga' });
    }
  };
  const cerrarTodas = async () => {
    if (cerrando) return;
    setFalla(null);
    setCerrando(true);
    try {
      await clienteCuenta.revocarSesiones();
      if (borrarBorradores) borrarTodosLosBorradores(cuenta);
      alCerrarTodas();
    } catch (error) {
      setCerrando(false);
      setPreguntando(false);
      setFalla({ causa: causaDeCuenta(error), de: 'cierre' });
    }
  };
  const fallaDe = (cual: 'descarga' | 'cierre') =>
    falla?.de === cual && (
      <FallaEnPalabras
        causa={falla.causa}
        onReintentar={() => {
          (cual === 'descarga' ? botonDescarga : botonCerrar).current?.focus();
          if (cual === 'descarga') void descargar();
          else setFalla(null);
        }}
        onIngresar={alVencerse}
      />
    );

  return (
    <section className="datos-seccion" aria-labelledby="cuenta-datos">
      <h2 id="cuenta-datos">Tus datos</h2>
      <p>
        La ley de protección de datos personales (Ley 25.326) te deja ver, corregir y borrar lo que guardamos de vos.
      </p>
      <button
        ref={botonDescarga}
        type="button"
        className="datos-boton"
        aria-disabled={descarga === 'bajando'}
        onClick={() => void descargar()}
      >
        {descarga === 'bajando' ? 'Descargando…' : 'Descargar mis datos'}
      </button>
      <p className="datos-nota">Una copia de los datos de tu cuenta y de los registros de lo que hiciste.</p>
      <p role="status">{descarga === 'lista' && '✓ La copia quedó en tus descargas.'}</p>
      {fallaDe('descarga')}
      <p>
        <a className="datos-enlace" href="#/mi/corregir">
          Corregir mis datos
        </a>
      </p>
      {!esVisitante && (
        <>
          <p>
            <a className="datos-enlace" href="#/mi/segundo-paso">
              Segundo paso para entrar
            </a>
          </p>
          <p className="datos-nota">Un código de tu teléfono, además de la contraseña.</p>
        </>
      )}
      {preguntando ? (
        <div className="cuenta-pregunta" role="group" aria-labelledby="cuenta-pregunta">
          <p id="cuenta-pregunta" tabIndex={-1} ref={(p) => p?.focus()}>
            ¿Cerramos tu sesión en todos los dispositivos?
          </p>
          {borradores > 0 && (
            <label>
              <input type="checkbox" checked={borrarBorradores} onChange={(e) => setBorrarBorradores(e.target.checked)} /> Borrar también{' '}
              {borradores === 1 ? 'mi borrador de oferta' : `mis ${borradores} borradores de ofertas`} de este teléfono
            </label>
          )}
          <div className="datos-paginas">
            <button type="button" className="datos-boton" aria-disabled={cerrando} onClick={() => void cerrarTodas()}>
              {cerrando ? 'Cerrando…' : 'Sí, cerrar todas'}
            </button>
            <button
              type="button"
              className="datos-boton"
              onClick={() => {
                setPreguntando(false);
                requestAnimationFrame(() => botonCerrar.current?.focus());
              }}
            >
              Volver
            </button>
          </div>
        </div>
      ) : (
        <button
          ref={botonCerrar}
          type="button"
          className="datos-boton"
          onClick={() => {
            setFalla(null);
            setPreguntando(true);
          }}
        >
          Cerrar sesión en todos los dispositivos
        </button>
      )}
      <p className="datos-nota">
        Cierra tu sesión en todos tus dispositivos, también en este. Después tenés que ingresar de nuevo.
      </p>
      {fallaDe('cierre')}
      <p>
        <a className="datos-enlace" href="#/mi/borrar">
          Borrar mi cuenta
        </a>
      </p>
    </section>
  );
}
