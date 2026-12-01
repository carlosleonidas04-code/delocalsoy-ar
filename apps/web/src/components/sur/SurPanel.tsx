// Épica EXTENSIÓN GEOGRÁFICA #685 — M-SUR: aterrizaje v1 (#695).
// Panel de la microrregión oasis sur bajo #lab: PRESENTACIÓN PURA sobre
// lib/sur.ts (fuente única). Sin fetch, sin estado, sin rutas nuevas
// (openapi intacta). WCAG 2.2 AA: aria-live (EV-122), 44 px, 360 px,
// tokens REF-R2. R15: los vacíos se muestran como vacíos.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  CADENAS,
  LIMITE_DE_ROL,
  NODOS_SUR,
  PARQUES_INDUSTRIALES,
  PENDULAR,
  SIERRA_CHICA,
  SIN_INGESTA_DE_SERVIDOR,
} from '../../lib/sur';

export function SurPanel() {
  return (
    <section id="sur" className="card sur-panel" data-state="ok">
      <h2>Módulo microrregión oasis sur (v0.1)</h2>
      <p className="sur-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>

      <div className="sur-panel__seccion">
        <h3>Nodos (sin ranking)</h3>
        <ul className="sur-panel__datos">
          {NODOS_SUR.map((n) => (
            <li key={n.key}>{n.nombre}</li>
          ))}
        </ul>
        <PieDeFuente texto="Anti-ranking: orden de aparición del diseño ratificado; datos por nodo sin ingesta → null (R15)." />
      </div>

      <div className="sur-panel__seccion">
        <h3>{CADENAS.titulo}</h3>
        <p className="sur-panel__aviso">{CADENAS.regla_produccion}</p>
        <ul className="sur-panel__datos">
          {CADENAS.cultivos.map((c) => (
            <li key={c}>{c} · sin estado de campaña ingerido (null ≠ 0)</li>
          ))}
        </ul>
        <PieDeFuente texto="Estados honestos de campañas (DLUI-598): hasta que quien produzca declare con sello ESS M2, no hay dato (R15)." />
      </div>

      <div className="sur-panel__seccion">
        <h3>{PENDULAR.titulo}</h3>
        <p className="sur-panel__aviso">{PENDULAR.texto}</p>
        <DatoConFuente
          etiqueta="Matriz origen-destino ingerida"
          valor="Sin dato aún"
          pie="sin_fuente_ingestada (null ≠ 0, R15)"
        />
      </div>

      <div className="sur-panel__seccion">
        <h3>{SIERRA_CHICA.titulo}</h3>
        {SIERRA_CHICA.eventos.map((e) => (
          <DatoConFuente
            key={e.nombre + e.fecha}
            etiqueta={e.nombre + ' (' + e.fecha + ')'}
            valor="Sin fuente primaria declarada aún"
            pie="unverified (R15) — alimenta M-ALUVIÓN: fenómeno compartido, sin duplicar su registro de eventos."
          />
        ))}
        <PieDeFuente texto="El registro de eventos aluvionales vive en M-ALUVIÓN; este módulo declara la compartición, jamás duplica datos." />
      </div>

      <div className="sur-panel__seccion">
        <h3>{PARQUES_INDUSTRIALES.titulo}</h3>
        <DatoConFuente
          etiqueta="Parques operativos (declarado)"
          valor={PARQUES_INDUSTRIALES.declarado}
          pie="Sin fuente cargada aún → unverified (R15); la ingesta la convierte en verificada."
        />
        <PieDeFuente texto={LIMITE_DE_ROL} />
      </div>
    </section>
  );
}
