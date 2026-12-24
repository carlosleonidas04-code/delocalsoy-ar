/** «Tu código de cuenta» de Mi cuenta (WP-2.9): lo pide la dirección de hito para acreditar la práctica. */
import { useState } from 'react';
import { fraseDePractica } from '../../lib/cuentaEnPalabras';

const AVISOS = {
  nada: '',
  si: '✓ Código copiado.',
  no: 'No se pudo copiar. Seleccioná el código y copialo a mano.',
} as const;

export function CodigoDeCuenta({ codigo, acreditada }: { codigo: string; acreditada: boolean | null | undefined }) {
  const [aviso, setAviso] = useState<keyof typeof AVISOS>('nada');
  const copiar = async () => {
    setAviso('nada');
    try {
      await navigator.clipboard.writeText(codigo);
      setAviso('si');
    } catch {
      setAviso('no');
    }
  };
  return (
    <section className="datos-seccion" aria-labelledby="cuenta-codigo">
      <h2 id="cuenta-codigo">Tu código de cuenta</h2>
      <p>
        <code>{codigo}</code>
      </p>
      <button type="button" className="datos-boton" onClick={() => void copiar()}>
        Copiar
      </button>
      <p role="status">{AVISOS[aviso]}</p>
      <p>Si la dirección de hito te pide acreditar tu práctica, pasale este código.</p>
      <p>{fraseDePractica(acreditada)}</p>
    </section>
  );
}
