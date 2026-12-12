/**
 * DELocalSoy.AR — Ingreso transversal (F1 de la especificación de pantallas
 * faltantes). Un solo formulario «Entrar / Crear cuenta» que se abre desde
 * cualquier aviso «necesitás ingresar» y vuelve a la pantalla de origen sin
 * perder lo escrito (el componente de origen conserva su estado).
 *
 * Sesión: se monta FUERA de SesionProvider (como ComercioRelayForm y
 * ConsultaAsistente), por eso NO usa useSesion(): crea su propia sesión sobre
 * lib/sesion (el token queda en CLAVE_TOKEN_SESION y el origen lo lee).
 * Reglas: ver lib/ingresoCuenta.ts (ADR-027, OP-R2, R5, OP-R1).
 * No toca App.tsx ni el alta con residencia de Reportar (CrearCuentaVecino).
 */
import { useMemo, useState, type FormEvent } from 'react';
import { crearSesion, SesionError } from '../lib/sesion';
import {
  mensajeErrorIngreso,
  TEXTO_BOTON_VOLVER,
  TEXTO_CONSENTIMIENTO,
  TEXTO_NOTA_CORREO,
  TITULO_INGRESO,
  validarIngreso,
  type ModoIngreso,
} from '../lib/ingresoCuenta';

const almacenNavegador = {
  getItem: (clave: string) => window.localStorage.getItem(clave),
  setItem: (clave: string, valor: string) => {
    window.localStorage.setItem(clave, valor);
  },
  removeItem: (clave: string) => {
    window.localStorage.removeItem(clave);
  },
};

export interface PropsIngresarCuenta {
  /** Sesión iniciada: el origen vuelve a leer el token. */
  onListo: () => void;
  /** Volver sin ingresar. */
  onCancelar: () => void;
  /** Para qué se pide ingresar, en palabras de vecino (opcional). */
  motivo?: string;
}

export function IngresarCuenta({ onListo, onCancelar, motivo }: PropsIngresarCuenta) {
  const sesion = useMemo(
    () =>
      crearSesion({
        transporte: (ruta, init) => fetch(ruta, init),
        almacen: almacenNavegador,
        modo: import.meta.env.VITE_MOCK_API === '1' ? 'synthetic' : 'jwt',
      }),
    []
  );
  const [modo, setModo] = useState<ModoIngreso>('entrar');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [consentimiento, setConsentimiento] = useState(false); // ADR-027: jamás pre-marcado
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cambiarModo = (m: ModoIngreso) => {
    setModo(m);
    setError(null);
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const invalido = validarIngreso({ modo, correo, clave, consentimiento });
    if (invalido !== null) {
      setError(invalido);
      return;
    }
    setError(null);
    setCargando(true);
    try {
      if (modo === 'crear') await sesion.registrar(correo.trim(), clave);
      await sesion.iniciar(correo.trim(), clave);
      onListo();
    } catch (err) {
      setError(mensajeErrorIngreso(err instanceof SesionError ? err.codigo : 'desconocido', modo));
      if (err instanceof SesionError && err.codigo === 'email_existente') setModo('entrar');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="crear-cuenta-vecino" role="group" aria-labelledby="ingreso-titulo">
      <h3 id="ingreso-titulo">{TITULO_INGRESO[modo]}</h3>
      {motivo && <p className="crear-cuenta-vecino__nota">{motivo}</p>}
      <div className="crear-cuenta-vecino__modos">
        <button type="button" aria-pressed={modo === 'entrar'} onClick={() => cambiarModo('entrar')}>
          Ya tengo cuenta
        </button>
        <button type="button" aria-pressed={modo === 'crear'} onClick={() => cambiarModo('crear')}>
          Quiero crearla
        </button>
      </div>
      <form onSubmit={(ev) => void enviar(ev)}>
        <label htmlFor="ingreso-correo">Tu correo</label>
        <input
          id="ingreso-correo"
          type="email"
          autoComplete="email"
          value={correo}
          onChange={(ev) => setCorreo(ev.target.value)}
        />
        <label htmlFor="ingreso-clave">{modo === 'crear' ? 'Elegí una contraseña' : 'Tu contraseña'}</label>
        <input
          id="ingreso-clave"
          type="password"
          autoComplete={modo === 'crear' ? 'new-password' : 'current-password'}
          value={clave}
          onChange={(ev) => setClave(ev.target.value)}
        />
        {modo === 'crear' && (
          <label className="crear-cuenta-vecino__consentimiento" htmlFor="ingreso-consentimiento">
            <input
              id="ingreso-consentimiento"
              type="checkbox"
              checked={consentimiento}
              onChange={(ev) => setConsentimiento(ev.target.checked)}
            />
            {TEXTO_CONSENTIMIENTO}
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button
          type="submit"
          className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario"
          disabled={cargando}
        >
          {cargando ? 'Un momento…' : modo === 'crear' ? 'Crear cuenta y continuar' : 'Entrar y continuar'}
        </button>
      </form>
      <p className="crear-cuenta-vecino__nota">{TEXTO_NOTA_CORREO}</p>
      <button type="button" className="crear-cuenta-vecino__boton" onClick={onCancelar} disabled={cargando}>
        {TEXTO_BOTON_VOLVER}
      </button>
    </div>
  );
}

export default IngresarCuenta;
