/**
 * Lo que necesita la cuenta: pregunta quién entra y, sin sesión, la pide acá
 * mismo. Si se venció a mitad de camino, lo escrito no se pierde.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useQuienEntra } from '../../hooks/useQuienEntra';
import { Esperando } from '../Esperando';
import { FallaEnPalabras } from '../FallaEnPalabras';
import { IngresarCuenta } from '../IngresarCuenta';

interface Props {
  para: string;
  volver: string;
  /** Si la cuenta de visitante no alcanza, qué se le dice antes de que escriba nada. */
  visitante?: string;
  children: ReactNode;
}

export function ConMiCuenta({ para, volver, visitante, children }: Props) {
  const [conOtra, setConOtra] = useState(false);
  const { revision, causa, revisar, sinSesion, esVisitante } = useQuienEntra();
  if (revision === 'pendiente') return <Esperando texto="Un momento…" onReintentar={revisar} />;
  if (revision === 'falla') return <FallaEnPalabras causa={causa} onReintentar={revisar} />;
  const noAlcanza = esVisitante && visitante !== undefined;
  if (noAlcanza && !conOtra) {
    return (
      <>
        <p>{visitante}</p>
        <button type="button" className="datos-boton" onClick={() => setConOtra(true)}>
          Ingresar con otra cuenta
        </button>
      </>
    );
  }
  if (!sinSesion && !noAlcanza) return children;
  return (
    <IngresarCuenta
      nivel={2}
      motivo={para}
      tomaElFoco={noAlcanza}
      onListo={() => {
        setConOtra(false);
        document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
        revisar();
      }}
      onCancelar={() => {
        if (!noAlcanza) {
          window.location.hash = volver;
          return;
        }
        document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
        setConOtra(false);
      }}
    />
  );
}

/**
 * Lo que falló al guardar; con la sesión vencida, deja ingresar sin perder lo escrito. Va después del
 * formulario y no adentro: con uno adentro de otro, el navegador recarga la página en vez de ingresar.
 */
export function NoSeGuardo({ texto, vencida, alIngresar }: { texto: string; vencida: boolean; alIngresar: () => void }) {
  const [ingresando, setIngresando] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  // Queda al final: si el botón que falló está arriba, no se vería.
  useEffect(() => {
    // Con llaves: en los navegadores nuevos devuelve una promesa, y React la tomaría como limpieza.
    void caja.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, []);
  const listo = () => {
    // Esto se va: el foco vuelve al botón que manda lo escrito.
    const boton = caja.current?.previousElementSibling?.querySelector<HTMLElement>('[type=submit]');
    (boton ?? document.querySelector<HTMLElement>('.pantalla-datos h1'))?.focus();
    alIngresar();
  };
  return (
    <div ref={caja} className="gestion-falla" role="alert">
      <p>{texto}</p>
      {vencida && !ingresando && (
        <button type="button" className="datos-boton" onClick={() => setIngresando(true)}>
          Ingresar
        </button>
      )}
      {vencida && ingresando && <IngresarCuenta tomaElFoco onListo={listo} onCancelar={() => setIngresando(false)} />}
    </div>
  );
}
