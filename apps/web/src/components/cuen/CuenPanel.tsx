// ÁREA DE AGUA Y CUENCAS DEL TERRITORIO — CUEN-R1 (épica #854).
// Panel del módulo M-CUEN bajo #lab: PRESENTACIÓN PURA sobre
// lib/cuen.ts (fuente única de verdad). Sin fetch, sin estado, sin
// rutas nuevas (openapi intacta). WCAG 2.2 AA: aria-live (patrón EV-122),
// tokens REF-R2, controles ≥44 px. R15: los vacíos se muestran como vacíos.
// Anti-ranking: las estructuras se muestran por orden de aparición del
// diseño ratificado, sin gráfico comparativo.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  ACTORES_CUENCA,
  BALANCE_HIDRICO,
  CONFLICTOS_CUENCA,
  CRITERIOS_ZONIFICACION,
  ETIQUETAS_CATEGORIA_ZONIFICACION,
  FASES_METODO_CUENCAS,
  FICHAS_CARACTERIZACION_CUENCA,
  FUNCIONES_TERRITORIALES_CUENCA,
  JERARQUIA_CUENCA,
  MATRIZ_DECISION_APTITUD,
  OBJETIVOS_OT_CUENCA,
  PIE_FUENTE_MODULO,
  REGLAS_MCUEN,
  SERVICIOS_ECOSISTEMICOS,
  SIN_INGESTA_DE_SERVIDOR,
  SIN_CARTOGRAFIA_PROPIA,
  USOS_SUELO_APTITUD,
  ZONAS_APTITUD_HIDRICA,
} from '../../lib/cuen';

const ROTULO_EVIDENCIA: Record<string, string> = {
  documentado_con_fuente: 'documentado con fuente',
  declarado_por_actor: 'declarado por actor',
  sin_fuente_ingestada: 'sin fuente ingerida',
};

const reglaPorId = (id: string) => REGLAS_MCUEN.find((r) => r.id === id)?.texto ?? '';

