import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Package,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  Store,
  Trash2,
} from 'lucide-react';
import type { DataSource } from '../lib/dataSource';
import { CLAVE_TOKEN_SESION } from '../lib/sesion';
import {
  cargarBandejas,
  ErrorMiComercio,
  textoEstadoTitularidad,
  type BandejaComercio,
} from '../lib/miComercio';
import { IngresarCuenta } from './IngresarCuenta';
import {
  MARKETPLACE_RUBROS_15,
  MESES_CORTOS_AR,
  NODOS_MERCADO_SELECTOR,
  TEXTOS_PRODUCTOS_STUDIO,
  filtrarComerciosRealesMK1,
  formatearPrecioArsCentavos,
  getSubnodosParaMercado,
  parsePrecioArs,
  validateProductOfferV1,
  type MarketplaceRubro,
  type MerchantOfferOutboxItem,
  type ProductFieldError,
} from '../lib/marketplaceCatalog';
import {
  buildAccountScopeKey,
  clearAccountOutbox,
  enviarOfertaAlCatalogo,
  generateIdempotencyKey,
  getOutboxStateLabel,
  readAccountOutbox,
  writeAccountOutbox,
} from '../lib/merchantProductsStore';

type OutboxFilterKey = 'todos' | 'local_draft' | 'sent' | 'retry_error';

interface ComercioManagedOption {
  id: string;
  nombre: string;
  nodoKey: string;
  subnodoId?: string;
  subnodoNombre?: string;
  titularidadEstado: string;
  origen: 'reclamado' | 'local';
}

interface ActivoAprobadoOption {
  id: string;
  titulo: string;
  nodo_key: string;
  tipo: string;
}

interface OfferFormState {
  id?: string;
  idempotencyKey: string;
  baseVersionStamp: number;
  nombre: string;
  categoria: MarketplaceRubro;
  activoId: string;
  activoTitulo: string;
  descripcion: string;
  precioTexto: string;
  sinCargo: boolean;
  confirmarMontoAlto: boolean;
  vigenciaDesde: string;
  vigenciaHasta: string;
  temporadaMeses: number[];
}

const inputStyle = {
  width: '100%',
  minHeight: '44px',
  padding: '0.5rem 0.75rem',
  fontSize: '0.875rem',
  borderRadius: '6px',
  border: '1px solid var(--color-border-strong)',
  background: 'var(--color-bg-surface)',
  color: 'var(--color-text-primary)',
  boxSizing: 'border-box' as const,
};

const cardStyle = {
  borderRadius: '0.5rem',
  border: '1px solid var(--color-border-default)',
  background: 'var(--color-bg-inset)',
  padding: '0.875rem',
};

function leerToken(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_TOKEN_SESION);
  } catch {
    return null;
  }
}

function buildEmptyForm(defaults?: { activoId?: string; activoTitulo?: string }): OfferFormState {
  return {
    idempotencyKey: generateIdempotencyKey(),
    baseVersionStamp: Date.now(),
    nombre: '',
    categoria: MARKETPLACE_RUBROS_15[0],
    activoId: defaults?.activoId ?? '',
    activoTitulo: defaults?.activoTitulo ?? '',
    descripcion: '',
    precioTexto: '',
    sinCargo: false,
    confirmarMontoAlto: false,
    vigenciaDesde: '',
    vigenciaHasta: '',
    temporadaMeses: [],
  };
}

function formatPrecioInputValue(centavos: number | null): string {
  if (centavos === null || centavos <= 0) return '';
  const enteros = Math.floor(centavos / 100);
  const resto = centavos % 100;
  return resto > 0 ? `${enteros},${String(resto).padStart(2, '0')}` : String(enteros);
}

