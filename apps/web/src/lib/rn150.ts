// Épica EXTENSIÓN GEOGRÁFICA #685 — M-RN150: aterrizaje v1 (#691).
// Módulo inter-nodo del corredor bioceánico del norte bajo #lab. Esta lib es
// la FUENTE ÚNICA de verdad del módulo: el panel es presentación pura y
// jamás trae datos de servidor (sin ingesta en v0.1: la federación de
// trazas IGN C6 y el kilometraje oficial quedan para slices posteriores).
// REGLAS: 0 rutas nuevas (openapi v7.54.0, 83 paths, intacta — R9 por
// verificación); anti-ranking (orden de aparición, sin campo orden);
// R15: null ≠ 0 — los vacíos se declaran, no se simulan; límite de rol:
// la conectividad se declara con fuente y fecha, nunca se anticipa.

export const SIN_INGESTA_DE_SERVIDOR =
  'M-RN150 v0.1 no lee ni escribe al servidor: toda la información del módulo es estática, con fuente y fecha declaradas. La federación de trazas IGN C6/MOP es un slice posterior.';

export const LIMITE_DE_ROL =
  'La conectividad se declara con fuente y fecha, nunca se anticipa: el módulo documenta estados de obra y tránsito con cita; jamás promociona ni proyecta aperturas.';

export interface FuenteRn150 {
  organismo: string;
  titulo: string;
  fecha: string;
  /** Sin URL declarada → null (R15: la afirmación queda unverified). */
  enlace: string | null;
  estado: 'verificada' | 'unverified';
  /** null = fuente primaria; 'secundaria' = declarada como tal (R15). */
  tipo: 'primaria' | 'secundaria' | null;
}

// ---------- M-RN150-NODOS: el corredor en San Juan ----------

export interface NodoRn150 {
  key: string;
  nombre: string;
  /** null ≠ 0 (R15): sin ingesta de datos por nodo, sin dato. */
  datos_ingestados: null;
}

// Orden de aparición en el diseño ratificado (Iteración 7, canvas §2.5):
// anti-ranking — sin puntaje, sin campo orden.
export const NODOS_RN150: readonly NodoRn150[] = [
  { key: 'valle-fertil', nombre: 'Valle Fértil', datos_ingestados: null },
  { key: 'jachal', nombre: 'Jáchal', datos_ingestados: null },
  { key: 'iglesia', nombre: 'Iglesia', datos_ingestados: null },
] as const;

// ---------- M-RN150-TRAZA: km SIN fuente oficial → unverified (R15) ----------

export const TRAZA_RN150 = {
  /** Pendiente kilometraje oficial de Vialidad Nacional / DNIT: mientras
   * no llegue, TODO km declarado es unverified (R15) — jamás verificado
   * de memoria. Corrección de fuentes 30/11 (traza del issue #691). */
  km_san_juan: '299 km (unverified — pendiente kilometraje oficial Vialidad Nacional/DNIT)',
  km_parciales: [
    { referencia: 'Los Baldecitos', km: '89 (unverified)' },
    { referencia: 'San José de Jáchal', km: '229 (unverified)' },
    { referencia: 'Rodeo', km: '274 (unverified)' },
  ],
  traza_total: {
    descripcion: '389 km Patquía–Paso Agua Negra',
    /** Fuente SECUNDARIA declarada como tal (R15); el módulo enlaza, no copia (D3). */
    fuente: {
      organismo: 'Wikipedia',
      titulo: 'Ruta Nacional 150 (Argentina) — traza total 389 km',
      fecha: '2026-11-30',
      enlace: 'https://es.wikipedia.org/wiki/Ruta_Nacional_150_(Argentina)',
      estado: 'unverified',
      tipo: 'secundaria',
    } as FuenteRn150,
  },
  ischigualasto_borde: 'El borde de Ischigualasto se apoya sobre la misma traza declarada.',
} as const;

// ---------- M-RN150-AGUA-NEGRA: DOS campos JAMÁS mezclados (corrección 30/11) ----------

export const AGUA_NEGRA = {
  titulo: 'Túnel de Agua Negra',
  /** Fase oficial: pre-ejecución, conditional a financiamiento y decisión
   * final. JAMÁS se funde con el estado de evidencia. */
  fase_oficial: 'pre-ejecución',
  condicionalidad: 'conditional a financiamiento y decisión final',
  /** Estado de evidencia, campo SEPARADO de la fase: unverified con fecha
   * de corte declarada (R15). */
  estado_evidencia: 'unverified_as_of_2026-10-13',
  /** Última confirmación de que la obra NO está construida (ICR BID). */
  last_confirmed_not_built: '2024-03',
  fuente_not_built: 'ICR BID, marzo 2024',
  fuente: {
    organismo: 'Minergy',
    titulo: 'La minería resucita el túnel Agua Negra, pero la obra todavía está lejos de comenzar',
    fecha: '2026-09-09',
    enlace: 'https://www.minergy.ar/mineria/2026/9/9/la-mineria-resucita-el-tunel-agua-negra-pero-la-obra-todavia-esta-lejos-comenzar-1682.html',
    estado: 'verificada',
    tipo: 'primaria',
  } as FuenteRn150,
  /** Formulación literal de la fuente: el cobre re-impulsa la conexión,
   * pero la obra todavía está lejos de comenzar. */
  formulacion_literal: 'el cobre re-impulsa la conexión pero la obra todavía está lejos de comenzar',
} as const;

// ---------- M-RN150-TURISMO: Ischigualasto — capacidad unknown, jamás estimada ----------

export const TURISMO = {
  titulo: 'Ischigualasto (sitio UNESCO 966)',
  sitio: 'UNESCO 2000 — sitio 966',
  fuente: {
    organismo: 'UNESCO World Heritage Centre',
    titulo: 'Ischigualasto / Talampaya Natural Parks',
    fecha: '2000-11-29',
    enlace: 'https://whc.unesco.org/en/list/966/',
    estado: 'verificada',
    tipo: 'primaria',
  } as FuenteRn150,
  /** Capacidad de visitantes: unknown → se enlaza al operador, JAMÁS se
   * estima (R15: null ≠ 0 y no hay promedio ni proyección propia). */
  capacidad: 'unknown',
  regla_capacidad: 'La capacidad de visitantes no se estima: se enlaza al operador oficial; sin dato ingerido no hay número.',
  /** Sin URL del operador ingerida aún → null (R15). */
  enlace_operador: null,
  vacio: 'sin_fuente_ingestada',
} as const;

// ---------- M-RN150-MINERIA: tránsito y estados de obra, sin promoción ----------

export const MINERIA = {
  titulo: 'Tránsito y estados de obra',
  regla: 'El módulo declara tránsito y estados de obra con fuente y fecha; jamás promociona proyectos ni anticipa estados.',
  /** Sin ingesta de datos de tránsito → null (R15). */
  transito_ingestado: null,
  /** Sin ingesta de estados de obra → null (R15). */
  estados_obra: null,
  vacio: 'sin_fuente_ingestada',
} as const;
