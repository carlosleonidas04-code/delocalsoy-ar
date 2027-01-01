import { useEffect, useRef } from 'react';

/** La pregunta antes de retirar, borrar o apagar. Al abrirse toma el foco. */
export function Preguntar({ pregunta, si, ocupado, alConfirmar, alVolver }: { pregunta: string; si: string; ocupado: boolean; alConfirmar: () => void; alVolver: () => void }) {
  const texto = useRef<HTMLParagraphElement>(null);
  useEffect(() => texto.current?.focus(), []);
  return (
    <div className="gestion-paso">
      <p ref={texto} tabIndex={-1}>
        {pregunta}
      </p>
      <div className="gestion-botones">
        <button type="button" className="datos-boton" disabled={ocupado} onClick={alConfirmar}>
          {si}
        </button>
        <button type="button" className="datos-boton" disabled={ocupado} onClick={alVolver}>
          Volver
        </button>
      </div>
    </div>
  );
}
