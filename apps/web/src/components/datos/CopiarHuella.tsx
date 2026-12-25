/**
 * La huella de un sello (WP-2.11, WP-2.19): se ve acortada y se copia entera. Si
 * el teléfono no deja copiar, se muestra completa para hacerlo a mano.
 */
import { useState } from 'react';

const acortada = (huella: string) => (huella.length > 12 ? `${huella.slice(0, 4)}…${huella.slice(-4)}` : huella);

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
        <code>{aviso === 'no' ? huella : acortada(huella)}</code>
      </p>
      <button type="button" className="datos-boton" onClick={() => void copiar()}>
        {aviso === 'si' ? '✓ Huella copiada' : 'Copiar huella'}
      </button>
      <p role="status" className={aviso === 'si' ? 'sr-only' : undefined}>
        {AVISOS[aviso]}
      </p>
    </>
  );
}
