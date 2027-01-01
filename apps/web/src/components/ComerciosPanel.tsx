import { useEffect, useMemo, useState } from 'react';
import { Package, RotateCcw, Search } from 'lucide-react';
import { SYNTHETIC_MODE_WARNING_TEXT, type DataSource } from '../lib/dataSource';
import { ComercioRelayForm } from './ComercioRelayForm';
import { MI_COMERCIO, hashAvisar, hashBloquear, hashEsMio, hashQuienVende } from '../lib/titulares';
import { TEXTO_COMERCIO_NO_ESTA } from '../lib/miComercio';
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
import {
  MARKETPLACE_CATEGORIAS,
  NODOS_MERCADO_SELECTOR,
  TEXTOS_MERCADO_PROXIMIDAD,
  filtrarComerciosMarketplace,
  filtrarComerciosRealesMK1,
  getSubnodosParaMercado,
  type MarketplaceCategoria,
} from '../lib/marketplaceCatalog';
import { useCatalogoLugares } from '../lib/catalogoLugares';
import { FallaLugares } from './FallaLugares';
import './titulares/titulares.css';

const SIN_LUGARES = [] as const;

/**
 * Mercado de Proximidad — vitrina de comercios (MARKET-CAP MK-1 #243;
 * rediseño del territorio, slice 2: lenguaje de vecino y diseño para celular).
 *
 * Solo lo aprobado y público llega desde la API (moderación primero; ADR-036:
 * restricted nunca sale). Multinodo desde día 1 (decisión DH): agrupa por
 * nodo sin hardcodear Capital y muestra todos los estados epistémicos reales
 * con su etiqueta honesta (verified, community_validated, pending).
 * v1 sin pagos (MK-5 = fase 2) y sin datos de contacto (relay por plataforma,
 * Ley 25.326 / ADR-027). Consumo por contrato DataSource (ADR-029).
 * R15: lo sintético se declara siempre y el error se muestra — no se traga.
 * Todos los textos visibles viven en lib/comerciosVitrinaTexto.ts y
 * lib/marketplaceCatalog.ts (OP-R1: sin siglas de ingeniería); incorpora
 * cascada Nodo › Subnodo exclusiva del mercado y los 15 rubros barriales.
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

export function ComerciosPanel({ dataSource, comercioId }: { dataSource: DataSource; comercioId: string | null }) {
  const [state, setState] = useState<PanelState>({ status: 'loading' });
  const [intento, setIntento] = useState(0);

  // F5 (WP-2.1, ficha §4): el id de «#comercio/:id» llega por prop desde App —
  // un solo listener del hash en la carcasa, los paneles solo reciben. Se lleva
  // la vista a esa ficha; si no está en la lista, se dice (R15: jamás se supone).
  useEffect(() => {
    if (comercioId === null || state.status !== 'ok') return;
    const el = document.getElementById('comercio-' + comercioId);
    if (el !== null) {
      el.scrollIntoView({ block: 'start' });
      el.focus();
    }
  }, [comercioId, state]);

  // Cascada local Nodo -> Subnodo exclusiva para el Mercado de Proximidad
  const [nodoFilter, setNodoFilter] = useState<string>('all');
  const [subnodoFilter, setSubnodoFilter] = useState<string>('all');
  const [categoriaActiva, setCategoriaActiva] = useState<MarketplaceCategoria>('Todos');
  const [mostrarTodasCategorias, setMostrarTodasCategorias] = useState(false);
  const [busqueda, setBusqueda] = useState('');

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

  // WP-2.3a: los lugares se piden al elegir un departamento, no al abrir Más.
  const { estado: estadoLugares, catalogo, reintentar } = useCatalogoLugares(nodoFilter !== 'all');
  const lugares = catalogo?.SUBNODOS_NAV_CATALOG ?? SIN_LUGARES;
  const subnodosDisponibles = useMemo(() => {
    if (nodoFilter === 'all') return [];
    return getSubnodosParaMercado(nodoFilter, lugares);
  }, [nodoFilter, lugares]);

  const handleNodoChange = (nextNodo: string) => {
    setNodoFilter(nextNodo);
    setSubnodoFilter('all');
  };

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
          {MENSAJE_ERROR_HISTORIAL}{' '}
          <button
            type="button"
            className="vitrina-comercios__boton"
            onClick={() => void cargarHistorial(id)}
          >
            Reintentar
          </button>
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
      <li key={c.id} id={'comercio-' + c.id} tabIndex={-1} className="vitrina-comercios__ficha">
        <h5 className="vitrina-comercios__nombre">{c.titulo}</h5>
        <p className="vitrina-comercios__meta">
          {etiquetaRubroVecino(c)}
          {zona !== null ? ' · ' + zona : ''}
        </p>
        <p className="vitrina-comercios__etiquetas">
          <Etiqueta texto={etiquetaEstadoFichaVecino(c.estado_epistemico)} />
          <Etiqueta texto={etiquetaHabilitacionVecino(c.habilitacion_estado)} />
          <Etiqueta texto={etiquetaTitularVecino(c.titularidad_estado)} />
          {esOrigenSintetico(c) && (
            <Etiqueta texto={etiquetaOrigenVecino(true)} tipo="origen-demo" />
          )}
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
          <ComercioRelayForm
            comercioId={c.id}
            nombre={c.titulo}
            titularidadEstado={c.titularidad_estado}
          />
        )}
        {!esOrigenSintetico(c) && (
          <p className="vitrina-comercios__etiquetas">
            <a className="vitrina-comercios__boton" href={hashQuienVende(c.id)}>
              Datos de quien vende<span className="sr-only">: {c.titulo}</span>
            </a>
            <a className="vitrina-comercios__boton" href={hashEsMio(c.id)}>
              Es mi comercio<span className="sr-only">: {c.titulo}</span>
            </a>
            <a className="vitrina-comercios__boton" href={hashAvisar('comercio', c.id)}>
              Avisar que algo está mal<span className="sr-only">: {c.titulo}</span>
            </a>
            <a className="vitrina-comercios__boton" href={hashBloquear(c.id)}>
              Bloquear<span className="sr-only"> a {c.titulo}</span>
            </a>
          </p>
        )}
      </li>
    );
  };

  const comercios = state.status === 'ok' ? state.comercios : [];
  const reales = useMemo(() => filtrarComerciosRealesMK1(comercios), [comercios]);
  const realesFiltrados = useMemo(
    () =>
      filtrarComerciosMarketplace(comercios, {
        nodoKey: nodoFilter,
        subnodoId: subnodoFilter,
        lugares,
        categoria: categoriaActiva,
        busqueda,
      }),
    [comercios, nodoFilter, subnodoFilter, lugares, categoriaActiva, busqueda]
  );
  const demo = comercios.filter((c) => esOrigenSintetico(c));

  // Agrupación multinodo por nodo_key (alfabética; R15: nada hardcodeado).
  const porNodo = new Map<string, ComercioItem[]>();
  for (const c of realesFiltrados) {
    const lista = porNodo.get(c.nodo_key) ?? [];
    lista.push(c);
    porNodo.set(c.nodo_key, lista);
  }
  const gruposNodo = [...porNodo.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  const categoriasVisibles = mostrarTodasCategorias
    ? MARKETPLACE_CATEGORIAS
    : MARKETPLACE_CATEGORIAS.slice(0, 6);

  const hayFiltrosActivos =
    nodoFilter !== 'all' ||
    subnodoFilter !== 'all' ||
    categoriaActiva !== 'Todos' ||
    busqueda.trim() !== '';

  return (
    <section
      id="mercado-proximidad"
      className="card vitrina-comercios"
      data-state={state.status}
      aria-labelledby="mercado-proximidad-titulo"
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
        }}
      >
        <h3 id="mercado-proximidad-titulo" style={{ margin: 0 }}>
          {TITULO_VITRINA}
        </h3>
        <a
          href={MI_COMERCIO}
          className="vitrina-comercios__boton"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.375rem',
            textDecoration: 'none',
          }}
        >
          <Package size={15} aria-hidden="true" />
          <span>{TEXTOS_MERCADO_PROXIMIDAD.botonMiComercio}</span>
        </a>
      </div>
      <p className="vitrina-comercios__intro">{INTRO_VITRINA}</p>
      {comercioId !== null &&
        state.status === 'ok' &&
        !state.comercios.some((c) => c.id === comercioId) && (
          <p role="status" className="vitrina-comercios__nota">{TEXTO_COMERCIO_NO_ESTA}</p>
        )}

      {/* Barra desplegable en cascada Nodo -> Subnodo exclusiva del marketplace */}
      <div
        role="region"
        aria-label="Filtros territoriales y por rubro del Mercado de Proximidad"
        style={{
          display: 'grid',
          gap: '0.75rem',
          margin: '0.875rem 0',
          padding: '0.875rem',
          borderRadius: '0.5rem',
          border: '1px solid var(--color-border-default)',
          background: 'var(--color-bg-inset)',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '0.625rem',
          }}
        >
          <div>
            <label
              htmlFor="mercado-nodo-select"
              style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: 600,
                marginBottom: '0.25rem',
              }}
            >
              Nodo territorial
            </label>
            <select
              id="mercado-nodo-select"
              value={nodoFilter}
              onChange={(e) => handleNodoChange(e.target.value)}
              style={{
                width: '100%',
                minHeight: '44px',
                padding: '0.5rem 0.75rem',
                fontSize: '0.875rem',
                borderRadius: '6px',
                border: '1px solid var(--color-border-strong)',
                background: 'var(--color-bg-surface)',
                color: 'var(--color-text-primary)',
              }}
            >
              <option value="all">Todos los nodos</option>
              {NODOS_MERCADO_SELECTOR.map((n) => (
                <option key={n.slug} value={n.slug}>
                  {n.label} ({n.region})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="mercado-subnodo-select"
              style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: 600,
                marginBottom: '0.25rem',
              }}
            >
              Subnodo o localidad
            </label>
            <select
              id="mercado-subnodo-select"
              value={subnodoFilter}
              disabled={nodoFilter === 'all' || subnodosDisponibles.length === 0}
              onChange={(e) => setSubnodoFilter(e.target.value)}
              style={{
                width: '100%',
                minHeight: '44px',
                padding: '0.5rem 0.75rem',
                fontSize: '0.875rem',
                borderRadius: '6px',
                border: '1px solid var(--color-border-strong)',
                background: 'var(--color-bg-surface)',
                color: 'var(--color-text-primary)',
                opacity: nodoFilter === 'all' ? 0.65 : 1,
              }}
            >
              <option value="all">
                {nodoFilter === 'all'
                  ? 'Elegí un nodo primero'
                  : estadoLugares === 'cargando'
                    ? 'Cargando los lugares…'
                    : 'Todos los subnodos del nodo'}
              </option>
              {subnodosDisponibles.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.nombreCorto} ({sub.tipoLabel})
                </option>
              ))}
            </select>
            {nodoFilter !== 'all' && estadoLugares === 'falla' && <FallaLugares onReintentar={reintentar} />}
          </div>

          <div>
            <label
              htmlFor="mercado-busqueda-input"
              style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: 600,
                marginBottom: '0.25rem',
              }}
            >
              Buscar en el mercado
            </label>
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                id="mercado-busqueda-input"
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Nombre, rubro o zona…"
                style={{
                  width: '100%',
                  minHeight: '44px',
                  padding: '0.5rem 0.75rem 0.5rem 2.25rem',
                  fontSize: '0.875rem',
                  borderRadius: '6px',
                  border: '1px solid var(--color-border-strong)',
                  background: 'var(--color-bg-surface)',
                  color: 'var(--color-text-primary)',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>
        </div>

        {/* 15 rubros completos de proximidad barrial */}
        <div>
          <span
            style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: 600,
              marginBottom: '0.375rem',
            }}
          >
            Rubros de proximidad ({MARKETPLACE_CATEGORIAS.length - 1} rubros)
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
            {categoriasVisibles.map((cat) => {
              const active = categoriaActiva === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  className="vitrina-comercios__boton"
                  aria-pressed={active}
                  onClick={() => setCategoriaActiva(cat)}
                  style={{
                    borderColor: active
                      ? 'var(--color-border-accent)'
                      : 'var(--color-border-strong)',
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {cat}
                </button>
              );
            })}
            <button
              type="button"
              className="vitrina-comercios__boton"
              onClick={() => setMostrarTodasCategorias((v) => !v)}
            >
              {mostrarTodasCategorias
                ? 'Ver menos rubros'
                : `Ver los ${MARKETPLACE_CATEGORIAS.length - 1} rubros`}
            </button>
            {hayFiltrosActivos && (
              <button
                type="button"
                className="vitrina-comercios__boton"
                onClick={() => {
                  setNodoFilter('all');
                  setSubnodoFilter('all');
                  setCategoriaActiva('Todos');
                  setBusqueda('');
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>{TEXTOS_MERCADO_PROXIMIDAD.botonLimpiarFiltros}</span>
              </button>
            )}
          </div>
        </div>
      </div>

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
          <button
            type="button"
            className="vitrina-comercios__boton"
            onClick={() => setIntento((n) => n + 1)}
          >
            Reintentar
          </button>
        </div>
      )}
      {state.status === 'ok' && (
        <>
          <p role="status" aria-live="polite" className="vitrina-comercios__resumen">
            {textoCantidadComercios(reales.length)}
            {hayFiltrosActivos && reales.length > 0
              ? ` · Mostrando ${realesFiltrados.length} con el filtro activo`
              : ''}
          </p>
          {reales.length === 0 ? (
            <p className="vitrina-comercios__nota">{MENSAJE_VITRINA_VACIA}</p>
          ) : realesFiltrados.length === 0 ? (
            <p className="vitrina-comercios__nota">
              {TEXTOS_MERCADO_PROXIMIDAD.sinResultadosFiltro}
            </p>
          ) : (
            gruposNodo.map(([nodoKey, delNodo]) => (
              <div key={nodoKey} className="vitrina-comercios__nodo">
                <h4>{etiquetaNodoVecino(nodoKey)}</h4>
                <ul
                  className="vitrina-comercios__lista"
                  aria-label={'Comercios de ' + etiquetaNodoVecino(nodoKey)}
                >
                  {delNodo.map(renderFicha)}
                </ul>
              </div>
            ))
          )}
          {demo.length > 0 && (
            <div className="vitrina-comercios__nodo">
              <h4>Ejemplos de demostración</h4>
              <p className="vitrina-comercios__nota">
                Estos comercios son de ejemplo para mostrar cómo se ve la vitrina: no existen en la
                realidad.
              </p>
              <ul
                className="vitrina-comercios__lista"
                aria-label="Comercios de ejemplo de la demostración"
              >
                {demo.map(renderFicha)}
              </ul>
            </div>
          )}
          {dataSource.mode === 'synthetic' && (
            <p className="vitrina-comercios__nota">{SYNTHETIC_MODE_WARNING_TEXT}</p>
          )}
        </>
      )}
    </section>
  );
}
