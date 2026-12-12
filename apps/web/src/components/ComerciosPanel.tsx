import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  MessageCircle,
  Package,
  PhoneCall,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { SYNTHETIC_MODE_WARNING_TEXT, type DataSource } from '../lib/dataSource';
import { CLAVE_TOKEN_SESION } from '../lib/sesion';
import { ReclamarTitularidad } from './ReclamarTitularidad';
import { MiComercioPanel } from './MiComercioPanel';
import { MarketplaceChatThreadBox } from './MarketplaceChatThreadBox';
import {
  esOrigenSintetico,
  type ComercioHistorialEntrada,
  type ComercioItem,
} from '../lib/comercios';
import {
  EXPLICACION_HISTORIAL,
  MENSAJE_CARGANDO_HISTORIAL,
  MENSAJE_CARGANDO_VITRINA,
  MENSAJE_ERROR_HISTORIAL,
  MENSAJE_ERROR_VITRINA,
  MENSAJE_HISTORIAL_VACIO,
  etiquetaEstadoFichaVecino,
  etiquetaHabilitacionVecino,
  etiquetaNodoVecino,
  etiquetaOrigenVecino,
  etiquetaRubroVecino,
  etiquetaTitularVecino,
  descripcionHistorialVecino,
  etiquetaZonaVecino,
  fechaCortaVecino,
  textoCantidadComercios,
} from '../lib/comerciosVitrinaTexto';
import {
  MARKETPLACE_CATEGORIAS,
  MARKETPLACE_MOTIVO_LABELS,
  NODOS_MERCADO_SELECTOR,
  TEXTOS_MERCADO_PROXIMIDAD,
  buildSafeWhatsAppUrl,
  filtrarComerciosMarketplace,
  filtrarComerciosVerificados,
  formatWhatsAppDisplay,
  getSubnodosParaMercado,
  type MarketplaceCategoria,
  type MarketplaceMotivo,
} from '../lib/marketplaceCatalog';
import {
  iniciarHiloDirecto,
  leerTodasPreferenciasWhatsApp,
  readAllThreads,
  type MarketplaceThread,
  type MerchantWhatsAppPref,
} from '../lib/marketplaceChatStore';
import { OfertasPanel } from './OfertasPanel';

/**
 * Mercado de Proximidad — vitrina de comercios verificados (DELocalSoy.AR).
 *
 * - Excluye comercios sin verificación real hasta que exista al menos uno
 *   real verificado (muestra estado vacío honesto con botón de alta).
 * - Barra desplegable en cascada Nodo -> Subnodo exclusiva para el marketplace.
 * - 15 categorías completas de proximidad + orden alfabético sin ranking.
 * - Canal de comunicación directo ida y vuelta + contacto por WhatsApp
 *   únicamente cuando el comercio lo habilitó expresamente.
 */

type PanelState =
  | { status: 'loading' }
  | { status: 'ok'; comercios: ComercioItem[] }
  | { status: 'error' };

type HistorialState =
  | { status: 'loading' }
  | { status: 'ok'; entradas: ComercioHistorialEntrada[] }
  | { status: 'error' };

