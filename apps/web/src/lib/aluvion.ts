// Épica EXTENSIÓN GEOGRÁFICA #685 — M-ALUVIÓN: aterrizaje v1 (#687).
// Módulo del riesgo aluvional bajo #lab. Esta lib es la FUENTE ÚNICA de
// verdad del módulo: el panel es presentación pura. REGLAS: 0 rutas nuevas
// (openapi v7.54.0, 83 paths, intacta — R9 por verificación); regla
// M-ALUV-INV: sin fuente NO entra; geo sensible — sin coordenadas, jamás
// geometría puntual; R15: null ≠ 0 — los vacíos se declaran; límite de rol
// «la plataforma no es sirena» (Defensa Civil y el COPRE mandan).

export const SIN_INGESTA_DE_SERVIDOR =
  'M-ALUVIÓN v0.1 no lee ni escribe al servidor: todo el inventario es estático, con fuente y fecha declaradas. La cartografía de conos aluviales y el inventario completo de eventos son deuda de ingesta (SEGEMAR/MOP, ECO-5).';

export const SIN_GEOMETRIA_PUNTUAL =
  'Geo sensible: los frentes y eventos aluvionales se nombran por territorio, jamás se dibujan como geometría puntual ni exponen coordenadas crudas.';

export interface FuenteAluvion {
  organismo: string;
  titulo: string;
  fecha: string;
  enlace: string | null;
  estado: 'verificada' | 'unverified';
}

export interface EventoAluvional {
  id: string;
  titulo: string;
  fecha: string;
  territorio: string;
  detalle: string;
  fuente: FuenteAluvion;
}

// ---------- M-ALUV-INV: inventario — SOLO eventos verificados con fuente ----------

export const REGISTRO_EVENTOS: readonly EventoAluvional[] = [
  {
    id: 'carrizal-1944',
    titulo: 'Aluvión de Carrizal (localidad desaparecida)',
    fecha: '1944-02-13',
    territorio: 'Iglesia / Calingasta',
    detalle:
      '35 víctimas, caudal estimado 600 m³/s; la localidad de Carrizal desapareció. Memoria fundante del riesgo aluvional en el oeste.',
    fuente: {
      organismo: 'Esper Angillieri — Revista de la Asociación Geológica Argentina (RAGA) 2007',
      titulo: 'Estudio del aluvión de 1944 (referencia del diseño ratificado)',
      fecha: '2007-01-01',
      enlace: null,
      estado: 'unverified',
    },
  },
  {
    id: 'los-erizos-2005',
    titulo: 'Ruptura de laguna de Los Erizos',
    fecha: '2005-01-01',
    territorio: 'Calingasta',
    detalle: 'Ruptura de laguna glaciar con aluvión sobre el departamento (día exacto pendiente de fuente primaria).',
    fuente: {
      organismo: 'Referencia del diseño ratificado (Iteración 7)',
      titulo: 'Ruptura laguna de Los Erizos 2005',
      fecha: '2005-01-01',
      enlace: null,
      estado: 'unverified',
    },
  },
  {
    id: 'santa-rosa-2025',
    titulo: 'Temporal de Santa Rosa',
    fecha: '2025-08-30',
    territorio: 'Gran San Juan (Los Berros, RN 153 / RN 901)',
    detalle: 'Temporal 30-31/08/2025 con más de 3.000 familias afectadas.',
    fuente: {
      organismo: 'Referencia del diseño ratificado (Iteración 7)',
      titulo: 'Temporal Santa Rosa 2025',
      fecha: '2025-08-31',
      enlace: null,
      estado: 'unverified',
    },
  },
  {
    id: 'crecidas-zonda-2026',
    titulo: 'Crecidas de Zonda (verano 2026)',
    fecha: '2026-01-15',
    territorio: 'RP 12',
    detalle: 'Crecidas de enero-febrero 2026 con causa judicial por causa antrópica declarada.',
    fuente: {
      organismo: 'Referencia del diseño ratificado (Iteración 7)',
      titulo: 'Crecidas de Zonda 2026',
      fecha: '2026-02-15',
      enlace: null,
      estado: 'unverified',
    },
  },
  {
    id: 'deshielo-2026',
    titulo: 'Deshielo extraordinario (noviembre 2026)',
    fecha: '2026-11-01',
    territorio: 'Cuenca del río San Juan (avisos de El Pachón y Los Azules)',
    detalle: 'Pico de caudal ~80 m³/s en noviembre 2026, con avisos de los operadores mineros de alta montaña.',
    fuente: {
      organismo: 'Referencia del diseño ratificado (Iteración 7)',
      titulo: 'Deshielo noviembre 2026',
      fecha: '2026-11-30',
      enlace: null,
      estado: 'unverified',
    },
  },
] as const;

// ---------- Frentes: orden de aparición anti-ranking, sin puntaje ----------

export const FRENTES_ALUVIONALES: readonly string[] = [
  'Precordillera oeste',
  'Villicum / Pie de Palo',
  'Sierra Chica / Río Seco - Los Berros',
  'Quebradas del norte',
  'Cauce urbano de Jáchal',
];

// ---------- Vigilancia prestada: la brecha se declara ----------

export const VIGILANCIA_PRESTADA = {
  estado: 'a_verificar',
  brecha:
    'Sin red pública de sensores aluvionales verificada para los frentes: los avisos de altura llegan por informes de los operadores mineros (vigilancia prestada). La brecha se declara, no se tapa.',
  no_es_sirena:
    'La plataforma no es sirena: releva, documenta y enlaza; Defensa Civil y el COPRE mandan.',
  cartografia_conos: 'sin_fuente_ingestada',
} as const;

// ---------- Lecciones del módulo (diseño ratificado, Iteración 7) ----------

export const LECCIONES: readonly string[] = [
  'El cono habitado: el riesgo se instaló donde el aluvión descarga.',
  'La quebrada es pistón: concentra y acelera la crecida.',
  'El aviso llega en minutos: por eso la plataforma jamás es sirena.',
  'Cascadas de eventos: rupturas y taponamientos en cadena.',
  'Vigilancia prestada: la altura la miran los operadores mineros, no una red pública.',
  'Agua y política del suelo: qué se urbaniza aguas abajo decide la víctima.',
];
