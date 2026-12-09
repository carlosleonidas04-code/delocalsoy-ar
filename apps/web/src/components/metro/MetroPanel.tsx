// Épica EXTENSIÓN GEOGRÁFICA #685 — M-METRO: aterrizaje v1 (#689).
// Panel del módulo metropolitano bajo #lab: PRESENTACIÓN PURA sobre
// lib/metro.ts. Sin fetch, sin estado, sin rutas nuevas (openapi intacta).
// WCAG 2.2 AA: aria-live (patrón EV-122), touch 44 px, 360 px, tokens
// REF-R2. R15: los vacíos se muestran como vacíos (null ≠ 0).

import { PieDeFuente } from '../base/PieDeFuente';
import {
  CONTOS_HONESTOS,
  ESTRUCTURA,
  FENOMENOS,
  LIMITE_DE_ROL,
  NODOS_METRO,
  SIN_INGESTA_DE_SERVIDOR,
} from '../../lib/metro';

export function MetroPanel() {
  return (
    <section id="metro" className="card metro-panel" data-state="ok">
      <h2>Módulo metropolitano (v0.1)</h2>
      <p className="metro-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>

      <div className="metro-panel__seccion">
        <h3>Nodos de la microrregión (orden de aparición, sin ranking)</h3>
        <ul className="metro-panel__datos">
          {NODOS_METRO.map((n) => (
            <li key={n.id}>
              <strong>{n.nombre}</strong> · {n.rol_microrregion}
            </li>
          ))}
        </ul>
      </div>

      <div className="metro-panel__seccion">
        <h3>Fenómenos metropolitanos (referencia de diseño, no datos medidos)</h3>
        <ul className="metro-panel__datos">
          {FENOMENOS.map((f) => (
            <li key={f.id}>
              <strong>{f.nombre}</strong> · {f.detalle}
              <span> · estado: referencia de diseño (sin fuente ingerida aún, R15)</span>
            </li>
          ))}
        </ul>
        <PieDeFuente texto="Diseño ratificado por la DH; LCZ, suelo y matrices pendulares quedan unverified hasta ingesta UNIDE/Catastro (ECO-5)." />
      </div>

      <div className="metro-panel__seccion">
        <h3>Estructura y vacíos declarados</h3>
        <ul className="metro-panel__datos">
          {ESTRUCTURA.map((e) => (
            <li key={e.id}>
              <strong>{e.nombre}</strong> · {e.detalle}
              <span> · dependencia: {e.dependencia} · dato: sin fuente ingestada (null ≠ 0)</span>
            </li>
          ))}
        </ul>
        <PieDeFuente texto={CONTOS_HONESTOS} />
      </div>

      <div className="metro-panel__seccion">
        <h3>Límite de rol</h3>
        <p className="metro-panel__aviso">{LIMITE_DE_ROL}</p>
      </div>
    </section>
  );
}
