/** «Recuperar la contraseña» (`#/recuperar`, `ola2-clave`) y «Elegir una contraseña nueva» (`#/clave-nueva/:enlace`, `ola2-clavenueva`), 8.3. */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import '../components/datos/datos.css';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { Esperando } from '../components/Esperando';
import { CampoClave } from '../components/ingreso/CampoClave';
import { CLAVE_MINIMA, TEXTO_NOTA_CLAVE } from '../lib/ingresoCuenta';
import { clientePorCorreo, CORREO_INCOMPLETO, correoIncompleto, fallaAlPedir, SIN_CONEXION } from '../lib/porCorreo';

const BOTON = 'crear-cuenta-vecino__boton';
const PRINCIPAL = `${BOTON} ${BOTON}--primario`;
const CAJA = 'card pantalla-datos segundo-paso por-correo';
const AIngresar = () => (
  <p>
    <a className="datos-enlace" href="#/mi">
      Ingresar
    </a>
  </p>
);

function YaNoUsoEseCorreo() {
  return (
    <>
      <h2>¿Ya no usás ese correo?</h2>
      <p>
        Sin ese correo no podemos comprobar que la cuenta es tuya, así que no la podemos recuperar. Podés crear otra. Lo que
        reportaste sigue publicado, sin tu nombre.
      </p>
      <p>
        <a className="datos-enlace" href="#/mi">
          Crear otra cuenta
        </a>
      </p>
    </>
  );
}

function PedirElEnlace() {
  const [correo, setCorreo] = useState('');
  const [pedido, setPedido] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const campo = useRef<HTMLInputElement>(null);

  const mandar = async (): Promise<boolean> => {
    setError('');
    setAviso('');
    if (correoIncompleto(correo)) {
      setError(CORREO_INCOMPLETO);
      campo.current?.focus();
      return false;
    }
    setOcupado(true);
    const r = await clientePorCorreo.pedirEnlace(correo);
    setOcupado(false);
    if (r === 'listo') return true;
    setError(fallaAlPedir(r));
    campo.current?.focus();
    return false;
  };
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!ocupado && (await mandar())) setPedido(true);
  };
  const deNuevo = async () => {
    if (!ocupado && (await mandar())) setAviso('Listo. Te mandamos otro. Usá el último que te llegue.');
  };
  const alerta = error !== '' && (
    <p role="alert" id="recuperar-error">
      {error}
    </p>
  );

  if (pedido) {
    return (
      <div className={CAJA} key="pedido">
        <AIngresar />
        <TituloDePantalla>Revisá tu correo</TituloDePantalla>
        <p>✓ Pedido recibido.</p>
        <p>Si hay una cuenta con ese correo, en unos minutos te llega un enlace.</p>
        <p>No decimos si la cuenta existe, para cuidar a quien la tiene.</p>
        <h2>Sobre el enlace</h2>
        <ul>
          <li>Sirve una sola vez.</li>
          <li>Vence en 1 hora.</li>
          <li>Si pedís otro, el anterior deja de servir.</li>
        </ul>
        <h2>¿No te llegó?</h2>
        <p>Mirá en el correo no deseado y fijate si lo escribiste bien.</p>
        <button type="button" className={BOTON} aria-disabled={ocupado} onClick={() => void deNuevo()}>
          {ocupado ? 'Un momento…' : 'Mandarlo de nuevo'}
        </button>
        <button
          type="button"
          className={BOTON}
          onClick={() => {
            setPedido(false);
            setCorreo('');
            setError('');
            setAviso('');
          }}
        >
          Escribir otro correo
        </button>
        <p role="status">{aviso}</p>
        {alerta}
        <YaNoUsoEseCorreo />
      </div>
    );
  }
  return (
    <div className={CAJA} key="pedir">
      <AIngresar />
      <TituloDePantalla>Recuperar la contraseña</TituloDePantalla>
      <p>Escribí el correo de tu cuenta. Te mandamos un enlace para elegir una nueva.</p>
      <form onSubmit={(e) => void enviar(e)} noValidate>
        <label htmlFor="recuperar-correo">Tu correo</label>
        <input
          ref={campo}
          id="recuperar-correo"
          type="email"
          autoComplete="email"
          placeholder="vos@ejemplo.com"
          aria-invalid={error !== ''}
          aria-describedby={error !== '' ? 'recuperar-error' : undefined}
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />
        {alerta}
        <button type="submit" className={PRINCIPAL} aria-disabled={ocupado}>
          {ocupado ? 'Un momento…' : 'Mandarme el enlace'}
        </button>
      </form>
      <YaNoUsoEseCorreo />
    </div>
  );
}

