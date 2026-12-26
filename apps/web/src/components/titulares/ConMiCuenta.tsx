/**
 * Lo que necesita la cuenta: pregunta quién entra y, sin sesión, la pide acá
 * mismo. Si se venció a mitad de camino, lo escrito no se pierde.
 */
import { useState, type ReactNode } from 'react';
import { useQuienEntra } from '../../hooks/useQuienEntra';
import { Esperando } from '../Esperando';
import { FallaEnPalabras } from '../FallaEnPalabras';
import { IngresarCuenta } from '../IngresarCuenta';

export function ConMiCuenta({ para, volver, children }: { para: string; volver: string; children: ReactNode }) {
  const { revision, causa, revisar, sinSesion } = useQuienEntra();
  if (revision === 'pendiente') return <Esperando texto="Un momento…" onReintentar={revisar} />;
  if (revision === 'falla') return <FallaEnPalabras causa={causa} onReintentar={revisar} />;
  if (!sinSesion) return children;
  return (
    <IngresarCuenta
      nivel={2}
      motivo={para}
      onListo={() => {
        document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
        revisar();
      }}
      onCancelar={() => {
        window.location.hash = volver;
      }}
    />
  );
}

/** Lo que falló al guardar; con la sesión vencida, deja ingresar sin salir del formulario. */
export function NoSeGuardo({ texto, vencida, alIngresar }: { texto: string; vencida: boolean; alIngresar: () => void }) {
  const [ingresando, setIngresando] = useState(false);
  return (
    <div className="gestion-falla" role="alert">
      <p>{texto}</p>
      {vencida && !ingresando && (
        <button type="button" className="datos-boton" onClick={() => setIngresando(true)}>
          Ingresar
        </button>
      )}
      {vencida && ingresando && <IngresarCuenta tomaElFoco onListo={alIngresar} onCancelar={() => setIngresando(false)} />}
    </div>
  );
}
