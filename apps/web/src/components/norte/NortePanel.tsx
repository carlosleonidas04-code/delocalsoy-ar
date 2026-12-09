// Épica EXTENSIÓN GEOGRÁFICA #685 — M-NORTE: aterrizaje v1 (#694).
// Panel de la microrregión norte bajo #lab: PRESENTACIÓN PURA sobre
// lib/norte.ts (fuente única). Sin fetch, sin estado, sin rutas nuevas
// (openapi intacta). WCAG 2.2 AA: aria-live (EV-122), 44 px, 360 px,
// tokens REF-R2. R15: los vacíos se muestran como vacíos.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  CADENAS,
  LIMITE_DE_ROL,
  NODOS_NORTE,
  SISMO,
  SIN_INGESTA_DE_SERVIDOR,
  SUELO_SAL,
  VIA,
} from '../../lib/norte';

export function NortePanel() {
  return (
    <section id="norte" className="card norte-panel" data-state="ok">
      <h2>Módulo microrregión norte agrícola (v0.1)</h2>
      <p className="norte-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>

      <div className="norte-panel__seccion">
        <h3>Nodos (sin ranking)</h3>
        <ul className="norte-panel__datos">
          {NODOS_NORTE.map((n) => (
            <li key={n.key}>{n.nombre}</li>
          ))}
        </ul>
        <PieDeFuente texto="Anti-ranking: orden de aparición del diseño ratificado; datos por nodo sin ingesta → null (R15)." />
      </div>

      <div className="norte-panel__seccion">
        <h3>{CADENAS.titulo}</h3>
        <DatoConFuente
          etiqueta="Lección del ajo"
          valor={CADENAS.ha_antes + ' → ' + CADENAS.ha_despues}
          pie={CADENAS.leccion}
        />
        <PieDeFuente texto="Fuente verificada (ingesta): Canal 13 San Juan, 26/08/2026 — Cámara de Ajeros; enlace, no copia (D3)." />
      </div>

      <div className="norte-panel__seccion">
        <h3>{SUELO_SAL.titulo}</h3>
        <p className="norte-panel__aviso">{SUELO_SAL.texto}</p>
        <DatoConFuente
          etiqueta="Cartografía del retorno salino"
          valor="Sin cartografía oficial verificada"
          pie="sin_fuente_ingestada (null ≠ 0, R15) — el módulo no dibuja mapas de memoria."
        />
      </div>

      <div className="norte-panel__seccion">
        <h3>{SISMO.titulo}</h3>
        {SISMO.eventos.map((e) => (
          <DatoConFuente
            key={e.fecha}
            etiqueta={e.nombre + ' (' + e.fecha + ')'}
            valor="Sin registro comunitario ingerido aún"
            pie={e.nota}
          />
        ))}
        <PieDeFuente texto={'Registro comunitario sujeto a revisión (patrón ' + SISMO.patron + '): jamás se publica la memoria de una persona sin su sello de práctica.'} />
      </div>

      <div className="norte-panel__seccion">
        <h3>Obra vial 2026 (anclas con fuente y fecha)</h3>
        {VIA.map((o) => (
          <DatoConFuente
            key={o.nombre}
            etiqueta={o.nombre}
            valor={o.alcance}
            pie={o.fuente ? o.fuente.organismo + ' · ' + o.fuente.fecha + (o.estado_evidencia === 'unverified' ? ' — unverified (R15)' : '') : 'Sin fuente oficial cargada aún — unverified (R15)'}
          />
        ))}
        <p className="norte-panel__enlace">
          <a href={VIA[0].fuente?.enlace ?? '#'} target="_blank" rel="noreferrer">
            El Sol de San Juan 06/10/2026 (enlace, no copia)
          </a>
          {' · '}
          <a href={VIA[1].fuente?.enlace ?? '#'} target="_blank" rel="noreferrer">
            Diario de Cuyo 06/10/2026 (enlace, no copia)
          </a>
          {' · '}
          <a href={VIA[2].fuente?.enlace ?? '#'} target="_blank" rel="noreferrer">
            Los Andes — crédito CAF RN 40 (enlace, no copia)
          </a>
        </p>
        <PieDeFuente texto={LIMITE_DE_ROL} />
      </div>
    </section>
  );
}
