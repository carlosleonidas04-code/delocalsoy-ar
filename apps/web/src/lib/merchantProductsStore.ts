/**
 * Bandeja local idempotente del comerciante (MP-4) sobre el catálogo único
 * `productos` (D-MK-1): retira completamente /api/merchant-products.
 *
 * - Segmentada por cuenta activa (`delocalsoy_productos_outbox_v1::<scope>`),
 *   sin guardar correos ni identificadores personales en la clave.
 * - Maneja `QuotaExceededError` devolviendo error explícito sin perder lo
 *   escrito en el formulario (H9).
 * - Envía altas reales únicamente mediante `POST /api/activos/:id/productos`
 *   con encabezado `Idempotency-Key` y cuerpo acorde a `ProductoAltaSchema`.
 *   Nunca marca una oferta como publicada si el servidor no confirmó `200/201`.
 */

import {
  RUBRO_TO_CATEGORIA_SLUG,
  slugificarNombreProducto,
  type MerchantOfferOutboxItem,
  type MerchantOfferOutboxState,
} from './marketplaceCatalog';

const OUTBOX_STORAGE_PREFIX = 'delocalsoy_productos_outbox_v1::';

export interface OutboxWriteResult {
  ok: boolean;
  error?: 'quota_exceeded' | 'unavailable';
  mensaje?: string;
}

