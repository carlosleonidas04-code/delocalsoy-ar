/**
 * DELocalSoy.AR — Tablero SAL (issue #793, mapa de las rutas P3): salud
 * urbana LIC-R6 (LIC-06 #449) + coberturas honestas LIC-R9 (LIC-09 #456)
 * y LIC-R8 (LIC-08 #451), épica #448.
 *
 * GET /api/salud — catálogo público: indicadores oficiales × nodos con
 * estado honesto por par (publicado | en_custodia | sin_fuente_ingestada).
 * Sin valor publicado el valor es null, JAMÁS 0 (R15) y la brecha se ve.
 * Cobertura «X de Y» de pares publicados: conteo CON cobertura, jamás
 * ranking de salud entre nodos (R5/ADR-036). La salud individual es dato
 * sensible prohibido (Ley 25.326): solo agregados oficiales REFES/DEIS.
 *
 * GET /api/convenios/cobertura y GET /api/comunicacion/cobertura — «X de N»
 * honesto que nace «0 de N» (DL-5/DL-13.6). Los writes (alta curada SOLO
 * admin) quedan sin pantalla por diseño (patrón POST /api/pedidos).
 */

export interface IndicadorSalud {
  key: string;
  nombre: string;
  unidad: string;
  organismo: string;
}

export interface ProcedenciaSalud {
  fuente_key: string;
  source_id: string;
  fecha_corte: string;
}

export interface ParSalud {
  indicador: string;
  nombre: string;
  unidad: string;
  organismo: string;
  periodo: string | null;
  valor: number | null;
  estado: string;
  procedencia: ProcedenciaSalud | null;
}

export interface NodoSalud {
  nodo_key: string;
  pares: ParSalud[];
}

export interface CatalogoSalud {
  dominio: string;
  regla: string;
  cautela: string;
  indicadores: IndicadorSalud[];
  nodos: NodoSalud[];
  cobertura: string;
}

export interface DetalleCobertura {
  nodo_key: string;
  convenios_declarados: number | null;
  avisos_publicados: number | null;
}

export interface Cobertura {
  dominio: string;
  regla: string;
  cautela: string;
  nodos_con: number;
  nodos_totales: number;
  detalle: DetalleCobertura[];
  cobertura: string;
}

export const ETIQUETAS_ESTADO_PAR: Record<string, string> = {
  publicado: 'Publicado',
  en_custodia: 'En custodia (agregado cargado, ingesta aún no publicada)',
  sin_fuente_ingestada: 'Sin fuente ingestada',
};

export function etiquetaEstadoPar(estado: string): string {
  return ETIQUETAS_ESTADO_PAR[estado] ?? estado;
}

function comoTexto(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v : null;
}

function comoNumero(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function comoProcedencia(v: unknown): ProcedenciaSalud | null {
  if (v === null || typeof v !== 'object') return null;
  const p = v as { fuente_key?: unknown; source_id?: unknown; fecha_corte?: unknown };
  const fuente = comoTexto(p.fuente_key);
  const source = comoTexto(p.source_id);
  const corte = comoTexto(p.fecha_corte);
  if (fuente === null || source === null || corte === null) return null;
  return { fuente_key: fuente, source_id: source, fecha_corte: corte };
}

function comoCautela(v: unknown): string {
  return comoTexto(v) ?? '';
}

export function normalizarCatalogoSalud(payload: unknown): CatalogoSalud | null {
  if (payload === null || typeof payload !== 'object') return null;
  const base = payload as { success?: unknown; data?: unknown };
  if (base.success === false || base.data === null || typeof base.data !== 'object') return null;
  const d = base.data as {
    dominio?: unknown; regla?: unknown; cautela?: unknown;
    indicadores?: unknown; nodos?: unknown; cobertura?: unknown;
  };
  if (!Array.isArray(d.indicadores) || !Array.isArray(d.nodos)) return null;
  const indicadores = d.indicadores
    .filter((i): i is Record<string, unknown> => i !== null && typeof i === 'object')
    .map((i) => ({
      key: comoTexto(i.key) ?? 'indicador sin clave',
      nombre: comoTexto(i.nombre) ?? 'indicador sin nombre',
      unidad: comoTexto(i.unidad) ?? 'unidad sin dato',
      organismo: comoTexto(i.organismo) ?? 'organismo sin dato',
    }));
  const nodos = d.nodos
    .filter((n): n is Record<string, unknown> => n !== null && typeof n === 'object')
    .map((n) => {
      const nodo_key = comoTexto(n.nodo_key);
      if (nodo_key === null) return null;
      const pares = Array.isArray(n.pares)
        ? n.pares
            .filter((p): p is Record<string, unknown> => p !== null && typeof p === 'object')
            .map((p) => ({
              indicador: comoTexto(p.indicador) ?? 'indicador sin clave',
              nombre: comoTexto(p.nombre) ?? 'indicador sin nombre',
              unidad: comoTexto(p.unidad) ?? 'unidad sin dato',
              organismo: comoTexto(p.organismo) ?? 'organismo sin dato',
              periodo: comoTexto(p.periodo),
              valor: comoNumero(p.valor),
              estado: comoTexto(p.estado) ?? 'estado sin dato',
              procedencia: comoProcedencia(p.procedencia),
            }))
        : [];
      return { nodo_key, pares } satisfies NodoSalud;
    })
    .filter((n): n is NodoSalud => n !== null);
  return {
    dominio: comoTexto(d.dominio) ?? 'salud_urbana',
    regla: comoCautela(d.regla),
    cautela: comoCautela(d.cautela),
    indicadores,
    nodos,
    cobertura: comoTexto(d.cobertura) ?? 'cobertura sin dato',
  };
}

export function normalizarCobertura(
  payload: unknown,
  campoConvenios: 'convenios_declarados' | 'avisos_publicados',
): Cobertura | null {
  if (payload === null || typeof payload !== 'object') return null;
  const base = payload as { success?: unknown; data?: unknown };
  if (base.success === false || base.data === null || typeof base.data !== 'object') return null;
  const d = base.data as {
    dominio?: unknown; regla?: unknown; cautela?: unknown;
    nodos_con_convenios?: unknown; nodos_con_avisos?: unknown;
    nodos_totales?: unknown; detalle?: unknown; cobertura?: unknown;
  };
  if (!Array.isArray(d.detalle)) return null;
  const con = campoConvenios === 'convenios_declarados'
    ? comoNumero(d.nodos_con_convenios)
    : comoNumero(d.nodos_con_avisos);
  const detalle = d.detalle
    .filter((x): x is Record<string, unknown> => x !== null && typeof x === 'object')
    .map((x) => ({
      nodo_key: comoTexto(x.nodo_key) ?? 'nodo sin clave',
      convenios_declarados: campoConvenios === 'convenios_declarados' ? comoNumero(x.convenios_declarados) : null,
      avisos_publicados: campoConvenios === 'avisos_publicados' ? comoNumero(x.avisos_publicados) : null,
    } satisfies DetalleCobertura));
  if (con === null || typeof d.nodos_totales !== 'number') return null;
  return {
    dominio: comoTexto(d.dominio) ?? 'cobertura',
    regla: comoCautela(d.regla),
    cautela: comoCautela(d.cautela),
    nodos_con: con,
    nodos_totales: d.nodos_totales,
    detalle,
    cobertura: comoTexto(d.cobertura) ?? con + ' de ' + d.nodos_totales,
  };
}
