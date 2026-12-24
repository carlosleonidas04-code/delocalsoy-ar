/** «Lugar»: todos o un departamento. Arranca en el elegido arriba y lo sigue si cambia (WP-2.10 y WP-2.13). */
import { useState } from 'react';
import { TODOS_LOS_LUGARES } from '../../lib/datosAbiertos';
import { DEPARTAMENTOS } from '../../lib/departamentos';

export function useFiltroDeLugar(departamento: string | null): [string, (lugar: string) => void] {
  const deArriba = departamento ?? TODOS_LOS_LUGARES;
  const [filtro, setFiltro] = useState({ deArriba, lugar: deArriba });
  return [filtro.deArriba === deArriba ? filtro.lugar : deArriba, (lugar) => setFiltro({ deArriba, lugar })];
}

export interface PropsFiltroDeLugar {
  id: string;
  lugar: string;
  alElegir: (lugar: string) => void;
}

export function FiltroDeLugar({ id, lugar, alElegir }: PropsFiltroDeLugar) {
  return (
    <>
      <label htmlFor={id}>Lugar</label>
      <select id={id} value={lugar} onChange={(e) => alElegir(e.target.value)}>
        <option value={TODOS_LOS_LUGARES}>Todos los lugares</option>
        {DEPARTAMENTOS.map((d) => (
          <option key={d.clave} value={d.clave}>
            {d.nombre}
          </option>
        ))}
      </select>
    </>
  );
}
