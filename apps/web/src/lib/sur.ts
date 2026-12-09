// Épica EXTENSIÓN GEOGRÁFICA #685 — M-SUR: aterrizaje v1 (#695).
// Módulo inter-nodo de la microrregión oasis sur. Lib FUENTE ÚNICA; panel
// presentación pura; sin ingesta de servidor. REGLAS: 0 rutas nuevas
// (openapi v7.54.0, 83 paths, intacta); anti-ranking; R15 null ≠ 0;
// ADR-027 PII; regla del sello ESS M2: el precio y la producción los
// declara quien produce — la plataforma jamás carga ese dato por la
// persona; «la plataforma no es sirena» (igual que M-METRO).

export const SIN_INGESTA_DE_SERVIDOR =
  'M-SUR v0.1 no lee ni escribe al servidor: toda la información del módulo es estática, con fuente y fecha declaradas. La federación de capas y los observatorios de cadena con datos de campaña son slices posteriores.';

export const LIMITE_DE_ROL =
  'Igual que M-METRO: el precio y la producción los declara quien produce (regla del sello ESS M2). La plataforma documenta brechas y estados; jamás carga el dato de una persona productora ni promociona.';

export interface NodoSur {
  key: string;
  nombre: string;
  datos_ingestados: null;
}

// Orden de aparición en el diseño ratificado (Iteración 7, canvas §2.2).
export const NODOS_SUR: readonly NodoSur[] = [
  { key: 'pocito', nombre: 'Pocito', datos_ingestados: null },
  { key: 'sarmiento', nombre: 'Sarmiento', datos_ingestados: null },
  { key: '25-de-mayo', nombre: '25 de Mayo', datos_ingestados: null },
  { key: 'ullum', nombre: 'Ullum', datos_ingestados: null },
  { key: 'zonda', nombre: 'Zonda', datos_ingestados: null },
] as const;

// ---------- M-SUR-CADENAS (DLUI-598): observatorios de cadena ----------

export const CADENAS = {
  titulo: 'Observatorios de cadena (DLUI-598)',
  cultivos: ['vid', 'olivo', 'melón (IG Media Agua)', 'hortaliza'],
  /** Estados honestos de campañas: sin datos de campaña ingeridos →
   * null (R15). El dato lo declara quien produce (sello ESS M2). */
  estados_campana: null,
  regla_produccion: 'El precio y la producción los declara quien produce (sello ESS M2); la plataforma jamás estima ni promedia ese dato.',
  vacio: 'sin_fuente_ingestada',
} as const;

// ---------- M-SUR-PENDULAR: conurbano sur hacia Capital ----------

export const PENDULAR = {
  titulo: 'Conurbano pendular sur hacia Capital',
  /** Sin matriz origen-destino ingerida → null (R15); jamás se estima
   * el pulso pendular con datos de memoria. */
  matriz_ingerida: null,
  texto: 'El pulso pendular sur hacia Capital se declara como fenómeno compartido; sin matriz ingerida el módulo no publica números.',
  vacio: 'sin_fuente_ingestada',
} as const;

// ---------- M-SUR-SIERRA-CHICA: frente aluvional que alimenta M-ALUVIÓN ----------

export interface EventoSierraChica {
  nombre: string;
  fecha: string;
  /** Sin URL de fuente primaria cargada → unverified (R15); los 5
   * eventos de M-ALUVIÓN quedaron igual (mismo estado). */
  fuente: null;
  estado_evidencia: 'unverified';
}

export const SIERRA_CHICA = {
  titulo: 'Frente aluvional compartido de la Sierra Chica',
  /** Alimenta M-ALUVIÓN: el fenómeno se declara compartido, sin
   * duplicar el registro del módulo aluvional (cruce por clave). */
  alimentación: 'alimenta M-ALUVIÓN (épica #685) — fenómeno compartido, sin duplicar el REGISTRO_EVENTOS de ese módulo',
  eventos: [
    { nombre: 'Aluvión de Media Agua', fecha: '2013', fuente: null, estado_evidencia: 'unverified' },
    { nombre: 'Temporal', fecha: '2025', fuente: null, estado_evidencia: 'unverified' },
    { nombre: 'Crecidas', fecha: '2026', fuente: null, estado_evidencia: 'unverified' },
  ] as readonly EventoSierraChica[],
  vacio: 'sin_fuente_ingestada',
} as const;

// ---------- Parques industriales: unverified sin fuente cargada ----------

export const PARQUES_INDUSTRIALES = {
  titulo: 'Parques industriales',
  declarado: '4 operativos en la provincia (sin fuente cargada aún → unverified, R15)',
  fuente: null,
  estado_evidencia: 'unverified',
} as const;

// ---------- MIT-R5 (#762): anclas IT por cruce de clave (unverified) ----------
// Fuente: capítulos de Pocito del marco de inteligencia territorial
// (Bozzano et al., 2012, EDULP). Sin duplicar registros del módulo;
// UNSJ-fuera: fuente por su objeto, la universidad nunca como actora.

import type { AnclaIT } from './it';

export const ANCLAS_IT_SUR: readonly AnclaIT[] = [
  {
    id: 'sur-ancla-pot-pocito',
    nombre: 'POT Pocito: plan de ordenamiento territorial y ambiental departamental en clave de inteligencia territorial',
    detalle:
      'El plan de ordenamiento territorial y ambiental del departamento Pocito leído en clave de inteligencia territorial: instrumento con expediente y plazo que se articula con las demás lecturas del territorio. Antecedente de diseño; NO es estado actual del instrumento.',
    fase_oficial: 'instrumento de ordenamiento en clave IT (antecedente de diseño)',
    estado_evidencia: 'unverified',
    fuente_capitulo: 'Capítulo 5.6 (POT Pocito), Bozzano et al. (2012), EDULP',
  },
  {
    id: 'sur-ancla-configuraciones-pocito',
    nombre: 'Configuraciones de Pocito: lectura del territorio desde los modelos dominantes',
    detalle:
      'Lectura del departamento Pocito desde los modelos dominantes de ocupación y apropiación: configuraciones del territorio como insumo del análisis morfológico de la microrregión oasis sur.',
    fase_oficial: null,
    estado_evidencia: 'unverified',
    fuente_capitulo: 'Capítulo 6.5 (configuraciones de Pocito), Bozzano et al. (2012), EDULP',
  },
] as const;
