/**
 * Canal de comunicación directo ida y vuelta + preferencia opt-in de WhatsApp
 * para Mercado de Proximidad — DELocalSoy.AR.
 *
 * Sincroniza el primer mensaje con el envío de plataforma cuando hay sesión
 * válida y titularidad abierta, y mantiene hilos conversacionales bidireccionales
 * por comercio sin exponer teléfonos ni documentos en el chat interno.
 */
import { enviarRelay, puedeEnviarRelay } from './comercioRelay';
import type { BandejaComercio } from './miComercio';
import {
  detectarDatoPersonalTexto,
  isValidWhatsAppDigits,
  normalizeWhatsAppDigits,
  type MarketplaceMotivo,
} from './marketplaceCatalog';

const STORAGE_THREADS_KEY = 'delocalsoy_mp_threads_v1';
const STORAGE_WA_KEY = 'delocalsoy_mp_whatsapp_v1';

export type ThreadEstado = 'abierto' | 'respondido' | 'cerrado';

export interface MarketplaceChatMessage {
  id: string;
  senderRole: 'vecino' | 'comercio';
  senderAlias: string;
  body: string;
  createdAtMs: number;
  createdAtLabel: string;
}

export interface MarketplaceThread {
  id: string;
  comercioId: string;
  comercioNombre: string;
  nodoKey: string;
  subnodoNombre: string;
  motivo: MarketplaceMotivo;
  estado: ThreadEstado;
  syncedToServer: boolean;
  messages: MarketplaceChatMessage[];
  updatedAtMs: number;
}

export interface MerchantWhatsAppPref {
  comercioId: string;
  whatsappConsentido: boolean;
  whatsappNumeroPublico: string;
  updatedAtMs: number;
}

function nowTimeLabel(ts: number): string {
  try {
    return new Intl.DateTimeFormat('es-AR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Argentina/San_Juan',
    }).format(new Date(ts));
  } catch {
    return 'Reciente';
  }
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Cuota o bloqueo de almacenamiento local: no interrumpe la vista
  }
}

export function readAllThreads(): MarketplaceThread[] {
  const raw = safeReadJson<MarketplaceThread[]>(STORAGE_THREADS_KEY, []);
  return Array.isArray(raw) ? raw.sort((a, b) => b.updatedAtMs - a.updatedAtMs) : [];
}

function writeAllThreads(items: MarketplaceThread[]): void {
  safeWriteJson(STORAGE_THREADS_KEY, items.slice(0, 120));
}

export function listarHilosPorComercio(comercioId: string): MarketplaceThread[] {
  return readAllThreads().filter((t) => t.comercioId === comercioId);
}

/**
 * Integra mensajes entrantes reales de GET /api/comercios/relay/mios sin
 * duplicar ni perder las respuestas registradas en el hilo bidireccional.
 */
export function hidratarHilosDesdeBandejas(bandejas: readonly BandejaComercio[]): MarketplaceThread[] {
  const existing = readAllThreads();
  const byId = new Map<string, MarketplaceThread>(existing.map((t) => [t.id, t]));

  for (const bandeja of bandejas) {
    if (bandeja.mensajes.length === 0) continue;
    const threadId = `relay-${bandeja.comercioId}`;
    const prev = byId.get(threadId);
    const prevIds = new Set((prev?.messages ?? []).map((m) => m.id));
    const mergedMessages = [...(prev?.messages ?? [])];

    for (const msg of bandeja.mensajes) {
      const mid = `srv-${msg.id}`;
      if (prevIds.has(mid)) continue;
      const ts = msg.fecha ? Date.parse(msg.fecha) : Date.now();
      const safeTs = Number.isNaN(ts) ? Date.now() : ts;
      mergedMessages.push({
        id: mid,
        senderRole: 'vecino',
        senderAlias: 'Consulta vecinal',
        body: msg.texto,
        createdAtMs: safeTs,
        createdAtLabel: nowTimeLabel(safeTs),
      });
    }

    mergedMessages.sort((a, b) => a.createdAtMs - b.createdAtMs);
    const last = mergedMessages[mergedMessages.length - 1];
    const hasMerchantReply = mergedMessages.some((m) => m.senderRole === 'comercio');

    byId.set(threadId, {
      id: threadId,
      comercioId: bandeja.comercioId,
      comercioNombre: bandeja.titulo,
      nodoKey: prev?.nodoKey ?? '',
      subnodoNombre: prev?.subnodoNombre ?? 'Comercio del territorio',
      motivo: prev?.motivo ?? 'consulta_disponibilidad',
      estado: prev?.estado === 'cerrado' ? 'cerrado' : hasMerchantReply ? 'respondido' : 'abierto',
      syncedToServer: true,
      messages: mergedMessages,
      updatedAtMs: last?.createdAtMs ?? Date.now(),
    });
  }

  const result = Array.from(byId.values()).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  writeAllThreads(result);
  return result;
}

