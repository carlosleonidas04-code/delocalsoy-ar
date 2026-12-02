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
import {
  CONFIGURACIONES,
  REGLA_CASCADA,
  REGLA_CONFIGURACIONES,
  estadosAnclados,
} from '../../lib/morfologicoConfiguraciones';
import {
  EVENTOS_REVISION,
  PROXIMA_REVISION,
  REGLA_REJILLA,
  REGISTRO_ACTUALIZACIONES,
} from '../../lib/morfologicoRejilla';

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
      <h2>Laboratorio de futuros — análisis morfológico del territorio (v0.4)</h2>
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
        <h3>Seis futuros posibles: configuraciones semilla</h3>
        <p className="morf-panel__aviso">{REGLA_CONFIGURACIONES}</p>
        {CONFIGURACIONES.map((cfg) => (
          <DatoConFuente
            key={cfg.id}
            etiqueta={cfg.id + ' · ' + cfg.nombre}
            valor={cfg.descripcion}
            pie={cfg.id + ' — ' + ROTULO_EPISTEME[cfg.episteme] + ' · 12 estados anclados'}
          />
        ))}
        <ul className="morf-panel__datos">
          {CONFIGURACIONES.map((cfg) => (
            <li key={'traza-' + cfg.id}>
              <strong>{cfg.id + ' · ' + cfg.nombre}</strong>
              <ul>
                {estadosAnclados(cfg).map((a) => (
                  <li key={cfg.id + '-' + a.dimensionKey}>
                    {a.dimensionNombre + ' → ' + a.estadoEtiqueta}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="morf-panel__aviso">{REGLA_CASCADA}</p>
        <PieDeFuente texto="Trazabilidad dimensional completa: cada configuración elige un estado de cada dimensión del campo, en el orden del diseño ratificado (anti-ranking). Las configuraciones se podan por consistencia con la matriz de cruces, jamás se ordenan por deseabilidad." />
      </div>

      <div className="morf-panel__seccion">
        <h3>Rejilla viva: cuándo se revisa el campo</h3>
        <p className="morf-panel__aviso">{REGLA_REJILLA}</p>
        <ul className="morf-panel__datos">
          {EVENTOS_REVISION.map((e) => (
            <li key={e.id}>
              <strong>{e.nombre}</strong> (ventana: {e.ventana}). Contrasta {e.contrasta.join(', ')}: {e.descripcion} <em>Ancla: {e.ancla}</em>
            </li>
          ))}
        </ul>
        <ul className="morf-panel__datos">
          {REGISTRO_ACTUALIZACIONES.map((a, i) => {
            const dim = DIMENSIONES.find((d) => d.key === a.dimension);
            const etiqueta = a.dimension === 'campo' ? 'Campo completo' : dim ? a.dimension + ' ' + dim.nombre : a.dimension;
            return (
              <li key={a.fecha + '-' + (a.estado ?? 'campo') + '-' + i}>
                {a.fecha} · {etiqueta}{a.estado ? ' · estado ' + a.estado : ''}: {a.cambio} <em>Fuente: {a.fuente}</em>
              </li>
            );
          })}
        </ul>
        <p className="morf-panel__aviso">{PROXIMA_REVISION}</p>
        <PieDeFuente texto="Paso M7 del método: interpretar de vuelta al sistema. Cada actualización del campo se registra con fuente y fecha; sin fuente con fecha no hay movimiento. El registro porta el acto de campo del 02/12/2026 y los 7 estados evidenciados." />
      </div>

      <div className="morf-panel__seccion">
        <h3>Límite de rol</h3>
        <p className="morf-panel__aviso">{LIMITE_DE_ROL}</p>
        <PieDeFuente texto="La exploración de futuros jamás reemplaza la decisión pública ni la evidencia: el Laboratorio de Futuros documenta posibilidades con estados honestos." />
      </div>
    </section>
  );
}