function leerToken(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_TOKEN_SESION);
  } catch {
    return null;
  }
}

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

  // Cascada local Nodo -> Subnodo exclusiva para el marketplace
  const [nodoFilter, setNodoFilter] = useState<string>('all');
  const [subnodoFilter, setSubnodoFilter] = useState<string>('all');
  const [categoriaActiva, setCategoriaActiva] = useState<MarketplaceCategoria>('Todos');
  const [mostrarTodasCategorias, setMostrarTodasCategorias] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  // Canal de comunicación ida y vuelta + preferencias opt-in WhatsApp
  const [threads, setThreads] = useState<MarketplaceThread[]>(() => readAllThreads());
  const [waPrefs, setWaPrefs] = useState<Record<string, MerchantWhatsAppPref>>(() =>
    leerTodasPreferenciasWhatsApp()
  );
  const [chatAbiertoId, setChatAbiertoId] = useState<string | null>(null);
  const [motivo, setMotivo] = useState<MarketplaceMotivo>('consulta_disponibilidad');
  const [mensajeInicial, setMensajeInicial] = useState('');
  const [chatFeedback, setChatFeedback] = useState<{
    comercioId: string;
    tipo: 'ok' | 'error';
    texto: string;
  } | null>(null);

  useEffect(() => {
    let cancelado = false;
    setState({ status: 'loading' });
    const cargar = async () => {
      try {
        if (!dataSource.listComercios) {
          throw new Error('listComercios no implementado');
        }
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

  // Refresca preferencias WhatsApp e hilos cuando MiComercioPanel guarda cambios
  useEffect(() => {
    const syncChannelPrefs = () => {
      setWaPrefs(leerTodasPreferenciasWhatsApp());
      setThreads(readAllThreads());
    };
    window.addEventListener('delocalsoy:marketplace-updated', syncChannelPrefs);
    return () => window.removeEventListener('delocalsoy:marketplace-updated', syncChannelPrefs);
  }, []);

  const subnodosDisponibles = useMemo(() => {
    if (nodoFilter === 'all') return [];
    return getSubnodosParaMercado(nodoFilter);
  }, [nodoFilter]);

  const handleNodoChange = (nextNodo: string) => {
    setNodoFilter(nextNodo);
    setSubnodoFilter('all');
  };

  const resetFilters = () => {
    setNodoFilter('all');
    setSubnodoFilter('all');
    setCategoriaActiva('Todos');
    setBusqueda('');
  };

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

  const handleStartDirectChat = async (e: FormEvent, c: ComercioItem) => {
    e.preventDefault();
    setChatFeedback(null);
    const zona = etiquetaZonaVecino(c.subnodo_key) ?? etiquetaNodoVecino(c.nodo_key);
    const res = await iniciarHiloDirecto({
      comercioId: c.id,
      comercioNombre: c.titulo,
      nodoKey: c.nodo_key,
      subnodoNombre: zona,
      titularidadEstado: c.titularidad_estado,
      motivo,
      body: mensajeInicial,
      token: leerToken(),
    });
    if (res.ok && res.thread) {
      setMensajeInicial('');
      setThreads(readAllThreads());
      setChatFeedback({ comercioId: c.id, tipo: 'ok', texto: res.mensaje });
      window.dispatchEvent(new Event('delocalsoy:marketplace-updated'));
    } else {
      setChatFeedback({ comercioId: c.id, tipo: 'error', texto: res.mensaje });
    }
  };

  const renderFicha = (c: ComercioItem) => {
    const zona = etiquetaZonaVecino(c.subnodo_key);
    const prefWa = waPrefs[c.id];
    const whatsappUrl =
      prefWa && prefWa.whatsappConsentido
        ? buildSafeWhatsAppUrl(
            prefWa.whatsappNumeroPublico,
            c.titulo,
            zona ?? etiquetaNodoVecino(c.nodo_key)
          )
        : null;
    const threadsComercio = threads.filter((t) => t.comercioId === c.id);
    const activeThread =
      threadsComercio.find((t) => t.estado !== 'cerrado') ?? threadsComercio[0] ?? null;
    const isChatOpen = chatAbiertoId === c.id;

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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
          <button
            type="button"
            className="vitrina-comercios__boton"
            aria-expanded={historiales[c.id] !== undefined && historiales[c.id].status !== 'error'}
            onClick={() => alternarHistorial(c.id)}
          >
            {textoBotonHistorial(c.id)}
          </button>

          {!esOrigenSintetico(c) && (
            <button
              type="button"
              className="vitrina-comercios__boton"
              aria-expanded={isChatOpen}
              onClick={() => setChatAbiertoId(isChatOpen ? null : c.id)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
            >
              <MessageCircle size={15} aria-hidden="true" />
              <span>
                {activeThread
                  ? `Chat directo (${activeThread.messages.length})`
                  : 'Chat ida y vuelta'}
              </span>
            </button>
          )}

          {!esOrigenSintetico(c) && whatsappUrl !== null && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="vitrina-comercios__boton"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.375rem',
                textDecoration: 'none',
                borderColor: 'var(--color-border-accent)',
              }}
            >
              <PhoneCall size={15} aria-hidden="true" />
              <span>WhatsApp ({formatWhatsAppDisplay(prefWa?.whatsappNumeroPublico)})</span>
            </a>
          )}
        </div>

        {renderHistorial(c.id)}

        {!esOrigenSintetico(c) && isChatOpen && (
          <div style={{ marginTop: '0.75rem' }}>
            {activeThread ? (
              <MarketplaceChatThreadBox
                thread={activeThread}
                viewerRole="vecino"
                onThreadUpdated={() => setThreads(readAllThreads())}
              />
            ) : (
              <form
                onSubmit={(e) => void handleStartDirectChat(e, c)}
                style={{
                  padding: '0.75rem',
                  borderRadius: '0.5rem',
                  border: '1px solid var(--color-border-default)',
                  background: 'var(--color-bg-inset)',
                  display: 'grid',
                  gap: '0.5rem',
                }}
              >
                <label htmlFor={'motivo-' + c.id} style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                  Motivo de consulta
                </label>
                <select
                  id={'motivo-' + c.id}
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value as MarketplaceMotivo)}
                  style={{
                    minHeight: '44px',
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.875rem',
                    borderRadius: '6px',
                    border: '1px solid var(--color-border-strong)',
                    background: 'var(--color-bg-surface)',
                    color: 'var(--color-text-primary)',
                  }}
                >
                  {(Object.keys(MARKETPLACE_MOTIVO_LABELS) as MarketplaceMotivo[]).map((k) => (
                    <option key={k} value={k}>
                      {MARKETPLACE_MOTIVO_LABELS[k]}
                    </option>
                  ))}
                </select>

                <label htmlFor={'chat-ini-' + c.id} style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                  Tu mensaje para {c.titulo} (ida y vuelta)
                </label>
                <textarea
                  id={'chat-ini-' + c.id}
                  rows={3}
                  className="vitrina-comercios__mensaje"
                  maxLength={500}
                  value={mensajeInicial}
                  onChange={(e) => setMensajeInicial(e.target.value)}
                  placeholder="Consultá stock, horarios o retiro. Sin teléfonos ni documentos en el mensaje."
                  required
                />
                <button
                  type="submit"
                  className="vitrina-comercios__boton"
                  disabled={mensajeInicial.trim().length < 10}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', justifySelf: 'start' }}
                >
                  <Send size={15} aria-hidden="true" />
                  <span>Iniciar chat directo</span>
                </button>
              </form>
            )}
            {chatFeedback && chatFeedback.comercioId === c.id && (
              <p
                role={chatFeedback.tipo === 'ok' ? 'status' : 'alert'}
                className="vitrina-comercios__nota"
              >
                {chatFeedback.texto}
              </p>
            )}
          </div>
        )}

        {!esOrigenSintetico(c) && (
          <ReclamarTitularidad comercioId={c.id} nombre={c.titulo} />
        )}
      </li>
    );
  };

  const comercios = state.status === 'ok' ? state.comercios : [];
  const totalVerificadosReales = useMemo(
    () => filtrarComerciosVerificados(comercios),
    [comercios]
  );
  const realesFiltrados = useMemo(
    () =>
      filtrarComerciosMarketplace(comercios, {
        nodoKey: nodoFilter,
        subnodoId: subnodoFilter,
        categoria: categoriaActiva,
        busqueda,
      }),
    [comercios, nodoFilter, subnodoFilter, categoriaActiva, busqueda]
  );
  const demo = comercios.filter((c) => esOrigenSintetico(c));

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
          gap: '0.75rem',
        }}
      >
        <h3 id="mercado-proximidad-titulo" style={{ margin: 0 }}>
          {TEXTOS_MERCADO_PROXIMIDAD.titulo}
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <a
            href="#mi-comercio-titulo"
            className="vitrina-comercios__boton"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', textDecoration: 'none' }}
          >
            <Store size={15} aria-hidden="true" />
            <span>{TEXTOS_MERCADO_PROXIMIDAD.botonRegistrar}</span>
          </a>
          <a
            href="#productos-comercio"
            className="vitrina-comercios__boton"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', textDecoration: 'none' }}
          >
            <Package size={15} aria-hidden="true" />
            <span>{TEXTOS_MERCADO_PROXIMIDAD.botonProductosPanel}</span>
          </a>
        </div>
      </div>

      <p className="vitrina-comercios__intro">{TEXTOS_MERCADO_PROXIMIDAD.intro}</p>

      {/* Barra de búsqueda y cascada Nodo -> Subnodo exclusiva para el marketplace */}
      <div
        style={{
          display: 'grid',
          gap: '0.75rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          margin: '0.75rem 0',
        }}
      >
        <div>
          <label
            htmlFor="mp-buscar-comercio"
            style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
          >
            Buscar comercio o rubro
          </label>
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              aria-hidden="true"
              style={{ position: 'absolute', left: '0.75rem', top: '0.875rem', color: 'var(--color-text-muted)' }}
            />
            <input
              id="mp-buscar-comercio"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Ej. carnicería, ferretería, Rodeo"
              style={{
                width: '100%',
                minHeight: '44px',
                padding: '0.5rem 0.75rem 0.5rem 2.15rem',
                fontSize: '0.875rem',
                borderRadius: '6px',
                border: '1px solid var(--color-border-strong)',
                background: 'var(--color-bg-inset)',
                color: 'var(--color-text-primary)',
              }}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="mp-nodo-selector"
            style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
          >
            Territorio · Nodo
          </label>
          <select
            id="mp-nodo-selector"
            value={nodoFilter}
            onChange={(e) => handleNodoChange(e.target.value)}
            style={{
              width: '100%',
              minHeight: '44px',
              padding: '0.5rem 0.75rem',
              fontSize: '0.875rem',
              borderRadius: '6px',
              border: '1px solid var(--color-border-strong)',
              background: 'var(--color-bg-inset)',
              color: 'var(--color-text-primary)',
            }}
          >
            <option value="all">Todos los nodos de San Juan</option>
            {NODOS_MERCADO_SELECTOR.map((n) => (
              <option key={n.slug} value={n.slug}>
                {n.label} ({n.region})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="mp-subnodo-selector"
            style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
          >
            Subnodo o localidad específica
          </label>
          <select
            id="mp-subnodo-selector"
            value={subnodoFilter}
            onChange={(e) => setSubnodoFilter(e.target.value)}
            disabled={nodoFilter === 'all'}
            style={{
              width: '100%',
              minHeight: '44px',
              padding: '0.5rem 0.75rem',
              fontSize: '0.875rem',
              borderRadius: '6px',
              border: '1px solid var(--color-border-strong)',
              background: 'var(--color-bg-inset)',
              color: 'var(--color-text-primary)',
              opacity: nodoFilter === 'all' ? 0.65 : 1,
            }}
          >
            {nodoFilter === 'all' ? (
              <option value="all">Elegí un nodo para filtrar por subnodo</option>
            ) : (
              <>
                <option value="all">Todos los subnodos del nodo</option>
                {subnodosDisponibles.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombreCorto} · {s.tipoLabel}
                  </option>
                ))}
              </>
            )}
          </select>
        </div>
      </div>

      {/* Categorías completas de proximidad (15 rubros) */}
      <div style={{ margin: '0.75rem 0', display: 'grid', gap: '0.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>
            Categorías de proximidad ({MARKETPLACE_CATEGORIAS.length - 1} rubros)
          </span>
          {hayFiltrosActivos && (
            <button
              type="button"
              className="vitrina-comercios__boton"
              onClick={resetFilters}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Limpiar filtros</span>
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filtrar por categoría de proximidad"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}
        >
          {categoriasVisibles.map((cat) => {
            const pressed = categoriaActiva === cat;
            return (
              <button
                key={cat}
                type="button"
                className="vitrina-comercios__boton"
                aria-pressed={pressed}
                onClick={() => setCategoriaActiva(cat)}
                style={
                  pressed
                    ? {
                        background: 'var(--color-accent-primary)',
                        color: 'var(--color-text-on-accent, var(--color-bg-canvas))',
                        borderColor: 'var(--color-accent-primary)',
                        fontWeight: 700,
                      }
                    : undefined
                }
              >
                {cat}
              </button>
            );
          })}
          <button
            type="button"
            className="vitrina-comercios__boton"
            aria-pressed={mostrarTodasCategorias}
            onClick={() => setMostrarTodasCategorias((prev) => !prev)}
            style={{
              borderColor: 'var(--color-accent-secondary)',
              color: 'var(--color-accent-secondary)',
            }}
          >
            {mostrarTodasCategorias
              ? 'Mostrar menos rubros'
              : `Ver los ${MARKETPLACE_CATEGORIAS.length - 1} rubros`}
          </button>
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
            {textoCantidadComercios(realesFiltrados.length)}
          </p>
          {realesFiltrados.length === 0 ? (
            <div
              style={{
                padding: '1rem',
                borderRadius: '0.5rem',
                border: '1px solid var(--color-border-default)',
                background: 'var(--color-bg-inset)',
                display: 'grid',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <ShieldCheck size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: '0.125rem' }} />
                <p className="vitrina-comercios__nota" style={{ margin: 0 }}>
                  {totalVerificadosReales.length === 0
                    ? TEXTOS_MERCADO_PROXIMIDAD.sinVerificados
                    : TEXTOS_MERCADO_PROXIMIDAD.sinResultadosFiltro}
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <a
                  href="#mi-comercio-titulo"
                  className="vitrina-comercios__boton"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', textDecoration: 'none' }}
                >
                  <Store size={15} aria-hidden="true" />
                  <span>{TEXTOS_MERCADO_PROXIMIDAD.botonRegistrar}</span>
                </a>
                {hayFiltrosActivos && (
                  <button type="button" className="vitrina-comercios__boton" onClick={resetFilters}>
                    Limpiar filtros
                  </button>
                )}
              </div>
            </div>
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
                Estos comercios son de ejemplo para mostrar cómo se ve la vitrina: no existen en la realidad.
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

      {dataSource.mode !== 'synthetic' && <OfertasPanel />}
      {dataSource.mode !== 'synthetic' && <MiComercioPanel />}
    </section>
  );
}
