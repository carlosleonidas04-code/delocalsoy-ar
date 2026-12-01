// Épica EXTENSIÓN GEOGRÁFICA #685 — M-ESTE: aterrizaje v1 (#693).
// Módulo inter-nodo de la red de servicios del este (Valle Fértil +
// Caucete, RE-SCOPING declarado). Lib FUENTE ÚNICA; panel presentación
// pura; sin ingesta de servidor. REGLAS: 0 rutas nuevas (openapi v7.54.0,
// 83 paths, intacta); anti-ranking; R15 null ≠ 0 — el vacío de servicios
// ES el dato; ADR-027 PII; «la plataforma no es sirena»: mide y comunica
// brechas, no reemplaza la planificación provincial de servicios.

export const SIN_INGESTA_DE_SERVIDOR =
  'M-ESTE v0.1 no lee ni escribe al servidor: toda la información del módulo es estática, con fuente y fecha declaradas. La ingesta del censo de servicios P-01 y de fuentes oficiales es un slice posterior.';

export const LIMITE_DE_ROL =
  'El módulo mide y comunica brechas de servicios; no reemplaza la planificación provincial ni municipal de servicios. El censo de servicios lo ejecutan practicantes acreditados (LIC-03, protocolo P-01).';

// RE-SCOPING declarado (cuerpo del issue): la semilla original era de zona;
// para honrar la regla de >= 2 nodos, los nodos son Valle Fértil + Caucete.
export const RE_SCOPING =
  'RE-SCOPING declarado: la semilla original era de zona; para honrar la regla de al menos 2 nodos, el módulo aterriza con Valle Fértil + Caucete.';

export interface NodoEste {
  key: string;
  nombre: string;
  /** null ≠ 0 (R15): sin ingesta por nodo, sin dato. */
  datos_ingestados: null;
}

// Orden de aparición en el diseño ratificado (Iteración 7, canvas §2.6).
export const NODOS_ESTE: readonly NodoEste[] = [
  { key: 'valle-fertil', nombre: 'Valle Fértil', datos_ingestados: null },
  { key: 'caucete', nombre: 'Caucete', datos_ingestados: null },
] as const;

// ---------- M-ESTE-CENSO: la hipótesis «despoblación», desmentida ----------

export const CENSO = {
  titulo: 'Censo 2022: el fenómeno correcto es la dispersión',
  correccion_epistemica:
    'La hipótesis «despoblación» quedó desmentida por el Censo 2022: Valle Fértil crece (+1,4% anual). El fenómeno correcto es la DISPERSIÓN y los desiertos de servicios: mucha distancia, poca densidad de servicios.',
  valle_fertil: {
    habitantes: '8.526',
    superficie_km2: '6.419',
    variacion_anual: '+1,4%',
  },
  caucete: {
    habitantes: '44.047',
    rol: 'cabecera de servicio más cercana a más de 200 km',
  },
  /** Fuente INDEC Censo 2022 (ingesta): enlaces de la fuente secundaria
   * que presenta los resultados oficiales (Telencuestas), un enlace por
   * departamento; nota del dato oficial INDEC. El enlace primario del INDEC
   * se reemplazará cuando sea accesible. */
  fuente: {
    organismo: 'INDEC — Censo Nacional de Población, Hogares y Viviendas 2022 (vía Telencuestas)',
    titulo: 'Resultados por departamento: Valle Fértil (San Juan)',
    fecha: '2022-05-18',
    enlace: 'https://telencuestas.com/censos-de-poblacion/argentina/2022/san-juan/valle-fertil',
    estado: 'verificada',
  } as { organismo: string; titulo: string; fecha: string; enlace: string | null; estado: 'verificada' | 'unverified' },
  fuente_caucete: {
    organismo: 'INDEC — Censo Nacional de Población, Hogares y Viviendas 2022 (vía Telencuestas)',
    titulo: 'Resultados por departamento: Caucete (San Juan)',
    fecha: '2022-05-18',
    enlace: 'https://telencuestas.com/censos-de-poblacion/argentina/2022/san-juan/caucete',
    estado: 'verificada',
  } as { organismo: string; titulo: string; fecha: string; enlace: string | null; estado: 'verificada' | 'unverified' },
} as const;

// ---------- M-ESTE-CENSO_SERVICIOS: el vacío como dato ----------

export interface DimensionServicio {
  dimension: 'salud' | 'educacion' | 'conectividad' | 'seguridad';
  /** Censo de servicios P-01 (LIC-03) pendiente: sin dato ingerido →
   * null (R15) — el vacío es el dato, jamás un cero ni una estimación. */
  localidades_con_dato: null;
  vacio: 'sin_fuente_ingestada';
}

export const CENSO_SERVICIOS: readonly DimensionServicio[] = [
  { dimension: 'salud', localidades_con_dato: null, vacio: 'sin_fuente_ingestada' },
  { dimension: 'educacion', localidades_con_dato: null, vacio: 'sin_fuente_ingestada' },
  { dimension: 'conectividad', localidades_con_dato: null, vacio: 'sin_fuente_ingestada' },
  { dimension: 'seguridad', localidades_con_dato: null, vacio: 'sin_fuente_ingestada' },
] as const;

export const PROTOCOLO_P01 =
  'Censo de servicios P-01: relevamiento por localidad con práctica acreditada (LIC-03); hasta que corra, cada dimensión queda en vacío declarado — el vacío ES el dato (R15).';

// ---------- M-ESTE-SALUD y M-ESTE-CONECTIVIDAD: a_verificar declarado ----------

export const SALUD = {
  titulo: 'CAPS reforzados por El Niño',
  estado: 'a_verificar',
  /** Caso M-CLIMA-SALUD: el módulo climático declara el fenómeno; este
   * módulo espera la verificación de los CAPS (sin fuente ingerida → null). */
  caso_cruzado: 'M-CLIMA-SALUD',
  fuente: null,
  vacio: 'sin_fuente_ingestada',
} as const;

export const CONECTIVIDAD = {
  titulo: 'Conectividad del este',
  estado: 'a_verificar',
  fuente: null,
  vacio: 'sin_fuente_ingestada',
} as const;
