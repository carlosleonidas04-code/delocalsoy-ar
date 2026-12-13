/**
 * Almacén de Productos Ofrecidos del Comerciante — DELocalSoy.AR.
 *
 * Honestidad R15 estricta:
 * - Si el servidor responde 200 en /api/merchant-products, el producto queda
 *   sincronizado en el servidor (`syncMode: 'api'`).
 * - Si no hay sesión o la ruta no está montada (404 / 501 / red), el registro
 *   queda estrictamente como `syncMode: 'local_device'` y NUNCA se conserva ni
 *   se muestra como `publicado` (`estadoPublicacion` se fuerza a `'borrador'`).
 */

import {
  deriveAvailabilityFromStock,
  validateMerchantProductInput,
  type MerchantProductDoc,
  type ProductEstadoPublicacion,
} from './marketplaceCatalog';

const STORAGE_PRODUCTS_KEY_LEGACY = 'delocalsoy_merchant_products_v1';
const STORAGE_PRODUCTS_PREFIX = 'delocalsoy_merchant_products_v2';
/** Tope explícito por dispositivo: se avisa, nunca se recorta en silencio (H9). */
export const MAX_PRODUCTOS_LOCALES = 150;

export interface LoadMerchantProductsResult {
  items: MerchantProductDoc[];
  syncMode: 'api' | 'local_device';
  serverCatalogAvailable: boolean;
}

/**
 * Identifica la cuenta para separar los borradores del dispositivo. Usa solo el
 * identificador público del token (claim `sub`); el token mismo nunca se guarda
 * (ADR-027). Sin sesión, los borradores van al espacio «anónimo» del dispositivo.
 */
export function scopeDeCuenta(token: string | null): string {
  if (!token) return 'anon';
  try {
    const payload = token.split('.')[1];
    if (!payload) return 'anon';
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='))) as {
      sub?: unknown;
      id?: unknown;
    };
    const id = String(json.sub ?? json.id ?? '').replace(/[^A-Za-z0-9_-]/g, '');
    return id !== '' ? `u-${id}` : 'anon';
  } catch {
    return 'anon';
  }
}

function claveLocal(scope: string): string {
  return `${STORAGE_PRODUCTS_PREFIX}:${scope}`;
}

function normalizarLocales(parsed: unknown): MerchantProductDoc[] {
  if (!Array.isArray(parsed)) return [];
  // R15: ningún registro guardado localmente puede aparecer como publicado al servidor
  return (parsed as MerchantProductDoc[]).map((item) =>
    item.syncMode !== 'api'
      ? {
          ...item,
          syncMode: 'local_device',
          estadoPublicacion:
            item.estadoPublicacion === 'publicado' ? 'borrador' : item.estadoPublicacion,
        }
      : item
  );
}

function readLocalProducts(scope: string): MerchantProductDoc[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(claveLocal(scope));
    if (raw) return normalizarLocales(JSON.parse(raw));
    // Borradores anteriores a la separación por cuenta: solo se ofrecen en el
    // espacio anónimo, nunca a una cuenta con sesión.
    if (scope === 'anon') {
      const legacy = window.localStorage.getItem(STORAGE_PRODUCTS_KEY_LEGACY);
      if (legacy) return normalizarLocales(JSON.parse(legacy));
    }
    return [];
  } catch {
    return [];
  }
}

