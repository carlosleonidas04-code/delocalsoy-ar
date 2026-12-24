/**
 * DELocalSoy.AR — Índice de «Más» (F6). Lista de botones que llevan a cada
 * sección de la pantalla, en el orden en que aparecen, sin cambiar la URL, y
 * de enlaces a las pantallas aparte (WP-2.10). Si la sección no está en pantalla
 * (otra vista elegida, carga pendiente) lo dice: R15, jamás finge el salto.
 * Textos y orden: lib/masIndice.ts. Foco al llegar; objetivos de 44 px.
 */
import { useState } from 'react';
import { useSesion } from './artefactos/SesionProvider';
import './MasIndice.css';
import { capacidadesA3 } from '../lib/artefactoA3';
import { ENTRADA_GESTION, ENTRADAS_MAS, MENSAJE_SECCION_NO_DISPONIBLE, NOTA_INDICE_MAS, TITULO_INDICE_MAS } from '../lib/masIndice';

export function MasIndice() {
  const [aviso, setAviso] = useState<string | null>(null);

  const { estado } = useSesion();
  const entradas = capacidadesA3(estado).puedeModerar ? [...ENTRADAS_MAS, ENTRADA_GESTION] : ENTRADAS_MAS;

  const ir = (destinoId: string) => {
    const el = document.getElementById(destinoId);
    if (el === null) {
      setAviso(MENSAJE_SECCION_NO_DISPONIBLE);
      return;
    }
    setAviso(null);
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.scrollIntoView({ block: 'start' });
    el.focus();
  };

  return (
    <nav className="mas-indice" aria-labelledby="mas-indice-titulo">
      <h2 id="mas-indice-titulo">{TITULO_INDICE_MAS}</h2>
      <p className="crear-cuenta-vecino__nota">{NOTA_INDICE_MAS}</p>
      <ul>
        {entradas.map((e) => (
          <li key={e.titulo}>
            {'hash' in e ? (
              <a className="mas-indice__enlace" href={e.hash}>
                {e.titulo}
              </a>
            ) : (
              <button type="button" className="crear-cuenta-vecino__boton" onClick={() => ir(e.destinoId)}>
                {e.titulo}
              </button>
            )}
            <span className="crear-cuenta-vecino__nota"> {e.descripcion}</span>
          </li>
        ))}
      </ul>
      {aviso !== null && <p role="status">{aviso}</p>}
    </nav>
  );
}

export default MasIndice;
