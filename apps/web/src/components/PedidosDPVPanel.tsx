/**
 * DELocalSoy.AR — Tablero 8: pedidos al DPV del nodo Iglesia (issue #775).
 *
 * Pantalla PÚBLICA (sin sesión) del tablero de pedidos al organismo y su
 * seguimiento. Decisión DH D8 (5/12/2026): SOLO el nodo Iglesia (piloto) —
 * el nodo va fijo en el código y DECLARADO en el título; ampliarlo a otros
 * nodos es un slice de DH. El registro de pedidos (POST) es admin y sigue
 * por A3/API — aquí solo lectura.
 *
 * La línea de tiempo es DERIVADA de los sellos por la API (ADR-038): las
 * transiciones son la acreditación, jamás el estado puntual de la fila (R15).
 * WCAG 2.2 AA: role=status/alert, headings jerárquicos, targets ≥24px.
 * Estilos: SOLO clases/tokens existentes (.card, .territory-meta).
 */
import { useCallback, useEffect, useState } from 'react';
import {
  etiquetaEstadoPedido,
  normalizarPedidoDetalle,
  normalizarTablero,
  NODO_PEDIDOS,
  type SeguimientoPedido,
  type TableroPedidosDPV,
} from '../lib/pedidosDPV';

type TableroState =
  | { status: 'loading' }
  | { status: 'ok'; tablero: TableroPedidosDPV }
  | { status: 'error'; message: string };

