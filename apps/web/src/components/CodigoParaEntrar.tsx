import type { SegundoPasoIngreso } from '../lib/sesion';

export interface PropsCodigoParaEntrar {
  id: string;
  valor: SegundoPasoIngreso;
  onCambio: (valor: SegundoPasoIngreso) => void;
}

/** El código del segundo paso. Aparece recién cuando la cuenta lo pide. */
export function CodigoParaEntrar({ id, valor, onCambio }: PropsCodigoParaEntrar) {
  return (
    <>
      <label htmlFor={id}>Código de tu aplicación</label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        required
        minLength={6}
        maxLength={20}
        aria-describedby={`${id}-nota`}
        value={valor.codigo}
        onChange={(e) => onCambio({ ...valor, codigo: e.target.value })}
      />
      <p id={`${id}-nota`} className="crear-cuenta-vecino__nota">
        Son 6 números que cambian cada medio minuto. Si perdiste el teléfono, escribí uno de tus códigos de repuesto.
      </p>
      <label className="crear-cuenta-vecino__consentimiento" htmlFor={`${id}-recordar`}>
        <input
          id={`${id}-recordar`}
          type="checkbox"
          checked={valor.recordar}
          onChange={(e) => onCambio({ ...valor, recordar: e.target.checked })}
        />
        No pedirlo por 12 horas en este teléfono
      </label>
    </>
  );
}