export function ProductosOfrecidosPanel({ dataSource }: { dataSource: DataSource }) {
  const [token, setToken] = useState<string | null>(() => leerToken());
  const [ingresando, setIngresando] = useState(false);

  const [managedComercios, setManagedComercios] = useState<ComercioManagedOption[]>([]);
  const [loadingComercios, setLoadingComercios] = useState(true);
  const [selectedComercioId, setSelectedComercioId] = useState<string>('');

  // Comercio manual en dispositivo cuando aún no hay comercios reclamados (sin asumir Capital)
  const [draftComercioNombre, setDraftComercioNombre] = useState('');
  const [draftNodoKey, setDraftNodoKey] = useState('');
  const [draftSubnodoId, setDraftSubnodoId] = useState('');

  const [outboxItems, setOutboxItems] = useState<MerchantOfferOutboxItem[]>(() =>
    readAccountOutbox(leerToken())
  );
  const [activosDisponibles, setActivosDisponibles] = useState<ActivoAprobadoOption[]>([]);

  const [mode, setMode] = useState<'list' | 'editor'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKey, setFilterKey] = useState<OutboxFilterKey>('todos');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [savingOffer, setSavingOffer] = useState(false);
  const [bannerFeedback, setBannerFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [form, setForm] = useState<OfferFormState>(() => buildEmptyForm());
  const [fieldErrors, setFieldErrors] = useState<ProductFieldError[]>([]);
  const [debouncedPrecioTexto, setDebouncedPrecioTexto] = useState('');
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);

  const accountScope = useMemo(() => buildAccountScopeKey(token), [token]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedPrecioTexto(form.precioTexto);
    }, 600);
    return () => window.clearTimeout(t);
  }, [form.precioTexto]);

  const refreshManagedData = useCallback(async () => {
    const activeToken = leerToken();
    setToken(activeToken);
    setOutboxItems(readAccountOutbox(activeToken));
    setLoadingComercios(true);

    // Leemos el padrón público para cruzar nodo_key y subnodo_key reales (evita hardcodear Capital, H7)
    const publicById = new Map<string, { nodoKey: string; subnodoKey?: string; titulo: string }>();
    try {
      const lista = dataSource.listComercios ? await dataSource.listComercios() : [];
      for (const c of filtrarComerciosRealesMK1(lista)) {
        publicById.set(c.id, {
          nodoKey: c.nodo_key,
          subnodoKey: c.subnodo_key ?? undefined,
          titulo: c.titulo,
        });
      }
    } catch {
      // Continuar con lo devuelto por cargarBandejas
    }

    const claimedList: ComercioManagedOption[] = [];
    if (activeToken) {
      try {
        const bandejas: BandejaComercio[] = await cargarBandejas({
          token: () => activeToken,
          transporte: (ruta, init) => fetch(ruta, init),
        });
        for (const b of bandejas) {
          const pub = publicById.get(b.comercioId);
          claimedList.push({
            id: b.comercioId,
            nombre: b.titulo,
            nodoKey: pub?.nodoKey ?? '',
            subnodoId: pub?.subnodoKey,
            subnodoNombre: pub?.subnodoKey,
            titularidadEstado: b.titularidadEstado,
            origen: 'reclamado',
          });
        }
      } catch (err) {
        if (err instanceof ErrorMiComercio && err.codigo === 'sin_sesion') {
          setToken(null);
        }
      }
    }

    setManagedComercios(claimedList);
    setLoadingComercios(false);
  }, [dataSource]);

  useEffect(() => {
    void refreshManagedData();
  }, [refreshManagedData]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/activos?estado=aprobado')
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { data?: ActivoAprobadoOption[] } | null) => {
        if (cancelled) return;
        setActivosDisponibles(Array.isArray(json?.data) ? json.data : []);
      })
      .catch(() => {
        if (!cancelled) setActivosDisponibles([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const subnodosDraft = useMemo(
    () => (draftNodoKey ? getSubnodosParaMercado(draftNodoKey) : []),
    [draftNodoKey]
  );

  const activeComercio: ComercioManagedOption | null = useMemo(() => {
    if (managedComercios.length > 0) {
      return managedComercios.find((c) => c.id === selectedComercioId) ?? managedComercios[0];
    }
    if (draftComercioNombre.trim().length >= 3 && draftNodoKey !== '') {
      const subObj = subnodosDraft.find((s) => s.id === draftSubnodoId);
      return {
        id: 'comercio-local-borrador',
        nombre: draftComercioNombre.trim(),
        nodoKey: draftNodoKey,
        subnodoId: subObj?.id,
        subnodoNombre: subObj?.nombreCorto,
        titularidadEstado: 'local',
        origen: 'local',
      };
    }
    return null;
  }, [
    managedComercios,
    selectedComercioId,
    draftComercioNombre,
    draftNodoKey,
    draftSubnodoId,
    subnodosDraft,
  ]);

  const comercioVerificadoParaEnviar =
    activeComercio !== null &&
    activeComercio.origen === 'reclamado' &&
    activeComercio.titularidadEstado === 'verificada' &&
    Boolean(token);

  const precioEvaluado = useMemo(() => {
    if (form.sinCargo) {
      return { estado: 'sin_cargo' as const, centavos: 0, mensaje: 'Se mostrará: Sin cargo' };
    }
    return parsePrecioArs(debouncedPrecioTexto);
  }, [debouncedPrecioTexto, form.sinCargo]);

  const precioInmediato = useMemo(
    () => (form.sinCargo ? null : parsePrecioArs(form.precioTexto)),
    [form.precioTexto, form.sinCargo]
  );

  const comercioOffers = useMemo(() => {
    if (!activeComercio) return outboxItems;
    return outboxItems.filter((p) => p.comercioId === activeComercio.id);
  }, [outboxItems, activeComercio]);

  const metrics = useMemo(() => {
    const locales = comercioOffers.filter((p) => p.syncMode !== 'api').length;
    const enviadas = comercioOffers.filter((p) => p.outboxState === 'sent').length;
    const pendientes = comercioOffers.filter(
      (p) => p.outboxState === 'retry_error' || p.outboxState === 'conflict'
    ).length;
    return { total: comercioOffers.length, locales, enviadas, pendientes };
  }, [comercioOffers]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return comercioOffers.filter((item) => {
      if (filterKey === 'local_draft' && item.outboxState !== 'local_draft') return false;
      if (filterKey === 'sent' && item.outboxState !== 'sent') return false;
      if (
        filterKey === 'retry_error' &&
        item.outboxState !== 'retry_error' &&
        item.outboxState !== 'conflict'
      ) {
        return false;
      }
      if (q) {
        const haystack = `${item.nombre} ${item.categoria} ${item.descripcion}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [comercioOffers, filterKey, searchQuery]);

  const openCreateEditor = () => {
    setBannerFeedback(null);
    setFieldErrors([]);
    setForm(buildEmptyForm());
    setDebouncedPrecioTexto('');
    setMode('editor');
  };

  const openEditEditor = (item: MerchantOfferOutboxItem) => {
    setBannerFeedback(null);
    setFieldErrors([]);
    const pTxt = formatPrecioInputValue(item.precioCentavos);
    setForm({
      id: item.id,
      idempotencyKey: item.idempotencyKey || generateIdempotencyKey(),
      baseVersionStamp: item.baseVersionStamp ?? item.updatedAtMs,
      nombre: item.nombre,
      categoria: item.categoria,
      activoId: item.activoId ?? '',
      activoTitulo: item.activoTitulo ?? '',
      descripcion: item.descripcion,
      precioTexto: pTxt,
      sinCargo: item.sinCargo,
      confirmarMontoAlto: false,
      vigenciaDesde: item.vigenciaDesde ?? '',
      vigenciaHasta: item.vigenciaHasta ?? '',
      temporadaMeses: [...item.temporadaMeses],
    });
    setDebouncedPrecioTexto(pTxt);
    setMode('editor');
  };

  const toggleMesTemporada = (mes: number) => {
    setForm((prev) => ({
      ...prev,
      temporadaMeses: prev.temporadaMeses.includes(mes)
        ? prev.temporadaMeses.filter((m) => m !== mes)
        : [...prev.temporadaMeses, mes].sort((a, b) => a - b),
    }));
  };

  const persistOutboxState = (nextList: MerchantOfferOutboxItem[]): boolean => {
    const res = writeAccountOutbox(token, nextList);
    if (!res.ok) {
      setBannerFeedback({
        type: 'error',
        text: res.mensaje ?? 'No se pudo guardar en el almacenamiento del navegador.',
      });
      return false;
    }
    setOutboxItems(nextList);
    return true;
  };

  const handleSaveOffer = async (e: FormEvent, sendToReview: boolean) => {
    e.preventDefault();
    setBannerFeedback(null);

    const validation = validateProductOfferV1({
      comercioNombre: managedComercios.length === 0 ? draftComercioNombre : undefined,
      nodoKey: managedComercios.length === 0 ? draftNodoKey : undefined,
      nombre: form.nombre,
      descripcion: form.descripcion,
      precioTexto: form.precioTexto,
      sinCargo: form.sinCargo,
      confirmarMontoAlto: form.confirmarMontoAlto,
      vigenciaDesde: form.vigenciaDesde || undefined,
      vigenciaHasta: form.vigenciaHasta || undefined,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      window.setTimeout(() => {
        errorSummaryRef.current?.focus();
      }, 0);
      return;
    }

    if (!activeComercio) {
      setBannerFeedback({
        type: 'error',
        text: 'Completá el nombre y nodo de tu comercio antes de guardar la oferta.',
      });
      return;
    }

    setFieldErrors([]);
    setSavingOffer(true);
    try {
      const now = Date.now();
      const existing = form.id ? outboxItems.find((i) => i.id === form.id) : undefined;
      const activoObj = activosDisponibles.find((a) => a.id === form.activoId);

      let nextRecord: MerchantOfferOutboxItem = {
        id: form.id ?? `prod-${now}-${Math.random().toString(36).slice(2, 6)}`,
        accountKey: accountScope,
        idempotencyKey: form.idempotencyKey || existing?.idempotencyKey || generateIdempotencyKey(),
        baseVersionStamp: form.baseVersionStamp ?? existing?.baseVersionStamp ?? now,
        outboxState: 'local_draft',
        syncMode: 'local_device',
        comercioId: activeComercio.id,
        comercioNombre: activeComercio.nombre,
        nodoKey: activeComercio.nodoKey || 'sin_nodo',
        subnodoId: activeComercio.subnodoId,
        subnodoNombre: activeComercio.subnodoNombre,
        activoId: form.activoId || undefined,
        activoTitulo: activoObj?.titulo || form.activoTitulo || undefined,
        nombre: form.nombre.trim(),
        categoria: form.categoria,
        descripcion: form.descripcion.trim(),
        precioCentavos: validation.precioCentavos,
        sinCargo: form.sinCargo,
        vigenciaDesde: form.vigenciaDesde || undefined,
        vigenciaHasta: form.vigenciaHasta || undefined,
        temporadaMeses: [...form.temporadaMeses],
        createdAtMs: existing?.createdAtMs ?? now,
        updatedAtMs: now,
      };

      const draftSaved = persistOutboxState([
        nextRecord,
        ...outboxItems.filter((i) => i.id !== nextRecord.id),
      ]);
      if (!draftSaved) {
        return; // Preserva formulario escrito si localStorage arrojó QuotaExceededError (H9)
      }

      if (sendToReview && !comercioVerificadoParaEnviar) {
        setBannerFeedback({
          type: 'error',
          text: 'Guardado como borrador en este dispositivo: solo un comercio con titularidad verificada puede enviar propuestas al servidor.',
        });
        setMode('list');
        return;
      }

      if (sendToReview) {
        const res = await enviarOfertaAlCatalogo({
          item: nextRecord,
          activoId: form.activoId || undefined,
          token,
        });
        nextRecord = res.item;
        const afterSend = [
          nextRecord,
          ...outboxItems.filter((i) => i.id !== nextRecord.id),
        ];
        persistOutboxState(afterSend);
        setBannerFeedback({
          type: nextRecord.outboxState === 'sent' ? 'success' : 'error',
          text: res.mensaje,
        });
      } else {
        setBannerFeedback({
          type: 'success',
          text: 'Borrador guardado en este dispositivo (sin publicar).',
        });
      }
      setMode('list');
    } finally {
      setSavingOffer(false);
    }
  };

  const handleRetryItem = async (item: MerchantOfferOutboxItem) => {
    if (!comercioVerificadoParaEnviar) {
      setBannerFeedback({
        type: 'error',
        text: 'Tu comercio necesita titularidad verificada y sesión activa para enviar propuestas al servidor.',
      });
      return;
    }
    setSavingOffer(true);
    try {
      const res = await enviarOfertaAlCatalogo({
        item,
        activoId: item.activoId,
        token,
      });
      const updated = [
        res.item,
        ...outboxItems.filter((i) => i.id !== res.item.id),
      ];
      persistOutboxState(updated);
      setBannerFeedback({
        type: res.item.outboxState === 'sent' ? 'success' : 'error',
        text: res.mensaje,
      });
    } finally {
      setSavingOffer(false);
    }
  };

  const handleDeleteOffer = (id: string) => {
    const next = outboxItems.filter((i) => i.id !== id);
    if (persistOutboxState(next)) {
      setConfirmDeleteId(null);
      setBannerFeedback({ type: 'success', text: 'Borrador eliminado de este dispositivo.' });
    }
  };

  const handleClearAccountOutbox = () => {
    clearAccountOutbox(token);
    setOutboxItems([]);
    setConfirmClearAll(false);
    setBannerFeedback({
      type: 'success',
      text: 'Se vaciaron los borradores locales de esta cuenta.',
    });
  };

  const errorByField = (fieldId: string): ProductFieldError | undefined =>
    fieldErrors.find((err) => err.fieldId === fieldId);

  return (
    <section
      id="productos-comercio"
      className="card vitrina-comercios"
      aria-labelledby="productos-comercio-titulo"
      style={{ marginTop: '1.25rem' }}
    >
      {/* Cabecera */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.625rem',
        }}
      >
        <div>
          <h3 id="productos-comercio-titulo" style={{ margin: 0 }}>
            {TEXTOS_PRODUCTOS_STUDIO.titulo}
          </h3>
          <p className="vitrina-comercios__nota" style={{ marginTop: '0.25rem' }}>
            {TEXTOS_PRODUCTOS_STUDIO.subtitulo}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {mode === 'editor' ? (
            <button
              type="button"
              className="vitrina-comercios__boton"
              onClick={() => {
                setFieldErrors([]);
                setMode('list');
              }}
            >
              Volver a mis ofertas
            </button>
          ) : (
            <button
              type="button"
              className="vitrina-comercios__boton"
              onClick={openCreateEditor}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.375rem',
                fontWeight: 600,
                borderColor: 'var(--color-border-accent)',
              }}
            >
              <Plus size={15} aria-hidden="true" />
              <span>Nueva oferta</span>
            </button>
          )}
        </div>
      </div>

      {/* Bandera de honestidad R15 (bandeja local vs catálogo enviado) */}
      <div
        role="status"
        style={{
          marginTop: '0.75rem',
          padding: '0.75rem 0.875rem',
          borderRadius: '0.5rem',
          border: '1px solid var(--state-pendiente-border)',
          background: 'var(--state-pendiente-bg)',
          color: 'var(--state-pendiente-fg)',
          fontSize: '0.875rem',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.5rem',
        }}
      >
        <ShieldAlert size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: '0.125rem' }} />
        <span>{TEXTOS_PRODUCTOS_STUDIO.avisoSoloDispositivo}</span>
      </div>

      {/* Sesión y comercio administrado (D-MK-6 + H7 sin nodo hardcodeado) */}
      <div style={{ ...cardStyle, marginTop: '0.75rem', display: 'grid', gap: '0.75rem' }}>
        {!token && !ingresando && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}
          >
            <p className="vitrina-comercios__nota" style={{ margin: 0, flex: '1 1 260px' }}>
              {TEXTOS_PRODUCTOS_STUDIO.sinSesion}
            </p>
            <button
              type="button"
              className="vitrina-comercios__boton"
              onClick={() => setIngresando(true)}
            >
              Iniciar sesión de comerciante
            </button>
          </div>
        )}

        {!token && ingresando && (
          <IngresarCuenta
            onListo={() => {
              setIngresando(false);
              void refreshManagedData();
            }}
            onCancelar={() => setIngresando(false)}
          />
        )}

        {loadingComercios ? (
          <p role="status" className="vitrina-comercios__nota" style={{ margin: 0 }}>
            Cargando tus comercios vinculados…
          </p>
        ) : managedComercios.length > 0 ? (
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            <label
              htmlFor="prod-comercio-select"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.375rem',
                fontSize: '0.875rem',
                fontWeight: 600,
              }}
            >
              <Store size={15} aria-hidden="true" />
              <span>Comercio administrado</span>
            </label>
            <select
              id="prod-comercio-select"
              value={activeComercio?.id ?? ''}
              onChange={(e) => setSelectedComercioId(e.target.value)}
              style={inputStyle}
            >
              {managedComercios.map((c) => {
                const nodoTxt =
                  NODOS_MERCADO_SELECTOR.find((n) => n.slug === c.nodoKey)?.label ??
                  (c.nodoKey || 'Nodo pendiente');
                return (
                  <option key={c.id} value={c.id}>
                    {c.nombre} · {nodoTxt} ({textoEstadoTitularidad(c.titularidadEstado)})
                  </option>
                );
              })}
            </select>

            {activeComercio && activeComercio.titularidadEstado !== 'verificada' && (
              <p
                role="status"
                style={{
                  margin: 0,
                  fontSize: '0.875rem',
                  color: 'var(--state-pendiente-fg)',
                }}
              >
                {TEXTOS_PRODUCTOS_STUDIO.avisoTitularPendiente}
              </p>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '0.625rem' }}>
            <p className="vitrina-comercios__nota" style={{ margin: 0 }}>
              Todavía no tenés un comercio acreditado en esta cuenta. Podés armar borradores en este
              dispositivo indicando nombre y nodo del local:
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: '0.5rem',
              }}
            >
              <div>
                <label
                  htmlFor="prod-draft-comercio-nombre"
                  style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
                >
                  Nombre del comercio
                </label>
                <input
                  id="prod-draft-comercio-nombre"
                  type="text"
                  value={draftComercioNombre}
                  onChange={(e) => setDraftComercioNombre(e.target.value)}
                  aria-invalid={Boolean(errorByField('prod-draft-comercio-nombre'))}
                  aria-describedby={
                    errorByField('prod-draft-comercio-nombre')
                      ? 'err-prod-draft-comercio-nombre'
                      : undefined
                  }
                  placeholder="Ej. Almacén Don Pedro"
                  style={inputStyle}
                />
                {errorByField('prod-draft-comercio-nombre') && (
                  <span
                    id="err-prod-draft-comercio-nombre"
                    style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--state-rechazado-fg)' }}
                  >
                    {errorByField('prod-draft-comercio-nombre')?.message}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="prod-draft-nodo"
                  style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
                >
                  Nodo territorial
                </label>
                <select
                  id="prod-draft-nodo"
                  value={draftNodoKey}
                  onChange={(e) => {
                    setDraftNodoKey(e.target.value);
                    setDraftSubnodoId('');
                  }}
                  aria-invalid={Boolean(errorByField('prod-draft-nodo'))}
                  aria-describedby={
                    errorByField('prod-draft-nodo') ? 'err-prod-draft-nodo' : undefined
                  }
                  style={inputStyle}
                >
                  <option value="">Elegí un nodo…</option>
                  {NODOS_MERCADO_SELECTOR.map((n) => (
                    <option key={n.slug} value={n.slug}>
                      {n.label}
                    </option>
                  ))}
                </select>
                {errorByField('prod-draft-nodo') && (
                  <span
                    id="err-prod-draft-nodo"
                    style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--state-rechazado-fg)' }}
                  >
                    {errorByField('prod-draft-nodo')?.message}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="prod-draft-subnodo"
                  style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
                >
                  Subnodo o barrio (opcional)
                </label>
                <select
                  id="prod-draft-subnodo"
                  value={draftSubnodoId}
                  onChange={(e) => setDraftSubnodoId(e.target.value)}
                  disabled={!draftNodoKey}
                  style={inputStyle}
                >
                  <option value="">Sin especificar</option>
                  {subnodosDraft.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombreCorto}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Feedback global (incluye alertas de QuotaExceededError R5/H9) */}
      {bannerFeedback && (
        <div
          role={bannerFeedback.type === 'success' ? 'status' : 'alert'}
          aria-live="polite"
          style={{
            marginTop: '0.75rem',
            padding: '0.75rem 0.875rem',
            borderRadius: '0.5rem',
            border: `1px solid ${
              bannerFeedback.type === 'success'
                ? 'var(--state-verificado-border)'
                : 'var(--state-rechazado-border)'
            }`,
            background:
              bannerFeedback.type === 'success'
                ? 'var(--state-verificado-bg)'
                : 'var(--state-rechazado-bg)',
            color:
              bannerFeedback.type === 'success'
                ? 'var(--state-verificado-fg)'
                : 'var(--state-rechazado-fg)',
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          {bannerFeedback.type === 'success' ? (
            <CheckCircle2 size={16} aria-hidden="true" />
          ) : (
            <AlertTriangle size={16} aria-hidden="true" />
          )}
          <span>{bannerFeedback.text}</span>
        </div>
      )}

      {/* MODO LISTADO DE OFERTAS */}
      {mode === 'list' ? (
        <div style={{ marginTop: '0.875rem', display: 'grid', gap: '0.875rem' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '0.5rem',
            }}
          >
            <div style={cardStyle}>
              <span className="vitrina-comercios__nota" style={{ display: 'block' }}>
                En esta cuenta
              </span>
              <strong style={{ fontSize: '1.125rem', fontVariantNumeric: 'tabular-nums' }}>
                {metrics.total}
              </strong>
            </div>
            <div style={cardStyle}>
              <span className="vitrina-comercios__nota" style={{ display: 'block' }}>
                Solo en este dispositivo
              </span>
              <strong style={{ fontSize: '1.125rem', fontVariantNumeric: 'tabular-nums' }}>
                {metrics.locales}
              </strong>
            </div>
            <div style={cardStyle}>
              <span className="vitrina-comercios__nota" style={{ display: 'block' }}>
                Enviadas a revisión
              </span>
              <strong style={{ fontSize: '1.125rem', fontVariantNumeric: 'tabular-nums' }}>
                {metrics.enviadas}
              </strong>
            </div>
            <div style={cardStyle}>
              <span className="vitrina-comercios__nota" style={{ display: 'block' }}>
                Por reintentar / conflicto
              </span>
              <strong style={{ fontSize: '1.125rem', fontVariantNumeric: 'tabular-nums' }}>
                {metrics.pendientes}
              </strong>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.5rem',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ position: 'relative', flex: '1 1 240px' }}>
              <Search
                size={15}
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
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Buscar en mis ofertas"
                placeholder="Buscar por nombre o rubro…"
                style={{ ...inputStyle, paddingLeft: '2.25rem' }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
              {(
                [
                  { id: 'todos', label: 'Todas' },
                  { id: 'local_draft', label: 'En dispositivo' },
                  { id: 'sent', label: 'Enviadas' },
                  { id: 'retry_error', label: 'Pendientes de reintento' },
                ] as Array<{ id: OutboxFilterKey; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className="vitrina-comercios__boton"
                  aria-pressed={filterKey === tab.id}
                  onClick={() => setFilterKey(tab.id)}
                  style={{
                    fontWeight: filterKey === tab.id ? 600 : 400,
                    borderColor:
                      filterKey === tab.id
                        ? 'var(--color-border-accent)'
                        : 'var(--color-border-strong)',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredOffers.length === 0 ? (
            <div style={cardStyle}>
              <p style={{ margin: '0 0 0.5rem', fontWeight: 600, fontSize: '0.9375rem' }}>
                {comercioOffers.length === 0
                  ? 'Todavía no cargaste ofertas para este comercio'
                  : 'Ninguna oferta coincide con ese filtro'}
              </p>
              <p className="vitrina-comercios__nota" style={{ margin: '0 0 0.75rem' }}>
                Creá una oferta con precio opcional en pesos argentinos, descripción breve y vigencia.
              </p>
              <button
                type="button"
                className="vitrina-comercios__boton"
                onClick={openCreateEditor}
              >
                <Package size={15} aria-hidden="true" /> <span>Crear primera oferta</span>
              </button>
            </div>
          ) : (
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'grid',
                gap: '0.625rem',
              }}
            >
              {filteredOffers.map((item) => (
                <li key={item.id} style={cardStyle}>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: '0.625rem',
                    }}
                  >
                    <div style={{ display: 'grid', gap: '0.25rem' }}>
                      <strong style={{ fontSize: '1rem' }}>{item.nombre}</strong>
                      <span className="vitrina-comercios__nota">
                        {item.categoria} ·{' '}
                        <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {formatearPrecioArsCentavos(item.precioCentavos, item.sinCargo)}
                        </span>
                      </span>
                      <span className="vitrina-comercios__etiqueta">
                        {getOutboxStateLabel(item.outboxState)}
                      </span>
                      {item.lastError && (
                        <span
                          className="vitrina-comercios__nota"
                          style={{ color: 'var(--state-rechazado-fg)' }}
                        >
                          {item.lastError}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', alignItems: 'center' }}>
                      {(item.outboxState === 'retry_error' ||
                        (item.outboxState === 'local_draft' &&
                          comercioVerificadoParaEnviar &&
                          Boolean(item.activoId))) && (
                        <button
                          type="button"
                          className="vitrina-comercios__boton"
                          disabled={savingOffer}
                          onClick={() => void handleRetryItem(item)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                        >
                          <RefreshCw size={14} aria-hidden="true" />
                          <span>Reintentar envío</span>
                        </button>
                      )}

                      <button
                        type="button"
                        className="vitrina-comercios__boton"
                        onClick={() => openEditEditor(item)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                      >
                        <Edit3 size={14} aria-hidden="true" />
                        <span>Editar</span>
                      </button>

                      {confirmDeleteId === item.id ? (
                        <>
                          <button
                            type="button"
                            className="vitrina-comercios__boton"
                            onClick={() => handleDeleteOffer(item.id)}
                          >
                            Confirmar baja
                          </button>
                          <button
                            type="button"
                            className="vitrina-comercios__boton"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="vitrina-comercios__boton"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`Quitar borrador ${item.nombre}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {outboxItems.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              {confirmClearAll ? (
                <>
                  <span className="vitrina-comercios__nota">
                    ¿Vaciar todos los borradores locales de esta cuenta?
                  </span>
                  <button
                    type="button"
                    className="vitrina-comercios__boton"
                    onClick={handleClearAccountOutbox}
                  >
                    Sí, vaciar
                  </button>
                  <button
                    type="button"
                    className="vitrina-comercios__boton"
                    onClick={() => setConfirmClearAll(false)}
                  >
                    Cancelar
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="vitrina-comercios__boton"
                  onClick={() => setConfirmClearAll(true)}
                >
                  Vaciar borradores de esta cuenta
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        /* MODO EDITOR V1 SIMPLIFICADO (D-MK-1, D-MK-2, MP-3, MP-6, D-MK-7/MP-5) */
        <form
          noValidate
          onSubmit={(e) => void handleSaveOffer(e, false)}
          style={{ marginTop: '0.875rem', display: 'grid', gap: '0.875rem' }}
        >
          {/* MP-6: Resumen superior de errores con foco programático y enlaces a campos */}
          {fieldErrors.length > 0 && (
            <div
              ref={errorSummaryRef}
              tabIndex={-1}
              role="region"
              aria-labelledby="productos-errores-titulo"
              style={{
                padding: '0.875rem',
                borderRadius: '0.5rem',
                border: '1px solid var(--state-rechazado-border)',
                background: 'var(--state-rechazado-bg)',
                color: 'var(--state-rechazado-fg)',
                fontSize: '0.875rem',
              }}
            >
              <strong id="productos-errores-titulo" style={{ display: 'block', marginBottom: '0.375rem' }}>
                Revisá {fieldErrors.length}{' '}
                {fieldErrors.length === 1 ? 'dato pendiente' : 'datos pendientes'} antes de guardar:
              </strong>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'grid', gap: '0.25rem' }}>
                {fieldErrors.map((err) => (
                  <li key={err.fieldId}>
                    <a
                      href={`#${err.fieldId}`}
                      style={{ color: 'inherit', fontWeight: 600 }}
                      onClick={(ev) => {
                        ev.preventDefault();
                        const target = document.getElementById(err.fieldId);
                        target?.focus();
                      }}
                    >
                      {err.label}
                    </a>
                    : {err.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Bloque 1: Identidad y catálogo territorial */}
          <div style={{ ...cardStyle, display: 'grid', gap: '0.75rem' }}>
            <h4 style={{ margin: 0 }}>1. Oferta y categoría</h4>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '0.625rem',
              }}
            >
              <div>
                <label
                  htmlFor="prod-nombre"
                  style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
                >
                  Nombre de la oferta *
                </label>
                <input
                  id="prod-nombre"
                  type="text"
                  maxLength={120}
                  value={form.nombre}
                  onChange={(e) => setForm((prev) => ({ ...prev, nombre: e.target.value }))}
                  aria-invalid={Boolean(errorByField('prod-nombre'))}
                  aria-describedby={errorByField('prod-nombre') ? 'err-prod-nombre' : undefined}
                  placeholder="Ej. Miel serrana de Valle Fértil · frasco 500 g"
                  style={inputStyle}
                />
                {errorByField('prod-nombre') && (
                  <span
                    id="err-prod-nombre"
                    style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--state-rechazado-fg)' }}
                  >
                    {errorByField('prod-nombre')?.message}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="prod-categoria"
                  style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
                >
                  Rubro de proximidad
                </label>
                <select
                  id="prod-categoria"
                  value={form.categoria}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, categoria: e.target.value as MarketplaceRubro }))
                  }
                  style={inputStyle}
                >
                  {MARKETPLACE_RUBROS_15.map((rubro) => (
                    <option key={rubro} value={rubro}>
                      {rubro}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {activosDisponibles.length > 0 && (
              <div>
                <label
                  htmlFor="prod-activo-id"
                  style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
                >
                  Activo territorial aprobado (necesario para enviar al catálogo)
                </label>
                <select
                  id="prod-activo-id"
                  value={form.activoId}
                  onChange={(e) => {
                    const selected = activosDisponibles.find((a) => a.id === e.target.value);
                    setForm((prev) => ({
                      ...prev,
                      activoId: e.target.value,
                      activoTitulo: selected?.titulo ?? '',
                    }));
                  }}
                  style={inputStyle}
                >
                  <option value="">Solo borrador local (sin enviar al catálogo)</option>
                  {activosDisponibles.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.titulo} · {a.nodo_key}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="prod-desc"
                style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
              >
                Descripción breve sin teléfonos ni datos personales (opcional)
              </label>
              <textarea
                id="prod-desc"
                rows={3}
                maxLength={500}
                value={form.descripcion}
                onChange={(e) => setForm((prev) => ({ ...prev, descripcion: e.target.value }))}
                aria-invalid={Boolean(errorByField('prod-desc'))}
                aria-describedby={errorByField('prod-desc') ? 'err-prod-desc' : undefined}
                placeholder="Contale al vecino qué incluye la oferta o su presentación."
                style={{ ...inputStyle, minHeight: '84px', resize: 'vertical' }}
              />
              {errorByField('prod-desc') && (
                <span
                  id="err-prod-desc"
                  style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--state-rechazado-fg)' }}
                >
                  {errorByField('prod-desc')?.message}
                </span>
              )}
            </div>
          </div>

          {/* Bloque 2: Precio tolerante MP-3 */}
          <div style={{ ...cardStyle, display: 'grid', gap: '0.75rem' }}>
            <h4 style={{ margin: 0 }}>2. Precio en pesos argentinos (opcional)</h4>
            <p className="vitrina-comercios__nota" style={{ margin: 0 }}>
              Podés escribirlo como 1500, 1.500 o 1.500,50. Si queda vacío se muestra «Sin precio
              cargado» (sin comparador entre comercios).
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '0.625rem',
                alignItems: 'center',
              }}
            >
              <div>
                <label
                  htmlFor="prod-precio"
                  style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
                >
                  Precio en ARS
                </label>
                <input
                  id="prod-precio"
                  type="text"
                  inputMode="decimal"
                  disabled={form.sinCargo}
                  value={form.precioTexto}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      precioTexto: e.target.value,
                      confirmarMontoAlto: false,
                    }))
                  }
                  aria-invalid={Boolean(errorByField('prod-precio'))}
                  aria-describedby={
                    errorByField('prod-precio') ? 'err-prod-precio prod-precio-preview' : 'prod-precio-preview'
                  }
                  placeholder="Ej. 1.500,50"
                  style={{ ...inputStyle, fontVariantNumeric: 'tabular-nums' }}
                />
                {errorByField('prod-precio') && (
                  <span
                    id="err-prod-precio"
                    style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--state-rechazado-fg)' }}
                  >
                    {errorByField('prod-precio')?.message}
                  </span>
                )}
              </div>

              <label
                htmlFor="prod-sin-cargo"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  minHeight: '44px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                }}
              >
                <input
                  id="prod-sin-cargo"
                  type="checkbox"
                  checked={form.sinCargo}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      sinCargo: e.target.checked,
                      precioTexto: e.target.checked ? '' : prev.precioTexto,
                      confirmarMontoAlto: false,
                    }))
                  }
                />
                <span>Oferta sin cargo (gratuita / comunitaria)</span>
              </label>
            </div>

            {/* Vista previa en vivo debounced 600 ms */}
            <p
              id="prod-precio-preview"
              role="status"
              aria-live="polite"
              className="vitrina-comercios__nota"
              style={{
                margin: 0,
                fontVariantNumeric: 'tabular-nums',
                color:
                  precioEvaluado.estado === 'error'
                    ? 'var(--state-rechazado-fg)'
                    : 'var(--color-text-secondary)',
              }}
            >
              {precioEvaluado.mensaje}
            </p>

            {precioInmediato?.estado === 'confirmar' && (
              <label
                htmlFor="prod-precio-confirmar"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  minHeight: '44px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: 'var(--state-pendiente-fg)',
                }}
              >
                <input
                  id="prod-precio-confirmar"
                  type="checkbox"
                  checked={form.confirmarMontoAlto}
                  aria-invalid={Boolean(errorByField('prod-precio-confirmar'))}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, confirmarMontoAlto: e.target.checked }))
                  }
                />
                <span>Confirmo que este monto alto ingresado es correcto.</span>
              </label>
            )}
          </div>

          {/* Bloque 3: Vigencia y temporada */}
          <div style={{ ...cardStyle, display: 'grid', gap: '0.75rem' }}>
            <h4 style={{ margin: 0 }}>3. Vigencia y meses de temporada (opcional)</h4>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: '0.625rem',
              }}
            >
              <div>
                <label
                  htmlFor="prod-vigencia-desde"
                  style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
                >
                  Vigente desde
                </label>
                <input
                  id="prod-vigencia-desde"
                  type="date"
                  value={form.vigenciaDesde}
                  onChange={(e) => setForm((prev) => ({ ...prev, vigenciaDesde: e.target.value }))}
                  style={inputStyle}
                />
              </div>
              <div>
                <label
                  htmlFor="prod-vigencia-hasta"
                  style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
                >
                  Vigente hasta
                </label>
                <input
                  id="prod-vigencia-hasta"
                  type="date"
                  value={form.vigenciaHasta}
                  onChange={(e) => setForm((prev) => ({ ...prev, vigenciaHasta: e.target.value }))}
                  aria-invalid={Boolean(errorByField('prod-vigencia-hasta'))}
                  aria-describedby={
                    errorByField('prod-vigencia-hasta') ? 'err-prod-vigencia-hasta' : undefined
                  }
                  style={inputStyle}
                />
                {errorByField('prod-vigencia-hasta') && (
                  <span
                    id="err-prod-vigencia-hasta"
                    style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--state-rechazado-fg)' }}
                  >
                    {errorByField('prod-vigencia-hasta')?.message}
                  </span>
                )}
              </div>
            </div>

            <div>
              <span
                style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.375rem' }}
              >
                Meses de cosecha o temporada
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                {MESES_CORTOS_AR.map((m) => {
                  const active = form.temporadaMeses.includes(m.mes);
                  return (
                    <button
                      key={m.mes}
                      type="button"
                      className="vitrina-comercios__boton"
                      aria-pressed={active}
                      onClick={() => toggleMesTemporada(m.mes)}
                      style={{
                        fontWeight: active ? 600 : 400,
                        borderColor: active
                          ? 'var(--color-border-accent)'
                          : 'var(--color-border-strong)',
                      }}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bloque 4: Fotos pausadas en v1 (D-MK-7 / MP-5) */}
          <div style={cardStyle}>
            <h4 style={{ margin: '0 0 0.25rem' }}>4. Fotografías en revisión de privacidad</h4>
            <p className="vitrina-comercios__nota" style={{ margin: 0 }}>
              {TEXTOS_PRODUCTOS_STUDIO.avisoFotosPausadas}
            </p>
          </div>

          {/* Acciones finales */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button
              type="submit"
              disabled={savingOffer}
              className="vitrina-comercios__boton"
              style={{ fontWeight: 600 }}
            >
              {savingOffer ? 'Guardando…' : 'Guardar borrador en dispositivo'}
            </button>

            <button
              type="button"
              disabled={savingOffer || !comercioVerificadoParaEnviar || !form.activoId}
              className="vitrina-comercios__boton"
              onClick={(e) => void handleSaveOffer(e, true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.375rem',
                fontWeight: 600,
                borderColor: 'var(--color-border-accent)',
                opacity: !comercioVerificadoParaEnviar || !form.activoId ? 0.6 : 1,
              }}
            >
              <Send size={14} aria-hidden="true" />
              <span>Enviar a revisión del catálogo</span>
            </button>

            <button
              type="button"
              className="vitrina-comercios__boton"
              onClick={() => {
                setFieldErrors([]);
                setMode('list');
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export default ProductosOfrecidosPanel;