export function PedidosDPVPanel() {
  const [state, setState] = useState<TableroState>({ status: 'loading' });
  const [seguimiento, setSeguimiento] = useState<SeguimientoPedido | null>(null);
  const [errorSeguimiento, setErrorSeguimiento] = useState<string | null>(null);
  const [cargandoSeguimiento, setCargandoSeguimiento] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;
    const cargar = async () => {
      try {
        const res = await fetch('/api/pedidos?nodo=' + NODO_PEDIDOS);
        const cuerpo: unknown = await res.json().catch(() => null);
        const tablero = normalizarTablero(cuerpo);
        if (res.status === 200 && tablero !== null) {
          if (!cancelado) setState({ status: 'ok', tablero });
        } else if (!cancelado) {
          setState({
            status: 'error',
            message: 'no se pudo cargar el tablero de pedidos (HTTP ' + String(res.status) + ')',
          });
        }
      } catch {
        if (!cancelado) {
          setState({ status: 'error', message: 'no se pudo contactar la plataforma para el tablero de pedidos' });
        }
      }
    };
    void cargar();
    return () => {
      cancelado = true;
    };
  }, []);

  const verSeguimiento = useCallback(async (key: string) => {
    setErrorSeguimiento(null);
    setSeguimiento(null);
    setCargandoSeguimiento(key);
    try {
      const res = await fetch('/api/pedidos/' + encodeURIComponent(key));
      const cuerpo: unknown = await res.json().catch(() => null);
      if (res.status === 404) {
        setErrorSeguimiento('el pedido ' + key + ' no existe (R15: sin eco)');
        return;
      }
      const detalle = normalizarPedidoDetalle(cuerpo);
      if (res.status === 200 && detalle !== null) {
        setSeguimiento(detalle);
      } else {
        setErrorSeguimiento('no se pudo cargar el seguimiento del pedido (HTTP ' + String(res.status) + ')');
      }
    } catch {
      setErrorSeguimiento('no se pudo contactar la plataforma para el seguimiento del pedido');
    } finally {
      setCargandoSeguimiento(null);
    }
  }, []);

  return (
    <section
      className="card"
      data-state={state.status}
      aria-labelledby="pedidos-dpv-titulo"
    >
      <h3 id="pedidos-dpv-titulo">Pedidos al DPV — nodo Iglesia (piloto)</h3>
      <p className="territory-meta" style={{ fontSize: '0.78rem' }}>
        Qué le pide la comunidad al organismo vial y qué respondió: tablero público del
        nodo Iglesia con el estado efectivo de cada pedido y su línea de tiempo.
        «Sin respuesta» es un estado derivado honesto: plazo vencido, sin respuesta
        registrada (R15).
      </p>
      {state.status === 'loading' && (
        <p role="status" className="territory-meta">Cargando el tablero de pedidos del nodo Iglesia…</p>
      )}
      {state.status === 'error' && (
        <p role="alert" className="territory-meta">{state.message}</p>
      )}
      {state.status === 'ok' && (
        <>
          <p role="status" className="territory-meta" style={{ fontSize: '0.8rem' }}>
            {state.tablero.cobertura}
          </p>
          <p className="territory-meta" style={{ fontSize: '0.7rem' }}>
            fuente: {state.tablero.fuente}
          </p>
          {state.tablero.pedidos.length === 0 ? (
            <p className="territory-meta" style={{ fontSize: '0.75rem' }}>
              Sin pedidos presentados aún — 0 es un dato honesto, no un error (R15).
            </p>
          ) : (
            <table
              aria-label="Pedidos al DPV del nodo Iglesia"
              style={{ width: '100%', fontSize: '0.72rem', borderCollapse: 'collapse' }}
            >
              <thead>
                <tr>
                  <th scope="col" style={{ textAlign: 'left' }}>Pedido</th>
                  <th scope="col" style={{ textAlign: 'left' }}>Fecha</th>
                  <th scope="col" style={{ textAlign: 'left' }}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {state.tablero.pedidos.map((p) => (
                  <tr key={p.key} style={{ borderTop: '1px solid var(--color-border-hairline, #444)' }}>
                    <td>
                      {p.tema}
                      <br />
                      <span style={{ opacity: 0.75 }}>{p.bloque} · {p.destinatario}</span>
                      <br />
                      <button
                        type="button"
                        onClick={() => void verSeguimiento(p.key)}
                        disabled={cargandoSeguimiento !== null}
                      >
                        {cargandoSeguimiento === p.key ? 'cargando…' : 'ver seguimiento'}
                      </button>
                    </td>
                    <td>
                      {p.fecha_presentacion}
                      <br />
                      <span style={{ opacity: 0.75 }}>plazo {String(p.plazo_dias)} días</span>
                    </td>
                    <td>
                      {etiquetaEstadoPedido(p.estado_efectivo)}
                      {p.respondido_en ? ' · respondido el ' + p.respondido_en : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {seguimiento !== null && (
            <div
              role="region"
              aria-label={'Seguimiento del pedido ' + seguimiento.key}
              style={{ border: '1px solid var(--color-border-hairline, #444)', padding: '0.5rem', margin: '0.5rem 0', fontSize: '0.75rem' }}
            >
              <strong>Seguimiento del pedido {seguimiento.key}</strong> — {seguimiento.tema}
              <h4 style={{ margin: '0.4rem 0 0.2rem', fontSize: '0.78rem' }}>Línea de tiempo (derivada de los sellos, ADR-038)</h4>
              {seguimiento.transiciones.length === 0 ? (
                <p className="territory-meta" style={{ margin: 0 }}>
                  Sin transiciones registradas aún — 0 es honesto (R15).
                </p>
              ) : (
                <ol style={{ margin: '0.15rem 0 0.5rem', paddingLeft: '1.2rem' }}>
                  {seguimiento.transiciones.map((t, i) => (
                    <li key={t.occurred_at + '-' + String(i)}>
                      {etiquetaEstadoPedido(t.estado_nuevo)} — {t.occurred_at}
                    </li>
                  ))}
                </ol>
              )}
              <h4 style={{ margin: '0.2rem 0', fontSize: '0.78rem' }}>Evidencia vecinal</h4>
              {seguimiento.evidencia.length === 0 ? (
                <p className="territory-meta" style={{ margin: 0 }}>
                  Sin evidencia vecinal asociada — 0 es honesto (R15).
                </p>
              ) : (
                <ul style={{ margin: '0.15rem 0', paddingLeft: '1.2rem' }}>
                  {seguimiento.evidencia.map((e) => (
                    <li key={e.cluster_key}>
                      {e.titulo ?? e.cluster_key} — estado {e.estado ?? 'sin dato'}
                    </li>
                  ))}
                </ul>
              )}
              {seguimiento.nota_respuesta !== null && seguimiento.nota_respuesta !== '' && (
                <p className="territory-meta" style={{ margin: '0.3rem 0 0' }}>
                  Nota de la respuesta: {seguimiento.nota_respuesta}
                </p>
              )}
            </div>
          )}
          {errorSeguimiento !== null && (
            <p role="alert" aria-live="polite" className="territory-meta" style={{ fontSize: '0.75rem' }}>
              {errorSeguimiento}
            </p>
          )}
        </>
      )}
    </section>
  );
}

export default PedidosDPVPanel;
