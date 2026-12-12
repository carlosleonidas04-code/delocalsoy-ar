import { useEffect, useState } from 'react';
import { SYNTHETIC_MODE_WARNING_TEXT, type DataSource } from '../lib/dataSource';
import { ComercioRelayForm } from './ComercioRelayForm';
import { ReclamarTitularidad } from './ReclamarTitularidad';
import { MiComercioPanel } from './MiComercioPanel';
import { puedeEnviarRelay } from '../lib/comercioRelay';
import {
  esOrigenSintetico,
  type ComercioHistorialEntrada,
  type ComercioItem,
} from '../lib/comercios';
import {
  EXPLICACION_HISTORIAL,
  INTRO_VITRINA,
  MENSAJE_CARGANDO_HISTORIAL,
  MENSAJE_CARGANDO_VITRINA,
  MENSAJE_ERROR_HISTORIAL,
  MENSAJE_ERROR_VITRINA,
  MENSAJE_HISTORIAL_VACIO,
  MENSAJE_VITRINA_VACIA,
  TITULO_VITRINA,
  descripcionHistorialVecino,
  etiquetaEstadoFichaVecino,
  etiquetaHabilitacionVecino,
  etiquetaNodoVecino,
  etiquetaOrigenVecino,
  etiquetaRubroVecino,
  etiquetaTitularVecino,
  etiquetaZonaVecino,
  fechaCortaVecino,
  textoCantidadComercios,
} from '../lib/comerciosVitrinaTexto';
import { OfertasPanel } from './OfertasPanel';

/**
 * Mercado de Proximidad — vitrina de comercios (MARKET-CAP MK-1 #243;
 * rediseño del territorio, slice 2: lenguaje de vecino y diseño para celular).
 *
 * Solo lo aprobado y público llega desde la API (moderación primero; ADR-036:
 * restricted nunca sale). Multinodo desde día 1 (decisión DH): agrupa por
 * nodo sin hardcodear Capital. v1 sin pagos (MK-5 = fase 2) y sin datos de
 * contacto (relay por plataforma, Ley 25.326). Consumo por contrato
 * DataSource (ADR-029). R15: lo sintético se declara siempre y el error se
 * muestra — no se traga. Todos los textos visibles viven en
 * lib/comerciosVitrinaTexto.ts (OP-R1: sin siglas de ingeniería); el estilo
 * va por clases con tokens, jamás inline (texto mínimo 0.875 rem, touch 44 px).
 */

type PanelState =
  | { status: 'loading' }
  | { status: 'ok'; comercios: ComercioItem[] }
  | { status: 'error' };

type HistorialState =
  | { status: 'loading' }
  | { status: 'ok'; entradas: ComercioHistorialEntrada[] }
  | { status: 'error' };

/** Una etiqueta con texto siempre: el color nunca es la única señal (WCAG 1.4.1). */
function Etiqueta({ texto, tipo }: { texto: string; tipo?: 'origen-demo' }) {
  return (
    <span className="vitrina-comercios__etiqueta" data-tipo={tipo}>
      {texto}
    </span>
  );
}

