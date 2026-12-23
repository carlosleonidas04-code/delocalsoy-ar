/** La huella completa de un sello, para copiarla con un toque o con el teclado (WP-2.11). */
import { useState } from 'react';

const AVISOS = {
  nada: '',
  si: 'Huella copiada.',
  no: 'No se pudo copiar. Seleccioná la huella y copiala a mano.',
} as const;

export function CopiarHuella({ huella }: { huella: string }) {
  const [aviso, setAviso] = useState<keyof typeof AVISOS>('nada');
  const copiar = async () => {
    setAviso('nada');
    try {
      await navigator.clipboard.writeText(huella);
      setAviso('si');
    } catch {
      setAviso('no');
    }
  };
  return (
    <>
      <p>
        Huella: <code>{huella}</code>
      </p>
      <button type="button" className="datos-boton" onClick={() => void copiar()}>
        Copiar huella
      </button>
      <p role="status">{AVISOS[aviso]}</p>
    </>
  );
}