/** Devuelve false si el navegador no pudo guardar (bloqueado o lleno). */
function writeLocalProducts(scope: string, items: MerchantProductDoc[]): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(claveLocal(scope), JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export async function loadMerchantProducts(
  token: string | null
): Promise<LoadMerchantProductsResult> {
  const scope = scopeDeCuenta(token);
  const local = readLocalProducts(scope);
  if (!token) {
    return { items: local, syncMode: 'local_device', serverCatalogAvailable: false };
  }
  try {
    const res = await fetch('/api/merchant-products', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const json = (await res.json().catch(() => null)) as { data?: unknown } | null;
      if (json && Array.isArray(json.data)) {
        const items = (json.data as MerchantProductDoc[]).map((item) => ({
          ...item,
          syncMode: 'api' as const,
        }));
        writeLocalProducts(scope, items);
        return { items, syncMode: 'api', serverCatalogAvailable: true };
      }
    }
  } catch {
    // Fallback declarado al almacenamiento del dispositivo
  }
  return { items: local, syncMode: 'local_device', serverCatalogAvailable: false };
}

export async function saveMerchantProduct(
  draft: Omit<MerchantProductDoc, 'id' | 'syncMode' | 'createdAtMs' | 'updatedAtMs'> & {
    id?: string;
  },
  token: string | null
): Promise<{
  ok: boolean;
  mensaje: string;
  item?: MerchantProductDoc;
  serverCatalogAvailable: boolean;
}> {
  const validationError = validateMerchantProductInput({
    nombre: draft.nombre,
    precioOpcionalArs: draft.precioOpcionalArs,
    precioPromocionalArs: draft.precioPromocionalArs,
    retiroEnLocal: draft.retiroEnLocal,
    envioBarrial: draft.envioBarrial,
    descripcion: draft.descripcion,
    sku: draft.sku,
    marca: draft.marca,
    origenLocal: draft.origenLocal,
    precioNota: draft.precioNota,
    loteOTemporada: draft.loteOTemporada,
  });
  if (validationError) {
    return { ok: false, mensaje: validationError, serverCatalogAvailable: false };
  }

  const scope = scopeDeCuenta(token);
  const now = Date.now();
  const existing = draft.id
    ? readLocalProducts(scope).find((p) => p.id === draft.id)
    : undefined;
  const stockNum = Math.max(0, Math.floor(Number(draft.stockCantidad || 0)));
  const umbral = Math.max(0, Math.floor(Number(draft.stockUmbralBajo || 0)));
  const disponibilidad = deriveAvailabilityFromStock(
    stockNum,
    umbral,
    draft.disponibilidadEstado
  );

  const record: MerchantProductDoc = {
    ...draft,
    id:
      draft.id ??
      `prod-${now}-${Math.random().toString(36).slice(2, 6)}`,
    nombre: draft.nombre.trim(),
    stockCantidad: stockNum,
    stockUmbralBajo: umbral,
    disponibilidadEstado: disponibilidad,
    syncMode: 'local_device',
    createdAtMs: existing?.createdAtMs ?? now,
    updatedAtMs: now,
  };

  let serverAvailable = false;
  if (token) {
    try {
      const endpoint = draft.id
        ? `/api/merchant-products/${encodeURIComponent(draft.id)}`
        : '/api/merchant-products';
      const method = draft.id ? 'PATCH' : 'POST';
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(record),
      });
      if (res.ok) {
        record.syncMode = 'api';
        serverAvailable = true;
      }
    } catch {
      // Permanece como borrador en dispositivo
    }
  }

  if (record.syncMode !== 'api') {
    // R15: si no impactó en servidor, nunca queda marcado como publicado
    if (record.estadoPublicacion === 'publicado' || record.estadoPublicacion === 'pausado') {
      record.estadoPublicacion = 'borrador';
    }
  }

  const all = [record, ...readLocalProducts(scope).filter((p) => p.id !== record.id)].sort(
    (a, b) => b.updatedAtMs - a.updatedAtMs
  );
  if (all.length > MAX_PRODUCTOS_LOCALES && record.syncMode !== 'api') {
    return {
      ok: false,
      serverCatalogAvailable: false,
      mensaje: `Llegaste al máximo de ${MAX_PRODUCTOS_LOCALES} productos en este dispositivo. Borrá alguno para poder guardar otro.`,
    };
  }
  const guardado = writeLocalProducts(scope, all);
  if (!guardado && record.syncMode !== 'api') {
    return {
      ok: false,
      serverCatalogAvailable: false,
      mensaje:
        'No se pudo guardar en este dispositivo (el navegador bloqueó o llenó el almacenamiento). El producto no quedó guardado.',
    };
  }

  return {
    ok: true,
    item: record,
    serverCatalogAvailable: serverAvailable,
    mensaje:
      record.syncMode === 'api'
        ? !guardado
          ? 'Producto guardado y sincronizado en el servidor. No se pudo copiar en este dispositivo.'
          : 'Producto guardado y sincronizado en el catálogo del servidor.'
        : 'Guardado en este dispositivo, no publicado: el servidor de catálogo todavía no está conectado en esta instancia.',
  };
}

export async function adjustMerchantProductStock(
  product: MerchantProductDoc,
  delta: number,
  token: string | null
): Promise<LoadMerchantProductsResult> {
  const nextStock = Math.max(0, product.stockCantidad + delta);
  const nextDisp = deriveAvailabilityFromStock(
    nextStock,
    product.stockUmbralBajo,
    product.disponibilidadEstado
  );
  const updated: MerchantProductDoc = {
    ...product,
    stockCantidad: nextStock,
    disponibilidadEstado: nextDisp,
    updatedAtMs: Date.now(),
  };
  const saved = await saveMerchantProduct(updated, token);
  return {
    items: readLocalProducts(scopeDeCuenta(token)),
    syncMode: saved.serverCatalogAvailable ? 'api' : 'local_device',
    serverCatalogAvailable: saved.serverCatalogAvailable,
  };
}

export async function toggleMerchantProductPubState(
  product: MerchantProductDoc,
  nextState: ProductEstadoPublicacion,
  token: string | null
): Promise<LoadMerchantProductsResult> {
  const updated: MerchantProductDoc = {
    ...product,
    estadoPublicacion: nextState,
    updatedAtMs: Date.now(),
  };
  const saved = await saveMerchantProduct(updated, token);
  return {
    items: readLocalProducts(scopeDeCuenta(token)),
    syncMode: saved.serverCatalogAvailable ? 'api' : 'local_device',
    serverCatalogAvailable: saved.serverCatalogAvailable,
  };
}

export async function removeMerchantProduct(
  productId: string,
  token: string | null
): Promise<MerchantProductDoc[]> {
  if (token) {
    try {
      await fetch(`/api/merchant-products/${encodeURIComponent(productId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Limpieza local continúa
    }
  }
  const scope = scopeDeCuenta(token);
  const next = readLocalProducts(scope).filter((p) => p.id !== productId);
  writeLocalProducts(scope, next);
  return next;
}
