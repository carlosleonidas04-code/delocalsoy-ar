/**
 * DELocalSoy.AR — Tablero C (issue #781, mapa de las rutas P2): corredores
 * del nodo Capital (NCAP-R4 #156).
 *
 * Cliente de lectura puro de GET /api/corredores y GET /api/corredores/{key}.
 * La red es RELACIONAL (grafo corredor → segmentos from/to tipados → hitos y
 * subnodos vinculados), NO líneas dibujadas: sin geometría en v0.1 (R15) y
 * status 'candidate' = hipótesis de diseño DH, jamás traza oficial.
 *
 * R15: null ≠ 0 — nada se inventa; los normalizadores preservan lo que la
 * API trae y devuelven null honesto ante cualquier cuerpo malformado.
 */

export interface CorredorItem {
  key: string;
  label: string | null;
  proposito: string | null;
  status: string | null;
  nodo_key: string | null;
  segmentos_count: number | null;
  hitos_count: number | null;
  continuidad: string | null;
}

export interface CorredorHito {
  key: string;
  label: string | null;
  tipo: string | null;
  lat: number | null;
  lng: number | null;
  notas: string | null;
}

export interface CorredorSegmento {
  secuencia: number | null;
  from: { tipo: string | null; key: string } | null;
  to: { tipo: string | null; key: string } | null;
  modos: string[];
  observaciones: string | null;
  observed_at: string | null;
  fuente: string | null;
}

export interface CorredorDetalle {
  key: string;
  label: string | null;
  proposito: string | null;
  status: string | null;
  nodo_key: string | null;
  hitos: CorredorHito[];
  subnodos: Array<{ key: string; label: string | null }>;
  segmentos: CorredorSegmento[];
  continuidad: string | null;
  rupturas: string[];
}

export const ETIQUETAS_STATUS_CORREDOR: Record<string, string> = {
  candidate: 'Hipótesis de diseño (aún no es traza oficial)',
  declared: 'Declarada',
  verified: 'Verificada',
};

export const ETIQUETAS_CONTINUIDAD: Record<string, string> = {
  ok: 'Cadena de segmentos continua',
  ruptura: 'Con rupturas declaradas',
};

export const ETIQUETAS_MODO: Record<string, string> = {
  walk: 'a pie',
  bike: 'en bici',
  bus: 'en colectivo',
  car: 'en auto',
  unknown: 'modo sin confirmar',
};

function comoTexto(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v : null;
}

function comoNumero(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function extraerData(payload: unknown): unknown {
  if (payload === null || typeof payload !== 'object') return null;
  const conData = payload as { success?: unknown; data?: unknown };
  if (conData.success === false) return null;
  return conData.data ?? null;
}

export function normalizarListaCorredores(payload: unknown): CorredorItem[] {
  const data = extraerData(payload);
  if (!Array.isArray(data)) return [];
  return data
    .filter((c): c is Record<string, unknown> => c !== null && typeof c === 'object')
    .map((c) => {
      const key = comoTexto(c.key);
      if (key === null) return null;
      const modosNoAplica: string[] = [];
      void modosNoAplica;
      return {
        key,
        label: comoTexto(c.label),
        proposito: comoTexto(c.proposito),
        status: comoTexto(c.status),
        nodo_key: comoTexto(c.nodo_key),
        segmentos_count: comoNumero(c.segmentos_count),
        hitos_count: comoNumero(c.hitos_count),
        continuidad: comoTexto(c.continuidad),
      } satisfies CorredorItem;
    })
    .filter((c): c is CorredorItem => c !== null);
}

export function etiquetaStatusCorredor(status: string | null): string {
  if (status === null) return 'estado sin dato';
  return ETIQUETAS_STATUS_CORREDOR[status] ?? status;
}

export function etiquetaContinuidad(continuidad: string | null): string {
  if (continuidad === null) return 'continuidad sin dato';
  return ETIQUETAS_CONTINUIDAD[continuidad] ?? continuidad;
}

export function etiquetaModo(modo: string): string {
  return ETIQUETAS_MODO[modo] ?? modo;
}

export function normalizarDetalleCorredor(payload: unknown): CorredorDetalle | null {
  const data = extraerData(payload);
  if (data === null || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  const key = comoTexto(d.key);
  if (key === null) return null;
  const comoPunto = (v: unknown): { tipo: string | null; key: string } | null => {
    if (v === null || typeof v !== 'object') return null;
    const p = v as Record<string, unknown>;
    const k = comoTexto(p.key);
    if (k === null) return null;
    return { tipo: comoTexto(p.tipo), key: k };
  };
  const hitos = Array.isArray(d.hitos)
    ? d.hitos
        .filter((h): h is Record<string, unknown> => h !== null && typeof h === 'object')
        .map((h) => {
          const hk = comoTexto(h.key);
          if (hk === null) return null;
          return {
            key: hk,
            label: comoTexto(h.label),
            tipo: comoTexto(h.tipo),
            lat: comoNumero(h.lat),
            lng: comoNumero(h.lng),
            notas: comoTexto(h.notas),
          } satisfies CorredorHito;
        })
        .filter((h): h is CorredorHito => h !== null)
    : [];
  const subnodos = Array.isArray(d.subnodos)
    ? d.subnodos
        .filter((s): s is Record<string, unknown> => s !== null && typeof s === 'object')
        .map((s) => {
          const sk = comoTexto(s.key);
          if (sk === null) return null;
          return { key: sk, label: comoTexto(s.label) };
        })
        .filter((s): s is { key: string; label: string | null } => s !== null)
    : [];
  const segmentos = Array.isArray(d.segmentos)
    ? d.segmentos
        .filter((s): s is Record<string, unknown> => s !== null && typeof s === 'object')
        .map((s) => ({
          secuencia: comoNumero(s.secuencia),
          from: comoPunto(s.from),
          to: comoPunto(s.to),
          modos: Array.isArray(s.modos)
            ? s.modos.filter((m): m is string => typeof m === 'string')
            : [],
          observaciones: comoTexto(s.observaciones),
          observed_at: comoTexto(s.observed_at),
          fuente: comoTexto(s.fuente),
        }) satisfies CorredorSegmento)
    : [];
  const rupturas = Array.isArray(d.rupturas)
    ? d.rupturas.filter((r): r is string => typeof r === 'string' && r.trim() !== '')
    : [];
  return {
    key,
    label: comoTexto(d.label),
    proposito: comoTexto(d.proposito),
    status: comoTexto(d.status),
    nodo_key: comoTexto(d.nodo_key),
    hitos,
    subnodos,
    segmentos,
    continuidad: comoTexto(d.continuidad),
    rupturas,
  };
}
