/** «Corregir mis datos» (8.4, `ola2-corregir`): cada parte se guarda sola y un error en una no toca las otras. */
import { useState } from 'react';
import { correoTapado, revisarContrasena, revisarCorreo, revisarNombre } from '../../lib/cuentaPropia';
import { TEXTO_NOTA_CLAVE } from '../../lib/ingresoCuenta';
import { CLAVE_TOKEN_SESION, type UsuarioSesion } from '../../lib/sesion';
import { volverAPedirlo } from '../../lib/telefonoReconocido';
import { TituloDePantalla } from '../datos/TituloDePantalla';
import { CampoClave } from '../ingreso/CampoClave';
import { clienteCuentaPropia, idDe, useGuardar } from './useGuardar';

export interface PropsCorregirMisDatos {
  usuario: UsuarioSesion;
  refrescar: () => Promise<void>;
  /** La sesión venció: a la puerta, y vuelve acá. */
  alIngresar: () => void;
}

const PRINCIPAL = 'crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario';

function Nombre({ usuario, refrescar, alIngresar }: PropsCorregirMisDatos) {
  const [nombre, setNombre] = useState(usuario.display_name ?? '');
  const { ocupado, enviar, mensajes } = useGuardar(alIngresar);
  const guardar = enviar(
    () => revisarNombre(nombre),
    async () => {
      const guardado = await clienteCuentaPropia.cambiarNombre(nombre);
      setNombre(guardado);
      await refrescar().catch(() => undefined);
      return `✓ Listo. Tu nombre visible es ${guardado}.`;
    },
  );
  return (
    <form onSubmit={(e) => void guardar(e)} noValidate aria-labelledby="corregir-nombre">
      <h2 id="corregir-nombre">Nombre visible</h2>
      <label htmlFor={idDe('nombre')}>Cómo querés que te diga la plataforma</label>
      <input
        id={idDe('nombre')}
        type="text"
        autoComplete="nickname"
        maxLength={80}
        aria-describedby="corregir-nombre-nota"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
      />
      <p id="corregir-nombre-nota" className="crear-cuenta-vecino__nota">
        Lo ves vos. En tus reportes, propuestas y respuestas no aparece ningún nombre.
      </p>
      {mensajes}
      <button type="submit" className={PRINCIPAL} aria-disabled={ocupado}>
        {ocupado ? 'Un momento…' : 'Guardar el nombre'}
      </button>
    </form>
  );
}

function Correo({ usuario, alIngresar }: PropsCorregirMisDatos) {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const { ocupado, enviar, mensajes } = useGuardar(alIngresar);
  const guardar = enviar(
    () => revisarCorreo(correo, contrasena),
    async () => {
      await clienteCuentaPropia.cambiarCorreo(correo, contrasena);
      setCorreo('');
      setContrasena('');
      return '✓ Te mandamos un enlace al correo nuevo. Hasta que lo abras, seguís entrando con el de antes. También avisamos al de antes.';
    },
  );
  return (
    <form onSubmit={(e) => void guardar(e)} noValidate aria-labelledby="corregir-correo">
      <h2 id="corregir-correo">Correo</h2>
      <p>Ahora: {correoTapado(usuario.email)}</p>
      {usuario.manda_correos !== true ? (
        <p>Todavía no se puede cambiar desde acá: falta que la plataforma pueda mandar correos.</p>
      ) : (
        <>
          <label htmlFor={idDe('correo')}>Correo nuevo</label>
          <input id={idDe('correo')} type="email" autoComplete="email" placeholder="vos@ejemplo.com" value={correo} onChange={(e) => setCorreo(e.target.value)} />
          <CampoClave id={idDe('correo-contrasena')} etiqueta="Tu contraseña" valor={contrasena} onCambio={setContrasena} />
          {mensajes}
          <button type="submit" className={PRINCIPAL} aria-disabled={ocupado}>
            {ocupado ? 'Un momento…' : 'Cambiar el correo'}
          </button>
        </>
      )}
    </form>
  );
}

function Contrasena({ refrescar, alIngresar }: PropsCorregirMisDatos) {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const { ocupado, enviar, mensajes } = useGuardar(alIngresar);
  const guardar = enviar(
    () => revisarContrasena(actual, nueva),
    async () => {
      window.localStorage.setItem(CLAVE_TOKEN_SESION, await clienteCuentaPropia.cambiarContrasena(actual, nueva));
      volverAPedirlo(); // el pase de este teléfono era de antes
      setActual('');
      setNueva('');
      await refrescar().catch(() => undefined);
      return '✓ Tu contraseña cambió. Cerramos tu sesión en los otros dispositivos.';
    },
  );
  return (
    <form onSubmit={(e) => void guardar(e)} noValidate aria-labelledby="corregir-contrasena">
      <h2 id="corregir-contrasena">Contraseña</h2>
      <CampoClave id={idDe('actual')} etiqueta="La de ahora" valor={actual} onCambio={setActual} />
      <CampoClave id={idDe('nueva')} etiqueta="La nueva" valor={nueva} onCambio={setNueva} nueva nota={TEXTO_NOTA_CLAVE} />
      {mensajes}
      <button type="submit" className={PRINCIPAL} aria-disabled={ocupado}>
        {ocupado ? 'Un momento…' : 'Cambiar la contraseña'}
      </button>
      <p>
        <a className="datos-enlace" href="#/recuperar">
          No me acuerdo de la de ahora
        </a>
      </p>
    </form>
  );
}

export function CorregirMisDatos(props: PropsCorregirMisDatos) {
  return (
    <div className="card pantalla-datos segundo-paso">
      <p>
        <a className="datos-enlace" href="#/mi">
          Mi cuenta
        </a>
      </p>
      <TituloDePantalla>Corregir mis datos</TituloDePantalla>
      <p>Cada parte se guarda por separado.</p>
      <Nombre {...props} />
      <Correo {...props} />
      <Contrasena {...props} />
      {props.usuario.rol !== 'visitante' && (
        <>
          <h2>La zona donde vivís</h2>
          <p>
            Se cambia desde <a href="#/mi">Mi cuenta</a>. No es tu domicilio y nadie la verifica.
          </p>
        </>
      )}
    </div>
  );
}
