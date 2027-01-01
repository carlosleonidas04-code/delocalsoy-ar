/** Las preguntas de «Cargar una oferta»: una sola respuesta, varias, una lista o un texto largo. */
import type { ReactNode } from 'react';

type Opciones = ReadonlyArray<readonly [valor: string, texto: string]>;

interface Comun {
  id: string;
  titulo: string;
  ayuda?: ReactNode;
  mal: boolean;
}

const Ayuda = ({ id, children }: { id: string; children: ReactNode }) =>
  children === undefined ? null : (
    <p id={`${id}-ayuda`} className="datos-nota">
      {children}
    </p>
  );

const describe = (id: string, ayuda: ReactNode) => (ayuda === undefined ? undefined : `${id}-ayuda`);

/** El foco va a la primera: un grupo no se enfoca. */
export function UnaDeVarias({ id, titulo, ayuda, mal, opciones, valor, alElegir }: Comun & { opciones: Opciones; valor: string; alElegir: (v: string) => void }) {
  return (
    <fieldset aria-describedby={describe(id, ayuda)}>
      <legend>{titulo}</legend>
      <Ayuda id={id}>{ayuda}</Ayuda>
      {opciones.map(([v, texto], i) => (
        <label key={v} className="gestion-opcion">
          <input id={i === 0 ? id : undefined} type="radio" name={id} checked={valor === v} aria-invalid={mal || undefined} onChange={() => alElegir(v)} />
          {texto}
        </label>
      ))}
    </fieldset>
  );
}

export function Varias({ id, titulo, ayuda, mal, opciones, valores, alCambiar, clase }: Comun & { opciones: Opciones; valores: readonly string[]; alCambiar: (v: string[]) => void; clase?: string }) {
  return (
    <fieldset aria-describedby={describe(id, ayuda)}>
      <legend>{titulo}</legend>
      <Ayuda id={id}>{ayuda}</Ayuda>
      <div className={clase}>
        {opciones.map(([v, texto], i) => (
          <label key={v} className="gestion-opcion">
            <input
              id={i === 0 ? id : undefined}
              type="checkbox"
              checked={valores.includes(v)}
              aria-invalid={mal || undefined}
              onChange={(e) => alCambiar(e.target.checked ? [...valores, v] : valores.filter((x) => x !== v))}
            />
            {texto}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function UnaDeLaLista({ id, titulo, ayuda, mal, opciones, valor, alElegir, sinElegir }: Comun & { opciones: Opciones; valor: string; alElegir: (v: string) => void; sinElegir?: string }) {
  return (
    <>
      <label htmlFor={id}>{titulo}</label>
      <Ayuda id={id}>{ayuda}</Ayuda>
      <select id={id} value={valor} aria-invalid={mal || undefined} aria-describedby={describe(id, ayuda)} onChange={(e) => alElegir(e.target.value)}>
        {sinElegir !== undefined && <option value="">{sinElegir}</option>}
        {opciones.map(([v, texto]) => (
          <option key={v} value={v}>
            {texto}
          </option>
        ))}
      </select>
    </>
  );
}

export function TextoLargo({ id, titulo, ayuda, mal, valor, alCambiar, largo }: Comun & { valor: string; alCambiar: (v: string) => void; largo: number }) {
  return (
    <>
      <label htmlFor={id}>{titulo}</label>
      <Ayuda id={id}>{ayuda}</Ayuda>
      <textarea id={id} rows={4} maxLength={largo} value={valor} aria-invalid={mal || undefined} aria-describedby={describe(id, ayuda)} onChange={(e) => alCambiar(e.target.value)} />
    </>
  );
}

/** Una fecha o una hora, con el selector del teléfono. */
export function DiaUHora({ id, titulo, mal, tipo, valor, alCambiar }: Omit<Comun, 'ayuda'> & { tipo: 'date' | 'time'; valor: string; alCambiar: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={id}>{titulo}</label>
      <input id={id} type={tipo} className="gestion-campo" value={valor} aria-invalid={mal || undefined} onChange={(e) => alCambiar(e.target.value)} />
    </div>
  );
}
