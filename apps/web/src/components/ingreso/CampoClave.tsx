/** Un campo de contraseña con «Mostrar» (ficha de la cuenta §1: vale para todos). */
import { useState } from 'react';
import './ingreso.css';

export interface PropsCampoClave {
  id: string;
  etiqueta: string;
  valor: string;
  onCambio: (valor: string) => void;
  /** Se está eligiendo una: el navegador ofrece guardarla y se dice el largo. */
  nueva?: boolean;
  nota?: string;
  required?: boolean;
}

export function CampoClave({ id, etiqueta, valor, onCambio, nueva = false, nota, required }: PropsCampoClave) {
  const [aLaVista, setALaVista] = useState(false);
  return (
    <>
      <label htmlFor={id}>{etiqueta}</label>
      <div className="ingreso-clave">
        <input
          id={id}
          type={aLaVista ? 'text' : 'password'}
          autoComplete={nueva ? 'new-password' : 'current-password'}
          autoCapitalize="none"
          spellCheck={false}
          required={required}
          aria-describedby={nota ? `${id}-nota` : undefined}
          value={valor}
          onChange={(e) => onCambio(e.target.value)}
        />
        <button
          type="button"
          className="crear-cuenta-vecino__boton"
          aria-controls={id}
          aria-label={aLaVista ? 'Ocultar la contraseña' : 'Mostrar la contraseña'}
          onClick={() => setALaVista(!aLaVista)}
        >
          {aLaVista ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
      {nota && (
        <p id={`${id}-nota`} className="crear-cuenta-vecino__nota">
          {nota}
        </p>
      )}
    </>
  );
}
