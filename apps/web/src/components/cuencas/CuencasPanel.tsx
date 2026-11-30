// Épica EXTENSIÓN GEOGRÁFICA #685 — M-CUENCA: aterrizaje v1 (#688).
// Panel del módulo cuenca bajo #lab: PRESENTACIÓN PURA sobre lib/cuencas.ts.
// Sin fetch, sin estado, sin rutas nuevas (openapi intacta). WCAG 2.2 AA:
// aria-live (patrón EV-122), touch 44 px, 360 px, tokens REF-R2. R15: los
// vacíos se muestran como vacíos (null ≠ 0).

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  CUENCA_JACHAL,
  CUENCA_SAN_JUAN,
  EROGACION_COEM,
  MONITORIO,
  REGLA_GESTION,
  SIN_CARTOGRAFIA_PROPIA,
  SIN_INGESTA_DE_SERVIDOR,
  Z4_ALIMENTA_DOS_CUENCAS,
} from '../../lib/cuencas';

function ListaTramos({ tramos }: { tramos: typeof CUENCA_SAN_JUAN }) {
  return (
    <ul className="cuencas-panel__datos">
      {tramos.map((t) => (
        <li key={t.id}>
          <strong>{t.nombre}</strong> · {t.detalle}
          {t.operador && <span> · operador: {t.operador}</span>}
          <span> · dato: {t.estado === 'por_diseno' ? 'por diseño (sin fuente ingerida aún)' : t.estado}</span>
        </li>
      ))}
    </ul>
  );
}

export function CuencasPanel() {
  return (
    <section id="cuencas" className="card cuencas-panel" data-state="ok">
      <h2>Módulo cuenca del organismo (v0.1)</h2>
      <p className="cuencas-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>

      <div className="cuencas-panel__seccion">
        <h3>Cuenca del río San Juan (cabeza → cola)</h3>
        <ListaTramos tramos={CUENCA_SAN_JUAN} />
        <PieDeFuente texto="Estructura del diseño ratificado (Iteración 7); capacidades, cotas y aforos quedan vacíos declarados (null ≠ 0) hasta ingesta." />
      </div>

      <div className="cuencas-panel__seccion">
        <h3>Cuenca del río Jáchal (cabeza → cola)</h3>
        <ListaTramos tramos={CUENCA_JACHAL} />
        <PieDeFuente texto={Z4_ALIMENTA_DOS_CUENCAS} />
      </div>

      <div className="cuencas-panel__seccion">
        <h3>{EROGACION_COEM.titulo}</h3>
        <DatoConFuente
          etiqueta="Erogación con aviso COEM"
          valor={EROGACION_COEM.fecha}
          fuenteLabel={EROGACION_COEM.fuente.organismo + ' · ' + EROGACION_COEM.fuente.fecha}
          fechaCorte={EROGACION_COEM.fuente.fecha}
          pie={EROGACION_COEM.detalle}
        />
        <p className="cuencas-panel__enlace">
          <a href={EROGACION_COEM.fuente.enlace ?? '#'} target="_blank" rel="noreferrer">
            Fuente del caso (16/11/2026, enlace, no copia)
          </a>
        </p>
        <PieDeFuente texto={EROGACION_COEM.cautela} />
      </div>

      <div className="cuencas-panel__seccion">
        <h3>Monitorio y límite de rol</h3>
        <p className="cuencas-panel__aviso">{REGLA_GESTION}</p>
        <p className="cuencas-panel__aviso">{MONITORIO.regla}</p>
        <ul className="cuencas-panel__datos">
          {MONITORIO.enlaces.map((e) => (
            <li key={e.titulo}>
              {e.titulo} · consulta {e.fecha_consulta} ·{' '}
              {e.enlace ? (
                <a href={e.enlace} target="_blank" rel="noreferrer">fuente declarada (enlace, no copia)</a>
              ) : (
                <span>sin enlace declarado aún (null ≠ 0)</span>
              )}
            </li>
          ))}
        </ul>
        <PieDeFuente texto={SIN_CARTOGRAFIA_PROPIA} />
      </div>
    </section>
  );
}
