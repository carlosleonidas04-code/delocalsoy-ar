import type { ReactNode } from 'react';
import { promocionDe } from '../../lib/promociones';
import { precioEnPalabras, type ConPrecio } from '../../lib/cargarOferta';
import type { Toldo, VidrieraPublica } from '../../lib/vidrieraPublica';
import { LaPromocion } from './LaPromocion';
import './vidriera.css';

/** El nombre del comercio sobre su toldo. Es un adorno: el color no dice nada. */
export const ElToldo = ({ color, children }: { color: Toldo; children: ReactNode }) => (
  <div className="vidriera-toldo" data-toldo={color}>
    {children}
  </div>
);

export const LaFrase = ({ frase }: { frase: string }) => <p>Dice el comercio: «{frase}»</p>;

/** Las que eligió el comercio, primero y solo en su ficha. */
export function LasDestacadas({ destacadas, comercio }: { destacadas: VidrieraPublica['destacadas']; comercio: { id: string; titulo: string } }) {
  if (destacadas.length === 0) return null;
  return (
    <ul className="vidriera-destacadas" aria-label={`En la vidriera de ${comercio.titulo}`}>
      {destacadas.map((o) => {
        const p = promocionDe(o);
        return (
          <li key={o.id}>
            <strong>{o.nombre}</strong> · {precioEnPalabras(o as unknown as ConPrecio)}
            {p !== null && <LaPromocion p={p} comercio={comercio} />}
          </li>
        );
      })}
    </ul>
  );
}
