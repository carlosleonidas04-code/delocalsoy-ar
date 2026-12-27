/** Guardar una parte de la cuenta: un intento por vez, y si falla el foco vuelve a lo que hay que corregir (8.4). */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { crearClienteCuentaPropia, ErrorDeCuenta } from '../../lib/cuentaPropia';
import { CLAVE_TOKEN_SESION } from '../../lib/sesion';

export const clienteCuentaPropia = crearClienteCuentaPropia({
  transporte: (ruta, init) => fetch(ruta, init),
  token: () => window.localStorage.getItem(CLAVE_TOKEN_SESION),
});

export const idDe = (campo: string): string => 'cuenta-' + campo;

export function useGuardar(alIngresar: () => void) {
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<ErrorDeCuenta | null>(null);
  const [aviso, setAviso] = useState('');
  const alerta = useRef<HTMLParagraphElement>(null);
  const estado = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error === null) return;
    const campo = error.corregir === null || error.corregir === 'sesion' ? null : document.getElementById(idDe(error.corregir));
    (campo ?? alerta.current)?.focus();
  }, [error]);
  // Al esperar, el botón perdió el foco: sin esto quien usa teclado vuelve al principio.
  useEffect(() => {
    if (aviso !== '') estado.current?.focus();
  }, [aviso]);

  /** `accion` devuelve lo que se dice al terminar. */
  const enviar = (revisar: () => ErrorDeCuenta | null, accion: () => Promise<string>) => async (e: FormEvent) => {
    e.preventDefault();
    if (ocupado) return;
    setAviso('');
    const mal = revisar();
    setError(mal);
    if (mal !== null) return;
    setOcupado(true);
    try {
      setAviso(await accion());
    } catch (err) {
      setError(err instanceof ErrorDeCuenta ? err : new ErrorDeCuenta('Algo salió mal. Probá de nuevo en un momento.'));
    } finally {
      setOcupado(false);
    }
  };
  const mensajes: ReactNode = (
    <>
      <p role="status" ref={estado} tabIndex={-1}>
        {aviso}
      </p>
      {error !== null && (
        <p role="alert" ref={alerta} tabIndex={-1}>
          {error.message}
        </p>
      )}
      {error?.corregir === 'sesion' && (
        <button type="button" className="crear-cuenta-vecino__boton" onClick={alIngresar}>
          Ingresar de nuevo
        </button>
      )}
    </>
  );
  return { ocupado, enviar, mensajes };
}