export function CuenPanel() {
  return (
    <section id="cuen" className="card cuen-panel" data-state="ok">
      <h2>Agua y cuencas del territorio: método de zonificación y ordenamiento (v0.1)</h2>
      <p className="cuen-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>
      <p className="cuen-panel__aviso">{reglaPorId('REGLA_USO_FUENTE')}</p>
      <p className="cuen-panel__aviso">{reglaPorId('REGLA_CAUTELA_TEMPORAL')}</p>

      <div className="cuen-panel__seccion">
        <h3>Qué es y qué no es este módulo</h3>
        <p className="cuen-panel__estado">
          Un vocabulario metodológico del agua del territorio: la cuenca como unidad
          que conecta de principio a fin, sus criterios de zonificación por aptitud,
          el balance hídrico, sus actores y conflictos, y una ficha de caracterización
          que nace vacía. Describe estructuras; jamás administra agua ni otorga derechos.
        </p>
        <p className="cuen-panel__estado" role="note">
          {reglaPorId('LIMITE_DE_ROL')}
        </p>
        <p className="cuen-panel__estado" role="note">
          {reglaPorId('REGLA_DOS_CARAS')}
        </p>
      </div>

      <div className="cuen-panel__seccion">
        <h3>Jerarquía de cuencas: 4 niveles, sin geometría propia</h3>
        <p className="cuen-panel__estado">{SIN_CARTOGRAFIA_PROPIA}</p>
        {JERARQUIA_CUENCA.map((n) => (
          <DatoConFuente
            key={n.clave}
            etiqueta={n.nombre}
            valor={n.descripcion}
            pie={'Delimitación: por federar de capas oficiales (estado: ' + n.estado + ')'}
          />
        ))}
      </div>

      <div className="cuen-panel__seccion">
        <h3>Los 3 criterios de zonificación por aptitud</h3>
        <ul className="cuen-panel__datos">
          {CRITERIOS_ZONIFICACION.map((c) => (
            <li key={c.clave}>
              <strong>{c.nombre}</strong>
              <p className="cuen-panel__estado">{c.descripcion}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="cuen-panel__seccion">
        <h3>Zonas de aptitud hídrica: 4 funciones del agua en la cuenca</h3>
        <p className="cuen-panel__estado">
          Los acuíferos se superponen a esta zonificación sin fundirse con ella:
          sus límites propios se preservan para no perder información al decidir.
        </p>
        <ul className="cuen-panel__datos">
          {ZONAS_APTITUD_HIDRICA.map((z) => (
            <li key={z.clave}>
              <strong>{z.nombre}</strong>
              <p className="cuen-panel__estado">{z.descripcion}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="cuen-panel__seccion">
        <h3>Aptitud de uso de suelo: 3 tipos con frontera declarada</h3>
        <p className="cuen-panel__estado">
          La aproximación por pendiente y geoformas donde falta cartografía de
          capacidad queda marcada como aproximación, jamás como medición.
        </p>
        <ul className="cuen-panel__datos">
          {USOS_SUELO_APTITUD.map((s) => (
            <li key={s.clave}>
              <strong>{s.nombre}</strong>
              <p className="cuen-panel__estado">{s.descripcion}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="cuen-panel__seccion">
        <h3>Matriz de decisión: 9 cruces, 3 categorías, sin puntaje</h3>
        <ul className="cuen-panel__datos">
          {MATRIZ_DECISION_APTITUD.map((celda, i) => (
            <li key={i}>
              <strong>
                {celda.suelo + ' × ' + celda.zona + ' → ' + ETIQUETAS_CATEGORIA_ZONIFICACION[celda.categoria]}
              </strong>
              <p className="cuen-panel__estado">{celda.nota}</p>
            </li>
          ))}
        </ul>
        <p className="cuen-panel__estado" role="note">
          {reglaPorId('REGLA_MATRIZ_DECISION')}
        </p>
      </div>

      <div className="cuen-panel__seccion">
        <h3>Balance hídrico honesto: legal ≠ física</h3>
        <ul className="cuen-panel__datos">
          {BALANCE_HIDRICO.map((b) => (
            <li key={b.clave}>
              <strong>{b.concepto}</strong>
              <p className="cuen-panel__estado">{b.detalle}</p>
              <p className="cuen-panel__estado">
                Disponibilidad física: sin dato aún (no es un cero). Disponibilidad
                legal: sin dato aún (no es un cero). Diferencia: se declara con
                fuente, jamás se calcula al vuelo.
              </p>
            </li>
          ))}
        </ul>
        <p className="cuen-panel__estado" role="note">
          {reglaPorId('REGLA_BALANCE_HONESTO')}
        </p>
      </div>

      <div className="cuen-panel__seccion">
        <h3>Actores y conflictos de cuenca</h3>
        <ul className="cuen-panel__datos">
          {ACTORES_CUENCA.map((a) => (
            <li key={a.clave}>
              <strong>{a.nombre + ' (rol: ' + a.rol + ')'}</strong>
              <p className="cuen-panel__estado">{a.descripcion}</p>
            </li>
          ))}
          {CONFLICTOS_CUENCA.map((c) => (
            <li key={c.clave}>
              <strong>Conflicto: {c.nombre}</strong>
              <p className="cuen-panel__estado">{c.descripcion}</p>
              <p className="cuen-panel__estado">
                Evidencia: {ROTULO_EVIDENCIA[c.evidencia]} (estado: {c.estado})
              </p>
            </li>
          ))}
        </ul>
        <p className="cuen-panel__estado" role="note">
          {reglaPorId('REGLA_ACTORES_Y_CONFLICTOS')}
        </p>
      </div>

      <div className="cuen-panel__seccion">
        <h3>Funciones territoriales y servicios ecosistémicos</h3>
        <ul className="cuen-panel__datos">
          {FUNCIONES_TERRITORIALES_CUENCA.map((f) => (
            <li key={f.clave}>
              <strong>{f.nombre}</strong>
              <p className="cuen-panel__estado">{f.descripcion}</p>
            </li>
          ))}
          {SERVICIOS_ECOSISTEMICOS.map((s) => (
            <li key={s.clave}>
              <strong>{s.nombre}</strong>
              <p className="cuen-panel__estado">{s.descripcion}</p>
            </li>
          ))}
        </ul>
        <p className="cuen-panel__estado">
          Las funciones territoriales no se reducen a los servicios ecosistémicos:
          la cuenca es un territorio multifuncional y así se narra.
        </p>
      </div>

      <div className="cuen-panel__seccion">
        <h3>Ficha de caracterización: campos que nacen vacíos</h3>
        <p className="cuen-panel__estado">
          Sin ingesta acreditada la ficha queda vacía de forma declarada:
          el vacío no es un cero.
        </p>
        <ul className="cuen-panel__datos">
          {FICHAS_CARACTERIZACION_CUENCA.map((c) => (
            <li key={c.campo}>
              <strong>{c.campo}</strong>
              <p className="cuen-panel__estado">{c.descripcion}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="cuen-panel__seccion">
        <h3>Fases del método y objetivos zonificados</h3>
        <ul className="cuen-panel__datos">
          {FASES_METODO_CUENCAS.map((f) => (
            <li key={f.clave}>
              <strong>{f.nombre}</strong>
              <p className="cuen-panel__estado">{f.descripcion}</p>
            </li>
          ))}
          {OBJETIVOS_OT_CUENCA.map((o) => (
            <li key={o.clave}>
              <strong>Objetivo: {o.nombre}</strong>
              <p className="cuen-panel__estado">{o.descripcion}</p>
              <p className="cuen-panel__estado">
                Orienta; no habilita: la plataforma jamás asigna usos concretos.
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="cuen-panel__seccion">
        <h3>Reglas del módulo y límite de rol</h3>
        <ul className="cuen-panel__datos">
          {REGLAS_MCUEN.map((r) => (
            <li key={r.id}>
              <strong>{r.id}</strong>
              <p className="cuen-panel__estado">{r.texto}</p>
            </li>
          ))}
        </ul>
        <PieDeFuente texto={PIE_FUENTE_MODULO} />
      </div>
    </section>
  );
}
