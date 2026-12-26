/** Una cosa para comparar: coincide, no coincide o todavía no se vio. */
import type { ReactNode } from 'react';

export type Marca = boolean | null;

export function Comprobar({
  id,
  titulo,
  ayuda,
  valor,
  alMarcar,
  children,
}: {
  id: string;
  titulo: string;
  ayuda: string;
  valor: Marca;
  alMarcar: (m: Marca) => void;
  children?: ReactNode;
}) {
  return (
    <fieldset aria-describedby={`titular-${id}-ayuda`}>
      <legend>{titulo}</legend>
      <p id={`titular-${id}-ayuda`}>{ayuda}</p>
      {children}
      {(
        [
          [true, 'Coincide'],
          [false, 'No coincide'],
          [null, 'Todavía no lo vi'],
        ] as const
      ).map(([marca, texto]) => (
        <label key={texto} className="gestion-opcion">
          <input type="radio" name={`titular-${id}`} checked={valor === marca} onChange={() => alMarcar(marca)} />
          {texto}
        </label>
      ))}
    </fieldset>
  );
}