export function ComerciosPanel({ dataSource }: { dataSource: DataSource }) {
  const [state, setState] = useState<PanelState>({ status: 'loading' });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let cancelado = false;
    setState({ status: 'loading' });
    const cargar = async () => {
      try {
        if (!dataSource.listComercios) {
          throw new Error('listComercios no implementado');
        }
        // Sin filtro de nodo: el directorio es multinodo desde día 1 y la API
        // solo devuelve lo aprobado y público (take 100, MK-0 §2.5).
        const comercios = await dataSource.listComercios();
        if (!cancelado) setState({ status: 'ok', comercios });
      } catch {
        if (!cancelado) setState({ status: 'error' });
      }
    };
    void cargar();
    return () => {
      cancelado = true;
    };
  }, [dataSource, intento]);

  // Historial por comercio: carga perezosa por botón (nada se precarga),
  // toggle para cerrar y reintento ante el error (R5). Cada entrada declara
  // su origen (R15).
  const [historiales, setHistoriales] = useState<Record<string, HistorialState>>({});

  const cargarHistorial = async (id: string) => {
    setHistoriales((prev) => ({ ...prev, [id]: { status: 'loading' } }));
    try {
      if (!dataSource.getComercioHistorial) throw new Error('getComercioHistorial no implementado');
      const entradas = await dataSource.getComercioHistorial(id);
      setHistoriales((prev) => ({ ...prev, [id]: { status: 'ok', entradas } }));
    } catch {
      setHistoriales((prev) => ({ ...prev, [id]: { status: 'error' } }));
    }
  };

  const alternarHistorial = (id: string) => {
    const actual = historiales[id];
    if (actual === undefined || actual.status === 'error') {
      void cargarHistorial(id);
      return;
    }
    setHistoriales((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const textoBotonHistorial = (id: string): string => {
    const h = historiales[id];
    if (h === undefined) return 'Ver historial del comercio';
    if (h.status === 'error') return 'Reintentar historial';
    return 'Ocultar historial';
  };

  const renderHistorial = (id: string) => {
    const h = historiales[id];
    if (h === undefined) return null;
    if (h.status === 'loading') {
      return (
        <p role="status" aria-live="polite" className="vitrina-comercios__nota">
          {MENSAJE_CARGANDO_HISTORIAL}
        </p>
      );
    }
    if (h.status === 'error') {
      return (
        <p role="alert" aria-live="polite" className="vitrina-comercios__nota">
          {MENSAJE_ERROR_HISTORIAL}
        </p>
      );
    }
    return (
      <div className="vitrina-comercios__historial">
        <p className="vitrina-comercios__nota">{EXPLICACION_HISTORIAL}</p>
        {h.entradas.length === 0 ? (
          <p className="vitrina-comercios__nota">{MENSAJE_HISTORIAL_VACIO}</p>
        ) : (
          <ol className="vitrina-comercios__pasos">
            {h.entradas.map((e, i) => {
              const fecha = fechaCortaVecino(e.occurred_at);
              return (
                <li key={e.type + '-' + e.occurred_at + '-' + String(i)}>
                  {fecha !== null && <strong>{fecha} · </strong>}
                  {descripcionHistorialVecino(e)}
                  {e.sintetico && (
                    <>
                      {' '}
                      <Etiqueta texto={etiquetaOrigenVecino(true)} tipo="origen-demo" />
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    );
  };

  const renderFicha = (c: ComercioItem) => {
    const zona = etiquetaZonaVecino(c.subnodo_key);
    return (
      <li key={c.id} className="vitrina-comercios__ficha">
        <h5 className="vitrina-comercios__nombre">{c.titulo}</h5>
        <p className="vitrina-comercios__meta">
          {etiquetaRubroVecino(c)}
          {zona !== null ? ' · ' + zona : ''}
        </p>
        <p className="vitrina-comercios__etiquetas">
          <Etiqueta texto={etiquetaEstadoFichaVecino(c.estado_epistemico)} />
          <Etiqueta texto={etiquetaHabilitacionVecino(c.habilitacion_estado)} />
          <Etiqueta texto={etiquetaTitularVecino(c.titularidad_estado)} />
          {esOrigenSintetico(c) && <Etiqueta texto={etiquetaOrigenVecino(true)} tipo="origen-demo" />}
        </p>
        <button
          type="button"
          className="vitrina-comercios__boton"
          aria-expanded={historiales[c.id] !== undefined && historiales[c.id].status !== 'error'}
          onClick={() => alternarHistorial(c.id)}
        >
          {textoBotonHistorial(c.id)}
        </button>
        {renderHistorial(c.id)}
        {!esOrigenSintetico(c) && (
          <ComercioRelayForm comercioId={c.id} nombre={c.titulo} titularidadEstado={c.titularidad_estado} />
        )}
        {!esOrigenSintetico(c) && !puedeEnviarRelay(c.titularidad_estado) && (
          <ReclamarTitularidad comercioId={c.id} nombre={c.titulo} />
        )}
      </li>
    );
  };

  const comercios = state.status === 'ok' ? state.comercios : [];
  const reales = comercios.filter((c) => !esOrigenSintetico(c));
  const demo = comercios.filter((c) => esOrigenSintetico(c));

  // Agrupación multinodo por nodo_key (alfabética; R15: nada hardcodeado).
  const porNodo = new Map<string, ComercioItem[]>();
  for (const c of reales) {
    const lista = porNodo.get(c.nodo_key) ?? [];
    lista.push(c);
    porNodo.set(c.nodo_key, lista);
  }
  const gruposNodo = [...porNodo.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <section
      id="mercado-proximidad"
      className="card vitrina-comercios"
      data-state={state.status}
      aria-labelledby="mercado-proximidad-titulo"
    >
      <h3 id="mercado-proximidad-titulo">{TITULO_VITRINA}</h3>
      <p className="vitrina-comercios__intro">{INTRO_VITRINA}</p>

      {state.status === 'loading' && (
        <p role="status" aria-live="polite" className="vitrina-comercios__nota">
          {MENSAJE_CARGANDO_VITRINA}
        </p>
      )}

      {state.status === 'error' && (
        <div>
          <p role="alert" aria-live="polite" className="vitrina-comercios__nota">
            {MENSAJE_ERROR_VITRINA}
          </p>
          <button type="button" className="vitrina-comercios__boton" onClick={() => setIntento((n) => n + 1)}>
            Reintentar
          </button>
        </div>
      )}

      {state.status === 'ok' && (
        <>
          <p role="status" aria-live="polite" className="vitrina-comercios__resumen">
            {textoCantidadComercios(reales.length)}
          </p>

          {reales.length === 0 ? (
            <p className="vitrina-comercios__nota">{MENSAJE_VITRINA_VACIA}</p>
          ) : (
            gruposNodo.map(([nodoKey, delNodo]) => (
              <div key={nodoKey} className="vitrina-comercios__nodo">
                <h4>{etiquetaNodoVecino(nodoKey)}</h4>
                <ul className="vitrina-comercios__lista" aria-label={'Comercios de ' + etiquetaNodoVecino(nodoKey)}>
                  {delNodo.map(renderFicha)}
                </ul>
              </div>
            ))
          )}

          {demo.length > 0 && (
            <div className="vitrina-comercios__nodo">
              <h4>Ejemplos de demostración</h4>
              <p className="vitrina-comercios__nota">
                Estos comercios son de ejemplo para mostrar cómo se ve la vitrina: no existen en la realidad.
              </p>
              <ul className="vitrina-comercios__lista" aria-label="Comercios de ejemplo de la demostración">
                {demo.map(renderFicha)}
              </ul>
            </div>
          )}

          {dataSource.mode === 'synthetic' && (
            <p className="vitrina-comercios__nota">{SYNTHETIC_MODE_WARNING_TEXT}</p>
          )}
        </>
      )}

      {/* Ofertas leen el catálogo real: no se mezclan con la demostración sintética (R15). */}
      {dataSource.mode !== 'synthetic' && <OfertasPanel />}
      {dataSource.mode !== 'synthetic' && <MiComercioPanel />}
    </section>
  );
}
