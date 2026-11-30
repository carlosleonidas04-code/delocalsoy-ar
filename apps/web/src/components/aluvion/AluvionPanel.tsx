// Épica EXTENSIÓN GEOGRÁFICA #685 — M-ALUVIÓN: aterrizaje v1 (#687).
// Panel del módulo aluvional bajo #lab: PRESENTACIÓN PURA sobre lib/aluvion.ts
// (fuente única). Sin fetch, sin estado, sin rutas nuevas (openapi intacta).
// WCAG 2.2 AA: aria-live (patrón EV-122), touch 44 px, 360 px, tokens REF-R2.
// R15: los vacíos se declaran; geo sensible — jamás geometría puntual.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  FRENTES_ALUVIONALES,
  LECCIONES,
  REGISTRO_EVENTOS,
  SIN_GEOMETRIA_PUNTUAL,
  SIN_INGESTA_DE_SERVIDOR,
  VIGILANCIA_PRESTADA,
} from '../../lib/aluvion';

export function AluvionPanel() {
  return (
    <section id="aluvion" className="card aluvion-panel" data-state="ok">
      <h2>Módulo del riesgo aluvional (v0.1)</h2>
      <p className="aluvion-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>

      <div className="aluvion-panel__seccion">
        <h3>Inventario de eventos (M-ALUV-INV: sin fuente no entra)</h3>
        <ul className="aluvion-panel__eventos">
          {REGISTRO_EVENTOS.map((e) => (
            <li key={e.id}>
              <strong>{e.titulo}</strong> · {e.fecha} · {e.territorio} — {e.detalle} ·{' '}
              <span>fuente: {e.fuente.organismo} ({e.fuente.estado === 'unverified' ? 'unverified, enlace pendiente (R15)' : 'verificada'})</span>
            </li>
          ))}
        </ul>
        <PieDeFuente texto="Cada evento lleva fuente y fecha; los que aún no tienen enlace quedan declarados unverified, nunca verificados de memoria." />
      </div>

      <div className="aluvion-panel__seccion">
        <h3>Frentes por territorio (orden de aparición, sin ranking)</h3>
        <ul className="aluvion-panel__datos">
          {FRENTES_ALUVIONALES.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <PieDeFuente texto={SIN_GEOMETRIA_PUNTUAL} />
      </div>

      <div className="aluvion-panel__seccion">
        <h3>Vigilancia: brecha declarada</h3>
        <DatoConFuente
          etiqueta="Red pública de sensores aluvionales"
          valor={null}
          pie={VIGILANCIA_PRESTADA.brecha}
        />
        <PieDeFuente texto={VIGILANCIA_PRESTADA.no_es_sirena} />
      </div>

      <div className="aluvion-panel__seccion">
        <h3>Lecciones del módulo</h3>
        <ul className="aluvion-panel__datos">
          {LECCIONES.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <PieDeFuente texto="Lecciones del diseño ratificado (Iteración 7): memoria del riesgo, no pronóstico." />
      </div>

      <div className="aluvion-panel__seccion">
        <h3>Límite de rol</h3>
        <p className="aluvion-panel__aviso">
          La plataforma releva, documenta y enlaza; jamás reemplaza a Defensa Civil ni emite alertas. Los reportes con evidencia entran por el flujo acreditado de reportes.
        </p>
        <div className="aluvion-panel__accion">
          <a className="btn btn-secondary" href="#reportar">
            Ir a reportar (práctica acreditada)
          </a>
        </div>
      </div>
    </section>
  );
}
