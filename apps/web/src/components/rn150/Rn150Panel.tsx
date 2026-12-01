// Épica EXTENSIÓN GEOGRÁFICA #685 — M-RN150: aterrizaje v1 (#691).
// Panel del corredor bioceánico del norte bajo #lab: PRESENTACIÓN PURA
// sobre lib/rn150.ts (fuente única de verdad). Sin fetch, sin estado, sin
// rutas nuevas (openapi intacta). WCAG 2.2 AA: aria-live (patrón EV-122),
// touch 44 px, 360 px, tokens REF-R2 (sin hex crudos). R15: los vacíos se
// muestran como vacíos (null ≠ 0, «sin dato aún (no es un cero)»).

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  AGUA_NEGRA,
  LIMITE_DE_ROL,
  MINERIA,
  NODOS_RN150,
  SIN_INGESTA_DE_SERVIDOR,
  TRAZA_RN150,
  TURISMO,
} from '../../lib/rn150';

export function Rn150Panel() {
  return (
    <section id="rn150" className="card rn150-panel" data-state="ok">
      <h2>Módulo corredor bioceánico del norte — RN 150 (v0.1)</h2>
      <p className="rn150-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>

      <div className="rn150-panel__seccion">
        <h3>Nodos del corredor (sin ranking)</h3>
        <ul className="rn150-panel__datos">
          {NODOS_RN150.map((n) => (
            <li key={n.key}>{n.nombre}</li>
          ))}
        </ul>
        <PieDeFuente texto="Anti-ranking: orden de aparición del diseño ratificado, sin puntaje; datos por nodo sin ingesta → null (R15)." />
      </div>

      <div className="rn150-panel__seccion">
        <h3>Traza (km sin fuente oficial → unverified)</h3>
        <DatoConFuente
          etiqueta="RN 150 en San Juan"
          valor={TRAZA_RN150.km_san_juan}
          pie="Pendiente kilometraje oficial de Vialidad Nacional/DNIT: el km declarado es unverified (R15), jamás verificado de memoria."
        />
        <ul className="rn150-panel__datos">
          {TRAZA_RN150.km_parciales.map((p) => (
            <li key={p.referencia}>{p.referencia}: {p.km}</li>
          ))}
        </ul>
        <DatoConFuente
          etiqueta="Traza total"
          valor={TRAZA_RN150.traza_total.descripcion}
          fuenteLabel="Wikipedia (fuente SECUNDARIA declarada) · enlazar no copiar (D3)"
          pie="Fuente secundaria declarada como tal (R15); el dato oficial queda pendiente de Vialidad Nacional/DNIT."
        />
        <p className="rn150-panel__enlace">
          <a href={TRAZA_RN150.traza_total.fuente.enlace ?? '#'} target="_blank" rel="noreferrer">
            Fuente secundaria de la traza total (enlace, no copia)
          </a>
        </p>
        <PieDeFuente texto={TRAZA_RN150.ischigualasto_borde} />
      </div>

      <div className="rn150-panel__seccion">
        <h3>{AGUA_NEGRA.titulo} (fase y evidencia, jamás mezcladas)</h3>
        <DatoConFuente
          etiqueta="Fase oficial"
          valor={AGUA_NEGRA.fase_oficial + ' (' + AGUA_NEGRA.condicionalidad + ')'}
          fuenteLabel={'Minergy · publicada ' + AGUA_NEGRA.fuente.fecha}
          fechaCorte={AGUA_NEGRA.fuente.fecha}
          pie={'Formulación literal de la fuente: ' + AGUA_NEGRA.formulacion_literal + '.'}
        />
        <DatoConFuente
          etiqueta="Estado de evidencia (campo separado de la fase)"
          valor={AGUA_NEGRA.estado_evidencia}
          pie={'Última confirmación de que la obra NO está construida: ' + AGUA_NEGRA.last_confirmed_not_built + ' (' + AGUA_NEGRA.fuente_not_built + ').'}
        />
        <p className="rn150-panel__enlace">
          <a href={AGUA_NEGRA.fuente.enlace ?? '#'} target="_blank" rel="noreferrer">
            Minergy 09/09/2026 — fuente primaria (enlace, no copia)
          </a>
        </p>
        <PieDeFuente texto="Corrección 30/11: el paso conditional jamás se funde con pre-ejecución ni con unverified — son dos campos separados." />
      </div>

      <div className="rn150-panel__seccion">
        <h3>{TURISMO.titulo}</h3>
        <DatoConFuente
          etiqueta="Patrimonio"
          valor={TURISMO.sitio}
          fuenteLabel="UNESCO World Heritage Centre · inscripto 2000"
          fechaCorte={TURISMO.fuente.fecha}
        />
        <p className="rn150-panel__enlace">
          <a href={TURISMO.fuente.enlace ?? '#'} target="_blank" rel="noreferrer">
            UNESCO sitio 966 (enlace, no copia)
          </a>
        </p>
        <DatoConFuente
          etiqueta="Capacidad de visitantes"
          valor={TURISMO.capacidad}
          pie={TURISMO.regla_capacidad}
        />
        <PieDeFuente texto="Capacidad unknown: se enlaza al operador, jamás se estima (R15 — null ≠ 0 y sin proyección propia)." />
      </div>

      <div className="rn150-panel__seccion">
        <h3>{MINERIA.titulo}</h3>
        <p className="rn150-panel__aviso">{MINERIA.regla}</p>
        <DatoConFuente
          etiqueta="Tránsito ingerido"
          valor="Sin dato aún"
          pie="sin_fuente_ingestada (null ≠ 0, R15)"
        />
        <DatoConFuente
          etiqueta="Estados de obra ingeridos"
          valor="Sin dato aún"
          pie="sin_fuente_ingestada (null ≠ 0, R15)"
        />
        <PieDeFuente texto={LIMITE_DE_ROL} />
      </div>
    </section>
  );
}
