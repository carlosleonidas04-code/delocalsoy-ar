import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ImagePlus,
  Minus,
  Package,
  Plus,
  Search,
  Star,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import type { ComercioItem } from '../lib/comercios';
import type { DataSource } from '../lib/dataSource';
import { CLAVE_TOKEN_SESION } from '../lib/sesion';
import { cargarBandejas, ErrorMiComercio, type BandejaComercio } from '../lib/miComercio';
import { IngresarCuenta } from './IngresarCuenta';
import {
  MARKETPLACE_RUBROS_15,
  MESES_CORTOS_AR,
  NODOS_MERCADO_SELECTOR,
  PRODUCT_CONDICIONES,
  PRODUCT_DISPONIBILIDAD_ESTADOS,
  PRODUCT_ESTADOS_PUBLICACION,
  PRODUCT_UNIDADES_VENTA,
  TEXTOS_PRODUCTOS_STUDIO,
  filtrarComerciosRealesMK1,
  formatPriceArs,
  getCondicionLabel,
  getDisponibilidadLabel,
  getEstadoPublicacionVisible,
  getSubnodosParaMercado,
  getUnidadLabel,
  parsePrecioArs,
  precioOpcionalDesdeTexto,
  type MarketplaceRubro,
  type MerchantProductDoc,
  type ProductCondicion,
  type ProductDisponibilidadEstado,
  type ProductEstadoPublicacion,
  type ProductPhotoItem,
  type ProductSpecItem,
  type ProductUnidadVenta,
  type ProductVariantItem,
} from '../lib/marketplaceCatalog';
import { useCatalogoLugares } from '../lib/catalogoLugares';
import { FallaLugares } from './FallaLugares';
import {
  adjustMerchantProductStock,
  loadMerchantProducts,
  removeMerchantProduct,
  saveMerchantProduct,
  toggleMerchantProductPubState,
} from '../lib/merchantProductsStore';
import {
  deleteUploadedProductPhoto,
  uploadProductPhotoFromDevice,
} from '../lib/merchantProductImageUpload';

type InventoryFilterKey =
  | 'todos'
  | 'disponible'
  | 'bajo_stock'
  | 'sin_stock'
  | 'a_pedido'
  | 'inactivos';

interface ComercioManagedOption {
  id: string;
  nombre: string;
  nodoKey: string;
  subnodoId?: string;
  subnodoNombre?: string;
  origen: 'reclamado' | 'verificado' | 'local';
}

interface ActivoAprobadoOption {
  id: string;
  titulo: string;
  nodo_key: string;
  tipo: string;
}

interface EditorFormState {
  id?: string;
  nombre: string;
  categoria: MarketplaceRubro;
  sku: string;
  marca: string;
  origenLocal: string;
  activoId: string;
  activoTitulo: string;
  condicion: ProductCondicion;
  descripcion: string;
  estadoPublicacion: ProductEstadoPublicacion;
  precioTexto: string;
  precioPromoTexto: string;
  precioNota: string;
  unidadVenta: ProductUnidadVenta;
  stockCantidad: number;
  stockUmbralBajo: number;
  disponibilidadEstado: ProductDisponibilidadEstado;
  pesoVolumenTexto: string;
  dimensionesTexto: string;
  variantes: ProductVariantItem[];
  retiroEnLocal: boolean;
  envioBarrial: boolean;
  costoEnvioTexto: string;
  demoraEntrega: string;
  zonaEntregaDetalle: string;
  especificaciones: ProductSpecItem[];
  loteOTemporada: string;
  temporadaMeses: number[];
  fotos: ProductPhotoItem[];
}

const SPEC_SUGGESTIONS: Array<{ clave: string; ejemplo: string }> = [
  { clave: 'Ingredientes / Material', ejemplo: 'Membrillo regional, azúcar orgánica' },
  { clave: 'Conservación', ejemplo: 'Lugar fresco y seco / Heladera' },
  { clave: 'Garantía / Cambio', ejemplo: '30 días por falla de elaboración' },
  { clave: 'Presentación', ejemplo: 'Envase retornable o bolsa kraft' },
];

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

function leerToken(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_TOKEN_SESION);
  } catch {
    return null;
  }
}

function buildEmptyForm(comercio: ComercioManagedOption | null): EditorFormState {
  return {
    nombre: '',
    categoria: MARKETPLACE_RUBROS_15[0],
    sku: '',
    marca: '',
    origenLocal: comercio?.subnodoNombre
      ? `${comercio.subnodoNombre} · ${comercio.nodoKey}`
      : comercio?.nodoKey ?? '',
    activoId: '',
    activoTitulo: '',
    condicion: 'nuevo',
    descripcion: '',
    estadoPublicacion: 'borrador',
    precioTexto: '',
    precioPromoTexto: '',
    precioNota: '',
    unidadVenta: 'unidad',
    stockCantidad: 1,
    stockUmbralBajo: 3,
    disponibilidadEstado: 'disponible',
    pesoVolumenTexto: '',
    dimensionesTexto: '',
    variantes: [],
    retiroEnLocal: true,
    envioBarrial: false,
    costoEnvioTexto: '',
    demoraEntrega: 'Retiro en el día',
    zonaEntregaDetalle: comercio?.subnodoNombre ?? '',
    especificaciones: [],
    loteOTemporada: '',
    temporadaMeses: [],
    fotos: [],
  };
}

function buildFormFromProduct(product: MerchantProductDoc): EditorFormState {
  return {
    id: product.id,
    nombre: product.nombre,
    categoria: product.categoria,
    sku: product.sku ?? '',
    marca: product.marca ?? '',
    origenLocal: product.origenLocal ?? '',
    activoId: product.activoId ?? '',
    activoTitulo: product.activoTitulo ?? '',
    condicion: product.condicion,
    descripcion: product.descripcion ?? '',
    estadoPublicacion: product.estadoPublicacion,
    precioTexto:
      product.precioOpcionalArs !== null && product.precioOpcionalArs !== undefined
        ? String(product.precioOpcionalArs)
        : '',
    precioPromoTexto:
      product.precioPromocionalArs !== null && product.precioPromocionalArs !== undefined
        ? String(product.precioPromocionalArs)
        : '',
    precioNota: product.precioNota ?? '',
    unidadVenta: product.unidadVenta,
    stockCantidad: product.stockCantidad,
    stockUmbralBajo: product.stockUmbralBajo,
    disponibilidadEstado: product.disponibilidadEstado,
    pesoVolumenTexto: product.pesoVolumenTexto ?? '',
    dimensionesTexto: product.dimensionesTexto ?? '',
    variantes: product.variantes.map((v) => ({ ...v })),
    retiroEnLocal: product.retiroEnLocal,
    envioBarrial: product.envioBarrial,
    costoEnvioTexto:
      product.costoEnvioOpcionalArs !== null && product.costoEnvioOpcionalArs !== undefined
        ? String(product.costoEnvioOpcionalArs)
        : '',
    demoraEntrega: product.demoraEntrega ?? '',
    zonaEntregaDetalle: product.zonaEntregaDetalle ?? '',
    especificaciones: product.especificaciones.map((s) => ({ ...s })),
    loteOTemporada: product.loteOTemporada ?? '',
    temporadaMeses: [...product.temporadaMeses],
    fotos: product.fotos.map((f) => ({ ...f })),
  };
}


function LecturaPrecio({
  raw,
  id,
  sinCargo,
  onSinCargo,
  montoConfirmado,
  onMontoConfirmado,
}: {
  raw: string;
  id: string;
  sinCargo: boolean;
  onSinCargo: (valor: boolean) => void;
  montoConfirmado: boolean;
  onMontoConfirmado: (valor: boolean) => void;
}) {
  if (raw.trim() === '') return null;
  const leido = parsePrecioArs(raw);
  return (
    <div>
      <p id={id} role="status" style={{ margin: '0.25rem 0 0', fontSize: '0.875rem' }}>
        {leido.mensaje}
      </p>
      {leido.estado === 'cero' && (
        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
            minHeight: '44px',
          }}
        >
          <input
            type="checkbox"
            checked={sinCargo}
            onChange={(e) => onSinCargo(e.target.checked)}
          />
          Sin cargo
        </label>
      )}
      {leido.estado === 'confirmar' && (
        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
            minHeight: '44px',
          }}
        >
          <input
            type="checkbox"
            checked={montoConfirmado}
            onChange={(e) => onMontoConfirmado(e.target.checked)}
          />
          Confirmo este monto
        </label>
      )}
    </div>
  );
}

