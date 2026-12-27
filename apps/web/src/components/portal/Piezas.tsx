/** Las piezas que comparten las pantallas del Portal (WP-3.7). */
import type { ReactNode } from 'react';
import { TituloDePantalla } from '../datos/TituloDePantalla';
import '../datos/datos.css';
import '../lugar/lugar.css';
import './portal.css';

export function PantallaDelPortal({
  titulo,
  vuelve = { a: '#portal', texto: 'Portal' },
  children,
}: {
  titulo: string;
  vuelve?: { a: string; texto: string };
  children: ReactNode;
}) {
  return (
    <div className="card pantalla-datos pantalla-lugar">
      <p>
        <a className="datos-enlace" href={vuelve.a}>
          <span aria-hidden="true">‹&nbsp;</span>
          {vuelve.texto}
        </a>
      </p>
      <TituloDePantalla>{titulo}</TituloDePantalla>
      {children}
    </div>
  );
}

export const A_TABLEROS = { a: '#/portal/tableros', texto: 'Tableros públicos' };

export interface Entrada {
  a: string;
  titulo: string;
  detalle: ReactNode;
}

/** Una lista de enlaces: cada uno con su nombre y, abajo, qué trae. */
export function ListaDeEntradas({ entradas }: { entradas: readonly Entrada[] }) {
  return (
    <ul className="lugar-lista portal-lista">
      {entradas.map(({ a, titulo, detalle }) => (
        <li key={a}>
          <a href={a}>
            <span>{titulo}</span>
            <span>{detalle}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
