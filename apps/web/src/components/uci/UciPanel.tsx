// ÁREA DE CIUDAD INTELIGENTE — UCI-R1 (épica #829).
// Panel del módulo M-UCI bajo #lab: PRESENTACIÓN PURA sobre
// lib/ciudadInteligente.ts (fuente única de verdad). Sin fetch, sin estado,
// sin rutas nuevas (openapi intacta). WCAG 2.2 AA: aria-live (patrón
// EV-122), tokens REF-R2, controles ≥44 px. R15: los vacíos se muestran
// como vacíos. Anti-puntaje: las estructuras se muestran por orden de
// aparición del diseño ratificado, sin gráfico comparativo.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  ALERTA_EQUIDAD_ACCESO,
  CASOS_INSPIRADORES_UCI,
  DIMENSIONES_UCI,
  ENFOQUES_TECNOLOGIA,
  FORMATO_USINA,
  PIE_FUENTE_MODULO,
  POSICION_TECNOLOGIA,
  PRECEDENTE_INSTITUCIONAL,
  RECOMENDACIONES_COMO_CRITERIOS,
  REGLAS_MUCI,
  SECTORES_ECOSISTEMA,
  SIN_INGESTA_DE_SERVIDOR,
  type EstadoEstructuraUci,
} from '../../lib/ciudadInteligente';

const ROTULO_ESTADO: Record<EstadoEstructuraUci, string> = {
  referencia_teorica: 'referencia teórica',
  sin_ingesta: 'sin ingesta',
  unverified: 'no verificado',
};

const reglaPorId = (id: string) => REGLAS_MUCI.find((r) => r.id === id)?.texto ?? '';

