// ÁREA DE ALTA CALIDAD DE VIDA SOCIAL — DONUT-R1 (épica #809). Panel del
// módulo M-DONUT bajo #lab: PRESENTACIÓN PURA sobre lib/donut.ts (fuente
// única de verdad). Sin fetch, sin estado, sin rutas nuevas (openapi
// intacta). WCAG 2.2 AA: aria-live (patrón EV-122), tokens REF-R2. R15: los
// vacíos se muestran como vacíos. Anti-ranking: las estructuras se muestran
// por orden de aparición del diseño ratificado, sin puntaje ni gráfico
// comparativo.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  BASE_SOCIAL,
  ESPACIO_SEGURO,
  LIMITE_DE_ROL,
  LOS_CUATRO_MARCOS,
  PIE_FUENTE_MODULO,
  REGLA_DECLARACION,
  REGLA_RETRATO,
  REGLA_USO_FUENTE,
  RETRATO_DE_NODO,
  RETRATO_NODO_SIN_INGESTA,
  SIN_INGESTA_DE_SERVIDOR,
  TECHO_ECOLOGICO,
  type EstadoEstructuraDonut,
} from '../../lib/donut';

const ROTULO_ESTADO: Record<EstadoEstructuraDonut['estado'], string> = {
  referencia_teorica: 'referencia teórica',
  sin_ingesta: 'sin ingesta',
};

export function DonutPanel() {
  return (
    <section id="donut" className="card donut-panel" data-state="ok">
      <h2>Prosperidad del territorio: base social y techo ecológico (v0.1)</h2>
      <p className="donut-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>
      <p className="donut-panel__aviso">{REGLA_USO_FUENTE}</p>
      <p className="donut-panel__aviso">{REGLA_DECLARACION}</p>

      <div className="donut-panel__seccion">
        <h3>La base social</h3>
        <p className="donut-panel__estado">
          <strong>{BASE_SOCIAL.rotulo}</strong> — {BASE_SOCIAL.fundamento} (estado:{' '}
          {ROTULO_ESTADO[BASE_SOCIAL.estado]})
        </p>
      </div>

      <div className="donut-panel__seccion">
        <h3>El techo ecológico</h3>
        <p className="donut-panel__estado">
          <strong>{TECHO_ECOLOGICO.rotulo}</strong> — {TECHO_ECOLOGICO.fundamento} (estado:{' '}
          {ROTULO_ESTADO[TECHO_ECOLOGICO.estado]})
        </p>
      </div>

      <div className="donut-panel__seccion">
        <h3>El espacio entre la base y el techo</h3>
        <p className="donut-panel__estado">{ESPACIO_SEGURO.fundamento}</p>
      </div>

      <div className="donut-panel__seccion">
        <h3>Los 4 marcos del retrato de nodo</h3>
        <p className="donut-panel__estado">
          Dos dimensiones (social, ecológico) cruzadas con dos escalas (local, global). Cada marco
          se lee como pregunta de diseño, por orden de aparición del diseño ratificado.
        </p>
        <ul className="donut-panel__datos">
          {LOS_CUATRO_MARCOS.map((m) => (
            <li key={m.clave}>
              <strong>{m.rotulo}</strong>
              <p className="donut-panel__estado">{m.pregunta}</p>
              <p className="donut-panel__estado">{m.fundamento} (estado: {ROTULO_ESTADO[m.estado]})</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="donut-panel__seccion">
        <h3>Retrato de nodo: estructura nacida vacía</h3>
        <p className="donut-panel__estado">{REGLA_RETRATO}</p>
        <p className="donut-panel__estado">{RETRATO_NODO_SIN_INGESTA}</p>
        <ul className="donut-panel__datos">
          {RETRATO_DE_NODO.map((c) => (
            <li key={c.clave}>
              <strong>{c.clave}</strong> (marco {c.marco}) — {c.descripcion} (estado:{' '}
              {ROTULO_ESTADO[c.estado]})
            </li>
          ))}
        </ul>
      </div>

      <div className="donut-panel__seccion">
        <h3>Límite de rol del módulo</h3>
        <DatoConFuente
          etiqueta="Indicadores de retrato acreditados"
          valor={null}
          pie="Sin ingesta acreditada en v0.1: el vacío se declara y no es un cero (R15). Los indicadores del retrato entran por compuerta con fuente y fecha de corte."
        />
        <p className="donut-panel__estado">{LIMITE_DE_ROL}</p>
        <PieDeFuente texto={PIE_FUENTE_MODULO} />
      </div>
    </section>
  );
}
