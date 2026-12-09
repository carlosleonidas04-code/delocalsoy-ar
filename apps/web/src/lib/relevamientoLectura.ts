// REF-R10a (#670, épica REF #633): lectura de la capa de relevamiento de
// tramos para TODAS las sesiones (decisión DH 2026-11-29, opción C — la
// separación de #643: lectura en R10a, formulario en R10b #669).
//
// Espejo estricto del dashboard público GET /api/nodos/:key/accesibilidad
// (NCAP-R5 #157): conteos CON cobertura y fecha, NUNCA puntajes globales
// (R5/ADR-036). Solo lectura (ADR-084): la escritura es R10b y exige
// práctica acreditada (PIZ-R7/EV-121). El panel NUNCA hardcodea el «18»:
// la cobertura textual viaja tal como la emite la fuente (R15).
// null ≠ 0: con_relevamiento null es «sin dato», 0 es «cero confirmado».

export type CodigoErrorRelevamiento = 'nodo' | 'no_disponible';

export class ErrorRelevamiento extends Error {
  codigo: CodigoErrorRelevamiento;
  constructor(codigo: CodigoErrorRelevamiento, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorRelevamiento';
    this.codigo = codigo;
  }
}

/** Subset del dominio accesibilidad (espejo EXACTO de @delocalsoy/contracts y dataSource). */
export interface TramosVeredaLectura {
  priorizados: number | null;
  con_relevamiento: number | null;
  cobertura: string | null;
  fecha_corte: string | null;
  cautela: string | null;
}

export interface FeaturesPorCapaLectura {
  capa: string;
  total: number;
  por_estado: Record<string, number>;
}

export interface FeaturesPorFuenteLectura {
  fuente: string;
  total: number;
}

export interface AccesibilidadLectura {
  nodo_key: string;
  generado_en: string | null;
  regla: string | null;
  tramos_vereda: TramosVeredaLectura;
  features_por_capa: FeaturesPorCapaLectura[];
  features_por_fuente: FeaturesPorFuenteLectura[];
}

function textOnulo(crudo: unknown): string | null {
  return typeof crudo === 'string' && crudo !== '' ? crudo : null;
}

function numeroOnulo(crudo: unknown): number | null {
  return typeof crudo === 'number' && Number.isFinite(crudo) ? crudo : null;
}

export function parseAccesibilidadLectura(crudo: unknown): AccesibilidadLectura {
  const d = (typeof crudo === 'object' && crudo !== null ? crudo : {}) as Record<string, unknown>;
  const tramosCrudos = (typeof d.tramos_vereda === 'object' && d.tramos_vereda !== null ? d.tramos_vereda : {}) as Record<string, unknown>;
  const porCapaCrudos = Array.isArray(d.features_por_capa) ? d.features_por_capa : [];
  const porFuenteCrudos = Array.isArray(d.features_por_fuente) ? d.features_por_fuente : [];
  return {
    nodo_key: textOnulo(d.nodo_key) ?? '',
    generado_en: textOnulo(d.generado_en),
    regla: textOnulo(d.regla),
    tramos_vereda: {
      priorizados: numeroOnulo(tramosCrudos.priorizados),
      con_relevamiento: numeroOnulo(tramosCrudos.con_relevamiento),
      cobertura: textOnulo(tramosCrudos.cobertura),
      fecha_corte: textOnulo(tramosCrudos.fecha_corte),
      cautela: textOnulo(tramosCrudos.cautela),
    },
    features_por_capa: porCapaCrudos.map((f) => {
      const e = (typeof f === 'object' && f !== null ? f : {}) as Record<string, unknown>;
      const estados = (typeof e.por_estado === 'object' && e.por_estado !== null ? e.por_estado : {}) as Record<string, unknown>;
      const porEstado: Record<string, number> = {};
      for (const [k, v] of Object.entries(estados)) {
        const n = numeroOnulo(v);
        if (n !== null) porEstado[k] = n;
      }
      return { capa: textOnulo(e.capa) ?? '', total: numeroOnulo(e.total) ?? 0, por_estado: porEstado };
    }),
    features_por_fuente: porFuenteCrudos.map((f) => {
      const e = (typeof f === 'object' && f !== null ? f : {}) as Record<string, unknown>;
      return { fuente: textOnulo(e.fuente) ?? '', total: numeroOnulo(e.total) ?? 0 };
    }),
  };
}

export type TransporteRelevamiento = (ruta: string, init?: RequestInit) => Promise<Response>;

const rutaAccesibilidad = (nodoKey: string) => `/api/nodos/${encodeURIComponent(nodoKey)}/accesibilidad`;

/** Lectura pública anónima: sin token, 404 nodo inexistente (R15). */
export async function cargarAccesibilidadLectura(
  nodoKey: string,
  transporte: TransporteRelevamiento = (ruta, init) => fetch(ruta, init),
): Promise<AccesibilidadLectura> {
  let respuesta: Response;
  try {
    respuesta = await transporte(rutaAccesibilidad(nodoKey));
  } catch {
    throw new ErrorRelevamiento('no_disponible', 'sin conexión a la plataforma en este momento');
  }
  if (respuesta.status === 404) {
    throw new ErrorRelevamiento('nodo', 'el nodo no fue encontrado en el dashboard de accesibilidad (HTTP 404)');
  }
  if (!respuesta.ok) {
    throw new ErrorRelevamiento('no_disponible', 'el dashboard de accesibilidad no respondió bien (HTTP ' + respuesta.status + ')');
  }
  const cuerpo: unknown = await respuesta.json();
  const d = (typeof cuerpo === 'object' && cuerpo !== null ? cuerpo : {}) as Record<string, unknown>;
  return parseAccesibilidadLectura(d.data);
}
