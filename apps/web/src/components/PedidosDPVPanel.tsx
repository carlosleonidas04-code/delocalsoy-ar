/**
 * DELocalSoy.AR — Tablero 8: pedidos a Vialidad del Valle de Iglesia (issue
 * #775). Rediseño de la slice 5 del territorio: lenguaje de vecino, tarjetas
 * en vez de tabla (se lee en celular), reintento ante cada fallo y estilos por
 * clase (sin estilos en línea).
 *
 * Pantalla PÚBLICA (sin sesión) del tablero de pedidos al organismo y su
 * seguimiento. Decisión DH D8 (5/12/2026): SOLO el nodo Iglesia (piloto) — el
 * nodo va fijo en el código y DECLARADO en el título; ampliarlo es un slice
 * de DH. El registro de pedidos (POST) es admin y sigue por A3/API: aquí solo
 * lectura.
 *
 * El estado «sin respuesta» lo DERIVA la API (plazo vencido sin respuesta); la
 * UI lo muestra tal como llega (R15). La línea de tiempo sale de los registros
 * fechados (ADR-038). Sin puntajes ni rankings. Todos los textos viven en
 * lib/pedidosDPVTexto.ts (OP-R1, con su test); los textos libres del servidor
 * (cobertura, fuente) no se muestran.
 *
 * WCAG 2.2 AA: role=status/alert, headings jerárquicos, objetivos de 44 px,
 * el estado lleva palabra además del color, el seguimiento recibe el foco al
 * abrirse y el pedido elegido se marca con aria-current.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  normalizarPedidoDetalle,
  normalizarTablero,
  NODO_PEDIDOS,
  type SeguimientoPedido,
  type TableroPedidosDPV,
} from '../lib/pedidosDPV';
import * as P from '../lib/pedidosDPVTexto';

type TableroState =
  | { status: 'loading' }
  | { status: 'ok'; tablero: TableroPedidosDPV }
  | { status: 'error' };

type SeguimientoState =
  | { status: 'idle' }
  | { status: 'loading'; key: string }
  | { status: 'ok'; detalle: SeguimientoPedido }
  | { status: 'no_disponible' }
  | { status: 'error'; key: string };

export function PedidosDPVPanel() {
  const [state, setState] = useState<TableroState>({ status: 'loading' });
  const [seguimiento, setSeguimiento] = useState<SeguimientoState>({ status: 'idle' });
  const regionSeguimiento = useRef<HTMLDivElement | null>(null);

  const cargarTablero = useCallback(async () => {
    setState({ status: 'loading' });
    setSeguimiento({ status: 'idle' });
    try {
      const res = await fetch('/api/pedidos?nodo=' + NODO_PEDIDOS);
      const cuerpo: unknown = await res.json().catch(() => null);
      const tablero = normalizarTablero(cuerpo);
      setState(res.status === 200 && tablero !== null ? { status: 'ok', tablero } : { status: 'error' });
    } catch {
      setState({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    void cargarTablero();
  }, [cargarTablero]);

  const verSeguimiento = useCallback(async (key: string) => {
    setSeguimiento({ status: 'loading', key });
    try {
      const res = await fetch('/api/pedidos/' + encodeURIComponent(key));
      const cuerpo: unknown = await res.json().catch(() => null);
      if (res.status === 404) {
        setSeguimiento({ status: 'no_disponible' });
        return;
      }
      const detalle = normalizarPedidoDetalle(cuerpo);
      setSeguimiento(res.status === 200 && detalle !== null ? { status: 'ok', detalle } : { status: 'error', key });
    } catch {
      setSeguimiento({ status: 'error', key });
    }
  }, []);

  // El foco pasa al seguimiento recién abierto para que un lector de pantalla lo anuncie.
  useEffect(() => {
    if (seguimiento.status === 'ok') regionSeguimiento.current?.focus();
  }, [seguimiento]);

  const claveElegida =
    seguimiento.status === 'ok' ? seguimiento.detalle.key : seguimiento.status === 'loading' ? seguimiento.key : null;
  const cargandoClave = seguimiento.status === 'loading' ? seguimiento.key : null;

  return (
    <section className="card pedidos" data-state={state.status} aria-labelledby="pedidos-dpv-titulo">
      <h3 id="pedidos-dpv-titulo">{P.TITULO_PEDIDOS}</h3>
      <p className="territory-meta pedidos__texto">{P.INTRO_PEDIDOS}</p>

      {state.status === 'loading' && (
        <p role="status" className="territory-meta pedidos__texto">{P.MENSAJE_CARGANDO_PEDIDOS}</p>
      )}

      {state.status === 'error' && (
        <div role="alert">
          <p className="territory-meta pedidos__texto">{P.MENSAJE_ERROR_PEDIDOS}</p>
          <button type="button" className="pedidos__boton" onClick={() => void cargarTablero()}>
            {P.TEXTO_BOTON_REINTENTAR}
          </button>
        </div>
      )}

      {state.status === 'ok' && (
        <>
          <p role="status" className="pedidos__cifra">
            {P.textoPresentados(state.tablero.presentados, state.tablero.esperados_documento)}
          </p>
          <p className="territory-meta pedidos__texto">{P.textoCorte(state.tablero.fecha_corte)}</p>
          <ul className="pedidos__resumen" aria-label="Pedidos según su estado">
            {P.textosResumenPedidos(state.tablero).map((linea) => (
              <li key={linea}>{linea}</li>
            ))}
          </ul>
          <p className="territory-meta pedidos__texto">{P.NOTA_SIN_PUNTAJE}</p>

          {state.tablero.pedidos.length === 0 ? (
            <p className="territory-meta pedidos__texto">{P.MENSAJE_PEDIDOS_VACIO}</p>
          ) : (
            <ul className="pedidos__lista" aria-label="Pedidos a Vialidad del Valle de Iglesia">
              {P.ordenarPedidos(state.tablero.pedidos).map((p) => (
                <li key={p.key} className="pedidos__tarjeta">
                  <strong>{p.tema}</strong>
                  <span className="pedidos__texto">{P.textoDestino(p)}</span>
                  <span className="pedidos__estado" data-estado={p.estado_efectivo}>
                    {P.etiquetaEstadoPedidoVecino(p.estado_efectivo)}
                  </span>
                  <span className="pedidos__texto">
                    {P.textoPresentadoEl(p.fecha_presentacion)} · {P.textoPlazo(p.plazo_dias)}
                  </span>
                  {P.textoRespondidoEl(p.respondido_en) !== null && (
                    <span className="pedidos__texto">{P.textoRespondidoEl(p.respondido_en)}</span>
                  )}
                  <button
                    type="button"
                    className="pedidos__boton"
                    aria-current={claveElegida === p.key ? 'true' : undefined}
                    onClick={() => void verSeguimiento(p.key)}
                    disabled={cargandoClave !== null}
                  >
                    {cargandoClave === p.key ? P.TEXTO_BOTON_CARGANDO : P.TEXTO_BOTON_VER_SEGUIMIENTO}
                    <span className="pedidos__solo-lectores"> de {p.tema}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {seguimiento.status === 'loading' && (
            <p role="status" className="territory-meta pedidos__texto">{P.MENSAJE_CARGANDO_SEGUIMIENTO}</p>
          )}
          {seguimiento.status === 'no_disponible' && (
            <p role="status" className="territory-meta pedidos__texto">{P.MENSAJE_SEGUIMIENTO_NO_DISPONIBLE}</p>
          )}
          {seguimiento.status === 'error' && (
            <div role="alert">
              <p className="territory-meta pedidos__texto">{P.MENSAJE_ERROR_SEGUIMIENTO}</p>
              <button type="button" className="pedidos__boton" onClick={() => void verSeguimiento(seguimiento.key)}>
                {P.TEXTO_BOTON_REINTENTAR}
              </button>
            </div>
          )}

          {seguimiento.status === 'ok' && (
            <div
              ref={regionSeguimiento}
              tabIndex={-1}
              role="region"
              aria-label={P.tituloSeguimiento(seguimiento.detalle.tema)}
              className="pedidos__seguimiento"
            >
              <h4>{P.tituloSeguimiento(seguimiento.detalle.tema)}</h4>

              <h5>{P.TITULO_LINEA_DE_TIEMPO}</h5>
              <p className="territory-meta pedidos__texto">{P.NOTA_LINEA_DE_TIEMPO}</p>
              {seguimiento.detalle.transiciones.length === 0 ? (
                <p className="territory-meta pedidos__texto">{P.TEXTO_SIN_PASOS}</p>
              ) : (
                <ol className="pedidos__pasos">
                  {seguimiento.detalle.transiciones.map((t, i) => (
                    <li key={t.occurred_at + '-' + String(i)}>{P.textoPaso(t.estado_nuevo, t.occurred_at)}</li>
                  ))}
                </ol>
              )}

              <h5>{P.TITULO_EVIDENCIA}</h5>
              {seguimiento.detalle.evidencia.length === 0 ? (
                <p className="territory-meta pedidos__texto">{P.TEXTO_SIN_EVIDENCIA}</p>
              ) : (
                <>
                  <p className="pedidos__texto">{P.textoEvidenciaCantidad(seguimiento.detalle.evidencia.length)}</p>
                  <ul className="pedidos__pasos">
                    {seguimiento.detalle.evidencia.map((e, i) => (
                      <li key={e.cluster_key + '-' + String(i)}>{P.textoTituloEvidencia(e.titulo)}</li>
                    ))}
                  </ul>
                </>
              )}

              {seguimiento.detalle.nota_respuesta !== null && seguimiento.detalle.nota_respuesta !== '' && (
                <p className="pedidos__texto">Lo que respondió Vialidad: {seguimiento.detalle.nota_respuesta}</p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default PedidosDPVPanel;
