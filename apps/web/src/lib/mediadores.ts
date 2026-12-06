/**
 * DELocalSoy.AR — Tablero MED (issue #791, mapa de las rutas P3): registro
 * comunitario de mediadores del AMC (VIG-011 #378).
 *
 * GET /api/mediadores?nodo= — lectura pública anónima de vigentes, SIN PII:
 * alias slug + rol visible + aval comunitario (asamblea | comision_vecinal,
 * comunitario no gubernamental). Nunca nombre ni contacto: la devolución al
 * vecino va por el canal de origen con el mediador. Nace VACÍO (R15): la
 * asamblea aún no ratificó mediadores — el 0 es REAL, ninguna fila se
 * siembra. El POST (registro SOLO admin, ADR-031) queda sin pantalla por
 * diseño (patrón POST /api/pedidos).
 */

export interface Mediador {
  key: string;
  label: string | null;
  aval: string | null;
  nodo_key: string | null;
}

export const ETIQUETAS_AVAL: Record<string, string> = {
  asamblea: 'Aval de asamblea (comunitario)',
  comision_vecinal: 'Aval de comisión vecinal (comunitario)',
};

function comoTexto(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v : null;
}

export function etiquetaAval(aval: string | null): string {
  if (aval === null) return 'aval sin dato';
  return ETIQUETAS_AVAL[aval] ?? aval;
}

export function normalizarMediadores(payload: unknown): Mediador[] {
  if (payload === null || typeof payload !== 'object') return [];
  const base = payload as { success?: unknown; data?: unknown };
  if (base.success === false) return [];
  const data = base.data;
  if (!Array.isArray(data)) return [];
  return data
    .filter((m): m is Record<string, unknown> => m !== null && typeof m === 'object')
    .map((m) => {
      const key = comoTexto(m.key);
      if (key === null) return null;
      return {
        key,
        label: comoTexto(m.label),
        aval: comoTexto(m.aval),
        nodo_key: comoTexto(m.nodo_key),
      } satisfies Mediador;
    })
    .filter((m): m is Mediador => m !== null);
}
