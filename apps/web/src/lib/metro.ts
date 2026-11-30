// Épica EXTENSIÓN GEOGRÁFICA #685 — M-METRO: aterrizaje v1 (#689).
// Módulo metropolitano bajo #lab: la microrregión Gran San Juan como unidad
// inter-nodo. Fuente única de verdad en esta lib; el panel es presentación
// pura. REGLAS: 0 rutas nuevas (openapi v7.54.0, 83 paths, intacta — R9 por
// verificación); R15: null ≠ 0 — los fenómenos nacen como referencia de
// diseño ratificado (unverified) hasta ingesta UNIDE/Catastro (ECO-5); el
// módulo describe la microrregión, no planifica urbana ni rige catastro.

export const SIN_INGESTA_DE_SERVIDOR =
  'M-METRO v0.1 no lee ni escribe al servidor: nodos y fenómenos son declarativos (diseño ratificado); LCZ, mercado de suelo y matrices pendulares quedan vacíos declarados hasta ingesta UNIDE/Catastro (ECO-5).';

export const LIMITE_DE_ROL =
  'Límite de rol: el módulo describe la microrregión y organiza la lectura inter-nodo; no planifica el territorio urbano ni rige catastro. Ordenanzas, catastro y plan urbano pertenecen a los municipios y a la provincia.';

/** Nodos del área metropolitana, en orden de aparición (anti-ranking, sin puntaje). */
export interface NodoMetro {
  id: string;
  nombre: string;
  rol_microrregion: string;
}

export const NODOS_METRO: readonly NodoMetro[] = [
  { id: 'metro-capital', nombre: 'Capital', rol_microrregion: 'centro administrativo y de servicios de la microrregión' },
  { id: 'metro-rawson', nombre: 'Rawson', rol_microrregion: ' continuo urbano con Capital; especialización comercial' },
  { id: 'metro-chimbas', nombre: 'Chimbas', rol_microrregion: 'continuo urbano norte; dinámica residencial' },
  { id: 'metro-rivadavia', nombre: 'Rivadavia', rol_microrregion: 'eje oeste; transición urbano-rural' },
  { id: 'metro-santa-lucia', nombre: 'Santa Lucía', rol_microrregion: 'corredor sur del gran San Juan' },
] as const;

/** Fenómenos metropolitanos: referencia del diseño ratificado, no datos medidos. */
export interface FenomenoMetro {
  id: string;
  nombre: string;
  detalle: string;
  /** referencia_diseño: estructura del diseño ratificado; sin fuente ingerida (unverified, R15). */
  estado: 'referencia_diseño';
  fuente: null;
}

export const FENOMENOS: readonly FenomenoMetro[] = [
  {
    id: 'metro-f-isla-calor',
    nombre: 'Isla de calor continua del gran San Juan',
    detalle: 'El continuo urbano Capital–Rawson–Chimbas como unidad térmica; requiere LCZ/LST ingerida para afirmar algo más.',
    estado: 'referencia_diseño',
    fuente: null,
  },
  {
    id: 'metro-f-suelo',
    nombre: 'Mercado de suelo metropolitano',
    detalle: 'Diferenciales de valor del suelo entre nodos; dependencia directa de UNIDE/Catastro (ECO-5).',
    estado: 'referencia_diseño',
    fuente: null,
  },
  {
    id: 'metro-f-pendular',
    nombre: 'Pulso pendular diario',
    detalle: 'Movimientos diarios entre nodos; solo matrices AGREGADAS con k ≥ 5 (ADR-069), jamás individuos.',
    estado: 'referencia_diseño',
    fuente: null,
  },
  {
    id: 'metro-f-zonda',
    nombre: 'Cuenca aérea del Zonda',
    detalle: 'El viento Zonda como fenómeno que atraviesa toda la microrregión; articula con M-CLIMA (#686).',
    estado: 'referencia_diseño',
    fuente: null,
  },
  {
    id: 'metro-f-salud',
    nombre: 'Red de salud regional',
    detalle: 'Los nodos comparten red hospitalaria regional; lectura inter-nodo, no por jurisdicción.',
    estado: 'referencia_diseño',
    fuente: null,
  },
] as const;

/** Estructura CALOR / SUELO / PENDULAR: nace con vacíos declarados (regla 8 de la épica). */
export interface EstructuraMetro {
  id: string;
  nombre: string;
  detalle: string;
  estado: 'sin_fuente_ingestada';
  dependencia: string;
}

export const ESTRUCTURA: readonly EstructuraMetro[] = [
  {
    id: 'metro-calor',
    nombre: 'M-METRO-CALOR',
    detalle: 'LCZ/LST por nodo: sin fuente ingerida; vacío declarado.',
    estado: 'sin_fuente_ingestada',
    dependencia: 'UNIDE / ingesta satelital',
  },
  {
    id: 'metro-suelo',
    nombre: 'M-METRO-SUELO',
    detalle: 'Land value capture y diferenciales de suelo: sin fuente ingerida; vacío declarado.',
    estado: 'sin_fuente_ingestada',
    dependencia: 'UNIDE / Catastro (ECO-5)',
  },
  {
    id: 'metro-pendular',
    nombre: 'M-METRO-PENDULAR',
    detalle: 'Matrices origen-destino agregadas con k ≥ 5 (ADR-069): sin datos; vacío declarado, jamás individuos.',
    estado: 'sin_fuente_ingestada',
    dependencia: 'ECO-5 + regla ADR-069 explícita',
  },
] as const;

/** La única cifra disponible hoy: conteos territoriales IT-R4 (LIC-01/LIC-02). */
export const CONTOS_HONESTOS =
  'Las únicas cifras disponibles hoy para los nodos son los conteos territoriales IT-R4 (LIC-01/LIC-02); todo lo demás en este módulo es estructura de diseño con vacío declarado (null ≠ 0).';
