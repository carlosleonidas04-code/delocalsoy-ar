import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  claveLegible,
  crearClienteSegundoPaso,
  ErrorSegundoPaso,
  textoEstado,
  type ClavePreparada,
  type EstadoSegundoPaso,
} from '../../lib/segundoPaso';
import { CLAVE_TOKEN_SESION } from '../../lib/sesion';
import { useSesion } from './SesionProvider';

type Etapa =
  | { tipo: 'inicio' }
  | { tipo: 'contrasena' }
  | { tipo: 'clave'; preparada: ClavePreparada }
  | { tipo: 'repuestos'; codigos: string[] }
  | { tipo: 'quitar' };

/** Segundo paso de la propia cuenta: activarlo, guardar los repuestos y quitarlo. */
export function SegundoPaso() {
  const { refrescar, cerrar } = useSesion();
  const cliente = useMemo(
    () =>
      crearClienteSegundoPaso({
        transporte: (ruta, init) => fetch(ruta, init),
        token: () => window.localStorage.getItem(CLAVE_TOKEN_SESION),
      }),
    []
  );
  const [estado, setEstado] = useState<EstadoSegundoPaso | null>(null);
  const [etapa, setEtapa] = useState<Etapa>({ tipo: 'inicio' });
  const [contrasena, setContrasena] = useState('');
  const [codigo, setCodigo] = useState('');
  const [permiso, setPermiso] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiado, setCopiado] = useState<string | null>(null);

  const intentar = async (accion: () => Promise<void>) => {
    setOcupado(true);
    setError(null);
    setCopiado(null);
    try {
      await accion();
    } catch (e) {
      setError(e instanceof ErrorSegundoPaso ? e.message : 'Algo salió mal. Probá de nuevo en un momento.');
    } finally {
      setOcupado(false);
    }
  };
  const cargar = () => intentar(async () => setEstado(await cliente.ver()));
  useEffect(() => {
    void cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cliente]);

  const irA = (nueva: Etapa) => {
    setEtapa(nueva);
    setContrasena('');
    setCodigo('');
    setError(null);
    setCopiado(null);
  };
  const enviar = (accion: () => Promise<void>) => (e: FormEvent) => {
    e.preventDefault();
    void intentar(accion);
  };
  const copiar = (texto: string) =>
    void navigator.clipboard
      .writeText(texto)
      .then(() => setCopiado('Copiado.'))
      .catch(() => setCopiado('No se pudo copiar: anotalo a mano.'));

  const preparar = enviar(async () => irA({ tipo: 'clave', preparada: await cliente.preparar(contrasena) }));
  const activar = enviar(async () => {
    const { repuestos, token } = await cliente.activar(codigo, permiso);
    window.localStorage.setItem(CLAVE_TOKEN_SESION, token);
    irA({ tipo: 'repuestos', codigos: repuestos });
  });
  const terminar = async () => {
    irA({ tipo: 'inicio' });
    await cargar();
    await refrescar().catch(() => undefined);
  };
  const quitar = enviar(async () => {
    await cliente.quitar(contrasena, codigo);
    cerrar();
  });

  const campoContrasena = (
    <>
      <label htmlFor="segundo-paso-contrasena">Tu contraseña</label>
      <input
        id="segundo-paso-contrasena"
        type="password"
        autoComplete="current-password"
        required
        value={contrasena}
        onChange={(e) => setContrasena(e.target.value)}
      />
    </>
  );
  const campoCodigo = (etiqueta: string) => (
    <>
      <label htmlFor="segundo-paso-codigo">{etiqueta}</label>
      <input
        id="segundo-paso-codigo"
        type="text"
        inputMode={etapa.tipo === 'clave' ? 'numeric' : 'text'}
        autoComplete="one-time-code"
        required
        minLength={6}
        maxLength={20}
        value={codigo}
        onChange={(e) => setCodigo(e.target.value)}
      />
    </>
  );
  const botonPrincipal = (texto: string) => (
    <button type="submit" className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario" disabled={ocupado}>
      {ocupado ? 'Un momento…' : texto}
    </button>
  );
  const boton = (texto: string, alTocar: () => void) => (
    <button type="button" className="crear-cuenta-vecino__boton" onClick={alTocar} disabled={ocupado}>
      {texto}
    </button>
  );

  return (
    <div className="crear-cuenta-vecino" role="group" aria-labelledby="segundo-paso-titulo">
      <h3 id="segundo-paso-titulo">Segundo paso para entrar</h3>

      {etapa.tipo === 'inicio' && (
        <>
          {estado === null && ocupado && <p role="status">Un momento…</p>}
          {estado !== null && <p>{textoEstado(estado)}</p>}
          {estado === null && error !== null && boton('Probar de nuevo', () => void cargar())}
          {estado?.activo === false && boton('Activar el segundo paso', () => irA({ tipo: 'contrasena' }))}
          {estado?.activo === true && boton('Quitar el segundo paso', () => irA({ tipo: 'quitar' }))}
        </>
      )}

      {etapa.tipo === 'contrasena' && (
        <form onSubmit={preparar}>
          <p className="crear-cuenta-vecino__nota">
            Necesitás una aplicación de códigos en tu teléfono, como Google Authenticator. En iPhone también sirve
            Contraseñas, que ya viene instalada.
          </p>
          {campoContrasena}
          {botonPrincipal('Continuar')}
          {boton('Ahora no', () => irA({ tipo: 'inicio' }))}
        </form>
      )}

      {etapa.tipo === 'clave' && (
        <form onSubmit={activar}>
          <p>
            1. <a href={etapa.preparada.enlace}>Agregar la cuenta a mi aplicación</a>
          </p>
          <p className="crear-cuenta-vecino__nota">
            Si no se abre, elegí en tu aplicación «agregar con una clave» y pegá esta:
          </p>
          <p>
            <code style={{ overflowWrap: 'anywhere' }}>{claveLegible(etapa.preparada.clave)}</code>
          </p>
          {boton('Copiar la clave', () => copiar(etapa.preparada.clave))}
          {estado?.obligatorio === true && (
            <>
              <label htmlFor="segundo-paso-permiso">2. Escribí el código que te dieron con el rol</label>
              <input
                id="segundo-paso-permiso"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                required
                maxLength={40}
                aria-describedby="segundo-paso-permiso-nota"
                value={permiso}
                onChange={(e) => setPermiso(e.target.value)}
              />
              <p id="segundo-paso-permiso-nota" className="crear-cuenta-vecino__nota">
                Son 16 letras y números y dura tres días. Si no lo tenés, pedíselo a quien te dio el rol.
              </p>
            </>
          )}
          {campoCodigo(`${estado?.obligatorio === true ? 3 : 2}. Escribí el código de 6 números que te muestra la aplicación`)}
          {botonPrincipal('Activar')}
          {boton('Cancelar', () => irA({ tipo: 'inicio' }))}
        </form>
      )}

      {etapa.tipo === 'repuestos' && (
        <>
          <p role="status">
            <strong>Listo, quedó activo.</strong> Guardá estos códigos de repuesto fuera del teléfono: no los vas a ver
            otra vez. Cada uno sirve para entrar una sola vez si perdés la aplicación.
          </p>
          <ul>
            {etapa.codigos.map((c) => (
              <li key={c}>
                <code>{c}</code>
              </li>
            ))}
          </ul>
          {boton('Copiar los códigos', () => copiar(etapa.codigos.join('\n')))}
          {boton('Ya los guardé', () => void terminar())}
        </>
      )}

      {etapa.tipo === 'quitar' && (
        <form onSubmit={quitar}>
          <p className="crear-cuenta-vecino__nota">
            Se cierran todas tus sesiones y vas a tener que entrar de nuevo.
            {estado?.obligatorio === true && ' Sin el segundo paso no podés moderar ni administrar.'}
          </p>
          {campoContrasena}
          {campoCodigo('Código de tu aplicación, o uno de repuesto')}
          {botonPrincipal('Quitar')}
          {boton('Dejarlo activo', () => irA({ tipo: 'inicio' }))}
        </form>
      )}

      {copiado !== null && <p role="status">{copiado}</p>}
      {error !== null && <p role="alert">{error}</p>}
    </div>
  );
}
