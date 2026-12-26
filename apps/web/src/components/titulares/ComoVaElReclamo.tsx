/** En qué paso está un reclamo: enviado, en revisión, comprobado. */
import { fechaCorta } from '../../lib/fechas';

export const ComoVaElReclamo = ({ enviado = null }: { enviado?: string | null }) => (
  <ol className="titular-pasos">
    <li>
      <span aria-hidden="true">✓ </span>Reclamo enviado · Listo
      {enviado !== null && ` · ${fechaCorta(enviado) ?? ''}`}
    </li>
    <li aria-current="step">
      <span aria-hidden="true">● </span>Revisión de los datos · Ahora · la hace la moderación
    </li>
    <li>
      <span aria-hidden="true">○ </span>Titular comprobado · Falta
    </li>
  </ol>
);
