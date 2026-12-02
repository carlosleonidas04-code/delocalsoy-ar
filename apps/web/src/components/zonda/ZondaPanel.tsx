// Épica EXTENSIÓN GEOGRÁFICA #685 — M-ZONDA: aterrizaje v1 (#690).
// Panel del módulo de la cuenca aérea del viento bajo #lab: PRESENTACIÓN
// PURA sobre lib/zonda.ts (fuente única de verdad). Sin fetch, sin estado,
// sin rutas nuevas (openapi intacta). WCAG 2.2 AA: aria-live (patrón
// EV-122), touch 44 px, 360 px, tokens REF-R2 (sin hex crudos). R15: los
// vacíos se muestran como vacíos (null ≠ 0, «sin dato aún (no es un cero)»).

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  CAUSA_ANTROPICA,
  ESCUELA_ZONDA,
  FENOMENO_COMPARTIDO,
  LIMITE_DE_ROL,
  NODOS_ZONDA,
  REGLA_LIC08,
  SIN_INGESTA_DE_SERVIDOR,
  VIGILANCIA_ZONDA,
} from '../../lib/zonda';

export function ZondaPanel() {
  return (
    <section id="zonda" className="card zonda-panel" data-state="ok">
      <h2>Módulo cuenca aérea del viento — Zonda (v0.1)</h2>
      <p className="zonda-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>
      <p className="zonda-panel__aviso">{FENOMENO_COMPARTIDO}</p>

      <div className="zonda-panel__seccion">
        <h3>Vigilancia (avisos con fuente y caducidad)</h3>
        {VIGILANCIA_ZONDA.map((e) => (
          <DatoConFuente
            key={e.titulo}
            etiqueta={e.titulo + ' · ' + e.fecha}
            valor={e.fuente ? e.fuente.titulo : 'Sin fuente primaria declarada aún'}
            pie={e.detalle}
          />
        ))}
        <PieDeFuente texto="Los eventos sin URL de fuente primaria quedan unverified (R15): se declaran, jamás se publican como verificados de memoria." />
      </div>

      <div className="zonda-panel__seccion">
        <h3>Nodos de la cuenca (compartida, sin ranking)</h3>
        <ul className="zonda-panel__datos">
          {NODOS_ZONDA.map((n) => (
            <li key={n.key}>
              {n.nombre} · rol {n.rol}
              {n.rol === 'generadora' ? ' (la altura que genera el viento)' : ''}
            </li>
          ))}
        </ul>
        <PieDeFuente texto="Anti-ranking: orden de aparición del diseño ratificado, sin puntaje; los daños por nodo se declaran sin dato hasta ingesta (null ≠ 0)." />
      </div>

      <div className="zonda-panel__seccion">
        <h3>{CAUSA_ANTROPICA.titulo}</h3>
        <p className="zonda-panel__aviso">{CAUSA_ANTROPICA.regla_personas}</p>
        <DatoConFuente
          etiqueta="Expediente citado"
          valor="Sin expediente ingerido aún"
          pie="sin_fuente_ingestada (null ≠ 0, R15)"
        />
        <PieDeFuente texto={LIMITE_DE_ROL} />
      </div>

      <div className="zonda-panel__seccion">
        <h3>{ESCUELA_ZONDA.titulo}</h3>
        <p className="zonda-panel__aviso">{ESCUELA_ZONDA.texto}</p>
        <PieDeFuente texto="Sin documento DLUI-569 ingerido: la fuente queda null (R15) — se declara el vacío, jamás un cero." />
      </div>

      <div className="zonda-panel__seccion">
        <h3>Límite de rol</h3>
        <p className="zonda-panel__aviso">{LIMITE_DE_ROL}</p>
        <PieDeFuente texto={REGLA_LIC08} />
      </div>
    </section>
  );
}