export function UciPanel() {
  return (
    <section id="uci" className="card uci-panel" data-state="ok">
      <h2>Ciudad inteligente: modelo y método usina (v0.1)</h2>
      <p className="uci-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>
      <p className="uci-panel__aviso">{reglaPorId('REGLA_USO_FUENTE')}</p>
      <p className="uci-panel__aviso">{reglaPorId('REGLA_DECLARACION')}</p>

      <div className="uci-panel__seccion">
        <h3>Qué es y qué no es este módulo</h3>
        <p className="uci-panel__estado">
          Un marco conceptual de referencia: describe el modelo de ciudad inteligente y el
          método de trabajo que lo construyó, y los lee desde esta plataforma. No es una
          usina real, no convoca actores, no mide madurez y no define política pública.
        </p>
        <p className="uci-panel__estado" role="note">
          {reglaPorId('LIMITE_DE_ROL')}
        </p>
      </div>

      <div className="uci-panel__seccion">
        <h3>El modelo: 5 dimensiones y 16 ejes</h3>
        <p className="uci-panel__estado">
          Cinco dimensiones del desarrollo urbano integral, cada una con su definición de
          trabajo ratificada, desagregadas en 16 ejes. Se muestran por orden de aparición,
          sin comparación entre nodos.
        </p>
        {DIMENSIONES_UCI.map((d) => (
          <DatoConFuente
            key={d.clave}
            etiqueta={d.nombre}
            valor={d.definicionTrabajo}
            pie={
              d.ejes.map((e) => e.nombre).join(' · ') +
              ' (estado: ' +
              ROTULO_ESTADO[d.estado] +
              ')'
            }
          />
        ))}
      </div>

      <div className="uci-panel__seccion">
        <h3>Factores e indicadores candidatos: nacen vacíos</h3>
        <p className="uci-panel__estado">
          Cada eje declara sus factores y sus indicadores candidatos. Todos nacen sin
          ingesta: se llenarán solo con datos acreditados por la compuerta territorial,
          jamás con valores históricos de otra región. El vacío no es un cero.
        </p>
        <ul className="uci-panel__datos">
          {DIMENSIONES_UCI.map((d) => (
            <li key={d.clave}>
              <strong>{d.nombre}</strong>
              <ul className="uci-panel__datos">
                {d.ejes.map((e) => (
                  <li key={e.clave}>
                    <strong>{e.nombre}</strong>
                    <p className="uci-panel__estado">
                      Factores: {e.factores.join(', ')}.
                    </p>
                    <p className="uci-panel__estado">
                      {e.indicadores
                        .map(
                          (i) =>
                            i.nombre +
                            ' (sin ingesta, valor no cargado, compuerta ' +
                            i.compuerta +
                            ')',
                        )
                        .join('; ')}
                      .
                    </p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      <div className="uci-panel__seccion">
        <h3>Tecnología: medio, jamás fin</h3>
        <p className="uci-panel__estado">
          Tres familias de enfoques conviven en el debate; este módulo adopta
          explícitamente la primera y muestra la cautela crítica de la segunda.
        </p>
        <ul className="uci-panel__datos">
          {ENFOQUES_TECNOLOGIA.map((e) => (
            <li key={e.clave}>
              <strong>{e.enfoque}</strong>
              <p className="uci-panel__estado">{e.descripcion}</p>
              {'posicionPlataforma' in e && e.posicionPlataforma ? (
                <p className="uci-panel__estado">{e.posicionPlataforma}</p>
              ) : null}
              {'cautelaCritica' in e && e.cautelaCritica ? (
                <p className="uci-panel__estado">{e.cautelaCritica}</p>
              ) : null}
              {'correlatoPlataforma' in e && e.correlatoPlataforma ? (
                <p className="uci-panel__estado">{e.correlatoPlataforma}</p>
              ) : null}
            </li>
          ))}
        </ul>
        <p className="uci-panel__estado" role="note">
          {reglaPorId('REGLA_TECNOLOGIA_MEDIO')}
        </p>
      </div>

      <div className="uci-panel__seccion">
        <h3>Diez criterios rectores con correlato en la plataforma</h3>
        <p className="uci-panel__estado">
          Las recomendaciones de política pública de la obra fuente, reformuladas como
          criterios de esta plataforma. Cada criterio declara dónde ya vive.
        </p>
        <ul className="uci-panel__datos">
          {RECOMENDACIONES_COMO_CRITERIOS.map((c) => (
            <li key={c.n}>
              <strong>{c.n + '. ' + c.criterio}</strong>
              <p className="uci-panel__estado">
                En esta plataforma: {c.correlato} (estado: {ROTULO_ESTADO[c.estado]})
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="uci-panel__seccion">
        <h3>Familias de casos inspiradores</h3>
        <p className="uci-panel__estado">
          Ocho familias tipológicas que resumen el catálogo de casos de la obra fuente
          (el catálogo nominado vive en el doc rector). Cada familia declara qué
          transfiere y qué no transfiere; los casos inspiran, jamás son recetas. Cautela
          temporal: son experiencias de otra época, no estado actual.
        </p>
        <ul className="uci-panel__datos">
          {CASOS_INSPIRADORES_UCI.map((c) => (
            <li key={c.clave}>
              <strong>{c.familia}</strong>
              <p className="uci-panel__estado">Transfiere: {c.queTransfiere}</p>
              <p className="uci-panel__estado">No transfiere: {c.queNoTransfiere}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="uci-panel__seccion">
        <h3>El formato usina y su ecosistema</h3>
        <p className="uci-panel__estado">
          El método que construyó el modelo, documentado como formato de trabajo y
          traducido a la gobernanza de esta plataforma. La plataforma no es una usina
          real y jamás instituye ni avala actores: distinguido no es habilitado.
        </p>
        <ul className="uci-panel__datos">
          {FORMATO_USINA.map((f) => (
            <li key={f.clave}>
              <strong>{f.practica}</strong>
              <p className="uci-panel__estado">
                En esta plataforma: {f.traduccionPlataforma}
              </p>
            </li>
          ))}
        </ul>
        <p className="uci-panel__estado">
          Sectores del ecosistema: {SECTORES_ECOSISTEMA.map((s) => s.sector).join(' · ')}.
        </p>
        <p className="uci-panel__estado">
          Precedente documentado: {PRECEDENTE_INSTITUCIONAL.descripcion} (estado:{' '}
          {ROTULO_ESTADO[PRECEDENTE_INSTITUCIONAL.estado]};{' '}
          {PRECEDENTE_INSTITUCIONAL.nota})
        </p>
      </div>

      <div className="uci-panel__seccion">
        <h3>Equidad de acceso: condición previa</h3>
        <p className="uci-panel__estado" role="note">
          {ALERTA_EQUIDAD_ACCESO}
        </p>
        <p className="uci-panel__estado">{reglaPorId('REGLA_EQUIDAD_ACCESO')}</p>
      </div>

      <div className="uci-panel__seccion">
        <h3>Reglas del módulo y límite de rol</h3>
        <ul className="uci-panel__datos">
          {REGLAS_MUCI.map((r) => (
            <li key={r.id}>
              <strong>{r.id}</strong>
              <p className="uci-panel__estado">{r.texto}</p>
            </li>
          ))}
        </ul>
        <p className="uci-panel__estado" role="note">
          Posición de tecnología declarada: {POSICION_TECNOLOGIA}.
        </p>
        <PieDeFuente texto={PIE_FUENTE_MODULO} />
      </div>
    </section>
  );
}
