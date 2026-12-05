// ÁREA DE INTELIGENCIA TERRITORIAL — MIT-R1 (épica #757). Panel del módulo
// M-IT bajo #lab: PRESENTACIÓN PURA sobre lib/it.ts (fuente única de
// verdad). Sin fetch, sin estado, sin rutas nuevas (openapi intacta). WCAG
// 2.2 AA: aria-live (patrón EV-122), tokens REF-R2. R15: los vacíos se
// muestran como vacíos. Anti-ranking: las estructuras se muestran por
// orden de aparición del diseño ratificado, sin puntaje.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  ASPECTOS_HIPOTESIS_GENERAL,
  CONCEPTOS_OIDTE,
  CONCEPTOS_STLOCUS,
  CRITERIOS_SKYPA,
  CRUCE_M_RURAL_PENDIENTE,
  EJES_INTI,
  FASES,
  FASES_EIDT_MODULOS,
  HIPOTESIS_GENERAL,
  LEIT_MOTIV_OBSERVATORIO,
  LIMITE_DE_ROL,
  MICRO_TRANSFORMACIONES,
  MOMENTOS_CARTOGRAFICOS,
  PIE_FUENTE_MODULO,
  REGLA_DECLARACION,
  REGLA_EIDT,
  REGLA_MICRO_TRANSFORMACION,
  REGLA_NO_FUSION_ESTADOS,
  REGLA_TEST_EFICACIA,
  REGLA_USO_FUENTE,
  RANGOS_REGISTRO_STLOCUS,
  REGLA_ANCLAS_IT,
  SIN_INGESTA_DE_SERVIDOR,
  TIPOS_CARTOGRAFIA_PORTULANO,
  TIPOS_TERRITORIO,
  TRIANGULACIONES,
} from '../../lib/it';
import { ANCLAS_IT_METRO } from '../../lib/metro';
import { ANCLAS_IT_ANDES } from '../../lib/andes';
import { ANCLAS_IT_SUR } from '../../lib/sur';
import type { EstadoEstructura } from '../../lib/it';

const ROTULO_ESTADO: Record<EstadoEstructura, string> = {
  referencia_teorica: 'referencia teórica',
  sin_ingesta: 'sin ingesta',
  sin_fuente_ingestada: 'sin fuente ingestada',
};

