/** Los datos de quien vende, uno por renglón. */
import { cuitConGuiones, type DatosDeQuienVende } from '../../lib/titulares';

export function DatosALaVista({ datos, comercio }: { datos: DatosDeQuienVende; comercio?: string }) {
  const filas: [string, string | null][] = [
    ...(comercio === undefined ? [] : [['Comercio', comercio] as [string, string]]),
    ['Nombre o razón social', datos.nombre_legal],
    ['CUIT', datos.cuit === null ? null : cuitConGuiones(datos.cuit)],
    [datos.domicilio_es_para_reclamos ? 'Domicilio para reclamos' : 'Domicilio', datos.domicilio],
    ['Correo de atención', datos.correo_atencion],
  ];
  return (
    <dl className="titular-datos">
      {filas.map(([que, dato]) => (
        <div key={que}>
          <dt>{que}</dt>
          <dd>{dato ?? 'sin cargar'}</dd>
        </div>
      ))}
    </dl>
  );
}