export async function iniciarHiloDirecto(params: {
  comercioId: string;
  comercioNombre: string;
  nodoKey: string;
  subnodoNombre: string;
  titularidadEstado: string;
  motivo: MarketplaceMotivo;
  body: string;
  token: string | null;
}): Promise<{ ok: boolean; mensaje: string; thread?: MarketplaceThread }> {
  const clean = params.body.trim();
  if (clean.length < 10 || clean.length > 500) {
    return {
      ok: false,
      mensaje: 'El mensaje debe tener entre 10 y 500 caracteres para enviarse.',
    };
  }
  const pii = detectarDatoPersonalTexto(clean);
  if (pii) {
    return { ok: false, mensaje: pii };
  }

  let syncedToServer = false;
  if (params.token && puedeEnviarRelay(params.titularidadEstado)) {
    try {
      await enviarRelay(
        {
          transporte: (ruta, init) => fetch(ruta, init),
          token: () => params.token,
        },
        params.comercioId,
        clean
      );
      syncedToServer = true;
    } catch {
      syncedToServer = false;
    }
  }

  const now = Date.now();
  const thread: MarketplaceThread = {
    id: `thr-${params.comercioId}-${now}`,
    comercioId: params.comercioId,
    comercioNombre: params.comercioNombre,
    nodoKey: params.nodoKey,
    subnodoNombre: params.subnodoNombre,
    motivo: params.motivo,
    estado: 'abierto',
    syncedToServer,
    messages: [
      {
        id: `msg-${now}-1`,
        senderRole: 'vecino',
        senderAlias: 'Vos (vecino/a)',
        body: clean,
        createdAtMs: now,
        createdAtLabel: nowTimeLabel(now),
      },
    ],
    updatedAtMs: now,
  };

  const all = [thread, ...readAllThreads()];
  writeAllThreads(all);

  return {
    ok: true,
    thread,
    mensaje: syncedToServer
      ? 'Consulta enviada al comercio. Podés seguir la conversación ida y vuelta en este hilo.'
      : 'Hilo abierto en esta sesión. Cuando el comercio tenga titular verificado en servidor, también sincronizará su respuesta directa.',
  };
}

export function enviarRespuestaHilo(params: {
  threadId: string;
  senderRole: 'vecino' | 'comercio';
  body: string;
}): { ok: boolean; mensaje: string; thread?: MarketplaceThread } {
  const clean = params.body.trim();
  if (clean.length < 2 || clean.length > 500) {
    return { ok: false, mensaje: 'Escribí entre 2 y 500 caracteres para responder.' };
  }
  const pii = detectarDatoPersonalTexto(clean);
  if (pii) {
    return { ok: false, mensaje: pii };
  }

  const all = readAllThreads();
  const idx = all.findIndex((t) => t.id === params.threadId);
  if (idx === -1) {
    return { ok: false, mensaje: 'No encontramos esa conversación activa.' };
  }
  const current = all[idx];
  if (current.estado === 'cerrado') {
    return { ok: false, mensaje: 'La conversación ya está cerrada.' };
  }

  const now = Date.now();
  const nextMsg: MarketplaceChatMessage = {
    id: `msg-${now}-${current.messages.length + 1}`,
    senderRole: params.senderRole,
    senderAlias: params.senderRole === 'comercio' ? current.comercioNombre : 'Vecino/a',
    body: clean,
    createdAtMs: now,
    createdAtLabel: nowTimeLabel(now),
  };

  const updated: MarketplaceThread = {
    ...current,
    estado: params.senderRole === 'comercio' ? 'respondido' : 'abierto',
    messages: [...current.messages, nextMsg],
    updatedAtMs: now,
  };

  const nextAll = [updated, ...all.filter((t) => t.id !== updated.id)];
  writeAllThreads(nextAll);
  return { ok: true, mensaje: 'Respuesta enviada en el hilo.', thread: updated };
}

export function cerrarHiloDirecto(threadId: string): MarketplaceThread[] {
  const next = readAllThreads().map((t) =>
    t.id === threadId ? { ...t, estado: 'cerrado' as const, updatedAtMs: Date.now() } : t
  );
  writeAllThreads(next);
  return next;
}

export function leerTodasPreferenciasWhatsApp(): Record<string, MerchantWhatsAppPref> {
  return safeReadJson<Record<string, MerchantWhatsAppPref>>(STORAGE_WA_KEY, {});
}

export function leerPreferenciaWhatsApp(comercioId: string): MerchantWhatsAppPref | null {
  const all = leerTodasPreferenciasWhatsApp();
  return all[comercioId] ?? null;
}

export function guardarPreferenciaWhatsApp(params: {
  comercioId: string;
  whatsappConsentido: boolean;
  whatsappRaw: string;
}): { ok: boolean; mensaje: string; pref?: MerchantWhatsAppPref } {
  let cleanDigits = '';
  if (params.whatsappConsentido) {
    cleanDigits = normalizeWhatsAppDigits(params.whatsappRaw);
    if (!isValidWhatsAppDigits(cleanDigits)) {
      return {
        ok: false,
        mensaje:
          'Ingresá un número de WhatsApp válido (ej. 264 4123456 o +54 9 264 4123456).',
      };
    }
  }

  const pref: MerchantWhatsAppPref = {
    comercioId: params.comercioId,
    whatsappConsentido: params.whatsappConsentido,
    whatsappNumeroPublico: cleanDigits,
    updatedAtMs: Date.now(),
  };

  const all = leerTodasPreferenciasWhatsApp();
  all[params.comercioId] = pref;
  safeWriteJson(STORAGE_WA_KEY, all);

  return {
    ok: true,
    pref,
    mensaje: params.whatsappConsentido
      ? 'WhatsApp comercial habilitado para mostrarse en la ficha verificada del comercio.'
      : 'WhatsApp público desactivado: los vecinos solo verán el chat interno de la plataforma.',
  };
}
