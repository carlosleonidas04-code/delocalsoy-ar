/**
 * DELocalSoy.AR — Tablero IM (issue #790, mapa de las rutas P3): dashboards
 * públicos «Infraestructura y movilidad» (VIG-013 #382) y accesibilidad
 * peatonal (NCAP-R5 #157) del nodo.
 *
 * Conteos CON cobertura y fecha SIEMPRE, NUNCA puntajes globales
 * (R5/ADR-036). Anuncio ≠ obra (R15). El dashboard cuenta, no dibuja:
 * puntos críticos SIN geometría publicada (ADR-036). null ≠ 0 en km,
 * paradas y KPIs sin corrida del worker. La comunidad corrobora, NUNCA
 * verifica.
 */

export interface ConteoEtiqueta {
  etiqueta: string;
  total: number;
}

export interface ConteoFuente {
  fuente: string;
  total: number;
}

export interface Infraestructura {
  nodo_key: string;
  regla: string | null;
  obras: {
    total: number | null;
    por_estado: ConteoEtiqueta[];
    por_fuente: ConteoFuente[];
    km_ejecucion: null;
    km_nota: string | null;
    fecha_corte: string | null;
    cautela: string | null;
  } | null;
  puntos_criticos: {
    total: number | null;
    por_estado: ConteoEtiqueta[];
    fecha_corte: string | null;
    cautela: string | null;
  } | null;
  paradas_transporte: {
    total: number | null;
    cobertura: string | null;
    fuente: string | null;
    cautela: string | null;
  } | null;
  cobertura_sos: {
    red_por_estado: ConteoEtiqueta[];
    fecha_corte: string | null;
    cautela: string | null;
  } | null;
  pedidos_dpv: {
    esperados_documento: number | null;
    presentados: number | null;
    respondidos: number | null;
    cobertura: string | null;
    fecha_corte: string | null;
  } | null;
  kpis: {
    total: number | null;
    snapshots: Array<{ kpi_key: string; valor: number | null; computed_at: string | null }>;
    fecha_corte: string | null;
    nota: string | null;
  } | null;
}

export interface Accesibilidad {
  nodo_key: string;
  regla: string | null;
  features_por_capa: ConteoEtiqueta[];
  features_por_fuente: ConteoFuente[];
  reportes_por_categoria: ConteoFuente[];
  tramos_vereda: {
    priorizados: number | null;
    con_relevamiento: number | null;
    cobertura: string | null;
    fecha_corte: string | null;
    cautela: string | null;
  } | null;
}

function comoTexto(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v : null;
}

