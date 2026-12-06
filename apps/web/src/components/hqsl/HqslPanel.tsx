// ÁREA DE ALTA CALIDAD DE VIDA SOCIAL — HQSL-R1 (épica #809). Panel del
// módulo M-HQSL bajo #lab: PRESENTACIÓN PURA sobre lib/hqsl.ts (fuente única
// de verdad). Sin fetch, sin estado, sin rutas nuevas (openapi intacta).
// WCAG 2.2 AA: aria-live (patrón EV-122), tokens REF-R2. R15: los vacíos se
// muestran como vacíos. Anti-ranking: las estructuras se muestran por orden
// de aparición del diseño ratificado, sin puntaje.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  COBERTURA_NIVELES_SIN_INGESTA,
  FUNCIONES_SOCIALES,
  LIMITE_DE_ROL,
  NIVELES_SERVICIOS,
  OBJETIVOS_CRUZADOS,
  PALANCAS_ACCESO,
  PIE_FUENTE_MODULO,
  REGLA_ANTI_RANKING,
  REGLA_DECLARACION,
  REGLA_ISOCRONAS,
  REGLA_USO_FUENTE,
  SIN_INGESTA_DE_SERVIDOR,
  type EstadoEstructuraHqsl,
} from '../../lib/hqsl';

const ROTULO_ESTADO: Record<EstadoEstructuraHqsl['estado'], string> = {
  referencia_teorica: 'referencia teórica',
  sin_ingesta: 'sin ingesta',
};

export function HqslPanel() {
  return (
    <section id="hqsl" className="card hqsl-panel" data-state="ok">
      <h2>Alta calidad de vida social — funciones y servicios de proximidad (v0.1)</h2>
      <p className="hqsl-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>
      <p className="hqsl-panel__aviso">{REGLA_USO_FUENTE}</p>
      <p className="hqsl-panel__aviso">{REGLA_DECLARACION}</p>

      <div className="hqsl-panel__seccion">
        <h3>Las 6 funciones sociales</h3>
        <p className="hqsl-panel__estado">
          Ontología de la vida cotidiana: qué debe estar cerca para que la vida funcione. Cada
          función se muestra con sus subcategorías, por orden de aparición del diseño ratificado.
        </p>
        <ul className="hqsl-panel__datos">
          {FUNCIONES_SOCIALES.map((f) => (
            <li key={f.clave}>
              <strong>{f.rotulo}</strong> — {f.fundamento}
              <p className="hqsl-panel__estado">
                Subcategorías: {f.subcategorias.join(' · ')} (estado: {ROTULO_ESTADO[f.estado]})
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="hqsl-panel__seccion">
        <h3>La matriz de lectura: funciones × objetivos</h3>
        <p className="hqsl-panel__estado">
          Cada función social se cruza con 3 objetivos. Es una retícula de lectura conceptual del
          territorio: jamás un puntaje por nodo.
        </p>
        <ul className="hqsl-panel__datos">
          {OBJETIVOS_CRUZADOS.map((o) => (
            <li key={o.clave}>
              <strong>{o.rotulo}</strong> — {o.fundamento} (estado: {ROTULO_ESTADO[o.estado]})
            </li>
          ))}
        </ul>
      </div>

      <div className="hqsl-panel__seccion">
        <h3>Paquetes de servicios en 3 niveles</h3>
        <p className="hqsl-panel__estado">{REGLA_ISOCRONAS}</p>
        <p className="hqsl-panel__estado">{COBERTURA_NIVELES_SIN_INGESTA}</p>
        <ul className="hqsl-panel__datos">
          {NIVELES_SERVICIOS.map((n) => (
            <li key={n.clave}>
              <strong>{n.rotulo}</strong>
              <p className="hqsl-panel__estado">Umbral por perfil de uso: {n.umbralPerfil}</p>
              <p className="hqsl-panel__estado">{n.fundamento}</p>
              <p className="hqsl-panel__estado">
                Correlato en la plataforma: {n.correlatoPlataforma} (estado:{' '}
                {ROTULO_ESTADO[n.estado]})
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="hqsl-panel__seccion">
        <h3>Tres palancas para ampliar el acceso</h3>
        <p className="hqsl-panel__estado">
          La lectura operativa del diagnóstico: no se trata de construir todos los servicios
          faltantes, sino de ampliar el acceso con lo que ya existe. Ninguna palanca puntúa ni
          compara: {REGLA_ANTI_RANKING.toLowerCase()}
        </p>
        <ul className="hqsl-panel__datos">
          {PALANCAS_ACCESO.map((p) => (
            <li key={p.clave}>
              <strong>{p.rotulo}</strong> — {p.fundamento}
              <p className="hqsl-panel__estado">
                Correlato en la plataforma: {p.correlatoPlataforma} (estado:{' '}
                {ROTULO_ESTADO[p.estado]})
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="hqsl-panel__seccion">
        <h3>Límite de rol del módulo</h3>
        <DatoConFuente
          etiqueta="Cobertura de paquetes de servicios acreditada"
          valor={null}
          pie="Sin ingesta acreditada en v0.1: el vacío se declara y no es un cero (R15). La medición entra por compuerta en un slice posterior."
        />
        <p className="hqsl-panel__estado">{LIMITE_DE_ROL}</p>
        <PieDeFuente texto={PIE_FUENTE_MODULO} />
      </div>
    </section>
  );
}
