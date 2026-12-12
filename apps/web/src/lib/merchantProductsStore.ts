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

const STORAGE_PRODUCTS_KEY = 'delocalsoy_merchant_products_v1';

export interface LoadMerchantProductsResult {
  items: MerchantProductDoc[];
  syncMode: 'api' | 'local_device';
  serverCatalogAvailable: boolean;
}

function readLocalProducts(): MerchantProductDoc[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_PRODUCTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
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
  } catch {
    return [];
  }
}

function writeLocalProducts(items: MerchantProductDoc[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(items.slice(0, 150)));
  } catch {
    // Almacenamiento bloqueado o lleno: se conserva solo en memoria de sesión
  }
}

export async function loadMerchantProducts(
  token: string | null
): Promise<LoadMerchantProductsResult> {
  const local = readLocalProducts();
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
        writeLocalProducts(items);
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

  const now = Date.now();
  const existing = draft.id
    ? readLocalProducts().find((p) => p.id === draft.id)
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

  const all = [record, ...readLocalProducts().filter((p) => p.id !== record.id)].sort(
    (a, b) => b.updatedAtMs - a.updatedAtMs
  );
  writeLocalProducts(all);

  return {
    ok: true,
    item: record,
    serverCatalogAvailable: serverAvailable,
    mensaje:
      record.syncMode === 'api'
        ? 'Producto guardado y sincronizado en el catálogo del servidor.'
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
    items: readLocalProducts(),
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
    items: readLocalProducts(),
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
  const next = readLocalProducts().filter((p) => p.id !== productId);
  writeLocalProducts(next);
  return next;
}
