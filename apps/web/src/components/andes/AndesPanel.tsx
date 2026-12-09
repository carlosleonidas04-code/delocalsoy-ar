// Épica EXTENSIÓN GEOGRÁFICA #685 — M-ANDES: aterrizaje v1 (#692).
// Panel del corredor andino bajo #lab: PRESENTACIÓN PURA sobre lib/andes.ts
// (fuente única). Sin fetch, sin estado, sin rutas nuevas (openapi
// intacta). WCAG 2.2 AA: aria-live (patrón EV-122), touch 44 px, 360 px,
// tokens REF-R2. GEO SENSIBLE MÁXIMA: jamás geometría puntual.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  BANCO,
  FRANJA_ALTURA,
  LIMITE_DE_ROL,
  MINERIA,
  NODOS_ANDES,
  PATRIMONIO,
  REGLA_MINERIA,
  SIN_INGESTA_DE_SERVIDOR,
} from '../../lib/andes';

export function AndesPanel() {
  return (
    <section id="andes" className="card andes-panel" data-state="ok">
      <h2>Módulo corredor andino (v0.1)</h2>
      <p className="andes-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>
      <p className="andes-panel__aviso">{FRANJA_ALTURA}</p>

      <div className="andes-panel__seccion">
        <h3>Nodos de la franja (sin ranking)</h3>
        <ul className="andes-panel__datos">
          {NODOS_ANDES.map((n) => (
            <li key={n.key}>{n.nombre} · rol {n.rol}</li>
          ))}
        </ul>
        <PieDeFuente texto="Anti-ranking: orden de aparición del diseño ratificado; datos por nodo sin ingesta → null (R15)." />
      </div>

      <div className="andes-panel__seccion">
        <h3>{PATRIMONIO.titulo} (geo sensible máxima)</h3>
        <DatoConFuente
          etiqueta="Regla Qhapaq Ñan (3 niveles)"
          valor={PATRIMONIO.nivel_angualasto_colanguil}
          pie={PATRIMONIO.regla_qhapaq_nan}
        />
        <DatoConFuente
          etiqueta="Cultura Ansilta / fechados 14C"
          valor="Sin fechados ingeridos aún"
          pie={PATRIMONIO.ansilta}
        />
        <PieDeFuente texto="Geo sensible máxima: jamás geometría puntual de sitios patrimoniales; el acceso es por capas federadas IGN C6 (sin ingesta → vacío declarado)." />
      </div>

      <div className="andes-panel__seccion">
        <h3>Minería de grande escala (estados declarados)</h3>
        <p className="andes-panel__aviso">{REGLA_MINERIA}</p>
        {MINERIA.map((p) => (
          <DatoConFuente
            key={p.nombre}
            etiqueta={p.nombre}
            valor={p.estado_declarado}
            pie={p.fuente ? p.fuente.titulo : 'Sin URL de fuente primaria cargada aún — unverified (R15)'}
          />
        ))}
        <PieDeFuente texto={LIMITE_DE_ROL} />
      </div>

      <div className="andes-panel__seccion">
        <h3>{BANCO.titulo}</h3>
        <p className="andes-panel__aviso">{BANCO.regla_cruce}</p>
        <DatoConFuente
          etiqueta="Referencia normativa"
          valor={BANCO.referencia_normativa}
          pie="Fuente oficial verificada (ingesta): InfoLEG — sancionada el 30/09/2010, promulgada de hecho el 28/10/2010."
        />
        <DatoConFuente
          etiqueta="Capa nivo-glaciológica ingerida"
          valor="Sin dato aún"
          pie="sin_fuente_ingestada (null ≠ 0, R15)"
        />
        <PieDeFuente texto="La plataforma no es sirena: el estado del banco lo declaran las fuentes oficiales; este módulo documenta." />
      </div>
    </section>
  );
}
