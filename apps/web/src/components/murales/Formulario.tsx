/** Un formulario de murales: lo que se pide, el botón que lo manda y, abajo, por qué no salió (WP-3.10). */
import type { ReactNode } from 'react';
import type { useEnvio } from '../../hooks/useEnvio';
import { NoSeGuardo } from '../titulares/ConMiCuenta';
import '../gestion/gestion.css';
import '../titulares/titulares.css';
import './murales.css';

export function Formulario({
  envio,
  boton,
  alMandar,
  alVolver,
  volver = 'Volver',
  children,
  pie,
}: {
  envio: ReturnType<typeof useEnvio>;
  boton: string;
  alMandar: () => void;
  alVolver?: () => void;
  volver?: string;
  children: ReactNode;
  pie?: ReactNode;
}) {
  return (
    <>
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!envio.enviando) alMandar();
        }}
      >
        {children}
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={envio.enviando}>
            {envio.enviando ? 'Un momento…' : boton}
          </button>
          {alVolver !== undefined && (
            <button type="button" className="datos-boton" onClick={alVolver}>
              {volver}
            </button>
          )}
        </div>
        {pie}
      </form>
      {envio.fallo !== null && <NoSeGuardo key={envio.fallo.texto} {...envio.fallo} alIngresar={envio.limpiar} />}
    </>
  );
}

/** Un texto de varios renglones, con su ayuda. */
export function Parrafo({ id, titulo, ayuda, valor, alCambiar, largo = 500 }: { id: string; titulo: string; ayuda: string; valor: string; alCambiar: (v: string) => void; largo?: number }) {
  return (
    <>
      <label htmlFor={id}>{titulo}</label>
      <p id={`${id}-ayuda`} className="datos-nota">
        {ayuda}
      </p>
      <textarea id={id} rows={3} maxLength={largo} value={valor} aria-describedby={`${id}-ayuda`} onChange={(e) => alCambiar(e.target.value)} />
    </>
  );
}

export function Marca({ valor, alCambiar, children }: { valor: boolean; alCambiar: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="gestion-opcion">
      <input type="checkbox" checked={valor} onChange={(e) => alCambiar(e.target.checked)} />
      {children}
    </label>
  );
}

export function Elegir<T extends string>({
  nombre,
  titulo,
  ayuda,
  opciones,
  valor,
  alElegir,
}: {
  nombre: string;
  titulo: string;
  ayuda?: string;
  opciones: ReadonlyArray<readonly [T, ReactNode]>;
  valor: T | null;
  alElegir: (v: T) => void;
}) {
  return (
    <fieldset aria-describedby={ayuda === undefined ? undefined : `${nombre}-ayuda`}>
      <legend>{titulo}</legend>
      {ayuda !== undefined && (
        <p id={`${nombre}-ayuda`} className="datos-nota">
          {ayuda}
        </p>
      )}
      {opciones.map(([clave, texto]) => (
        <label key={clave} className="gestion-opcion">
          <input type="radio" name={nombre} checked={valor === clave} onChange={() => alElegir(clave)} />
          <span>{texto}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function Pares({ de }: { de: ReadonlyArray<readonly [string, ReactNode]> }) {
  return (
    <dl className="titular-datos">
      {de.map(([que, cual]) => (
        <div key={que}>
          <dt>{que}</dt>
          <dd>{cual}</dd>
        </div>
      ))}
    </dl>
  );
}
