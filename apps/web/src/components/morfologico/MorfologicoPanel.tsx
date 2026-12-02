// LIC-05 LABORATORIO DE FUTUROS — MORF-R1 (#735). Panel del análisis
// morfológico bajo #lab: PRESENTACIÓN PURA sobre lib/morfologico.ts (fuente
// única de verdad). Sin fetch, sin estado, sin rutas nuevas (openapi
// intacta). WCAG 2.2 AA: aria-live (patrón EV-122), tokens REF-R2. R15: los
// vacíos se muestran como vacíos. Anti-ranking: las dimensiones se muestran
// por orden de aparición del diseño ratificado, sin puntaje.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  DIMENSIONES,
  ESPACIO_BRUTO,
  LIMITE_DE_ROL,
  REGLA_EPISTEMICA,
  REGLA_NUTRICION,
  SIN_INGESTA_DE_SERVIDOR,
} from '../../lib/morfologico';
import type { Episteme } from '../../lib/morfologico';
import {
  MATRIZ_CONSISTENCIA,
  REGLA_MATRIZ,
  ROTULO_SIGNO,
  VENTANA_DE_CONTRASTE,
  resumenSignos,
} from '../../lib/morfologicoMatriz';

const ROTULO_EPISTEME: Record<Episteme, string> = {
  evidenciado: 'evidenciado',
  hipotesis: 'hipótesis',
  vacio_declarado: 'vacío declarado',
};

export function MorfologicoPanel() {
  const base = DIMENSIONES.filter((d) => d.tipo === 'base');
  const signos = resumenSignos();
  const nombre = (k: string): string => DIMENSIONES.find((d) => d.key === k)?.nombre ?? k;
  const nutrientes = DIMENSIONES.filter((d) => d.tipo === 'nutriente');
  return (
    <section id="morfologico" className="card morf-panel" data-state="ok">
      <h2>Laboratorio de futuros — análisis morfológico del territorio (v0.2)</h2>
      <p className="morf-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>
      <p className="morf-panel__aviso">{REGLA_EPISTEMICA}</p>

      <div className="morf-panel__seccion">
        <h3>Campo morfológico: 12 dimensiones, horizonte 2036</h3>
        <p className="morf-panel__estado">
          Espacio bruto de combinaciones declarado: {ESPACIO_BRUTO.toLocaleString('es-AR')} — se poda por consistencia, jamás se ordena.
        </p>
        {base.map((d) => (
          <DatoConFuente
            key={d.key}
            etiqueta={d.nombre}
            valor={d.estados.map((e) => e.etiqueta).join(' · ')}
            pie={d.key + ' · ' + d.estados.length + ' estados'}
          />
        ))}
      </div>

      <div className="morf-panel__seccion">
        <h3>Dimensiones transversales nutrientes</h3>
        <p className="morf-panel__aviso">{REGLA_NUTRICION}</p>
        {nutrientes.map((d) => (
          <DatoConFuente
            key={d.key}
            etiqueta={d.nombre}
            valor={d.estados.map((e) => e.etiqueta).join(' · ')}
            pie={'Fortalece a: ' + d.nutre.join(', ')}
          />
        ))}
      </div>

      <div className="morf-panel__seccion">
        <h3>Estados con etiqueta epistémica</h3>
        <ul className="morf-panel__datos">
          {DIMENSIONES.map((d) => (
            <li key={d.key}>
              <strong>{d.nombre}</strong>
              <ul>
                {d.estados.map((e) => (
                  <li key={e.key}>
                    {e.etiqueta + ' — ' + ROTULO_EPISTEME[e.episteme]}
                    {e.configurable === false ? ' (no participa de escenarios)' : ''}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <PieDeFuente texto="Estados por orden de aparición del diseño ratificado (anti-ranking). El estado evidenciado cuenta con fuente y fecha en la lib fuente única del módulo." />
      </div>

      <div className="morf-panel__seccion">
        <h3>Cómo se cruzan las dimensiones: 66 cruces documentados</h3>
        <p className="morf-panel__aviso">{REGLA_MATRIZ}</p>
        <p className="morf-panel__estado">
          Refuerzos: {signos['+']} · Tensiones: {signos['-']} · Sin interacción fuerte documentada: {signos['0']}
        </p>
        <ul className="morf-panel__datos">
          {MATRIZ_CONSISTENCIA.map((par) => (
            <li key={par.a + '|' + par.b}>
              <strong>{nombre(par.a) + ' × ' + nombre(par.b) + ' — ' + ROTULO_SIGNO[par.signo]}</strong>
              <br />
              {par.resumen + ' — ' + ROTULO_EPISTEME[par.episteme]}
            </li>
          ))}
        </ul>
        <PieDeFuente texto={VENTANA_DE_CONTRASTE + ' El orden de la lista es el del diseño ratificado (anti-ranking), no un ranking de cruces.'} />
      </div>

      <div className="morf-panel__seccion">
        <h3>Límite de rol</h3>
        <p className="morf-panel__aviso">{LIMITE_DE_ROL}</p>
        <PieDeFuente texto="La exploración de futuros jamás reemplaza la decisión pública ni la evidencia: el Laboratorio de Futuros documenta posibilidades con estados honestos." />
      </div>
    </section>
  );
}
