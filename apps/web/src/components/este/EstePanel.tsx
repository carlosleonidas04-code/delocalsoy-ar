// Épica EXTENSIÓN GEOGRÁFICA #685 — M-ESTE: aterrizaje v1 (#693).
// Panel de la red de servicios del este bajo #lab: PRESENTACIÓN PURA sobre
// lib/este.ts (fuente única). Sin fetch, sin estado, sin rutas nuevas
// (openapi intacta). WCAG 2.2 AA: aria-live (EV-122), touch 44 px, 360 px,
// tokens REF-R2. R15: el vacío de servicios se muestra como vacío.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  CENSO,
  CENSO_SERVICIOS,
  CONECTIVIDAD,
  LIMITE_DE_ROL,
  NODOS_ESTE,
  PROTOCOLO_P01,
  RE_SCOPING,
  SALUD,
  SIN_INGESTA_DE_SERVIDOR,
} from '../../lib/este';

export function EstePanel() {
  return (
    <section id="este" className="card este-panel" data-state="ok">
      <h2>Módulo red de servicios del este (v0.1)</h2>
      <p className="este-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>
      <p className="este-panel__aviso">{RE_SCOPING}</p>

      <div className="este-panel__seccion">
        <h3>Nodos (sin ranking)</h3>
        <ul className="este-panel__datos">
          {NODOS_ESTE.map((n) => (
            <li key={n.key}>{n.nombre}</li>
          ))}
        </ul>
        <PieDeFuente texto="Anti-ranking: orden de aparición del diseño ratificado; datos por nodo sin ingesta → null (R15)." />
      </div>

      <div className="este-panel__seccion">
        <h3>{CENSO.titulo}</h3>
        <DatoConFuente
          etiqueta="Valle Fértil (Censo 2022)"
          valor={CENSO.valle_fertil.habitantes + ' hab · ' + CENSO.valle_fertil.superficie_km2 + ' km² · ' + CENSO.valle_fertil.variacion_anual + ' anual'}
          pie="Fuente verificada (ingesta): INDEC Censo 2022 vía Telencuestas; el enlace primario del INDEC se reemplazará cuando sea accesible."
        />
        <DatoConFuente
          etiqueta="Caucete (Censo 2022)"
          valor={CENSO.caucete.habitantes + ' hab'}
          pie={CENSO.caucete.rol}
        />
        <p className="este-panel__enlace">
          <a href={CENSO.fuente.enlace ?? '#'} target="_blank" rel="noreferrer">
            Valle Fértil — INDEC 2022 vía Telencuestas (enlace, no copia)
          </a>
          {' · '}
          <a href={CENSO.fuente_caucete.enlace ?? '#'} target="_blank" rel="noreferrer">
            Caucete — INDEC 2022 vía Telencuestas (enlace, no copia)
          </a>
        </p>
        <PieDeFuente texto={CENSO.correccion_epistemica} />
      </div>

      <div className="este-panel__seccion">
        <h3>Censo de servicios (el vacío como dato)</h3>
        <p className="este-panel__aviso">{PROTOCOLO_P01}</p>
        {CENSO_SERVICIOS.map((d) => (
          <DatoConFuente
            key={d.dimension}
            etiqueta={d.dimension}
            valor="Sin dato aún"
            pie="sin_fuente_ingestada (null ≠ 0, R15)"
          />
        ))}
        <PieDeFuente texto="Hasta que corra el censo P-01, la brecha se declara: jamás un cero ni una estimación." />
      </div>

      <div className="este-panel__seccion">
        <h3>Salud y conectividad (a_verificar declarado)</h3>
        <DatoConFuente
          etiqueta={SALUD.titulo}
          valor={SALUD.estado}
          pie="Caso cruzado con M-CLIMA-SALUD; sin fuente ingerida → null (R15)."
        />
        <DatoConFuente
          etiqueta={CONECTIVIDAD.titulo}
          valor={CONECTIVIDAD.estado}
          pie="sin_fuente_ingestada (null ≠ 0, R15)"
        />
        <PieDeFuente texto={LIMITE_DE_ROL} />
      </div>
    </section>
  );
}
