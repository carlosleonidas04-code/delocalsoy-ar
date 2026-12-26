/**
 * DELocalSoy.AR — De qué lugar habla la pantalla (WP-2.16, ficha §7).
 * En el Mapa, las migas «San Juan › Capital › Centro» y sus botones. En las
 * demás pantallas, una franja con el lugar más chico y lo que lo contiene.
 * Nada se corta: si no entra en una línea, pasa a la siguiente.
 */
import type { MouseEvent, RefObject } from 'react';
import { llevarA } from '../lib/llevarA';
import { tramosDe, type LugarElegido } from '../lib/lugarElegido';
import './SelectorLugar.css';

export interface PropsLugarActual {
  elegido: LugarElegido | null;
  botonCambiar?: RefObject<HTMLButtonElement>;
  onCambiar: () => void;
}

/** Si la dirección ya es esa, el enlace no avisa a nadie: se va hasta la sección. */
const siYaEstaAhi = (hash: string, id: string) => (e: MouseEvent) => {
  if (window.location.hash !== hash) return;
  e.preventDefault();
  llevarA(id);
};

/** La dirección abre el lugar arriba, en el mapa: el recorrido está más abajo. */
const irAlRecorrido = () => {
  window.setTimeout(() => llevarA('itinerario-nodo'), 0);
};

export function MigasTerritoriales({ elegido, botonCambiar, onCambiar }: PropsLugarActual) {
  const tramos = tramosDe(elegido);
  const ultimo = tramos.at(-1);
  return (
    <section aria-label="Lugar elegido" className="lugar-actual">
      <div className="lugar-actual__adentro lugar-actual__adentro--mapa">
        <nav aria-label="Migas del lugar">
          <ol className="migas">
            <li>
              <a href="#/territorio">San Juan</a>
            </li>
            {tramos.map((t) => (
              <li key={t.hash}>
                {t === ultimo ? <strong aria-current="page">{t.nombre}</strong> : <a href={t.hash}>{t.nombre}</a>}
              </li>
            ))}
          </ol>
        </nav>
        <div className="lugar-actual__botones">
          <button
            type="button"
            ref={botonCambiar}
            className="lugar-actual__boton lugar-actual__boton--primario"
            aria-haspopup="dialog"
            onClick={onCambiar}
          >
            Cambiar lugar
          </button>
          {ultimo !== undefined && (
            <a className="lugar-actual__boton" href={ultimo.hash} onClick={irAlRecorrido}>
              Recorrido del lugar
            </a>
          )}
          <a className="lugar-actual__boton" href="#comparar" onClick={siYaEstaAhi('#comparar', 'comparacion-federada')}>
            Comparar
          </a>
        </div>
      </div>
    </section>
  );
}

export function FranjaLugar({ elegido, botonCambiar, onCambiar }: PropsLugarActual) {
  const nombres = ['San Juan', ...tramosDe(elegido).map((t) => t.nombre)];
  const dentroDe = nombres.slice(1, -1).join(' › ');
  return (
    <section aria-label="Lugar elegido" className="lugar-actual">
      <div className="lugar-actual__adentro lugar-actual__adentro--franja">
        <p className="lugar-actual__nombre">
          <span>{nombres.at(-1)}</span>
          {dentroDe !== '' && <span className="lugar-actual__dentro">{dentroDe}</span>}
        </p>
        <button
          type="button"
          ref={botonCambiar}
          className="lugar-actual__boton"
          aria-haspopup="dialog"
          aria-label="Cambiar lugar"
          onClick={onCambiar}
        >
          Cambiar
        </button>
      </div>
    </section>
  );
}
