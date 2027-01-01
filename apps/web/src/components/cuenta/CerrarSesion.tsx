/** Cerrar la sesión de este teléfono. Si quedan borradores de ofertas, antes se pregunta si se borran (5.8, §6). */
import { useRef, useState } from 'react';
import { borrarTodosLosBorradores, cuantosBorradores } from '../../lib/borradoresDeOfertas';

/** La misma pregunta al cerrar esta sesión y al cerrarlas todas. */
export function BorrarBorradores({ cuantos, valor, alCambiar }: { cuantos: number; valor: boolean; alCambiar: (v: boolean) => void }) {
  if (cuantos === 0) return null;
  return (
    <label>
      <input type="checkbox" checked={valor} onChange={(e) => alCambiar(e.target.checked)} /> Borrar también{' '}
      {cuantos === 1 ? 'mi borrador de oferta' : `mis ${cuantos} borradores de ofertas`} de este teléfono
    </label>
  );
}

/** `cuenta` es null si no se pudo preguntar quién entró: no se sabe de quién serían los borradores. */
export function CerrarSesion({ cuenta, alCerrar }: { cuenta: string | null; alCerrar: () => void }) {
  const [cuantos, setCuantos] = useState(0);
  const [borrar, setBorrar] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);

  if (cuantos === 0 || cuenta === null) {
    return (
      <button
        ref={boton}
        type="button"
        className="datos-boton cuenta-salir"
        onClick={() => {
          const hay = cuenta === null ? 0 : cuantosBorradores(cuenta);
          if (hay === 0) alCerrar();
          else setCuantos(hay);
        }}
      >
        Cerrar sesión
      </button>
    );
  }
  return (
    <div className="cuenta-pregunta cuenta-salir" role="group" aria-labelledby="cuenta-salir-pregunta">
      <p id="cuenta-salir-pregunta" tabIndex={-1} ref={(p) => p?.focus()}>
        ¿Cerramos tu sesión en este teléfono?
      </p>
      <BorrarBorradores cuantos={cuantos} valor={borrar} alCambiar={setBorrar} />
      <p className="datos-nota">Si no los borrás, los vas a encontrar cuando vuelvas a ingresar acá.</p>
      <div className="datos-paginas">
        <button
          type="button"
          className="datos-boton"
          onClick={() => {
            if (borrar) borrarTodosLosBorradores(cuenta);
            alCerrar();
          }}
        >
          Sí, cerrar sesión
        </button>
        <button
          type="button"
          className="datos-boton"
          onClick={() => {
            setCuantos(0);
            setBorrar(false);
            requestAnimationFrame(() => boton.current?.focus());
          }}
        >
          Volver
        </button>
      </div>
    </div>
  );
}
