/**
 * Sacar un reporte de la vista desde su propia página (EV-364). La bandeja lleva
 * solo lo pendiente: a uno resuelto no se llegaba por ningún lado, y puede tener
 * escrito un dato de una persona. Lo ve solo quien modera.
 */
import { useState } from 'react';
import { capacidadesA3 } from '../../lib/artefactoA3';
import type { ReporteDetalle } from '../../lib/expediente';
import { guardarDecision, SACAR_UN_REPORTE } from '../../lib/gestion';
import { hashDeExpediente } from '../../lib/lugarElegido';
import { useSesion } from '../artefactos/SesionProvider';
import { FormularioDecision } from './FormularioDecision';
import './gestion.css';

const AVISO = 'No repitas acá el dato que estás sacando. No escribas nombres, teléfonos ni direcciones.';

interface Props {
  reporte: ReporteDetalle;
  /** Ya no se ve: la página tiene que dejar de mostrarlo. */
  alSacar: () => void;
  alActualizar: () => void;
}

export function SacarReporte({ reporte, alSacar, alActualizar }: Props) {
  const { estado } = useSesion();
  const [abierto, setAbierto] = useState(false);
  if (!capacidadesA3(estado).puedeModerar) return null;
  return (
    <section className="datos-seccion" aria-labelledby="sacar-reporte">
      <h2 id="sacar-reporte">Para quien modera</h2>
      {abierto ? (
        <FormularioDecision
          que="el reporte"
          opciones={SACAR_UN_REPORTE}
          aviso={AVISO}
          guardar={(elegida, motivo) => guardarDecision(elegida, reporte.id, motivo, reporte)}
          alGuardar={alSacar}
          despues={`Ver los reportes de ${reporte.lugar.nombre}`}
          alTerminar={() => {
            window.location.hash = hashDeExpediente(reporte.lugar.clave, 'pasa');
          }}
          alActualizar={alActualizar}
          alCancelar={() => setAbierto(false)}
        />
      ) : (
        <>
          <p>Si tiene un dato de una persona, o no corresponde, podés sacarlo de la vista. También si ya está resuelto.</p>
          <button type="button" className="datos-boton" onClick={() => setAbierto(true)}>
            Sacar de la vista
          </button>
        </>
      )}
    </section>
  );
}
