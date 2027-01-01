/** «Confirmá tu correo» (8.2): al crear la cuenta y, mientras falte, en Mi cuenta. */
import { useState } from 'react';
import { ErrorDeCuenta } from '../../lib/cuentaPropia';
import type { UsuarioSesion } from '../../lib/sesion';
import { clienteCuentaPropia } from './useGuardar';

export const faltaConfirmar = (u: UsuarioSesion): boolean => u.manda_correos === true && u.correo_confirmado === false;

export function ConfirmarCorreo({ reciente = false, nivel = 2 }: { /** La cuenta se creó recién: el enlace ya salió. */ reciente?: boolean; nivel?: 2 | 3 | 4 }) {
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');
  const Titulo = `h${nivel}` as const;
  const mandar = async () => {
    if (ocupado) return;
    setAviso('');
    setError('');
    setOcupado(true);
    try {
      const yaEstaba = await clienteCuentaPropia.pedirConfirmar();
      setAviso(yaEstaba ? '✓ Tu correo ya está confirmado.' : reciente ? 'Listo. Te lo mandamos de nuevo.' : 'Listo. Te mandamos un enlace. Usá el último que te llegue.');
    } catch (e) {
      setError(e instanceof ErrorDeCuenta ? e.message : 'Algo salió mal. Probá de nuevo en un momento.');
    } finally {
      setOcupado(false);
    }
  };
  return (
    <section className="datos-seccion" aria-labelledby="confirmar-correo">
      <Titulo id="confirmar-correo">Falta un paso: confirmá tu correo</Titulo>
      <p>{reciente ? 'Te mandamos un enlace.' : 'Te mandamos un enlace cuando lo pidas.'} Abrilo desde este teléfono o desde cualquier otro.</p>
      <p>Mientras tanto podés usar tu cuenta. Sin confirmar el correo no vas a poder recuperar la contraseña.</p>
      <button type="button" className="crear-cuenta-vecino__boton" aria-disabled={ocupado} onClick={() => void mandar()}>
        {ocupado ? 'Un momento…' : reciente ? 'Mandarlo de nuevo' : 'Mandarme el enlace'}
      </button>
      <p role="status">{aviso}</p>
      {error !== '' && <p role="alert">{error}</p>}
    </section>
  );
}
