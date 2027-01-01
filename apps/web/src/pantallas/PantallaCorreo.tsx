/** «Tu correo» (8.2 y 8.4): se llega desde el enlace, para confirmarlo (`#/correo/confirmar/…`) o para cambiarlo (`#/correo/cambiar/…`). */
import { useState } from 'react';
import { clienteCuentaPropia } from '../components/cuenta/useGuardar';
import '../components/datos/datos.css';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/ingreso/ingreso.css';
import { ErrorDeCuenta } from '../lib/cuentaPropia';
import { clientePorCorreo, SIN_CONEXION, type QueAbre, type Resultado } from '../lib/porCorreo';
import { puedeHaberSesion } from '../lib/renovarSesion';

const BOTON = 'crear-cuenta-vecino__boton';

/** Otro enlace para confirmar lo pide la cuenta: hay que haber entrado. */
function MandarmeOtro() {
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');
  const conSesion = puedeHaberSesion();
  const mandar = async () => {
    if (ocupado) return;
    setError('');
    setOcupado(true);
    try {
      setAviso((await clienteCuentaPropia.pedirConfirmar()) ? '✓ Tu correo ya está confirmado.' : 'Listo. Te mandamos otro. Usá el último que te llegue.');
    } catch (e) {
      setError(e instanceof ErrorDeCuenta ? e.message : SIN_CONEXION);
    } finally {
      setOcupado(false);
    }
  };
  return (
    <>
      {conSesion && (
        <button type="button" className={BOTON} aria-disabled={ocupado} onClick={() => void mandar()}>
          {ocupado ? 'Un momento…' : 'Mandarme otro'}
        </button>
      )}
      <p role="status">{aviso}</p>
      {error !== '' && <p role="alert">{error}</p>}
      {(!conSesion || error !== '') && (
        <p>
          <a className="datos-enlace" href="#/mi">
            Ingresá y pedí otro desde Mi cuenta
          </a>
        </p>
      )}
    </>
  );
}

export default function PantallaCorreo({ que, enlace }: { que: QueAbre; enlace: string }) {
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const aceptar = async () => {
    if (ocupado) return;
    setOcupado(true);
    setResultado(await clientePorCorreo.abrir(que, enlace));
    setOcupado(false);
  };

  // Abrirlo no alcanza: la dirección pudo estar mal escrita y haberle llegado a otra persona.
  if (resultado === null) {
    return (
      <div className="card pantalla-datos por-correo" key="preguntar">
        <TituloDePantalla>{que === 'confirmar' ? 'Confirmá tu correo' : 'Tu correo nuevo'}</TituloDePantalla>
        <p>{que === 'confirmar' ? 'Con este correo se hizo una cuenta. ¿Es tuya?' : 'Una cuenta pidió usar este correo. ¿Es la tuya?'}</p>
        <button type="button" className={`${BOTON} ${BOTON}--primario`} aria-disabled={ocupado} onClick={() => void aceptar()}>
          {ocupado ? 'Un momento…' : que === 'confirmar' ? 'Confirmar mi correo' : 'Usar este correo'}
        </button>
        <h2>¿No fuiste vos?</h2>
        <p>Cerrá esta página. Si nadie toca el botón, no cambia nada.</p>
      </div>
    );
  }
  const aMiCuenta = (
    <a className={`${BOTON} ${BOTON}--primario`} href="#/mi">
      Ir a Mi cuenta
    </a>
  );
  return (
    <div className="card pantalla-datos por-correo" key={resultado}>
      <TituloDePantalla>Tu correo</TituloDePantalla>
      {resultado === 'listo' ? (
        <>
          <p>{que === 'confirmar' ? '✓ Tu correo quedó confirmado.' : '✓ Tu correo cambió. Desde ahora entrás con el nuevo.'}</p>
          {que === 'confirmar' && <p>Ya podés recuperar la contraseña si un día la perdés.</p>}
          {aMiCuenta}
        </>
      ) : resultado === 'no_sirve' ? (
        <>
          <h2>Este enlace ya no sirve</h2>
          <p>Venció o ya se usó.</p>
          {que === 'confirmar' ? (
            <MandarmeOtro />
          ) : (
            <p>
              <a className="datos-enlace" href="#/mi/corregir">
                Pedir el cambio de nuevo
              </a>
            </p>
          )}
        </>
      ) : resultado === 'ocupado' ? (
        <>
          <p>Ese correo ya tiene una cuenta. La tuya sigue con el de antes.</p>
          {aMiCuenta}
        </>
      ) : (
        <>
          <p role="alert">{SIN_CONEXION}</p>
          <button type="button" className={`${BOTON} ${BOTON}--primario`} aria-disabled={ocupado} onClick={() => void aceptar()}>
            {ocupado ? 'Un momento…' : 'Probar de nuevo'}
          </button>
        </>
      )}
    </div>
  );
}
