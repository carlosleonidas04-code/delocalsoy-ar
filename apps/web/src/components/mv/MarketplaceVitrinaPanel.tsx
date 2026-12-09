// ÁREA DE MARKETPLACE Y VITRINA DEL TERRITORIO — MV-R1 (épica #842).
// Panel del módulo M-MV bajo #lab: PRESENTACIÓN PURA sobre
// lib/marketplaceVitrina.ts (fuente única de verdad). Sin fetch, sin
// estado, sin rutas nuevas (openapi intacta). WCAG 2.2 AA: aria-live
// (patrón EV-122), tokens REF-R2, controles ≥44 px. R15: los vacíos se
// muestran como vacíos. Anti-ranking: las estructuras se muestran por
// orden de aparición del diseño ratificado, sin gráfico comparativo.

import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  CICLO_PEDIDO,
  EMBUDO_VITRINA,
  ELEMENTOS_VITRINA,
  FORMAS_ENTREGA,
  FORMAS_PAGO,
  MICROCONVERSIONES_VITRINA,
  MOTIVOS_DESCONFIANZA,
  NIVELES_INTEGRACION_SURTIDO,
  PIE_FUENTE_MODULO,
  PILARES_VITRINA,
  REGLAS_CATALOGO,
  REGLAS_MMV,
  SENALES_CONFIANZA,
  SIN_INGESTA_DE_SERVIDOR,
  TIPOS_CANAL_VENTA,
  TIPOS_MARKETPLACE,
  type EstadoEstructuraMv,
} from '../../lib/marketplaceVitrina';

const ROTULO_ESTADO: Record<EstadoEstructuraMv, string> = {
  referencia_teorica: 'referencia teórica',
  sin_ingesta: 'sin ingesta',
  unverified: 'no verificado',
};

const reglaPorId = (id: string) => REGLAS_MMV.find((r) => r.id === id)?.texto ?? '';

