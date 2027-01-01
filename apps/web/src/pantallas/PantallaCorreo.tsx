/** «Tu correo» (8.2 y 8.4): se llega desde el enlace, para confirmarlo (`#/correo/confirmar/…`), para cambiarlo (`#/correo/cambiar/…`) o para decir «No fui yo» (`#/correo/no-fui-yo/…`, 8.1). */
import { useState } from 'react';
import { clienteCuentaPropia } from '../components/cuenta/useGuardar';
import '../components/datos/datos.css';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/ingreso/ingreso.css';
import { ErrorDeCuenta } from '../lib/cuentaPropia';
import { clientePorCorreo, SIN_CONEXION, type QueAbre, type Resultado } from '../lib/porCorreo';
import { puedeHaberSesion } from '../lib/renovarSesion';

const PREGUNTA: Record<QueAbre, { titulo: string; texto: string; boton: string }> = {
  confirmar: { titulo: 'Confirmá tu correo', texto: 'Con este correo se hizo una cuenta. ¿Es tuya?', boton: 'Confirmar mi correo' },
  cambiar: { titulo: 'Tu correo nuevo', texto: 'Una cuenta pidió usar este correo. ¿Es la tuya?', boton: 'Usar este correo' },
  'no-fui-yo': { titulo: 'Pidieron sacar tu segundo paso', texto: 'Alguien que sabe tu contraseña pidió entrar sin el código. Si no fuiste vos, cancelalo.', boton: 'No fui yo' },
};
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
        <TituloDePantalla>{PREGUNTA[que].titulo}</TituloDePantalla>
        <p>{PREGUNTA[que].texto}</p>
        <button type="button" className={`${BOTON} ${BOTON}--primario`} aria-disabled={ocupado} onClick={() => void aceptar()}>
          {ocupado ? 'Un momento…' : PREGUNTA[que].boton}
        </button>
        <h2>{que === 'no-fui-yo' ? '¿Fuiste vos?' : '¿No fuiste vos?'}</h2>
        <p>Cerrá esta página. Si nadie toca el botón, no cambia nada.</p>
      </div>
    );
  }
  if (que === 'no-fui-yo' && resultado !== 'sin_conexion') {
    return (
      <div className="card pantalla-datos por-correo" key={resultado}>
        <TituloDePantalla>No fui yo</TituloDePantalla>
        {resultado === 'listo' ? (
          <>
            <p>✓ Lo cancelamos. Tu segundo paso sigue activo y cerramos todas las sesiones.</p>
            <p>Quien lo pidió sabe tu contraseña. Cambiala ahora.</p>
          </>
        ) : resultado === 'tarde' ? (
          <>
            <p role="alert">Ya habíamos sacado el segundo paso. Cerramos todas las sesiones.</p>
            <p>Quien lo pidió sabe tu contraseña. Cambiala ahora y activá de nuevo el segundo paso.</p>
          </>
        ) : (
          <>
            <h2>Este enlace ya no sirve</h2>
            <p>Ya se usó o el pedido se cerró. Si no lo pediste vos, cambiá tu contraseña.</p>
          </>
        )}
        <a className={`${BOTON} ${BOTON}--primario`} href="#/recuperar">
          Cambiar la contraseña
        </a>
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
