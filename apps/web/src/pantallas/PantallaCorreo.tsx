/** «Tu correo» (8.2 y 8.4): se llega desde el enlace, para confirmarlo (`#/correo/confirmar/…`) o para cambiarlo (`#/correo/cambiar/…`). */
import { useEffect, useRef, useState } from 'react';
import { clienteCuentaPropia } from '../components/cuenta/useGuardar';
import '../components/datos/datos.css';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { Esperando } from '../components/Esperando';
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
  const pedido = useRef(false);
  const abrir = () => {
    setResultado(null);
    void clientePorCorreo.abrir(que, enlace).then(setResultado);
  };
  // Una sola vez: el enlace se gasta al abrirlo y el segundo pedido diría que no sirve.
  useEffect(() => {
    if (pedido.current) return;
    pedido.current = true;
    abrir();
  });

  if (resultado === null) {
    return (
      <div className="card pantalla-datos por-correo" key="abriendo">
        <Esperando texto="Abriendo el enlace…" onReintentar={abrir} />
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
          <button type="button" className={`${BOTON} ${BOTON}--primario`} onClick={abrir}>
            Probar de nuevo
          </button>
        </>
      )}
    </div>
  );
}
