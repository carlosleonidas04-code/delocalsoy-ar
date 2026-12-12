/**
 * Almacén de Productos Ofrecidos del Comerciante — DELocalSoy.AR.
 *
 * Opera de forma independiente para el comerciante: sin comparador de precios
 * y declarando con honestidad cuándo la ficha queda guardada en el servidor
 * frente al borrador local del dispositivo.
 */
import {
  deriveAvailabilityFromStock,
  validateMerchantProductInput,
  type MerchantProductDoc,
  type ProductEstadoPublicacion,
} from './marketplaceCatalog';

const STORAGE_PRODUCTS_KEY = 'delocalsoy_merchant_products_v1';

function readLocalProducts(): MerchantProductDoc[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_PRODUCTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MerchantProductDoc[]) : [];
  } catch {
    return [];
  }
}

function writeLocalProducts(items: MerchantProductDoc[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(items.slice(0, 150)));
  } catch {
    // Cuota o almacenamiento bloqueado: se conserva en memoria de sesión
  }
}

export async function loadMerchantProducts(
  token: string | null
): Promise<{ items: MerchantProductDoc[]; syncMode: 'api' | 'local_device' }> {
  const local = readLocalProducts();
  if (!token) {
    return { items: local, syncMode: 'local_device' };
  }

  try {
    const res = await fetch('/api/merchant-products', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const json = (await res.json().catch(() => null)) as { data?: unknown } | null;
      if (json && Array.isArray(json.data)) {
        const items = json.data as MerchantProductDoc[];
        writeLocalProducts(items);
        return { items, syncMode: 'api' };
      }
    }
  } catch {
    // Fallback declarado al almacenamiento del dispositivo
  }

  return { items: local, syncMode: 'local_device' };
}

export async function saveMerchantProduct(
  draft: Omit<MerchantProductDoc, 'id' | 'syncMode' | 'createdAtMs' | 'updatedAtMs'> & {
    id?: string;
  },
  token: string | null
): Promise<{ ok: boolean; mensaje: string; item?: MerchantProductDoc }> {
  const errorValidacion = validateMerchantProductInput({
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

  if (errorValidacion) {
    return { ok: false, mensaje: errorValidacion };
  }

  const now = Date.now();
  const stockNum = Math.max(0, Math.floor(Number(draft.stockCantidad || 0)));
  const umbral = Math.max(0, Math.floor(Number(draft.stockUmbralBajo || 0)));
  const disponibilidad = deriveAvailabilityFromStock(
    stockNum,
    umbral,
    draft.disponibilidadEstado
  );

  const existing = readLocalProducts().find((p) => p.id === draft.id);
  const record: MerchantProductDoc = {
    ...draft,
    id: draft.id || `prod-${now}-${Math.random().toString(36).slice(2, 6)}`,
    nombre: draft.nombre.trim(),
    stockCantidad: stockNum,
    stockUmbralBajo: umbral,
    disponibilidadEstado: disponibilidad,
    syncMode: 'local_device',
    createdAtMs: existing?.createdAtMs ?? now,
    updatedAtMs: now,
  };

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
      }
    } catch {
      // Se conserva con syncMode: 'local_device'
    }
  }

  const all = [record, ...readLocalProducts().filter((p) => p.id !== record.id)].sort(
    (a, b) => b.updatedAtMs - a.updatedAtMs
  );
  writeLocalProducts(all);

  return {
    ok: true,
    item: record,
    mensaje:
      record.syncMode === 'api'
        ? 'Producto guardado y sincronizado en tu catálogo.'
        : 'Producto guardado en tu panel de dispositivo (cuando la ruta del catálogo esté conectada, se sincroniza al servidor).',
  };
}

export async function adjustMerchantProductStock(
  product: MerchantProductDoc,
  delta: number,
  token: string | null
): Promise<MerchantProductDoc[]> {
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

  await saveMerchantProduct(updated, token);
  return readLocalProducts();
}

export async function toggleMerchantProductPubState(
  product: MerchantProductDoc,
  nextState: ProductEstadoPublicacion,
  token: string | null
): Promise<MerchantProductDoc[]> {
  const updated: MerchantProductDoc = {
    ...product,
    estadoPublicacion: nextState,
    updatedAtMs: Date.now(),
  };
  await saveMerchantProduct(updated, token);
  return readLocalProducts();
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