export function MarketplaceVitrinaPanel() {
  return (
    <section id="mv" className="card mv-panel" data-state="ok">
      <h2>Marketplace y vitrina del territorio: estructuras y lecturas (v0.1)</h2>
      <p className="mv-panel__aviso" role="status" aria-live="polite">
        {SIN_INGESTA_DE_SERVIDOR}
      </p>
      <p className="mv-panel__aviso">{reglaPorId('REGLA_USO_FUENTE')}</p>
      <p className="mv-panel__aviso">{reglaPorId('REGLA_CAUTELA_TEMPORAL')}</p>

      <div className="mv-panel__seccion">
        <h3>Qué es y qué no es este módulo</h3>
        <p className="mv-panel__estado">
          Un vocabulario estructural del comercio digital del territorio: cómo se
          arma una vitrina, qué es un marketplace y por qué esta plataforma no es
          uno, cómo se lee el ciclo de un pedido y qué señales sostienen la
          confianza. Describe estructuras; jamás opera venta, cobro ni envío.
        </p>
        <p className="mv-panel__estado" role="note">
          {reglaPorId('LIMITE_DE_ROL')}
        </p>
      </div>

      <div className="mv-panel__seccion">
        <h3>Los 3 pilares de la vitrina</h3>
        {PILARES_VITRINA.map((p) => (
          <DatoConFuente
            key={p.clave}
            etiqueta={p.nombre}
            valor={p.descripcion}
            pie={p.correlatoPlataforma + ' (estado: ' + ROTULO_ESTADO[p.estado] + ')'}
          />
        ))}
      </div>

      <div className="mv-panel__seccion">
        <h3>Los 8 elementos de la vitrina</h3>
        <ul className="mv-panel__datos">
          {ELEMENTOS_VITRINA.map((e) => (
            <li key={e.clave}>
              <strong>{e.nombre}</strong>
              <p className="mv-panel__estado">{e.descripcion}</p>
              <p className="mv-panel__estado">
                En esta plataforma: {e.correlato} (estado: {ROTULO_ESTADO[e.estado]})
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mv-panel__seccion">
        <h3>Catálogo: 5 reglas de método</h3>
        <ul className="mv-panel__datos">
          {REGLAS_CATALOGO.map((r) => (
            <li key={r.n}>
              <strong>{r.n + '. ' + r.regla}</strong>
            </li>
          ))}
        </ul>
        <p className="mv-panel__estado" role="note">
          {reglaPorId('REGLA_DISPONIBILIDAD_HONESTA')}
        </p>
      </div>

      <div className="mv-panel__seccion">
        <h3>Canales de venta del territorio: nacen sin ocupación declarada</h3>
        <p className="mv-panel__estado">
          Tipología declarada: qué canal usa cada nodo es un dato territorial que
          nace vacío y solo se llena con relevamiento acreditado. El vacío no es un cero.
        </p>
        <ul className="mv-panel__datos">
          {TIPOS_CANAL_VENTA.map((c) => (
            <li key={c.clave}>
              <strong>{c.canal}</strong>
              <p className="mv-panel__estado">{c.descripcion}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mv-panel__seccion">
        <h3>Marketplace: roles documentados y anti-patrón declarado</h3>
        <ul className="mv-panel__datos">
          {TIPOS_MARKETPLACE.map((t) => (
            <li key={t.clave}>
              <strong>{t.rol}</strong>
              <p className="mv-panel__estado">{t.descripcion}</p>
              {t.limite ? (
                <p className="mv-panel__estado">Límite: {t.limite}</p>
              ) : null}
            </li>
          ))}
        </ul>
        <p className="mv-panel__estado">
          Niveles de integración de surtido (tipología, jamás implementada):{' '}
          {NIVELES_INTEGRACION_SURTIDO.map((n) => n.nombre).join(' · ')}.
        </p>
      </div>

      <div className="mv-panel__seccion">
        <h3>Ciclo del pedido: estados derivados de sellos</h3>
        <p className="mv-panel__estado" role="note">
          {reglaPorId('REGLA_ESTADOS_DERIVADOS')}
        </p>
        <ul className="mv-panel__datos">
          {CICLO_PEDIDO.map((e) => (
            <li key={e.clave}>
              <strong>{e.nombre}</strong>
              <p className="mv-panel__estado">
                Acredita: {e.selloOrigen} (estado: {ROTULO_ESTADO[e.estado]})
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mv-panel__seccion">
        <h3>Formas de pago y de entrega: tipologías, jamás operativa</h3>
        <p className="mv-panel__estado" role="note">
          {reglaPorId('REGLA_SIN_TRANSACCION')}
        </p>
        <ul className="mv-panel__datos">
          {FORMAS_PAGO.map((f) => (
            <li key={f.clave}>
              <strong>{f.forma}</strong>
              <p className="mv-panel__estado">{f.descripcion}</p>
              <p className="mv-panel__estado">Riesgo declarado: {f.riesgo}</p>
            </li>
          ))}
          {FORMAS_ENTREGA.map((f) => (
            <li key={f.clave}>
              <strong>{f.forma}</strong>
              <p className="mv-panel__estado">{f.descripcion}</p>
              <p className="mv-panel__estado">En esta plataforma: {f.correlato}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mv-panel__seccion">
        <h3>Lecturas de embudo: nacen sin ingesta, sin índice compuesto</h3>
        <ul className="mv-panel__datos">
          {EMBUDO_VITRINA.map((p) => (
            <li key={p.paso}>
              <strong>{p.n + '. ' + p.paso}</strong>
              <p className="mv-panel__estado">{p.lectura}</p>
            </li>
          ))}
          {MICROCONVERSIONES_VITRINA.map((m) => (
            <li key={m.clave}>
              <strong>{m.lectura}</strong>
              <p className="mv-panel__estado">
                Señal honesta: {m.senal} (estado: {ROTULO_ESTADO[m.estado]})
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mv-panel__seccion">
        <h3>Confianza y desconfianza: señales y motivos</h3>
        <ul className="mv-panel__datos">
          {SENALES_CONFIANZA.map((s) => (
            <li key={s.clave}>
              <strong>{s.senal}</strong>
              <p className="mv-panel__estado">En esta plataforma: {s.correlato}</p>
            </li>
          ))}
          {MOTIVOS_DESCONFIANZA.map((m) => (
            <li key={m.clave}>
              <strong>Motivo: {m.motivo}</strong>
              <p className="mv-panel__estado">
                Correlato: {m.correlatoPlataforma}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mv-panel__seccion">
        <h3>Reglas del módulo y límite de rol</h3>
        <ul className="mv-panel__datos">
          {REGLAS_MMV.map((r) => (
            <li key={r.id}>
              <strong>{r.id}</strong>
              <p className="mv-panel__estado">{r.texto}</p>
            </li>
          ))}
        </ul>
        <PieDeFuente texto={PIE_FUENTE_MODULO} />
      </div>
    </section>
  );
}
