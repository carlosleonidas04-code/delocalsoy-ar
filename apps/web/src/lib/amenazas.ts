/**
 * DELocalSoy.AR — Tablero A (issue #782, mapa de las rutas P2): capas de
 * amenaza sísmica (LIC-DLUI LIC-R4 #455).
 *
 * Cliente de lectura puro de GET /api/amenazas: catálogo capas × ingestas
 * publicadas (DL-9). Regla metadatos-antes-de-capa: capa declarada SIN
 * ingesta publicada → estado 'declarada' con ingesta null (R15: null ≠ 0).
 * La ingesta publicada aporta la procedencia NC-EV-09 (fuente, fecha de
 * corte, CRS normalizado, escala). Anti-puntaje (R5/ADR-036): jamás ranking
 * de riesgo ni evaluación de vulnerabilidad — la plataforma no es alerta.
 */

export interface AmenazaIngestaPublica {
  source_id: string;
  fuente_key: string;
  fecha_corte: string;
  crs_normalizado: string;
  escala_precision: string;
  licencia: string | null;
}

export interface AmenazaNodo {
  nodo_key: string;
  capa_key: string;
  nombre: string | null;
  dominio: string | null;
  estado: string | null;
  ingesta: AmenazaIngestaPublica | null;
}

export interface AmenazasCatalogo {
  amenaza: string | null;
  regla: string | null;
  cautela: string | null;
  nodos: AmenazaNodo[];
}

export const ETIQUETAS_ESTADO_CAPA: Record<string, string> = {
  declarada: 'Capa declarada: sin ingesta publicada todavía (no hay dato, no es un cero)',
  publicada: 'Capa publicada con procedencia',
};

function comoTexto(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v : null;
}

function normalizarIngesta(v: unknown): AmenazaIngestaPublica | null {
  if (v === null || typeof v !== 'object') return null;
  const i = v as Record<string, unknown>;
  const sourceId = comoTexto(i.source_id);
  if (sourceId === null) return null;
  return {
    source_id: sourceId,
    fuente_key: comoTexto(i.fuente_key) ?? '',
    fecha_corte: comoTexto(i.fecha_corte) ?? '',
    crs_normalizado: comoTexto(i.crs_normalizado) ?? '',
    escala_precision: comoTexto(i.escala_precision) ?? '',
    licencia: comoTexto(i.licencia),
  };
}

export function etiquetaEstadoCapa(estado: string | null): string {
  if (estado === null) return 'estado sin dato';
  return ETIQUETAS_ESTADO_CAPA[estado] ?? estado;
}

export function normalizarAmenazas(payload: unknown): AmenazasCatalogo | null {
  if (payload === null || typeof payload !== 'object') return null;
  const base = payload as { success?: unknown; data?: unknown };
  if (base.success === false) return null;
  const data = base.data;
  if (data === null || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  const nodos = Array.isArray(d.nodos)
    ? d.nodos
        .filter((n): n is Record<string, unknown> => n !== null && typeof n === 'object')
        .map((n) => {
          const nodoKey = comoTexto(n.nodo_key);
          if (nodoKey === null) return null;
          return {
            nodo_key: nodoKey,
            capa_key: comoTexto(n.capa_key) ?? '',
            nombre: comoTexto(n.nombre),
            dominio: comoTexto(n.dominio),
            estado: comoTexto(n.estado),
            ingesta: normalizarIngesta(n.ingesta),
          } satisfies AmenazaNodo;
        })
        .filter((n): n is AmenazaNodo => n !== null)
    : [];
  return {
    amenaza: comoTexto(d.amenaza),
    regla: comoTexto(d.regla),
    cautela: comoTexto(d.cautela),
    nodos,
  };
}