export interface TransporteCatalogo {
  (
    ruta: string,
    init: { method: string; headers: Record<string, string>; body?: string }
  ): Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function defaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function hashFnv1aHex(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function extractJwtSub(token: string): string | null {
  const parts = token.split('.');
  if (parts.length < 2) return null;
  try {
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const jsonStr =
      typeof atob === 'function'
        ? atob(padded)
        : Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(jsonStr) as { sub?: unknown; id?: unknown };
    if (typeof payload.sub === 'string' && payload.sub.trim() !== '') {
      return payload.sub.trim();
    }
    if (typeof payload.id === 'string' && payload.id.trim() !== '') {
      return payload.id.trim();
    }
  } catch {
    // JWT malformado o no decodificable
  }
  return null;
}

/**
 * Construye una clave opaca sin datos personales a partir de la sesión activa.
 */
export function buildAccountScopeKey(token: string | null | undefined): string {
  const clean = (token ?? '').trim();
  if (!clean) return 'anonimo';
  const subject = extractJwtSub(clean) ?? clean;
  return `cta_${hashFnv1aHex(subject)}`;
}

export function getOutboxStorageKey(token: string | null | undefined): string {
  return `${OUTBOX_STORAGE_PREFIX}${buildAccountScopeKey(token)}`;
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getOutboxStateLabel(state: MerchantOfferOutboxState): string {
  switch (state) {
    case 'local_draft':
      return 'En este dispositivo, sin publicar';
    case 'sending':
      return 'Enviando a revisión…';
    case 'sent':
      return 'Enviado · en revisión';
    case 'retry_error':
      return 'Error al enviar · reintentar';
    case 'conflict':
      return 'Conflicto · ya existe una oferta igual';
  }
}

function normalizeLoadedItem(
  raw: MerchantOfferOutboxItem,
  accountKey: string
): MerchantOfferOutboxItem {
  const safeState: MerchantOfferOutboxState =
    raw.outboxState === 'sending' ? 'retry_error' : raw.outboxState ?? 'local_draft';
  const syncMode: 'local_device' | 'api' =
    safeState === 'sent' && Boolean(raw.serverProductoId) ? 'api' : 'local_device';
  return {
    ...raw,
    accountKey,
    outboxState: syncMode === 'api' ? 'sent' : safeState === 'sent' ? 'local_draft' : safeState,
    syncMode,
  };
}

export function readAccountOutbox(
  token: string | null | undefined,
  storage: StorageLike | null = defaultStorage()
): MerchantOfferOutboxItem[] {
  if (!storage) return [];
  const accountKey = buildAccountScopeKey(token);
  const key = `${OUTBOX_STORAGE_PREFIX}${accountKey}`;
  try {
    const raw = storage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as MerchantOfferOutboxItem[])
      .map((item) => normalizeLoadedItem(item, accountKey))
      .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch {
    return [];
  }
}

export function writeAccountOutbox(
  token: string | null | undefined,
  items: readonly MerchantOfferOutboxItem[],
  storage: StorageLike | null = defaultStorage()
): OutboxWriteResult {
  if (!storage) {
    return {
      ok: false,
      error: 'unavailable',
      mensaje:
        'El almacenamiento de este navegador no está disponible. Tu texto sigue visible acá hasta que lo guardes en otra ventana.',
    };
  }
  const accountKey = buildAccountScopeKey(token);
  const key = `${OUTBOX_STORAGE_PREFIX}${accountKey}`;
  try {
    storage.setItem(key, JSON.stringify(items.slice(0, 120)));
    return { ok: true };
  } catch (err) {
    const name = err instanceof Error ? err.name : '';
    if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED') {
      return {
        ok: false,
        error: 'quota_exceeded',
        mensaje:
          'El almacenamiento del navegador está lleno. Vaciá borradores viejos para poder guardar cambios nuevos; tu formulario sigue intacto.',
      };
    }
    return {
      ok: false,
      error: 'unavailable',
      mensaje: 'No se pudo escribir en el almacenamiento local del dispositivo.',
    };
  }
}

export function clearAccountOutbox(
  token: string | null | undefined,
  storage: StorageLike | null = defaultStorage()
): void {
  if (!storage) return;
  try {
    storage.removeItem(getOutboxStorageKey(token));
  } catch {
    // Sin efecto
  }
}

export interface EnviarOfertaResult {
  item: MerchantOfferOutboxItem;
  mensaje: string;
}

/**
 * Envía una oferta al catálogo único del servidor (`POST /api/activos/:id/productos`)
 * usando `Idempotency-Key`. Si falta sesión, activo vinculado o titularidad
 * verificada, o si la red falla, jamás marca la oferta como publicada.
 */
export async function enviarOfertaAlCatalogo(params: {
  item: MerchantOfferOutboxItem;
  activoId: string | undefined;
  token: string | null | undefined;
  transporte?: TransporteCatalogo;
}): Promise<EnviarOfertaResult> {
  const { item, activoId, token } = params;
  const cleanToken = (token ?? '').trim();
  const cleanActivo = (activoId ?? '').trim();

  if (!cleanToken) {
    return {
      item: { ...item, outboxState: 'local_draft', syncMode: 'local_device', updatedAtMs: Date.now() },
      mensaje:
        'Guardado solo en este dispositivo (sin publicar): iniciá sesión para enviar la propuesta al catálogo.',
    };
  }

  if (!cleanActivo) {
    return {
      item: { ...item, outboxState: 'local_draft', syncMode: 'local_device', updatedAtMs: Date.now() },
      mensaje:
        'Guardado en este dispositivo (sin publicar): elegí un activo territorial aprobado para enviarlo a revisión.',
    };
  }

  const doFetch: TransporteCatalogo =
    params.transporte ??
    ((ruta, init) => fetch(ruta, init));

  const payload = {
    slug: slugificarNombreProducto(item.nombre),
    nombre: item.nombre.trim(),
    categoria: RUBRO_TO_CATEGORIA_SLUG[item.categoria] ?? 'almacen_alimentos',
    temporada_meses: item.temporadaMeses.length > 0 ? item.temporadaMeses : undefined,
    procedencia: item.comercioNombre.trim() || undefined,
  };

  try {
    const res = await doFetch(
      `/api/activos/${encodeURIComponent(cleanActivo)}/productos`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cleanToken}`,
          'Idempotency-Key': item.idempotencyKey,
        },
        body: JSON.stringify(payload),
      }
    );

    const body = (await res.json().catch(() => null)) as {
      data?: { id?: string };
      error?: string;
    } | null;

    if (res.status === 200 || res.status === 201) {
      return {
        item: {
          ...item,
          outboxState: 'sent',
          syncMode: 'api',
          serverProductoId: body?.data?.id ?? item.serverProductoId ?? `srv-${Date.now()}`,
          lastError: undefined,
          updatedAtMs: Date.now(),
        },
        mensaje:
          'Propuesta enviada a revisión del catálogo territorial (aún no visible hasta aprobación).',
      };
    }

    if (res.status === 409) {
      const msg =
        body?.error ??
        'Ya existe una oferta con el mismo nombre en ese activo. Cambiale el nombre o revisá el catálogo.';
      return {
        item: {
          ...item,
          outboxState: 'conflict',
          syncMode: 'local_device',
          lastError: msg,
          updatedAtMs: Date.now(),
        },
        mensaje: msg,
      };
    }

    const errorMsg =
      body?.error ??
      (res.status === 401
        ? 'Tu sesión venció. Volvé a ingresar para reintentar el envío.'
        : 'El servidor no pudo recibir la propuesta. Podés reintentar sin perder tu borrador.');
    return {
      item: {
        ...item,
        outboxState: 'retry_error',
        syncMode: 'local_device',
        lastError: errorMsg,
        updatedAtMs: Date.now(),
      },
      mensaje: errorMsg,
    };
  } catch {
    const netMsg =
      'Sin conexión con el servidor. Tu borrador quedó resguardado en este dispositivo para reintentar.';
    return {
      item: {
        ...item,
        outboxState: 'retry_error',
        syncMode: 'local_device',
        lastError: netMsg,
        updatedAtMs: Date.now(),
      },
      mensaje: netMsg,
    };
  }
}