function comoNumero(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function extraerData(payload: unknown): Record<string, unknown> | null {
  if (payload === null || typeof payload !== 'object') return null;
  const base = payload as { success?: unknown; data?: unknown };
  if (base.success === false) return null;
  const d = base.data;
  return d !== null && typeof d === 'object' ? (d as Record<string, unknown>) : null;
}

function conteosPorEtiqueta(v: unknown): ConteoEtiqueta[] {
  // acepta array [{etiqueta,total}] u objeto {estado: total}
  if (Array.isArray(v)) {
    return v
      .filter((x): x is Record<string, unknown> => x !== null && typeof x === 'object')
      .map((x) => {
        const etiqueta = comoTexto(x.etiqueta) ?? comoTexto(x.estado) ?? comoTexto(x.fuente);
        if (etiqueta === null) return null;
        const total = comoNumero(x.total) ?? comoNumero(x.cantidad) ?? 0;
        return { etiqueta, total } satisfies ConteoEtiqueta;
      })
      .filter((x): x is ConteoEtiqueta => x !== null);
  }
  if (v !== null && typeof v === 'object') {
    return Object.entries(v as Record<string, unknown>)
      .map(([etiqueta, total]) => ({ etiqueta, total: comoNumero(total) ?? 0 }));
  }
  return [];
}

function conteosPorFuente(v: unknown): ConteoFuente[] {
  if (Array.isArray(v)) {
    return v
      .filter((x): x is Record<string, unknown> => x !== null && typeof x === 'object')
      .map((x) => {
        const fuente = comoTexto(x.fuente);
        if (fuente === null) return null;
        return { fuente, total: comoNumero(x.total) ?? 0 } satisfies ConteoFuente;
      })
      .filter((x): x is ConteoFuente => x !== null);
  }
  if (v !== null && typeof v === 'object') {
    return Object.entries(v as Record<string, unknown>)
      .map(([fuente, total]) => ({ fuente, total: comoNumero(total) ?? 0 }));
  }
  return [];
}

function sub(v: Record<string, unknown>, key: string): Record<string, unknown> | null {
  const x = v[key];
  return x !== null && typeof x === 'object' ? (x as Record<string, unknown>) : null;
}

export function normalizarInfraestructura(payload: unknown): Infraestructura | null {
  const d = extraerData(payload);
  if (d === null) return null;
  const nodoKey = comoTexto(d.nodo_key);
  if (nodoKey === null) return null;
  const obras = sub(d, 'obras');
  const criticos = sub(d, 'puntos_criticos');
  const paradas = sub(d, 'paradas_transporte');
  const sos = sub(d, 'cobertura_sos');
  const pedidos = sub(d, 'pedidos_dpv');
  const kpis = sub(d, 'kpis');
  const snapshots = kpis !== null && Array.isArray(kpis.snapshots)
    ? kpis.snapshots
        .filter((s): s is Record<string, unknown> => s !== null && typeof s === 'object')
        .map((s) => ({
          kpi_key: comoTexto(s.kpi_key) ?? '',
          valor: comoNumero(s.valor),
          computed_at: comoTexto(s.computed_at),
        }))
        .filter((s) => s.kpi_key !== '')
    : [];
  return {
    nodo_key: nodoKey,
    regla: comoTexto(d.regla),
    obras: obras === null ? null : {
      total: comoNumero(obras.total),
      por_estado: conteosPorEtiqueta(obras.por_estado),
      por_fuente: conteosPorFuente(obras.por_fuente),
      km_ejecucion: null,
      km_nota: comoTexto(obras.km_nota),
      fecha_corte: comoTexto(obras.fecha_corte),
      cautela: comoTexto(obras.cautela),
    },
    puntos_criticos: criticos === null ? null : {
      total: comoNumero(criticos.total),
      por_estado: conteosPorEtiqueta(criticos.por_estado),
      fecha_corte: comoTexto(criticos.fecha_corte),
      cautela: comoTexto(criticos.cautela),
    },
    paradas_transporte: paradas === null ? null : {
      total: comoNumero(paradas.total),
      cobertura: comoTexto(paradas.cobertura),
      fuente: comoTexto(paradas.fuente),
      cautela: comoTexto(paradas.cautela),
    },
    cobertura_sos: sos === null ? null : {
      red_por_estado: conteosPorEtiqueta(sos.red_por_estado),
      fecha_corte: comoTexto(sos.fecha_corte),
      cautela: comoTexto(sos.cautela),
    },
    pedidos_dpv: pedidos === null ? null : {
      esperados_documento: comoNumero(pedidos.esperados_documento),
      presentados: comoNumero(pedidos.presentados),
      respondidos: comoNumero(pedidos.respondidos),
      cobertura: comoTexto(pedidos.cobertura),
      fecha_corte: comoTexto(pedidos.fecha_corte),
    },
    kpis: kpis === null ? null : {
      total: comoNumero(kpis.total),
      snapshots,
      fecha_corte: comoTexto(kpis.fecha_corte),
      nota: comoTexto(kpis.nota),
    },
  };
}

export function normalizarAccesibilidad(payload: unknown): Accesibilidad | null {
  const d = extraerData(payload);
  if (d === null) return null;
  const nodoKey = comoTexto(d.nodo_key);
  if (nodoKey === null) return null;
  const tramos = sub(d, 'tramos_vereda');
  return {
    nodo_key: nodoKey,
    regla: comoTexto(d.regla),
    features_por_capa: conteosPorEtiqueta(d.features_por_capa),
    features_por_fuente: conteosPorFuente(d.features_por_fuente),
    reportes_por_categoria: conteosPorFuente(d.reportes_por_categoria),
    tramos_vereda: tramos === null ? null : {
      priorizados: comoNumero(tramos.priorizados),
      con_relevamiento: comoNumero(tramos.con_relevamiento),
      cobertura: comoTexto(tramos.cobertura),
      fecha_corte: comoTexto(tramos.fecha_corte),
      cautela: comoTexto(tramos.cautela),
    },
  };
}
