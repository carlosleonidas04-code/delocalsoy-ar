// OBJE-RFC-017 (#585, épica OBJE-CAMPUS #531): Ciclo IV v0.1 — mapa de
// anclajes de resiliencia, IA, plataformas y TFC. Helpers puros que
// delimitan el vacío REAL del RFC sobre superficies ya acreditadas en main,
// con la capa de resiliencia existente (DL-9, LIC-R4 #455) como ancla.
// R5/ADR-036: ejes en orden fijo, jamás ranking ni comparación entre nodos.
// R15: null ≠ 0 — el contenido docente del ciclo depende de la ingesta del
// corpus DLUI-IT (ECO-5, pendiente solo-DH): se declara, jamás se inventa
// temario. La plataforma describe y comunica; no es aula ni sirena.

export type EstadoEje = 'existe' | 'parcial' | 'sin_implementar' | 'sin_fuente_ingestada';

export const ETIQUETA_ESTADO_EJE: Record<EstadoEje, string> = {
  existe: 'existe en la plataforma',
  parcial: 'parcial: hay anclas reales y el vacío está delimitado',
  sin_implementar: 'ratificado en diseño, aún sin implementar',
  sin_fuente_ingestada: 'sin fuente ingerida (no es un cero)',
};

export const FUENTE_CICLO_IV =
  'GET /api/amenazas + GET /api/amenazas/cobertura (lecturas públicas, DL-9) y superficies documentadas de main (openapi v7.54.0, 83 rutas)';

export const CAUTELA_ECO_5 =
  'El contenido docente del Ciclo IV (materias y evaluación del trabajo final) entra con la ingesta del corpus DLUI-IT (ECO-5, pendiente de la DH): hasta entonces la ausencia se declara, jamás se reemplaza con un temario inventado.';

export interface EjeCicloIV {
  key: string;
  titulo: string;
  estado: EstadoEje;
  /** Anclas REALES verificadas en main al momento del diseño (sin sustitutos). */
  anclas: readonly string[];
  /** Vacíos delimitados: se declaran, no se promete resolverlos en este slice. */
  vacios: readonly string[];
}

export const EJES_CICLO_IV: readonly EjeCicloIV[] = [
  {
    key: 'resiliencia',
    titulo: 'Resiliencia territorial',
    estado: 'existe',
    anclas: [
      'GET /api/amenazas: catálogo de capas declaradas × ingestas publicadas, con procedencia completa',
      'GET /api/amenazas/cobertura: cobertura honesta «X de N distritos» con fecha de corte',
      'Capa sísmica INPRES Zona 4 con procedencia por ingesta (DL-9)',
    ],
    vacios: [
      'La microzonificación y la evaluación de vulnerabilidad por edificio no se computan',
      'Los inventarios de eventos (aluviones, crecidas) no tienen fuente ingerida: ausencia declarada',
    ],
  },
  {
    key: 'ia',
    titulo: 'Inteligencia artificial responsable',
    estado: 'parcial',
    anclas: [
      'Asistente territorial del A1 con filtro por tema y rótulos honestos',
      'Capacidades de IA asistida ética ratificadas en diseño (ADR-078 a ADR-081)',
    ],
    vacios: [
      'El módulo de IA responsable no está implementado (RFC-009 y RFC-024, futuro)',
      'El asistente curricular depende de la ingesta del corpus (ECO-5)',
    ],
  },
  {
    key: 'plataformas',
    titulo: 'Plataformas: infraestructura, datos e interoperabilidad',
    estado: 'parcial',
    anclas: [
      'Contrato público documentado: openapi v7.54.0 con 83 rutas',
      'Estado de arquitectura versionado y visible',
      'Dominio de portafolios declarado con estructura que nace vacía',
    ],
    vacios: [
      'Exportación, interoperabilidad y APIs públicas sin superficie propia (RFC-028 y RFC-029, en cola del ciclo)',
      'Analítica y reportes sin módulo propio (RFC-028, en cola del ciclo)',
    ],
  },
  {
    key: 'tfc',
    titulo: 'Trabajo final integrador (práctica acreditada)',
    estado: 'parcial',
    anclas: [
      'Práctica territorial acreditada: atributo de la cuenta con compuerta de evidencia obligatoria (DL-7)',
      'Protocolo de accesibilidad del anuncio, versionado v1.0',
    ],
    vacios: [
      'Contenido docente del ciclo sin ingesta del corpus (ECO-5, pendiente de la DH)',
      'Reglamento académico y modalidades del trabajo final sin superficie (RFC-019, futuro)',
    ],
  },
];

export interface CoberturaResiliencia {
  /** «X de N» tal como lo emite la API; null = sin dato (no es un cero). */
  texto: string | null;
  nodosTotal: number | null;
  nodosPublicados: number | null;
  fechaCorte: string | null;
}

/** Compone la cobertura REAL desde GET /api/amenazas/cobertura. R15: cuerpo
 * ausente o malformado → null en todo; jamás se fabrica «0 de N». */
export function coberturaDesdeAmenazas(body: unknown): CoberturaResiliencia {
  const data =
    body !== null && typeof body === 'object' ? (body as { data?: unknown }).data : undefined;
  if (data === null || data === undefined || typeof data !== 'object') {
    return { texto: null, nodosTotal: null, nodosPublicados: null, fechaCorte: null };
  }
  const d = data as { cobertura?: unknown; nodos_total?: unknown; nodos_publicados?: unknown; fecha_corte?: unknown };
  const texto = typeof d.cobertura === 'string' && /^\d+ de \d+$/.test(d.cobertura) ? d.cobertura : null;
  const nodosTotal = typeof d.nodos_total === 'number' && Number.isFinite(d.nodos_total) ? d.nodos_total : null;
  const nodosPublicados =
    typeof d.nodos_publicados === 'number' && Number.isFinite(d.nodos_publicados) ? d.nodos_publicados : null;
  const fechaCorte = typeof d.fecha_corte === 'string' && d.fecha_corte.length > 0 ? d.fecha_corte : null;
  return { texto, nodosTotal, nodosPublicados, fechaCorte };
}

/** Fila del catálogo de amenazas (GET /api/amenazas) que consume el panel. */
export interface AmenazaNodo {
  nodo_key: string;
  capa_key: string;
  nombre: string;
  dominio: string;
  estado: string;
  ingesta: { fecha_corte: string; fuente_key: string } | null;
}

export interface ResumenCicloIV {
  ejes: readonly EjeCicloIV[];
  ejesConAnclas: number;
  vaciosDeclarados: number;
}

export function resumenCicloIV(ejes: readonly EjeCicloIV[] = EJES_CICLO_IV): ResumenCicloIV {
  return {
    ejes,
    ejesConAnclas: ejes.filter((e) => e.anclas.length > 0).length,
    vaciosDeclarados: ejes.reduce((n, e) => n + e.vacios.length, 0),
  };
}