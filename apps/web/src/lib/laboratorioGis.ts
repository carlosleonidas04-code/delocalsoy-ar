// OBJE-RFC-005 (#576, épica OBJE-CAMPUS #531): laboratorio GIS v0.1 — helpers
// puros de composición sobre las superficies REALES ya existentes, SIN
// duplicar el catálogo C6 (GET /api/fuentes, ADR-035; su consumidor de
// producto es el A4). R5/ADR-036: orden de aparición del dataset, jamás
// ranking. R15: null ≠ 0 — la ausencia se declara. ADR-069: agregados con
// k-anonimato k = 5 (patrón Iglesia: la geo sensible se protege por
// agregación, jamás punto a punto). El procesamiento QGIS/Python
// reproducible queda ◇ por diseñar — sin superficie en main no se simula.

export const K_ANON_MINIMO = 5;

export const FUENTE_LABORATORIO_GIS =
  'GET /api/fuentes + GET /api/ingestas + GET /api/modelo-federado (lecturas públicas; catálogo C6 ADR-035, pipeline NC-EV-09, DataSource ADR-040)';

/** Fila pública del catálogo de fuentes (GET /api/fuentes — envelope {success, data, count}). */
export interface FuenteCatalogo {
  key: string;
  organismo: string;
  nombre: string;
  url: string | null;
  tipo: string;
  licencia: string | null;
  estado: string;
  cautela: string;
}

/** Fila pública de ingesta PUBLICADA (GET /api/ingestas — el pipeline en curso no se publica, NC-EV-09). */
export interface IngestaPublicada {
  id: string;
  fuente_key: string;
  nodo_key: string;
  capa_servicio: string;
  fecha_acceso: string;
  fecha_corte: string;
  licencia: string | null;
  crs_normalizado: string;
  escala_precision: string;
  estado: string;
}

export interface AgregadoKAanon {
  /** null = retenido por k-anon o ausencia declarada: JAMÁS se muestra como 0. */
  valor: number | null;
  etiqueta: string;
}

/** ADR-069: n < k se retiene (etiqueta humana), null/NaN es ausencia (R15), k o más se publica. */
export function agregadoKAanon(n: number | null | undefined, k: number = K_ANON_MINIMO): AgregadoKAanon {
  if (n === null || n === undefined || typeof n !== 'number' || Number.isNaN(n) || !Number.isFinite(n)) {
    return { valor: null, etiqueta: 'Sin dato aún (no es un cero)' };
  }
  if (n < k) {
    return { valor: null, etiqueta: 'Agregado retenido (menos de ' + k + ' casos — ADR-069)' };
  }
  return { valor: n, etiqueta: 'Agregado publicado (k ≥ ' + k + ')' };
}

export interface ResumenFuentes {
  /** Conteo por estado de disponibilidad, en orden de primera aparición (anti-ranking). */
  porEstado: Array<{ estado: string; count: number }>;
  /** Fuentes SIN cautela declarada: hallazgo honesto, jamás se esconde. */
  sinCautela: string[];
  total: number;
}

export function resumenFuentes(fuentes: readonly FuenteCatalogo[]): ResumenFuentes {
  const orden: string[] = [];
  const counts = new Map<string, number>();
  for (const f of fuentes) {
    const estado = typeof f.estado === 'string' && f.estado.length > 0 ? f.estado : 'sin_estado';
    if (!counts.has(estado)) {
      counts.set(estado, 0);
      orden.push(estado);
    }
    counts.set(estado, (counts.get(estado) as number) + 1);
  }
  const sinCautela = fuentes
    .filter((f) => !(typeof f.cautela === 'string' && f.cautela.trim().length > 0))
    .map((f) => f.key);
  return {
    porEstado: orden.map((estado) => ({ estado, count: counts.get(estado) as number })),
    sinCautela,
    total: fuentes.length,
  };
}

export interface MatrizProcedenciaFila {
  fuenteKey: string;
  organismo: string;
  nombre: string;
  estado: string;
  cautela: string;
  /** Ingestas publicadas que citan esta fuente, por capa/servicio (orden de aparición). */
  capas: Array<{ capa: string; publicadas: number; ultimoCorte: string | null }>;
}

export interface MatrizProcedencia {
  filas: MatrizProcedenciaFila[];
  /** Ingestas publicadas que citan una fuente SIN fila en el catálogo: hallazgo honesto (R15). */
  sinFilaEnCatalogo: Array<{ ingestaId: string; fuenteKey: string }>;
  totalIngestas: number;
}

export function componerProcedencia(
  fuentes: readonly FuenteCatalogo[],
  ingestas: readonly IngestaPublicada[],
): MatrizProcedencia {
  const porKey = new Map<string, MatrizProcedenciaFila>();
  for (const f of fuentes) {
    porKey.set(f.key, {
      fuenteKey: f.key,
      organismo: f.organismo,
      nombre: f.nombre,
      estado: f.estado,
      cautela: f.cautela,
      capas: [],
    });
  }
  const sinFila: Array<{ ingestaId: string; fuenteKey: string }> = [];
  for (const ing of ingestas) {
    const fila = porKey.get(ing.fuente_key);
    if (!fila) {
      sinFila.push({ ingestaId: ing.id, fuenteKey: ing.fuente_key });
      continue;
    }
    let capa = fila.capas.find((c) => c.capa === ing.capa_servicio);
    if (!capa) {
      capa = { capa: ing.capa_servicio, publicadas: 0, ultimoCorte: null };
      fila.capas.push(capa);
    }
    capa.publicadas += 1;
    if (typeof ing.fecha_corte === 'string' && ing.fecha_corte.length > 0 && (capa.ultimoCorte === null || ing.fecha_corte > capa.ultimoCorte)) {
      capa.ultimoCorte = ing.fecha_corte;
    }
  }
  return {
    filas: fuentes.map((f) => porKey.get(f.key) as MatrizProcedenciaFila),
    sinFilaEnCatalogo: sinFila,
    totalIngestas: ingestas.length,
  };
}