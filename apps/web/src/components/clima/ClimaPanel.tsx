// Épica EXTENSIÓN GEOGRÁFICA #685 — M-CLIMA: aterrizaje v1 (#686).
// Panel del módulo climático bajo #lab: PRESENTACIÓN PURA sobre lib/clima.ts
// (fuente única de verdad). Sin fetch, sin estado, sin rutas nuevas (openapi
// intacta). WCAG 2.2 AA: aria-live (patrón EV-122), touch 44 px, 360 px,
// tokens REF-R2 (sin hex crudos). R15: los vacíos se muestran como vacíos
// (null ≠ 0, «sin dato aún (no es un cero)»).

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  BANCO_AGUA,
  FASE_ENSO_ACTUAL,
  MODO_VERANO,
  PROTOCOLOS_ENLAZADOS,
  SIN_INGESTA_DE_SERVIDOR,
  VENTANA_VIGILANCIA,
} from '../../lib/clima';

export function ClimaPanel() {
  return (
    <section id="clima" className="card clima-panel" data-state="ok">
      <h2>Módulo climático del organismo (v0.1)</h2>
      <p className="clima-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>

      <div className="clima-panel__seccion">
        <h3>Fase ENSO (traducción honesta)</h3>
        <DatoConFuente
          etiqueta={'Fase ' + FASE_ENSO_ACTUAL.trimestre}
          valor={FASE_ENSO_ACTUAL.fase}
          fuenteLabel={FASE_ENSO_ACTUAL.fuente.organismo + ' · publicada ' + FASE_ENSO_ACTUAL.fuente.fecha}
          fechaCorte={FASE_ENSO_ACTUAL.fuente.fecha}
          pie={FASE_ENSO_ACTUAL.traduccion}
        />
        <p className="clima-panel__enlace">
          <a href={FASE_ENSO_ACTUAL.fuente.enlace ?? '#'} target="_blank" rel="noreferrer">
            Boletín El Niño N°10 (05/11/2026) — enlace, no copia (D3)
          </a>
        </p>
        <p className="clima-panel__aviso">
          Caduca el {FASE_ENSO_ACTUAL.caduca_el} (fin del trimestre): pasado esa fecha, sin boletín más nuevo ingerido, el dato no se repite (R15).
        </p>
        <PieDeFuente texto="El 100% es la probabilidad de PERMANENCIA en fase El Niño para N-D-E 2026/27, formulación literal del boletín; no es un pronóstico provincial de lluvia." />
      </div>

      <div className="clima-panel__seccion">
        <h3>Ventana de vigilancia (con caducidad)</h3>
        <DatoConFuente
          etiqueta={VENTANA_VIGILANCIA.titulo}
          valor={VENTANA_VIGILANCIA.fechas_atencion.join(' y ')}
          fuenteLabel={VENTANA_VIGILANCIA.fuente.organismo + ' · ' + VENTANA_VIGILANCIA.fuente.fecha}
          fechaCorte={VENTANA_VIGILANCIA.fuente.fecha}
          pie={VENTANA_VIGILANCIA.detalle}
        />
        <p className="clima-panel__enlace">
          <a href={VENTANA_VIGILANCIA.fuente.enlace ?? '#'} target="_blank" rel="noreferrer">
            Fuente de la ventana (26/11/2026, enlace, no copia)
          </a>
        </p>
        <PieDeFuente texto={VENTANA_VIGILANCIA.cautela + ' La ventana declarada caduca el ' + VENTANA_VIGILANCIA.caduca_el + '.'} />
      </div>

      <div className="clima-panel__seccion">
        <h3>Banco de agua (vacíos declarados)</h3>
        {BANCO_AGUA.map((d) => (
          <DatoConFuente
            key={d.titulo}
            etiqueta={d.titulo}
            valor={d.valor}
            unidad={d.unidad ?? undefined}
            pie={d.vacio ?? undefined}
          />
        ))}
        <PieDeFuente texto="R15: sin fuente ingerida no hay dato — se declara el vacío, jamás un cero." />
      </div>

      <div className="clima-panel__seccion">
        <h3>Protocolos enlazados (COPRE y avisos)</h3>
        <p className="clima-panel__aviso">{PROTOCOLOS_ENLAZADOS.regla}</p>
        <ul className="clima-panel__datos">
          {PROTOCOLOS_ENLAZADOS.enlaces.map((e) => (
            <li key={e.titulo}>
              {e.titulo} · consulta {e.fecha_consulta} ·{' '}
              {e.enlace ? (
                <a href={e.enlace} target="_blank" rel="noreferrer">
                  fuente declarada (enlace, no copia)
                </a>
              ) : (
                <span>sin enlace declarado aún (null ≠ 0)</span>
              )}
            </li>
          ))}
        </ul>
        <PieDeFuente texto="El módulo traduce con citas y caducidad; jamás emite avisos propios." />
      </div>

      <div className="clima-panel__seccion">
        <h3>{MODO_VERANO.titulo}</h3>
        <p className="clima-panel__aviso">{MODO_VERANO.texto}</p>
        <div className="clima-panel__accion">
          <a className="btn btn-secondary" href={MODO_VERANO.destino}>
            Ir a reportar (práctica acreditada)
          </a>
        </div>
        <PieDeFuente texto={MODO_VERANO.no_es_sirena} />
      </div>
    </section>
  );
}