type Etapa = 'mirando' | 'elegir' | 'listo' | 'no_sirve' | 'sin_conexion';

function ElegirLaNueva({ enlace }: { enlace: string }) {
  const [etapa, setEtapa] = useState<Etapa>('mirando');
  const [nueva, setNueva] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');

  // Antes de pedirle que escriba: un enlace vencido se dice al abrirlo.
  const mirar = () => {
    setEtapa('mirando');
    void clientePorCorreo.comprobar(enlace).then((r) => setEtapa(r === 'listo' ? 'elegir' : r === 'no_sirve' ? 'no_sirve' : 'sin_conexion'));
  };
  useEffect(mirar, [enlace]);

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    if (ocupado) return;
    setError('');
    const fallar = (texto: string) => {
      setError(texto);
      document.getElementById('clave-nueva')?.focus();
    };
    const corta = 'Elegí una contraseña más larga: al menos 8 letras, números o signos.';
    if (nueva.length < CLAVE_MINIMA) return fallar(corta);
    setOcupado(true);
    const r = await clientePorCorreo.ponerClave(enlace, nueva);
    setOcupado(false);
    if (r === 'listo' || r === 'no_sirve') {
      setNueva('');
      setEtapa(r);
    } else fallar(r === 'datos' ? corta : r === 'demasiados' ? 'Hiciste muchos intentos seguidos. Esperá unos minutos y probá de nuevo.' : SIN_CONEXION);
  };

  if (etapa === 'mirando') {
    return (
      <div className={CAJA} key="mirando">
        <Esperando texto="Abriendo el enlace…" onReintentar={mirar} />
      </div>
    );
  }
  if (etapa === 'sin_conexion') {
    return (
      <div className={CAJA} key="sin-conexion">
        <TituloDePantalla>Elegí una contraseña nueva</TituloDePantalla>
        <p role="alert">{SIN_CONEXION}</p>
        <button type="button" className={PRINCIPAL} onClick={mirar}>
          Probar de nuevo
        </button>
      </div>
    );
  }
  if (etapa === 'no_sirve') {
    return (
      <div className={CAJA} key="no-sirve">
        <TituloDePantalla>Este enlace ya no sirve</TituloDePantalla>
        <p>Venció, ya se usó o pediste otro después. Tu contraseña sigue igual.</p>
        <a className={PRINCIPAL} href="#/recuperar">
          Pedir otro enlace
        </a>
        <p>
          <a className="datos-enlace" href="#/mi">
            Volver a ingresar
          </a>
        </p>
      </div>
    );
  }
  if (etapa === 'listo') {
    return (
      <div className={CAJA} key="listo">
        <TituloDePantalla>Tu contraseña cambió</TituloDePantalla>
        <p>✓ Ya podés usar la nueva.</p>
        <p>Por seguridad cerramos tu sesión en todos los dispositivos. Ingresá de nuevo.</p>
        <a className={PRINCIPAL} href="#/mi">
          Ingresar
        </a>
      </div>
    );
  }
  return (
    <div className={CAJA} key="elegir">
      <TituloDePantalla>Elegí una contraseña nueva</TituloDePantalla>
      <p>Llegaste desde el enlace que te mandamos por correo.</p>
      <form onSubmit={(e) => void guardar(e)} noValidate>
        <CampoClave id="clave-nueva" etiqueta="Contraseña nueva" valor={nueva} onCambio={setNueva} nueva nota={TEXTO_NOTA_CLAVE} />
        <p className="crear-cuenta-vecino__nota">No uses la misma que en otras páginas.</p>
        {error !== '' && <p role="alert">{error}</p>}
        <button type="submit" className={PRINCIPAL} aria-disabled={ocupado}>
          {ocupado ? 'Un momento…' : 'Guardar la contraseña'}
        </button>
      </form>
      <h2>¿No lo pediste vos?</h2>
      <p>Cerrá esta página. Si nadie usa el enlace, tu contraseña sigue igual.</p>
    </div>
  );
}

export default function PantallaRecuperar({ enlace }: { enlace: string | null }) {
  return enlace === null ? <PedirElEnlace /> : <ElegirLaNueva key={enlace} enlace={enlace} />;
}
