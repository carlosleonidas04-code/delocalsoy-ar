/** Una herramienta de Gestión: la ve quien modera. A los demás les dice por qué no, y los deja ingresar. */
import type { ReactNode } from 'react';
import { useQuienEntra } from '../../hooks/useQuienEntra';
import '../datos/datos.css';
import { TituloDePantalla } from '../datos/TituloDePantalla';
import { Esperando } from '../Esperando';
import { FallaEnPalabras } from '../FallaEnPalabras';
import { IngresarCuenta } from '../IngresarCuenta';
import { FaltaSegundoPaso } from './FaltaSegundoPaso';
import './gestion.css';

interface Props {
  titulo: string;
  para: string;
  espera: string;
  /** Recibe qué hacer cuando la persona vuelve a ingresar. */
  children: (alIngresar: () => void) => ReactNode;
}

export function SoloQuienModera({ titulo, para, espera, children }: Props) {
  const { revision, causa, revisar, refrescar, sinSesion, faltaSegundoPaso, puedeModerar } = useQuienEntra();
  const alTitulo = () => document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href="#/gestion">
          Gestión
        </a>
      </p>
      <TituloDePantalla>{titulo}</TituloDePantalla>
      <p>{para}</p>
      {puedeModerar ? (
        children(() => {
          alTitulo();
          void refrescar().catch(() => undefined);
        })
      ) : revision === 'pendiente' ? (
        <Esperando texto={espera} onReintentar={revisar} />
      ) : revision === 'falla' ? (
        <FallaEnPalabras causa={causa} onReintentar={revisar} />
      ) : (
        <>
          <p>Esta parte es solo para quienes moderan.</p>
          {faltaSegundoPaso && <FaltaSegundoPaso />}
          {sinSesion && (
            <IngresarCuenta
              onListo={() => {
                alTitulo();
                revisar();
              }}
              onCancelar={() => {
                window.location.hash = '#mas';
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