export function ProductosOfrecidosPanel({ dataSource }: { dataSource: DataSource }) {
  const [token, setToken] = useState<string | null>(() => leerToken());
  const [ingresando, setIngresando] = useState(false);

  const [managedComercios, setManagedComercios] = useState<ComercioManagedOption[]>([]);
  const [loadingComercios, setLoadingComercios] = useState(true);
  const [selectedComercioId, setSelectedComercioId] = useState<string>('');

  // Comercio manual en dispositivo cuando aún no hay comercios reclamados ni verificados
  const [draftComercioNombre, setDraftComercioNombre] = useState('');
  const [draftNodoKey, setDraftNodoKey] = useState('capital');
  const [draftSubnodoId, setDraftSubnodoId] = useState('');

  const [products, setProducts] = useState<MerchantProductDoc[]>([]);
  const [serverCatalogAvailable, setServerCatalogAvailable] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [savingProduct, setSavingProduct] = useState(false);

  const [mode, setMode] = useState<'list' | 'editor'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKey, setFilterKey] = useState<InventoryFilterKey>('todos');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [bannerFeedback, setBannerFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [form, setForm] = useState<EditorFormState>(() => buildEmptyForm(null));
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoFeedback, setPhotoFeedback] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [varEtiqueta, setVarEtiqueta] = useState('');
  const [varSku, setVarSku] = useState('');
  const [varPrecioTexto, setVarPrecioTexto] = useState('');
  const [varSinCargo, setVarSinCargo] = useState(false);
  const [varMontoConfirmado, setVarMontoConfirmado] = useState(false);
  const [precioSinCargo, setPrecioSinCargo] = useState(false);
  const [precioConfirmado, setPrecioConfirmado] = useState(false);
  const [promoSinCargo, setPromoSinCargo] = useState(false);
  const [promoConfirmado, setPromoConfirmado] = useState(false);
  const [envioSinCargo, setEnvioSinCargo] = useState(false);
  const [envioConfirmado, setEnvioConfirmado] = useState(false);
  const [varStock, setVarStock] = useState('1');
  const [specClave, setSpecClave] = useState('');
  const [specValor, setSpecValor] = useState('');

  const [activosDisponibles, setActivosDisponibles] = useState<ActivoAprobadoOption[]>([]);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const errorRef = useRef<HTMLParagraphElement | null>(null);
  const busquedaRef = useRef<HTMLInputElement | null>(null);
  const eliminarPrevioRef = useRef<string | null>(null);
  const ajustandoStockRef = useRef<Set<string>>(new Set());
  const [resultadoAnunciado, setResultadoAnunciado] = useState('');

  const refreshManagedData = useCallback(async () => {
    const activeToken = leerToken();
    setToken(activeToken);
    setLoadingComercios(true);
    setLoadingProducts(true);

    // H7/H8: solo se administran comercios con bandeja propia (titularidad
    // verificada). La lista pública solo aporta el nodo y subnodo reales.
    const optionsMap = new Map<string, ComercioManagedOption>();

    if (activeToken) {
      try {
        const bandejas: BandejaComercio[] = await cargarBandejas({
          token: () => activeToken,
          transporte: (ruta, init) => fetch(ruta, init),
        });
        const publicos = new Map<string, ComercioItem>();
        try {
          const lista = dataSource.listComercios ? await dataSource.listComercios() : [];
          for (const c of filtrarComerciosRealesMK1(lista)) publicos.set(c.id, c);
        } catch {
          // Sin lectura pública: el nodo queda sin dato (no se inventa uno).
        }
        for (const b of bandejas) {
          const pub = publicos.get(b.comercioId);
          optionsMap.set(b.comercioId, {
            id: b.comercioId,
            nombre: b.titulo,
            nodoKey: pub?.nodo_key ?? '',
            subnodoId: pub?.subnodo_key ?? undefined,
            subnodoNombre: pub?.subnodo_key ?? undefined,
            origen: 'reclamado',
          });
        }
      } catch (err) {
        if (err instanceof ErrorMiComercio && err.codigo === 'sin_sesion') {
          setToken(null);
        }
      }
    }

    setManagedComercios([...optionsMap.values()]);
    setLoadingComercios(false);

    const loadedProducts = await loadMerchantProducts(activeToken);
    setProducts(loadedProducts.items);
    setServerCatalogAvailable(loadedProducts.serverCatalogAvailable);
    setLoadingProducts(false);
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

  // H14: al fallar la validación el foco va al mensaje de error.
  useEffect(() => {
    if (formError) errorRef.current?.focus();
  }, [formError]);

  // H15: la confirmación de borrado recibe el foco; al cerrarla, vuelve al botón
  // «Eliminar» (o a la búsqueda si el producto ya no está).
  useEffect(() => {
    if (confirmDeleteId) {
      eliminarPrevioRef.current = confirmDeleteId;
      document.getElementById(`confirmar-eliminar-${confirmDeleteId}`)?.focus();
      return;
    }
    const previo = eliminarPrevioRef.current;
    if (previo) {
      eliminarPrevioRef.current = null;
      const boton = document.getElementById(`eliminar-${previo}`);
      (boton ?? busquedaRef.current)?.focus();
    }
  }, [confirmDeleteId]);

  const { estado: estadoLugares, catalogo, reintentar } = useCatalogoLugares(true);
  const subnodosDraft = useMemo(
    () => getSubnodosParaMercado(draftNodoKey, catalogo?.SUBNODOS_NAV_CATALOG ?? []),
    [draftNodoKey, catalogo],
  );

  const activeComercio: ComercioManagedOption | null = useMemo(() => {
    if (managedComercios.length > 0) {
      return (
        managedComercios.find((c) => c.id === selectedComercioId) ?? managedComercios[0]
      );
    }
    if (draftComercioNombre.trim().length >= 3) {
      const subObj = subnodosDraft.find((s) => s.id === draftSubnodoId);
      return {
        id: 'comercio-local-borrador',
        nombre: draftComercioNombre.trim(),
        nodoKey: draftNodoKey,
        subnodoId: subObj?.id,
        subnodoNombre: subObj?.nombreCorto,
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

  const comercioProducts = useMemo(() => {
    if (!activeComercio) return products;
    return products.filter((p) => p.comercioId === activeComercio.id);
  }, [products, activeComercio]);

  const metrics = useMemo(() => {
    const enDispositivo = comercioProducts.filter((p) => p.syncMode !== 'api').length;
    const publicados = comercioProducts.filter(
      (p) => p.syncMode === 'api' && p.estadoPublicacion === 'publicado'
    ).length;
    const alertaStock = comercioProducts.filter(
      (p) =>
        p.disponibilidadEstado === 'bajo_stock' ||
        p.disponibilidadEstado === 'sin_stock'
    ).length;
    const conVariantes = comercioProducts.filter((p) => p.variantes.length > 0).length;
    return { enDispositivo, publicados, alertaStock, conVariantes };
  }, [comercioProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return comercioProducts.filter((prod) => {
      if (filterKey === 'disponible' && prod.disponibilidadEstado !== 'disponible')
        return false;
      if (filterKey === 'bajo_stock' && prod.disponibilidadEstado !== 'bajo_stock')
        return false;
      if (filterKey === 'sin_stock' && prod.disponibilidadEstado !== 'sin_stock')
        return false;
      if (filterKey === 'a_pedido' && prod.disponibilidadEstado !== 'a_pedido')
        return false;
      if (
        filterKey === 'inactivos' &&
        prod.estadoPublicacion !== 'borrador' &&
        prod.estadoPublicacion !== 'pausado'
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = `${prod.nombre} ${prod.sku ?? ''} ${prod.marca ?? ''} ${
        prod.loteOTemporada ?? ''
      } ${prod.categoria}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [comercioProducts, filterKey, searchQuery]);

  // H15: el resultado de la búsqueda se anuncia tras 600 ms de pausa, no con cada letra.
  useEffect(() => {
    const t = window.setTimeout(() => {
      setResultadoAnunciado(
        filteredProducts.length === 1
          ? '1 producto coincide.'
          : `${filteredProducts.length} productos coinciden.`
      );
    }, 600);
    return () => window.clearTimeout(t);
  }, [filteredProducts.length]);


  const limpiarConfirmacionesPrecio = () => {
    setPrecioSinCargo(false);
    setPrecioConfirmado(false);
    setPromoSinCargo(false);
    setPromoConfirmado(false);
    setEnvioSinCargo(false);
    setEnvioConfirmado(false);
    setVarSinCargo(false);
    setVarMontoConfirmado(false);
  };

  const openNewProductEditor = () => {
    setForm(buildEmptyForm(activeComercio));
    setFormError(null);
    setPhotoFeedback(null);
    setBannerFeedback(null);
    limpiarConfirmacionesPrecio();
    setMode('editor');
  };

  const openEditProductEditor = (prod: MerchantProductDoc) => {
    setForm(buildFormFromProduct(prod));
    setFormError(null);
    setPhotoFeedback(null);
    setBannerFeedback(null);
    limpiarConfirmacionesPrecio();
    setMode('editor');
  };

  const handleUploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setPhotoFeedback(null);

    const remainingSlots = 5 - form.fotos.length;
    if (remainingSlots <= 0) {
      setPhotoFeedback('Ya cargaste el máximo de 5 fotografías para este producto.');
      return;
    }

    const files = Array.from(fileList).slice(0, remainingSlots);
    setUploadingPhoto(true);
    try {
      const uploadedItems: ProductPhotoItem[] = [];
      let hadLocal = false;
      for (let i = 0; i < files.length; i += 1) {
        const res = await uploadProductPhotoFromDevice(files[i], token);
        if (res.storageMode === 'local_device') {
          hadLocal = true;
        }
        uploadedItems.push({
          id: res.id,
          url: res.url,
          alt: form.nombre.trim() || `Foto ${form.fotos.length + i + 1}`,
          esPrincipal: form.fotos.length === 0 && i === 0,
          storageMode: res.storageMode,
        });
      }
      setForm((prev) => ({
        ...prev,
        fotos: [...prev.fotos, ...uploadedItems].slice(0, 5),
      }));
      if (hadLocal) {
        setPhotoFeedback(
          'Foto optimizada solo en este dispositivo (no subida a servidor; no visible para vecinos).'
        );
      }
    } catch (err) {
      setPhotoFeedback(
        err instanceof Error ? err.message : 'No pudimos preparar la fotografía.'
      );
    } finally {
      setUploadingPhoto(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
      if (cameraInputRef.current) cameraInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = async (photo: ProductPhotoItem) => {
    setForm((prev) => {
      const next = prev.fotos.filter((f) => f.id !== photo.id);
      if (next.length > 0 && !next.some((f) => f.esPrincipal)) {
        next[0] = { ...next[0], esPrincipal: true };
      }
      return { ...prev, fotos: next };
    });
    if (!form.id) {
      await deleteUploadedProductPhoto(photo.url, token);
    }
  };

  const handleMovePhoto = (index: number, direction: -1 | 1) => {
    setForm((prev) => {
      const targetIdx = index + direction;
      if (targetIdx < 0 || targetIdx >= prev.fotos.length) return prev;
      const copy = [...prev.fotos];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIdx, 0, moved);
      return { ...prev, fotos: copy };
    });
  };

  const handleSetMainPhoto = (photoId: string) => {
    setForm((prev) => ({
      ...prev,
      fotos: prev.fotos.map((f) => ({
        ...f,
        esPrincipal: f.id === photoId,
      })),
    }));
  };

  const handleAddVariant = () => {
    const etiqueta = varEtiqueta.trim();
    if (!etiqueta || form.variantes.length >= 12) return;
    const parsedPrice = precioOpcionalDesdeTexto(varPrecioTexto, {
      sinCargo: varSinCargo,
      montoConfirmado: varMontoConfirmado,
    });
    if (!parsedPrice.valid) {
      setFormError(parsedPrice.mensaje);
      return;
    }
    const stock = Math.max(0, Math.floor(Number(varStock || 0)));
    setForm((prev) => ({
      ...prev,
      variantes: [
        ...prev.variantes,
        {
          id: `var-${Date.now()}-${prev.variantes.length + 1}`,
          etiqueta: etiqueta.slice(0, 80),
          sku: varSku.trim().slice(0, 48) || undefined,
          precioOpcionalArs: parsedPrice.value,
          stockCantidad: stock,
        },
      ],
    }));
    setVarEtiqueta('');
    setVarSku('');
    setVarPrecioTexto('');
    setVarSinCargo(false);
    setVarMontoConfirmado(false);
    setVarStock('1');
    setFormError(null);
  };

  const handleAddSpec = () => {
    const clave = specClave.trim();
    const valor = specValor.trim();
    if (!clave || !valor || form.especificaciones.length >= 12) return;
    setForm((prev) => ({
      ...prev,
      especificaciones: [
        ...prev.especificaciones,
        { clave: clave.slice(0, 60), valor: valor.slice(0, 160) },
      ],
    }));
    setSpecClave('');
    setSpecValor('');
  };

  const handleToggleMonth = (monthNum: number) => {
    setForm((prev) => ({
      ...prev,
      temporadaMeses: prev.temporadaMeses.includes(monthNum)
        ? prev.temporadaMeses.filter((m) => m !== monthNum)
        : [...prev.temporadaMeses, monthNum].sort((a, b) => a - b),
    }));
  };

  const handleSubmitForm = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeComercio) {
      setFormError(
        'Seleccioná tu comercio o indicá el nombre del comercio de barrio para asociar el producto.'
      );
      return;
    }
    setFormError(null);

    const parsedPrecio = precioOpcionalDesdeTexto(form.precioTexto, {
      sinCargo: precioSinCargo,
      montoConfirmado: precioConfirmado,
    });
    if (!parsedPrecio.valid) {
      setFormError(parsedPrecio.mensaje);
      return;
    }
    const parsedPromo = precioOpcionalDesdeTexto(form.precioPromoTexto, {
      sinCargo: promoSinCargo,
      montoConfirmado: promoConfirmado,
    });
    if (!parsedPromo.valid) {
      setFormError(parsedPromo.mensaje);
      return;
    }
    const parsedEnvio = precioOpcionalDesdeTexto(form.costoEnvioTexto, {
      sinCargo: envioSinCargo,
      montoConfirmado: envioConfirmado,
    });
    if (!parsedEnvio.valid) {
      setFormError(parsedEnvio.mensaje);
      return;
    }

    const activoObj = activosDisponibles.find((a) => a.id === form.activoId);
    setSavingProduct(true);
    try {
      const res = await saveMerchantProduct(
        {
          id: form.id,
          comercioId: activeComercio.id,
          comercioNombre: activeComercio.nombre,
          nodoKey: activeComercio.nodoKey,
          subnodoId: activeComercio.subnodoId,
          subnodoNombre: activeComercio.subnodoNombre,
          nombre: form.nombre,
          categoria: form.categoria,
          sku: form.sku.trim() || undefined,
          marca: form.marca.trim() || undefined,
          origenLocal: form.origenLocal.trim() || undefined,
          activoId: form.activoId || undefined,
          activoTitulo: activoObj?.titulo ?? (form.activoTitulo || undefined),
          condicion: form.condicion,
          descripcion: form.descripcion.trim() || undefined,
          estadoPublicacion: form.estadoPublicacion,
          precioOpcionalArs: parsedPrecio.value,
          precioPromocionalArs: parsedPromo.value,
          precioNota: form.precioNota.trim() || undefined,
          unidadVenta: form.unidadVenta,
          stockCantidad: form.stockCantidad,
          stockUmbralBajo: form.stockUmbralBajo,
          disponibilidadEstado: form.disponibilidadEstado,
          pesoVolumenTexto: form.pesoVolumenTexto.trim() || undefined,
          dimensionesTexto: form.dimensionesTexto.trim() || undefined,
          variantes: form.variantes,
          retiroEnLocal: form.retiroEnLocal,
          envioBarrial: form.envioBarrial,
          costoEnvioOpcionalArs: parsedEnvio.value,
          demoraEntrega: form.demoraEntrega.trim() || undefined,
          zonaEntregaDetalle: form.zonaEntregaDetalle.trim() || undefined,
          especificaciones: form.especificaciones,
          loteOTemporada: form.loteOTemporada.trim() || undefined,
          temporadaMeses: form.temporadaMeses,
          fotos: form.fotos,
        },
        token
      );

      if (!res.ok) {
        setFormError(res.mensaje);
        return;
      }

      const reloaded = await loadMerchantProducts(token);
      setProducts(reloaded.items);
      setServerCatalogAvailable(reloaded.serverCatalogAvailable);
      setBannerFeedback({ type: 'success', text: res.mensaje });
      setMode('list');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleAdjustStock = async (prod: MerchantProductDoc, delta: number) => {
    // Un ajuste a la vez por producto: así un segundo clic nunca parte de un valor viejo.
    if (ajustandoStockRef.current.has(prod.id)) return;
    ajustandoStockRef.current.add(prod.id);
    try {
      const updated = await adjustMerchantProductStock(prod, delta, token);
      setProducts(updated.items);
      setServerCatalogAvailable(updated.serverCatalogAvailable);
    } finally {
      ajustandoStockRef.current.delete(prod.id);
    }
  };

  const handleTogglePub = async (prod: MerchantProductDoc) => {
    const nextState: ProductEstadoPublicacion =
      prod.estadoPublicacion === 'publicado' ? 'pausado' : 'publicado';
    const updated = await toggleMerchantProductPubState(prod, nextState, token);
    setProducts(updated.items);
    setServerCatalogAvailable(updated.serverCatalogAvailable);
  };

  const handleConfirmDelete = async (prod: MerchantProductDoc) => {
    const updated = await removeMerchantProduct(prod.id, token);
    setProducts(updated);
    setConfirmDeleteId(null);
    setBannerFeedback({
      type: 'success',
      text: `Se eliminó «${prod.nombre}» de tu panel de productos.`,
    });
    for (const f of prod.fotos) {
      await deleteUploadedProductPhoto(f.url, token);
    }
  };

  const mainPreviewPhoto =
    form.fotos.find((f) => f.esPrincipal) ?? form.fotos[0] ?? undefined;

  return (
    <section
      id="productos-comercio"
      className="card vitrina-comercios"
      aria-labelledby="productos-studio-titulo"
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
        <div>
          <p
            style={{
              margin: '0 0 0.25rem',
              fontSize: '0.875rem',
              color: 'var(--color-text-muted)',
              fontWeight: 600,
            }}
          >
            Panel independiente del comerciante · Sin comparador de precios
          </p>
          <h2 id="productos-studio-titulo" style={{ margin: 0 }}>
            {TEXTOS_PRODUCTOS_STUDIO.titulo}
          </h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <a
            href="#mercado-proximidad"
            className="vitrina-comercios__boton"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.375rem',
              textDecoration: 'none',
            }}
          >
            <Store size={15} aria-hidden="true" />
            <span>Volver al Mercado de Proximidad</span>
          </a>
          {activeComercio && mode === 'list' && (
            <button
              type="button"
              className="vitrina-comercios__boton"
              onClick={openNewProductEditor}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.375rem',
                borderColor: 'var(--color-border-accent)',
                fontWeight: 600,
              }}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Nuevo producto</span>
            </button>
          )}
        </div>
      </div>

      <p className="vitrina-comercios__nota" style={{ marginTop: '0.5rem' }}>
        {TEXTOS_PRODUCTOS_STUDIO.subtitulo}
      </p>

      {!serverCatalogAvailable && (
        <div
          role="status"
          aria-live="polite"
          style={{
            marginTop: '0.75rem',
            padding: '0.875rem',
            borderRadius: '0.5rem',
            border: '1px solid var(--state-pendiente-border)',
            background: 'var(--state-pendiente-bg)',
            color: 'var(--state-pendiente-fg)',
            fontSize: '0.875rem',
          }}
        >
          <strong>En este dispositivo, no publicado:</strong> {TEXTOS_PRODUCTOS_STUDIO.avisoSoloDispositivo}
        </div>
      )}

      {/* Autenticación del comerciante */}
      {!token && !ingresando && (
        <div
          style={{
            marginTop: '0.75rem',
            padding: '0.875rem',
            borderRadius: '0.5rem',
            border: '1px solid var(--color-border-default)',
            background: 'var(--color-bg-inset)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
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
            Ingresar o crear cuenta
          </button>
        </div>
      )}

      {ingresando && (
        <div style={{ marginTop: '0.75rem' }}>
          <IngresarCuenta
            motivo="Ingresá para administrar los productos ofrecidos y fotos de tu comercio."
            onListo={() => {
              setIngresando(false);
              void refreshManagedData();
            }}
            onCancelar={() => setIngresando(false)}
          />
        </div>
      )}

      {/* Selección de comercio administrado */}
      {!loadingComercios && managedComercios.length > 0 && activeComercio && (
        <div style={{ marginTop: '0.875rem', maxWidth: '460px' }}>
          <label
            htmlFor="studio-comercio-select"
            style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
          >
            Comercio administrado
          </label>
          <select
            id="studio-comercio-select"
            value={activeComercio.id}
            onChange={(e) => {
              setSelectedComercioId(e.target.value);
              setMode('list');
            }}
            style={inputStyle}
          >
            {managedComercios.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} ({c.nodoKey || 'zona sin dato'}
                {c.subnodoNombre ? ` · ${c.subnodoNombre}` : ''})
              </option>
            ))}
          </select>
        </div>
      )}

      {!loadingComercios && managedComercios.length === 0 && (
        <div
          style={{
            marginTop: '0.875rem',
            padding: '0.875rem',
            borderRadius: '0.5rem',
            border: '1px solid var(--color-border-default)',
            background: 'var(--color-bg-inset)',
            display: 'grid',
            gap: '0.5rem',
          }}
        >
          <p className="vitrina-comercios__nota" style={{ margin: 0 }}>
            Todavía no tenés un comercio verificado o reclamado en esta cuenta. Podés preparar tu
            catálogo en borrador local indicando el nombre y nodo de tu comercio:
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '0.5rem',
            }}
          >
            <div>
              <label
                htmlFor="studio-draft-nombre"
                style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
              >
                Nombre de tu comercio
              </label>
              <input
                id="studio-draft-nombre"
                type="text"
                value={draftComercioNombre}
                onChange={(e) => setDraftComercioNombre(e.target.value)}
                placeholder="Ej. Almacén Don Pedro"
                style={inputStyle}
              />
            </div>
            <div>
              <label
                htmlFor="studio-draft-nodo"
                style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
              >
                Nodo
              </label>
              <select
                id="studio-draft-nodo"
                value={draftNodoKey}
                onChange={(e) => {
                  setDraftNodoKey(e.target.value);
                  setDraftSubnodoId('');
                }}
                style={inputStyle}
              >
                {NODOS_MERCADO_SELECTOR.map((n) => (
                  <option key={n.slug} value={n.slug}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="studio-draft-subnodo"
                style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}
              >
                Subnodo (opcional)
              </label>
              <select
                id="studio-draft-subnodo"
                value={draftSubnodoId}
                onChange={(e) => setDraftSubnodoId(e.target.value)}
                style={inputStyle}
              >
                <option value="">
                  {estadoLugares === 'cargando' ? 'Cargando los lugares…' : 'Sin subnodo específico'}
                </option>
                {subnodosDraft.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombreCorto}
                  </option>
                ))}
              </select>
              {estadoLugares === 'falla' && <FallaLugares onReintentar={reintentar} />}
            </div>
          </div>
        </div>
      )}

      {bannerFeedback && (
        <div
          role={bannerFeedback.type === 'error' ? 'alert' : 'status'}
          style={{
            marginTop: '0.75rem',
            padding: '0.75rem',
            borderRadius: '0.5rem',
            border:
              bannerFeedback.type === 'error'
                ? '1px solid var(--state-rechazado-border)'
                : '1px solid var(--state-verificado-border)',
            color:
              bannerFeedback.type === 'error'
                ? 'var(--state-rechazado-fg)'
                : 'var(--state-verificado-fg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
            {bannerFeedback.type === 'error' ? (
              <AlertTriangle size={16} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={16} aria-hidden="true" />
            )}
            <span>{bannerFeedback.text}</span>
          </span>
          <button
            type="button"
            className="vitrina-comercios__boton"
            onClick={() => setBannerFeedback(null)}
          >
            Cerrar
          </button>
        </div>
      )}

      {/* MODO LISTA */}
      {mode === 'list' && activeComercio && (
        <div style={{ marginTop: '1rem', display: 'grid', gap: '0.875rem' }}>
          {/* Métricas de inventario */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '0.625rem',
            }}
          >
            <div
              style={{
                padding: '0.75rem',
                borderRadius: '0.5rem',
                border: '1px solid var(--color-border-default)',
                background: 'var(--color-bg-inset)',
              }}
            >
              <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                En este dispositivo
              </span>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{metrics.enDispositivo}</div>
            </div>
            <div
              style={{
                padding: '0.75rem',
                borderRadius: '0.5rem',
                border: '1px solid var(--color-border-default)',
                background: 'var(--color-bg-inset)',
              }}
            >
              <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                Publicados en servidor
              </span>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{metrics.publicados}</div>
            </div>
            <div
              style={{
                padding: '0.75rem',
                borderRadius: '0.5rem',
                border: '1px solid var(--color-border-default)',
                background: 'var(--color-bg-inset)',
              }}
            >
              <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                Alerta de stock
              </span>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{metrics.alertaStock}</div>
            </div>
            <div
              style={{
                padding: '0.75rem',
                borderRadius: '0.5rem',
                border: '1px solid var(--color-border-default)',
                background: 'var(--color-bg-inset)',
              }}
            >
              <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                Con variantes
              </span>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{metrics.conVariantes}</div>
            </div>
          </div>

          {/* Buscador y filtros */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.5rem',
              alignItems: 'center',
            }}
          >
            <div style={{ position: 'relative', flex: '1 1 240px' }}>
              <label htmlFor="studio-busqueda" className="vitrina-comercios__solo-lectores">
                Buscar producto por nombre, SKU, marca o lote
              </label>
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
                id="studio-busqueda"
                ref={busquedaRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, SKU, marca o lote…"
                style={{ ...inputStyle, paddingLeft: '2.25rem' }}
              />
            </div>

            <p className="sr-only" role="status" aria-live="polite">
              {resultadoAnunciado}
            </p>

            <div
              role="group"
              aria-label="Filtrar productos por disponibilidad"
              style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}
            >
              {(
                [
                  { id: 'todos', label: 'Todos' },
                  { id: 'disponible', label: 'Disponibles' },
                  { id: 'bajo_stock', label: 'Últimas unidades' },
                  { id: 'sin_stock', label: 'Sin stock' },
                  { id: 'a_pedido', label: 'A pedido' },
                  { id: 'inactivos', label: 'Borrador / Pausado' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className="vitrina-comercios__boton"
                  aria-pressed={filterKey === f.id}
                  onClick={() => setFilterKey(f.id)}
                  style={{
                    borderColor:
                      filterKey === f.id
                        ? 'var(--color-border-accent)'
                        : 'var(--color-border-strong)',
                    fontWeight: filterKey === f.id ? 600 : 400,
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {loadingProducts && (
            <p role="status" className="vitrina-comercios__nota">
              Cargando inventario del comercio…
            </p>
          )}

          {!loadingProducts && filteredProducts.length === 0 && (
            <div
              style={{
                padding: '1.25rem',
                borderRadius: '0.5rem',
                border: '1px solid var(--color-border-default)',
                background: 'var(--color-bg-inset)',
                display: 'grid',
                gap: '0.625rem',
                justifyItems: 'start',
              }}
            >
              <Package size={24} aria-hidden="true" />
              <p className="vitrina-comercios__nota" style={{ margin: 0 }}>
                {comercioProducts.length === 0
                  ? 'Todavía no cargaste productos ofrecidos para este comercio.'
                  : 'Ningún producto coincide con ese filtro.'}
              </p>
              {comercioProducts.length === 0 && (
                <button
                  type="button"
                  className="vitrina-comercios__boton"
                  onClick={openNewProductEditor}
                >
                  Cargar primer producto
                </button>
              )}
            </div>
          )}

          {!loadingProducts && filteredProducts.length > 0 && (
            <ul
              className="vitrina-comercios__lista"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                gap: '0.875rem',
              }}
            >
              {filteredProducts.map((prod) => {
                const fotoPrincipal =
                  prod.fotos.find((f) => f.esPrincipal) ?? prod.fotos[0];
                const hasPromo =
                  prod.precioPromocionalArs !== null &&
                  prod.precioOpcionalArs !== null &&
                  prod.precioPromocionalArs < prod.precioOpcionalArs;

                return (
                  <li
                    key={prod.id}
                    className="vitrina-comercios__ficha"
                    style={{ display: 'grid', gap: '0.625rem' }}
                  >
                    {fotoPrincipal ? (
                      <img
                        src={fotoPrincipal.url}
                        alt={fotoPrincipal.alt || prod.nombre}
                        style={{
                          width: '100%',
                          height: '160px',
                          objectFit: 'cover',
                          borderRadius: '0.375rem',
                          border: '1px solid var(--color-border-default)',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          height: '120px',
                          borderRadius: '0.375rem',
                          border: '1px solid var(--color-border-default)',
                          background: 'var(--color-bg-inset)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.5rem',
                          color: 'var(--color-text-muted)',
                          fontSize: '0.875rem',
                        }}
                      >
                        <Package size={18} aria-hidden="true" />
                        <span>Sin fotografía cargada</span>
                      </div>
                    )}

                    <div>
                      <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.05rem' }}>
                        {prod.nombre}
                      </h3>
                      <p className="vitrina-comercios__meta" style={{ margin: 0 }}>
                        {prod.categoria} · {getUnidadLabel(prod.unidadVenta)}
                        {prod.sku ? ` · SKU ${prod.sku}` : ''}
                      </p>
                    </div>

                    <p className="vitrina-comercios__etiquetas" style={{ margin: 0 }}>
                      <span className="vitrina-comercios__etiqueta">
                        {getEstadoPublicacionVisible(prod)}
                      </span>
                      <span className="vitrina-comercios__etiqueta">
                        {getDisponibilidadLabel(prod.disponibilidadEstado)}
                      </span>
                      <span className="vitrina-comercios__etiqueta">
                        {getCondicionLabel(prod.condicion)}
                      </span>
                    </p>

                    <div style={{ fontSize: '0.9375rem', fontWeight: 700 }}>
                      {hasPromo ? (
                        <span>
                          {formatPriceArs(prod.precioPromocionalArs)}{' '}
                          <s
                            style={{
                              fontWeight: 400,
                              color: 'var(--color-text-muted)',
                              fontSize: '0.875rem',
                            }}
                          >
                            {formatPriceArs(prod.precioOpcionalArs)}
                          </s>
                        </span>
                      ) : (
                        <span>{formatPriceArs(prod.precioOpcionalArs)}</span>
                      )}
                      {prod.precioNota && (
                        <span
                          style={{
                            display: 'block',
                            fontSize: '0.875rem',
                            fontWeight: 400,
                            color: 'var(--color-text-secondary)',
                          }}
                        >
                          {prod.precioNota}
                        </span>
                      )}
                    </div>

                    {/* Control rápido de stock */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        padding: '0.5rem',
                        borderRadius: '0.375rem',
                        background: 'var(--color-bg-inset)',
                        border: '1px solid var(--color-border-default)',
                      }}
                    >
                      <span style={{ fontSize: '0.875rem' }}>
                        Stock: <strong aria-live="polite" aria-atomic="true">{prod.stockCantidad}</strong>
                      </span>
                      <div style={{ display: 'flex', gap: '0.375rem' }}>
                        <button
                          type="button"
                          className="vitrina-comercios__boton"
                          aria-label={`Restar 1 unidad de stock a ${prod.nombre}`}
                          onClick={() => void handleAdjustStock(prod, -1)}
                          disabled={prod.stockCantidad <= 0}
                        >
                          <Minus size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="vitrina-comercios__boton"
                          aria-label={`Sumar 1 unidad de stock a ${prod.nombre}`}
                          onClick={() => void handleAdjustStock(prod, 1)}
                        >
                          <Plus size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <p className="vitrina-comercios__nota" style={{ margin: 0 }}>
                      <Truck
                        size={14}
                        aria-hidden="true"
                        style={{ verticalAlign: 'text-bottom', marginRight: '0.25rem' }}
                      />
                      {prod.retiroEnLocal ? 'Retiro en local' : ''}
                      {prod.retiroEnLocal && prod.envioBarrial ? ' · ' : ''}
                      {prod.envioBarrial ? 'Envío barrial' : ''}
                      {prod.demoraEntrega ? ` · ${prod.demoraEntrega}` : ''}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                      <button
                        type="button"
                        className="vitrina-comercios__boton"
                        onClick={() => openEditProductEditor(prod)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
                      >
                        <Edit3 size={14} aria-hidden="true" />
                        <span>Editar</span>
                      </button>
                      {serverCatalogAvailable && prod.syncMode === 'api' && (
                        <button
                          type="button"
                          className="vitrina-comercios__boton"
                          onClick={() => void handleTogglePub(prod)}
                        >
                          {prod.estadoPublicacion === 'publicado' ? 'Pausar' : 'Publicar'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="vitrina-comercios__boton"
                        onClick={() =>
                          setConfirmDeleteId(confirmDeleteId === prod.id ? null : prod.id)
                        }
                        id={`eliminar-${prod.id}`}
                        aria-label={`Eliminar ${prod.nombre}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>

                    {confirmDeleteId === prod.id && (
                      <div
                        role="group"
                        aria-label={`Confirmar eliminación de ${prod.nombre}`}
                        style={{
                          padding: '0.5rem',
                          borderRadius: '0.375rem',
                          border: '1px solid var(--state-rechazado-border)',
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                          fontSize: '0.875rem',
                        }}
                      >
                        <span>¿Eliminar este producto?</span>
                        <div style={{ display: 'flex', gap: '0.375rem' }}>
                          <button
                            type="button"
                            id={`confirmar-eliminar-${prod.id}`}
                            className="vitrina-comercios__boton"
                            onClick={() => void handleConfirmDelete(prod)}
                          >
                            Sí, eliminar
                          </button>
                          <button
                            type="button"
                            className="vitrina-comercios__boton"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* MODO EDITOR COMPLETO (4 BLOQUES + FOTOS DESDE DISPOSITIVO) */}
      {mode === 'editor' && (
        <form
          onSubmit={(e) => void handleSubmitForm(e)}
          style={{ marginTop: '1rem', display: 'grid', gap: '1rem' }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <h3 style={{ margin: 0 }}>
              {form.id ? 'Editar producto ofrecido' : 'Nuevo producto ofrecido'}
            </h3>
            <button
              type="button"
              className="vitrina-comercios__boton"
              onClick={() => setMode('list')}
            >
              Volver al inventario
            </button>
          </div>

          {/* BLOQUE 1: FOTOGRAFÍAS SOLO DESDE GALERÍA O CÁMARA */}
          <fieldset
            style={{
              padding: '0.875rem',
              borderRadius: '0.5rem',
              border: '1px solid var(--color-border-default)',
              display: 'grid',
              gap: '0.625rem',
            }}
          >
            <legend style={{ fontWeight: 700, padding: '0 0.375rem', fontSize: '0.9375rem' }}>
              Fotografías del producto (solo galería o cámara del dispositivo, hasta 5)
            </legend>

            <input
              ref={galleryInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => void handleUploadFiles(e.target.files)}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: 'none' }}
              onChange={(e) => void handleUploadFiles(e.target.files)}
            />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                type="button"
                className="vitrina-comercios__boton"
                disabled={uploadingPhoto || form.fotos.length >= 5}
                onClick={() => galleryInputRef.current?.click()}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
              >
                <ImagePlus size={16} aria-hidden="true" />
                <span>{uploadingPhoto ? 'Procesando…' : 'Elegir de galería'}</span>
              </button>
              <button
                type="button"
                className="vitrina-comercios__boton"
                disabled={uploadingPhoto || form.fotos.length >= 5}
                onClick={() => cameraInputRef.current?.click()}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
              >
                <Camera size={16} aria-hidden="true" />
                <span>Tomar con cámara</span>
              </button>
            </div>

            {photoFeedback && (
              <p role="status" className="vitrina-comercios__nota" style={{ margin: 0 }}>
                {photoFeedback}
              </p>
            )}

            {mainPreviewPhoto && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                {form.fotos.map((foto, idx) => (
                  <div
                    key={foto.id}
                    style={{
                      width: '150px',
                      padding: '0.375rem',
                      borderRadius: '0.375rem',
                      border: foto.esPrincipal
                        ? '2px solid var(--color-border-accent)'
                        : '1px solid var(--color-border-default)',
                      background: 'var(--color-bg-inset)',
                      display: 'grid',
                      gap: '0.375rem',
                    }}
                  >
                    {foto.storageMode !== 'server' && (
                      <span style={{ fontSize: '0.875rem', color: 'var(--state-pendiente-fg)' }}>
                        Solo en dispositivo
                      </span>
                    )}
                    <img
                      src={foto.url}
                      alt={foto.alt || form.nombre || 'Vista previa'}
                      style={{
                        width: '100%',
                        height: '96px',
                        objectFit: 'cover',
                        borderRadius: '0.25rem',
                      }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.25rem' }}>
                      <button
                        type="button"
                        className="vitrina-comercios__boton"
                        aria-label={`Mover foto ${idx + 1} de ${form.fotos.length} a la izquierda`}
                        disabled={idx === 0}
                        onClick={() => handleMovePhoto(idx, -1)}
                      >
                        <ChevronLeft size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="vitrina-comercios__boton"
                        aria-label={`Marcar foto ${idx + 1} de ${form.fotos.length} como principal`}
                        aria-pressed={foto.esPrincipal}
                        onClick={() => handleSetMainPhoto(foto.id)}
                      >
                        <Star size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="vitrina-comercios__boton"
                        aria-label={`Mover foto ${idx + 1} de ${form.fotos.length} a la derecha`}
                        disabled={idx === form.fotos.length - 1}
                        onClick={() => handleMovePhoto(idx, 1)}
                      >
                        <ChevronRight size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="vitrina-comercios__boton"
                        aria-label={`Quitar foto ${idx + 1} de ${form.fotos.length}`}
                        onClick={() => void handleRemovePhoto(foto)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </fieldset>

          {/* BLOQUE 2: IDENTIDAD, ESTADO, MARCA, ORIGEN LOCAL Y SKU */}
          <fieldset
            style={{
              padding: '0.875rem',
              borderRadius: '0.5rem',
              border: '1px solid var(--color-border-default)',
              display: 'grid',
              gap: '0.625rem',
            }}
          >
            <legend style={{ fontWeight: 700, padding: '0 0.375rem', fontSize: '0.9375rem' }}>
              Identidad, condición, marca, origen local y código SKU
            </legend>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '0.625rem',
              }}
            >
              <div>
                <label htmlFor="prod-nombre" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Nombre del producto *
                </label>
                <input
                  id="prod-nombre"
                  type="text"
                  required
                  value={form.nombre}
                  onChange={(e) => setForm((p) => ({ ...p, nombre: e.target.value }))}
                  placeholder="Ej. Dulce de membrillo artesanal x 500 g"
                  style={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="prod-cat" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Categoría del marketplace
                </label>
                <select
                  id="prod-cat"
                  value={form.categoria}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, categoria: e.target.value as MarketplaceRubro }))
                  }
                  style={inputStyle}
                >
                  {MARKETPLACE_RUBROS_15.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prod-cond" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Estado / Condición
                </label>
                <select
                  id="prod-cond"
                  value={form.condicion}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, condicion: e.target.value as ProductCondicion }))
                  }
                  style={inputStyle}
                >
                  {PRODUCT_CONDICIONES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prod-marca" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Marca / Elaborador
                </label>
                <input
                  id="prod-marca"
                  type="text"
                  value={form.marca}
                  onChange={(e) => setForm((p) => ({ ...p, marca: e.target.value }))}
                  placeholder="Ej. Cooperativa del Valle"
                  style={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="prod-origen" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Origen local / Procedencia
                </label>
                <input
                  id="prod-origen"
                  type="text"
                  value={form.origenLocal}
                  onChange={(e) => setForm((p) => ({ ...p, origenLocal: e.target.value }))}
                  placeholder="Ej. Rodeo, Valle de Iglesia"
                  style={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="prod-sku" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Código interno / SKU
                </label>
                <input
                  id="prod-sku"
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                  placeholder="Ej. MEM-500-IGL"
                  style={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="prod-pub" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Estado de publicación
                </label>
                <select
                  id="prod-pub"
                  value={form.estadoPublicacion}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      estadoPublicacion: e.target.value as ProductEstadoPublicacion,
                    }))
                  }
                  style={inputStyle}
                >
                  {PRODUCT_ESTADOS_PUBLICACION.map((st) => {
                    const blocked = !serverCatalogAvailable && (st.id === 'publicado' || st.id === 'pausado');
                    return (
                      <option key={st.id} value={st.id} disabled={blocked}>
                        {blocked ? `${st.label} (requiere servidor conectado)` : st.label}
                      </option>
                    );
                  })}
                </select>
              </div>

              {activosDisponibles.length > 0 && (
                <div>
                  <label htmlFor="prod-activo" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                    Vincular a activo territorial (opcional)
                  </label>
                  <select
                    id="prod-activo"
                    value={form.activoId}
                    onChange={(e) => setForm((p) => ({ ...p, activoId: e.target.value }))}
                    style={inputStyle}
                  >
                    <option value="">Sin vínculo específico</option>
                    {activosDisponibles.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.titulo} ({a.nodo_key})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="prod-desc" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                Descripción general
              </label>
              <textarea
                id="prod-desc"
                rows={3}
                value={form.descripcion}
                onChange={(e) => setForm((p) => ({ ...p, descripcion: e.target.value }))}
                placeholder="Contá detalles útiles para el vecino sin incluir teléfonos ni correos."
                className="vitrina-comercios__mensaje"
              />
            </div>
          </fieldset>

          {/* BLOQUE 3: PRECIO OPCIONAL, STOCK, UNIDAD DE VENTA, MEDIDAS Y VARIANTES */}
          <fieldset
            style={{
              padding: '0.875rem',
              borderRadius: '0.5rem',
              border: '1px solid var(--color-border-default)',
              display: 'grid',
              gap: '0.625rem',
            }}
          >
            <legend style={{ fontWeight: 700, padding: '0 0.375rem', fontSize: '0.9375rem' }}>
              Precio opcional (sin comparador), cantidad disponible, unidad, medidas y variantes
            </legend>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '0.625rem',
              }}
            >
              <div>
                <label htmlFor="prod-precio" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Precio ARS (opcional)
                </label>
                <input
                  id="prod-precio"
                  type="text"
                  inputMode="decimal"
                  value={form.precioTexto}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, precioTexto: e.target.value }));
                    setPrecioSinCargo(false);
                    setPrecioConfirmado(false);
                  }}
                  placeholder="Dejar vacío para consultar. Ej.: 1500 o 1.500,50"
                  aria-invalid={
                    form.precioTexto.trim() !== '' &&
                    !precioOpcionalDesdeTexto(form.precioTexto, {
                      sinCargo: precioSinCargo,
                      montoConfirmado: precioConfirmado,
                    }).valid
                  }
                  aria-describedby="prod-precio-lectura"
                  style={inputStyle}
                />
                <LecturaPrecio
                  raw={form.precioTexto}
                  id="prod-precio-lectura"
                  sinCargo={precioSinCargo}
                  onSinCargo={setPrecioSinCargo}
                  montoConfirmado={precioConfirmado}
                  onMontoConfirmado={setPrecioConfirmado}
                />
              </div>

              <div>
                <label htmlFor="prod-promo" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Precio promocional ARS (opcional)
                </label>
                <input
                  id="prod-promo"
                  type="text"
                  inputMode="decimal"
                  value={form.precioPromoTexto}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, precioPromoTexto: e.target.value }));
                    setPromoSinCargo(false);
                    setPromoConfirmado(false);
                  }}
                  placeholder="Opcional. Ej.: 1500 o 1.500,50"
                  aria-invalid={
                    form.precioPromoTexto.trim() !== '' &&
                    !precioOpcionalDesdeTexto(form.precioPromoTexto, {
                      sinCargo: promoSinCargo,
                      montoConfirmado: promoConfirmado,
                    }).valid
                  }
                  aria-describedby="prod-promo-lectura"
                  style={inputStyle}
                />
                <LecturaPrecio
                  raw={form.precioPromoTexto}
                  id="prod-promo-lectura"
                  sinCargo={promoSinCargo}
                  onSinCargo={setPromoSinCargo}
                  montoConfirmado={promoConfirmado}
                  onMontoConfirmado={setPromoConfirmado}
                />
              </div>

              <div>
                <label htmlFor="prod-precio-nota" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Aclaración de precio
                </label>
                <input
                  id="prod-precio-nota"
                  type="text"
                  value={form.precioNota}
                  onChange={(e) => setForm((p) => ({ ...p, precioNota: e.target.value }))}
                  placeholder="Ej. Efectivo / Cuenta DNI / por caja"
                  style={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="prod-unidad" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Unidad de venta
                </label>
                <select
                  id="prod-unidad"
                  value={form.unidadVenta}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, unidadVenta: e.target.value as ProductUnidadVenta }))
                  }
                  style={inputStyle}
                >
                  {PRODUCT_UNIDADES_VENTA.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prod-stock" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Cantidad disponible (stock)
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  min={0}
                  value={form.stockCantidad}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      stockCantidad: Math.max(0, Math.floor(Number(e.target.value || 0))),
                    }))
                  }
                  style={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="prod-umbral" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Aviso últimas unidades
                </label>
                <input
                  id="prod-umbral"
                  type="number"
                  min={0}
                  value={form.stockUmbralBajo}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      stockUmbralBajo: Math.max(0, Math.floor(Number(e.target.value || 0))),
                    }))
                  }
                  style={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="prod-disp" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Disponibilidad visible
                </label>
                <select
                  id="prod-disp"
                  value={form.disponibilidadEstado}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      disponibilidadEstado: e.target.value as ProductDisponibilidadEstado,
                    }))
                  }
                  style={inputStyle}
                >
                  {PRODUCT_DISPONIBILIDAD_ESTADOS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prod-peso" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Peso o volumen neto
                </label>
                <input
                  id="prod-peso"
                  type="text"
                  value={form.pesoVolumenTexto}
                  onChange={(e) => setForm((p) => ({ ...p, pesoVolumenTexto: e.target.value }))}
                  placeholder="Ej. 500 g / 1,5 L"
                  style={inputStyle}
                />
              </div>

              <div>
                <label htmlFor="prod-dims" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Medidas / Dimensiones
                </label>
                <input
                  id="prod-dims"
                  type="text"
                  value={form.dimensionesTexto}
                  onChange={(e) => setForm((p) => ({ ...p, dimensionesTexto: e.target.value }))}
                  placeholder="Ej. 20 x 15 x 8 cm"
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Variantes */}
            <div
              style={{
                padding: '0.75rem',
                borderRadius: '0.375rem',
                background: 'var(--color-bg-inset)',
                border: '1px solid var(--color-border-default)',
                display: 'grid',
                gap: '0.5rem',
              }}
            >
              <strong style={{ fontSize: '0.875rem' }}>
                Variantes opcionales (talle, sabor, presentación — máximo 12)
              </strong>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap: '0.5rem',
                }}
              >
                <div>
                  <label htmlFor="var-etiqueta" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                    Etiqueta de variante
                  </label>
                <input
                  id="var-etiqueta"
                  type="text"
                  value={varEtiqueta}
                  onChange={(e) => setVarEtiqueta(e.target.value)}
                  placeholder="Ej. Talle M / Envase 1L"
                  style={inputStyle}
                />
                </div>
                <div>
                  <label htmlFor="var-sku" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                    SKU de variante
                  </label>
                <input
                  id="var-sku"
                  type="text"
                  value={varSku}
                  onChange={(e) => setVarSku(e.target.value)}
                  placeholder="SKU variante (opcional)"
                  style={inputStyle}
                />
                </div>
                <div>
                  <label htmlFor="var-precio" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                    Precio opcional de variante
                  </label>
                <input
                  id="var-precio"
                  type="text"
                  value={varPrecioTexto}
                  onChange={(e) => {
                    setVarPrecioTexto(e.target.value);
                    setVarSinCargo(false);
                    setVarMontoConfirmado(false);
                  }}
                  placeholder="1500 o 1.500,50"
                  aria-invalid={
                    varPrecioTexto.trim() !== '' &&
                    !precioOpcionalDesdeTexto(varPrecioTexto, {
                      sinCargo: varSinCargo,
                      montoConfirmado: varMontoConfirmado,
                    }).valid
                  }
                  aria-describedby="var-precio-lectura"
                  style={inputStyle}
                />
                <LecturaPrecio
                  raw={varPrecioTexto}
                  id="var-precio-lectura"
                  sinCargo={varSinCargo}
                  onSinCargo={setVarSinCargo}
                  montoConfirmado={varMontoConfirmado}
                  onMontoConfirmado={setVarMontoConfirmado}
                />
                </div>
                <div>
                  <label htmlFor="var-stock" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                    Stock de variante
                  </label>
                <input
                  id="var-stock"
                  type="number"
                  min={0}
                  value={varStock}
                  onChange={(e) => setVarStock(e.target.value)}
                  placeholder="Stock"
                  style={inputStyle}
                />
                </div>
                <button
                  type="button"
                  className="vitrina-comercios__boton"
                  onClick={handleAddVariant}
                  disabled={!varEtiqueta.trim() || form.variantes.length >= 12}
                >
                  Agregar variante
                </button>
              </div>
              {form.variantes.length > 0 && (
                <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.875rem' }}>
                  {form.variantes.map((v) => (
                    <li key={v.id} style={{ marginBottom: '0.25rem' }}>
                      <strong>{v.etiqueta}</strong>
                      {v.sku ? ` (${v.sku})` : ''} · Stock: {v.stockCantidad} ·{' '}
                      {formatPriceArs(v.precioOpcionalArs)}{' '}
                      <button
                        type="button"
                        className="vitrina-comercios__boton"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            variantes: p.variantes.filter((x) => x.id !== v.id),
                          }))
                        }
                      >
                        Quitar
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </fieldset>

          {/* BLOQUE 4: ENTREGA BARRIAL, RETIRO Y DEMORA */}
          <fieldset
            style={{
              padding: '0.875rem',
              borderRadius: '0.5rem',
              border: '1px solid var(--color-border-default)',
              display: 'grid',
              gap: '0.625rem',
            }}
          >
            <legend style={{ fontWeight: 700, padding: '0 0.375rem', fontSize: '0.9375rem' }}>
              Entrega: retiro en local, envío barrial y demora
            </legend>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                <input
                  type="checkbox"
                  checked={form.retiroEnLocal}
                  onChange={(e) => setForm((p) => ({ ...p, retiroEnLocal: e.target.checked }))}
                  style={{ width: '20px', height: '20px' }}
                />
                <span>Retiro en local</span>
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                <input
                  type="checkbox"
                  checked={form.envioBarrial}
                  onChange={(e) => setForm((p) => ({ ...p, envioBarrial: e.target.checked }))}
                  style={{ width: '20px', height: '20px' }}
                />
                <span>Envío barrial / reparto en el nodo</span>
              </label>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '0.625rem',
              }}
            >
              <div>
                <label htmlFor="prod-costo-envio" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Costo de envío ARS (opcional)
                </label>
                <input
                  id="prod-costo-envio"
                  type="text"
                  inputMode="decimal"
                  value={form.costoEnvioTexto}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, costoEnvioTexto: e.target.value }));
                    setEnvioSinCargo(false);
                    setEnvioConfirmado(false);
                  }}
                  placeholder="Vacío si se conviene. Ej.: 1500 o 1.500,50"
                  aria-invalid={
                    form.costoEnvioTexto.trim() !== '' &&
                    !precioOpcionalDesdeTexto(form.costoEnvioTexto, {
                      sinCargo: envioSinCargo,
                      montoConfirmado: envioConfirmado,
                    }).valid
                  }
                  aria-describedby="prod-costo-envio-lectura"
                  style={inputStyle}
                />
                <LecturaPrecio
                  raw={form.costoEnvioTexto}
                  id="prod-costo-envio-lectura"
                  sinCargo={envioSinCargo}
                  onSinCargo={setEnvioSinCargo}
                  montoConfirmado={envioConfirmado}
                  onMontoConfirmado={setEnvioConfirmado}
                />
              </div>
              <div>
                <label htmlFor="prod-demora" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Demora estimada de entrega
                </label>
                <input
                  id="prod-demora"
                  type="text"
                  value={form.demoraEntrega}
                  onChange={(e) => setForm((p) => ({ ...p, demoraEntrega: e.target.value }))}
                  placeholder="Ej. En el día / 24 a 48 h"
                  style={inputStyle}
                />
              </div>
              <div>
                <label htmlFor="prod-zona-entrega" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Barrios o zonas de cobertura
                </label>
                <input
                  id="prod-zona-entrega"
                  type="text"
                  value={form.zonaEntregaDetalle}
                  onChange={(e) => setForm((p) => ({ ...p, zonaEntregaDetalle: e.target.value }))}
                  placeholder="Ej. Centro, Desamparados y alrededores"
                  style={inputStyle}
                />
              </div>
            </div>
          </fieldset>

          {/* BLOQUE 5: ESPECIFICACIONES CLAVE, LOTE Y TEMPORADA */}
          <fieldset
            style={{
              padding: '0.875rem',
              borderRadius: '0.5rem',
              border: '1px solid var(--color-border-default)',
              display: 'grid',
              gap: '0.625rem',
            }}
          >
            <legend style={{ fontWeight: 700, padding: '0 0.375rem', fontSize: '0.9375rem' }}>
              Especificaciones clave, etiqueta de lote y meses de temporada
            </legend>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
              {SPEC_SUGGESTIONS.map((sug) => (
                <button
                  key={sug.clave}
                  type="button"
                  className="vitrina-comercios__boton"
                  onClick={() => {
                    setSpecClave(sug.clave);
                    setSpecValor(sug.ejemplo);
                  }}
                >
                  + {sug.clave}
                </button>
              ))}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '0.5rem',
              }}
            >
              <div>
                <label htmlFor="spec-clave" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Nombre de especificación
                </label>
              <input
                id="spec-clave"
                type="text"
                value={specClave}
                onChange={(e) => setSpecClave(e.target.value)}
                placeholder="Característica (ej. Conservación)"
                style={inputStyle}
              />
              </div>
              <div>
                <label htmlFor="spec-valor" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                  Detalle de especificación
                </label>
              <input
                id="spec-valor"
                type="text"
                value={specValor}
                onChange={(e) => setSpecValor(e.target.value)}
                placeholder="Detalle (ej. Heladera hasta 10 días)"
                style={inputStyle}
              />
              </div>
              <button
                type="button"
                className="vitrina-comercios__boton"
                onClick={handleAddSpec}
                disabled={!specClave.trim() || !specValor.trim() || form.especificaciones.length >= 12}
              >
                Agregar característica
              </button>
            </div>

            {form.especificaciones.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.875rem' }}>
                {form.especificaciones.map((sp, i) => (
                  <li key={sp.clave + '-' + String(i)} style={{ marginBottom: '0.25rem' }}>
                    <strong>{sp.clave}:</strong> {sp.valor}{' '}
                    <button
                      type="button"
                      className="vitrina-comercios__boton"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          especificaciones: p.especificaciones.filter((_, idx) => idx !== i),
                        }))
                      }
                    >
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div>
              <label htmlFor="prod-lote" style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                Etiqueta de temporada, cosecha o lote
              </label>
              <input
                id="prod-lote"
                type="text"
                value={form.loteOTemporada}
                onChange={(e) => setForm((p) => ({ ...p, loteOTemporada: e.target.value }))}
                placeholder="Ej. Cosecha marzo 2026 / Lote artesanal #14"
                style={inputStyle}
              />
            </div>

            <div>
              <span
                id="meses-disponibilidad-titulo"
                style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.375rem' }}
              >
                Meses habituales de disponibilidad
              </span>
              <div
                role="group"
                aria-labelledby="meses-disponibilidad-titulo"
                style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}
              >
                {MESES_CORTOS_AR.map((mes, idx) => {
                  const monthNum = idx + 1;
                  const active = form.temporadaMeses.includes(monthNum);
                  return (
                    <button
                      key={mes}
                      type="button"
                      className="vitrina-comercios__boton"
                      aria-pressed={active}
                      onClick={() => handleToggleMonth(monthNum)}
                      style={{
                        borderColor: active
                          ? 'var(--color-border-accent)'
                          : 'var(--color-border-strong)',
                        fontWeight: active ? 700 : 400,
                      }}
                    >
                      {mes}
                    </button>
                  );
                })}
              </div>
            </div>
          </fieldset>

          {formError && (
            <p
              ref={errorRef}
              tabIndex={-1}
              role="alert"
              style={{
                margin: 0,
                padding: '0.75rem',
                borderRadius: '0.5rem',
                border: '1px solid var(--state-rechazado-border)',
                color: 'var(--state-rechazado-fg)',
                fontSize: '0.875rem',
              }}
            >
              {formError}
            </p>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button
              type="submit"
              className="vitrina-comercios__boton"
              disabled={savingProduct}
              style={{ borderColor: 'var(--color-border-accent)', fontWeight: 700 }}
            >
              {savingProduct
                ? 'Guardando producto…'
                : form.id
                  ? 'Guardar cambios del producto'
                  : 'Guardar producto ofrecido'}
            </button>
            <button
              type="button"
              className="vitrina-comercios__boton"
              onClick={() => setMode('list')}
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
