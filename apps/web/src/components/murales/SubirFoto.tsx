/** Elegir y subir fotos de a una. Suben en el momento, así que al mandar el formulario ya están (WP-3.10). */
import { useRef, useState } from 'react';
import { achicar, porQueNoLaFoto, subirFoto } from '../../lib/murales';
import { NoSeGuardo } from '../titulares/ConMiCuenta';
import './murales.css';

export interface Subida {
  id: string;
  nombre: string;
}

export function SubirFoto({
  para,
  boton,
  subidas,
  alCambiar,
  hasta = 1,
}: {
  para: 'mural' | 'prueba_mural';
  boton: string;
  subidas: readonly Subida[];
  alCambiar: (subidas: Subida[]) => void;
  hasta?: number;
}) {
  const [subiendo, setSubiendo] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const lista = useRef<HTMLUListElement>(null);
  const subir = async (archivos: readonly File[]) => {
    setFallo(null);
    setSubiendo(true);
    let hay = [...subidas];
    for (const archivo of archivos.slice(0, hasta - hay.length)) {
      const r = await subirFoto(await achicar(archivo), para);
      if (!r.ok) {
        setFallo({ texto: porQueNoLaFoto(r), vencida: r.estado === 401 });
        break;
      }
      hay = [...hay, { id: r.datos.id, nombre: archivo.name }];
      alCambiar(hay);
    }
    setSubiendo(false);
  };
  return (
    <>
      <div role="status">
        {subiendo && <p>Subiendo la foto…</p>}
        {subidas.length > 0 && (
          <ul className="mural-subidas" ref={lista} tabIndex={-1}>
            {subidas.map((s) => (
              <li key={s.id}>
                <span>✓ {s.nombre}</span>
                <button
                  type="button"
                  className="datos-boton"
                  aria-label={`Quitar ${s.nombre}`}
                  onClick={() => alCambiar(subidas.filter((x) => x.id !== s.id))}
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {subidas.length < hasta && (
        <label className="datos-boton mural-archivo" aria-disabled={subiendo}>
          {boton}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple={hasta > 1}
            disabled={subiendo}
            onChange={(e) => {
              const archivos = [...(e.target.files ?? [])];
              // Elegir otra vez la misma tiene que volver a avisar.
              e.target.value = '';
              if (archivos.length > 0) void subir(archivos);
            }}
          />
        </label>
      )}
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}