export function InteligenciaTerritorialPanel() {
  return (
    <section id="inteligencia-territorial" className="card it-panel" data-state="ok">
      <h2>Inteligencia territorial — marco conceptual de la plataforma (v0.1)</h2>
      <p className="it-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>
      <p className="it-panel__aviso">{REGLA_USO_FUENTE}</p>
      <p className="it-panel__aviso">{REGLA_DECLARACION}</p>

      <div className="it-panel__seccion">
        <h3>La triple co-construcción y la hipótesis general</h3>
        <p className="it-panel__estado">{HIPOTESIS_GENERAL}</p>
        <ul className="it-panel__datos">
          {ASPECTOS_HIPOTESIS_GENERAL.map((a) => (
            <li key={a.key}>{a.aspecto}</li>
          ))}
        </ul>
        <PieDeFuente texto={PIE_FUENTE_MODULO} />
      </div>

      <div className="it-panel__seccion">
        <h3>Cinco triangulaciones, de la abstracción a la gente</h3>
        {TRIANGULACIONES.map((t) => (
          <DatoConFuente
            key={t.key}
            etiqueta={t.nombre}
            valor={t.objeto}
            pie={t.key + ' · ' + ROTULO_ESTADO[t.estado]}
          />
        ))}
      </div>

      <div className="it-panel__seccion">
        <h3>Cinco fases: matriz abstracción ↔ transformación</h3>
        <ul className="it-panel__datos">
          {FASES.map((f) => (
            <li key={f.clave}>
              <strong>{f.clave + ' · ' + f.nombre}</strong>
              <br />
              {f.descripcion}
            </li>
          ))}
        </ul>
      </div>

      <div className="it-panel__seccion">
        <h3>Siete tipos de territorio, cada uno con su correlato de plataforma</h3>
        {TIPOS_TERRITORIO.map((t) => (
          <DatoConFuente
            key={t.key}
            etiqueta={t.nombre}
            valor={t.descripcion + ' Correlato: ' + t.correlatoPlataforma}
            pie={t.key + ' · correlato ' + ROTULO_ESTADO[t.estadoCorrelato]}
          />
        ))}
      </div>

      <div className="it-panel__seccion">
        <h3>Ocho criterios de un proyecto territorial en equipo</h3>
        <ul className="it-panel__datos">
          {CRITERIOS_SKYPA.map((c) => (
            <li key={c.key}>
              <strong>{c.nombre}</strong> ({ROTULO_ESTADO[c.estado]})
              <br />
              {c.definicion}
            </li>
          ))}
        </ul>
      </div>

      <div className="it-panel__seccion">
        <h3>Matriz de lugares: siete conceptos por variables y rangos</h3>
        <ul className="it-panel__datos">
          {CONCEPTOS_STLOCUS.map((c) => (
            <li key={c.key}>
              <strong>{c.nombre}</strong> — {c.variables.join(', ')}
            </li>
          ))}
        </ul>
        <p className="it-panel__estado">
          Rangos de registro de cada variable: {RANGOS_REGISTRO_STLOCUS.join(' · ')}.
        </p>
        <PieDeFuente texto="Los campos de lugar de la plantilla de nodo nacen vacíos declarados (MIT-R4) y se llenan solo por compuerta con relevamiento acreditado; jamás de memoria." />
      </div>

      <div className="it-panel__seccion">
        <h3>Estándar cartográfico de capas: cuatro tipos y test de eficacia</h3>
        <ul className="it-panel__datos">
          {TIPOS_CARTOGRAFIA_PORTULANO.map((t) => (
            <li key={t.key}>
              <strong>{t.nombre}</strong> — {t.criterio}
            </li>
          ))}
        </ul>
        <p className="it-panel__estado">
          Momentos del proceso cartográfico: {MOMENTOS_CARTOGRAFICOS.join(' · ')}.
        </p>
        <p className="it-panel__aviso">{REGLA_TEST_EFICACIA}</p>
      </div>

      <div className="it-panel__seccion">
        <h3>Método rector EIDT: qué fase sirve cada módulo</h3>
        <p className="it-panel__aviso">{REGLA_EIDT}</p>
        <ul className="it-panel__datos">
          {FASES_EIDT_MODULOS.map((f) => (
            <li key={f.fase}>
              <strong>{f.fase}</strong> — {f.descripcion}
              <br />
              {'Sirve a: ' + f.modulos.join(', ')}
            </li>
          ))}
        </ul>
        <PieDeFuente texto="Trazabilidad estática del método rector (docs/it/EIDT-METODO-RECTOR.md v0.1): la secuencia nombra la práctica de la plataforma; el desarrollo se verifica con micro-transformaciones declaradas por los sujetos, jamás atribuidas por otros." />
      </div>

      <div className="it-panel__seccion">
        <h3>El observatorio territorial: ocho conceptos y tres ejes conductores</h3>
        <ul className="it-panel__datos">
          {CONCEPTOS_OIDTE.map((o) => (
            <li key={o.key}>
              <strong>{o.nombre}</strong> — {o.definicion}
            </li>
          ))}
        </ul>
        <p className="it-panel__estado">
          Ejes conductores: {LEIT_MOTIV_OBSERVATORIO.join(' · ')}.
        </p>
        <PieDeFuente texto="El observatorio de indicadores de la plataforma (LIC-01) tiene aquí su antecedente conceptual: ámbito horizontal, catalizador, termómetro y barómetro de iniciativas." />
      </div>

      <div className="it-panel__seccion">
        <h3>Seis ejes transversales con su mapeo a la plataforma</h3>
        {EJES_INTI.map((e) => (
          <DatoConFuente
            key={e.key}
            etiqueta={e.nombre}
            valor={e.moduloAsociado}
            pie={e.key + ' · ' + ROTULO_ESTADO[e.estado]}
          />
        ))}
        <p className="it-panel__aviso">
          El eje género se declara sin fuente ingestada: es el mismo hallazgo honesto que el campo replicó y el espejo de las familias de indicadores de género de LIC-01. No es un cero: es una ausencia declarada.
        </p>
      </div>

      <div className="it-panel__seccion">
        <h3>Cinco tipos de micro-transformación</h3>
        <p className="it-panel__aviso">{REGLA_MICRO_TRANSFORMACION}</p>
        <ul className="it-panel__datos">
          {MICRO_TRANSFORMACIONES.map((m) => (
            <li key={m.key}>
              <strong>{m.tipo}</strong> — {m.descripcion}
            </li>
          ))}
        </ul>
      </div>

      <div className="it-panel__seccion">
        <h3>Anclas San Juan del marco (unverified, cruce de clave)</h3>
        <p className="it-panel__aviso">{REGLA_ANCLAS_IT}</p>
        {[...ANCLAS_IT_METRO, ...ANCLAS_IT_ANDES, ...ANCLAS_IT_SUR].map((a) => (
          <DatoConFuente
            key={a.id}
            etiqueta={a.nombre}
            valor={a.detalle + ' Fase oficial: ' + (a.fase_oficial ?? 'sin dato (null ≠ 0)')}
            pie={a.id + ' · ' + a.estado_evidencia}
          />
        ))}
        <p className="it-panel__aviso">{CRUCE_M_RURAL_PENDIENTE}</p>
        <PieDeFuente texto="Fuente por capítulo declarada en cada ancla (lib de cada módulo destino). UNSJ-fuera: la autoría de los capítulos se usa como fuente por su objeto, nunca como actora." />
      </div>

      <div className="it-panel__seccion">
        <h3>Reglas del módulo y límite de rol</h3>
        <p className="it-panel__aviso">{REGLA_NO_FUSION_ESTADOS}</p>
        <p className="it-panel__aviso">{LIMITE_DE_ROL}</p>
        <PieDeFuente texto={PIE_FUENTE_MODULO} />
      </div>
    </section>
  );
}
