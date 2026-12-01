// Épica EXTENSIÓN GEOGRÁFICA #685 — M-ANDES: aterrizaje v1 (#692).
// Módulo inter-nodo del corredor andino: geografía y patrimonio compartidos
// de altura. Lib FUENTE ÚNICA; panel presentación pura; sin ingesta de
// servidor (la federación IGN C6/MOP y los estados de obra con fuente son
// slices posteriores). REGLAS: 0 rutas nuevas (openapi v7.54.0, 83 paths,
// intacta); anti-ranking; R15 null ≠ 0; GEO SENSIBLE MÁXIMA: jamás
// geometría puntual de sitios patrimoniales; ADR-027 PII; «la plataforma
// no es sirena»; la plataforma DESCRIBE: ni certifica sostenibilidad ni
// promueve inversión («distinguido» ≠ «habilitado» aplicado a obra).

export const SIN_INGESTA_DE_SERVIDOR =
  'M-ANDES v0.1 no lee ni escribe al servidor: toda la información del módulo es estática, con fuente y fecha declaradas. La federación de trazas IGN C6/MOP y los estados de obra con fuente primaria son slices posteriores.';

export const LIMITE_DE_ROL =
  'El módulo describe con fuente y fecha; ni certifica sostenibilidad ni promueve inversión: «distinguido» no es «habilitado», aplicado a obra y a proyecto.';

export interface FuenteAndes {
  organismo: string;
  titulo: string;
  fecha: string;
  /** Sin URL declarada → null (R15: la afirmación queda unverified). */
  enlace: string | null;
  estado: 'verificada' | 'unverified';
}

export type VacioDeclarado = 'sin_fuente_ingestada' | 'unverified';

// ---------- NODOS: la franja de altura compartida ----------

export interface NodoAndes {
  key: string;
  nombre: string;
  rol: 'altura' | 'borde';
  datos_ingestados: null;
}

// Orden de aparición en el diseño ratificado (Iteración 7, canvas §2.7).
export const NODOS_ANDES: readonly NodoAndes[] = [
  { key: 'iglesia', nombre: 'Iglesia', rol: 'altura', datos_ingestados: null },
  { key: 'calingasta', nombre: 'Calingasta', rol: 'altura', datos_ingestados: null },
  { key: 'jachal', nombre: 'Jáchal (borde)', rol: 'borde', datos_ingestados: null },
] as const;

export const FRANJA_ALTURA =
  'La franja de altura (más de 2.000 m) comparte tres fenómenos: el patrimonio profundo, la minería de grande escala y el banco de nieve y glaciares que bebe el oasis. Un nodo no compite con otro (anti-ranking).';

// ---------- M-ANDES-PATRIMONIO: geo sensible máxima ----------

export const PATRIMONIO = {
  titulo: 'Patrimonio profundo de altura',
  /** Regla Qhapaq Ñan de 3 niveles ratificada: el tramo Angualasto–Colangüil
   * NO se demuestra como inca sin fuente primaria → nivel declarado. */
  regla_qhapaq_nan: 'Tres niveles de afirmación sobre el Qhapaq Ñan: declarado, hipotético y not_demonstrated_inca. El tramo Angualasto–Colangüil queda not_demonstrated_inca hasta evidencia primaria ingerida.',
  nivel_angualasto_colanguil: 'not_demonstrated_inca',
  /** Geo sensible máxima: el módulo JAMÁS publica geometría puntual de
   * sitios patrimoniales; el acceso es por capas federadas (IGN C6). */
  capa_federada: 'sin_fuente_ingestada',
  ansilta: 'Cultura Ansilta: referencia de la regla de fechados; sin fechados 14C propios ingeridos → null (R15).',
  fechados_14c: null,
  vacio: 'sin_fuente_ingestada',
} as const;

// ---------- M-ANDES-MINERIA: estados honestos, sin certificar ni promocionar ----------

export interface ProyectoMinero {
  nombre: string;
  estado_declarado: string;
  fecha_estado: string;
  /** Sin URL de fuente primaria cargada → unverified (R15); completar URLs
   * es del slice de ingesta. */
  fuente: FuenteAndes | null;
  estado_evidencia: 'unverified';
}

export const MINERIA: readonly ProyectoMinero[] = [
  {
    nombre: 'El Pachón',
    estado_declarado: '21.246 m avanzados / 53 pozos, campaña 2025-2026',
    fecha_estado: '2026-01-01',
    fuente: null,
    estado_evidencia: 'unverified',
  },
  {
    nombre: 'Veladero',
    estado_declarado: 'producción -45% en 3T 2026',
    fecha_estado: '2026-01-01',
    fuente: null,
    estado_evidencia: 'unverified',
  },
  {
    nombre: 'Gualcamayo',
    estado_declarado: 'del cierre a la reconversión (RIGI)',
    fecha_estado: '2026-01-01',
    fuente: null,
    estado_evidencia: 'unverified',
  },
] as const;

export const REGLA_MINERIA =
  'La plataforma describe y enlaza estados declarados con fecha; jamás certifica sostenibilidad ni promueve inversión. Los estados sin URL de fuente primaria quedan unverified (R15).';

// ---------- M-ANDES-BANCO: capa compartida con M-CLIMA-BANCO ----------

export const BANCO = {
  titulo: 'Banco de nieve y glaciares (el agua que bebe el oasis)',
  /** UNA sola capa con M-CLIMA-BANCO: dos dueños declarados, cruce por
   * clave — jamás datos duplicados ni capas gemelas. */
  dueños: ['M-ANDES (corredor andino)', 'M-CLIMA (banco de agua)'],
  regla_cruce: 'Una sola capa nivo-glaciológica: M-ANDES y M-CLIMA la comparten con dos dueños declarados; el cruce es por clave, sin duplicar datos.',
  /** Ley 26.639 (2008) como referencia normativa; URL a fuente oficial se
   * carga en el slice de ingesta → unverified (R15). */
  referencia_normativa: 'Ley 26.639 — Régimen de Presupuestos Mínimos de Preservación de Glaciares y del Ambiente Periglacial',
  fuente_normativa: {
    organismo: 'Ley 26.639 (InfoLEG)',
    titulo: 'Preservación de glaciares y del ambiente periglacial',
    fecha: '2008-10-30',
    enlace: null,
    estado: 'unverified',
  } as FuenteAndes,
  capa_ingerida: null,
  vacio: 'sin_fuente_ingestada',
} as const;
