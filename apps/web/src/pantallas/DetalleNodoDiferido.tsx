/**
 * El detalle de un nodo mientras se descarga, y si no se pudo descargar: un
 * diálogo donde va a abrirse, y no un aviso al pie de la página. Cerrarlo
 * olvida el nodo elegido, así que volver a tocar «Ficha» lo pide de nuevo.
 */
import { useEffect, type ReactNode } from 'react';
import { DetalleNodo } from '.';
import type { PropsDetalleNodo } from './DetalleNodo';
import { LimitePantalla } from './diferida';

function MarcoDetalle({ onCerrar, children }: { onCerrar: () => void; children: ReactNode }) {
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [onCerrar]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Ficha del lugar"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <div className="modal-card">
        <button type="button" className="esperando__boton" onClick={onCerrar}>
          Cerrar
        </button>
        {children}
      </div>
    </div>
  );
}

export function DetalleNodoDiferido(props: PropsDetalleNodo) {
  const { inspectedNodeKey, setInspectedNodeKey } = props.foco;
  if (inspectedNodeKey === null) return null;
  const cerrar = () => setInspectedNodeKey(null);
  return (
    <LimitePantalla
      key={inspectedNodeKey}
      alIrAlInicio={cerrar}
      marco={(contenido) => <MarcoDetalle onCerrar={cerrar}>{contenido}</MarcoDetalle>}
    >
      <DetalleNodo {...props} />
    </LimitePantalla>
  );
}
