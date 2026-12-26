/** «Tus datos» de Mi cuenta (WP-2.9): descargarlos, ir al segundo paso y cerrar todas las sesiones. */
import { useRef, useState } from 'react';
import { causaDeCuenta } from '../../lib/cuentaEnPalabras';
import { FallaEnPalabras, type CausaFalla } from '../FallaEnPalabras';
import { clienteCuenta } from './clienteCuenta';

/** Baja la copia con el día en el nombre: el código de cuenta no queda en la carpeta de descargas. */
async function descargarCopia() {
  const datos = await clienteCuenta.exportarDatos();
  const url = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `delocalsoy-mis-datos-${new Date().toLocaleDateString('sv-SE')}.json`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}

export interface PropsTusDatos {
  esVisitante: boolean;
  /** Las sesiones ya están cerradas: también esta. */
  alCerrarTodas: () => void;
  alVencerse: () => void;
}

export function TusDatos({ esVisitante, alCerrarTodas, alVencerse }: PropsTusDatos) {
  const [descarga, setDescarga] = useState<'nada' | 'bajando' | 'lista'>('nada');
  const [preguntando, setPreguntando] = useState(false);
  const [cerrando, setCerrando] = useState(false);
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
        Desde acá ya podés verlos; corregirlos y borrar la cuenta todavía no.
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
    </section>
  );
}
