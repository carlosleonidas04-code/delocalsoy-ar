// ÁREA DE INTELIGENCIA TERRITORIAL — MIT-R1 (épica #757): módulo
// transversal M-IT que formaliza la base teórica de la plataforma bajo
// #lab. Esta lib es la FUENTE ÚNICA de verdad: el panel es presentación
// pura y jamás trae datos de servidor. DECISIÓN DH (05/12/2026): SOLO
// INSPIRACIÓN DE DISEÑO (patrón IICA) — formulación propia de los
// conceptos de la tradición de la Inteligencia Territorial; sin citas
// literales en producto ni lib; el libro de referencia NO entra a RAG ni
// al catálogo de fuentes C6. REGLAS: 0 rutas nuevas (openapi v7.54.0, 83
// paths, intacta — R9 por verificación); anti-ranking (jamás orden,
// puntaje ni comparación entre nodos o personas); R15: null ≠ 0.

export const SIN_INGESTA_DE_SERVIDOR =
  'MIT-R1 v0.1 no lee ni escribe al servidor: el módulo M-IT declara estructuras conceptuales con estado y correlato de plataforma, sin ingesta. La conexión con datos es un slice posterior por compuerta.';

export const LIMITE_DE_ROL =
  'M-IT es un panel conceptual-metodológico bajo #lab. No ordena territorios, no habilita ni restringe usos del suelo, no reemplaza instrumentos de planificación oficial, no es sirena ni autoridad de ordenamiento. No puntúa ni compara personas ni nodos: las estructuras se muestran por orden de aparición del diseño ratificado (anti-ranking).';

export const REGLA_USO_FUENTE =
  'El módulo opera con formulación propia de los conceptos de la tradición de la Inteligencia Territorial (Girardot; Bozzano y equipo, 2012): sin citas literales en producto ni en lib, sin registro en RAG ni en el catálogo de fuentes C6 (decisión DH: solo inspiración de diseño, patrón IICA). Cada estructura lleva su fundamento y su estado declarado.';

export const REGLA_DECLARACION =
  'Toda estructura nace con estado explícito: referencia_teorica (estructura conceptual), sin_ingesta (correlato de plataforma sin datos) o sin_fuente_ingestada (hueco replicado honestamente, que no es un cero). Los vacíos se declaran, jamás se calculan (null ≠ 0, R15).';

export const REGLA_MICRO_TRANSFORMACION =
  'La micro-transformación la declara quien la vivió: la plataforma jamás la atribuye, calcula ni interpreta por otros. Ningún campo de M-IT puntúa personas (anti-ranking).';

export const REGLA_NO_FUSION_ESTADOS =
  'Cuando una ancla histórica declara fase_oficial (p. ej. el Decreto 1719-MlyT-06 de la banda de contención, MIT-R5), queda JAMÁS fusionada con estado_evidencia: la fase oficial es una cosa, la evidencia verificable es otra (patrón Agua Negra #691).';

export type EstadoEstructura = 'referencia_teorica' | 'sin_ingesta' | 'sin_fuente_ingestada';

export interface Triangulacion {
  key: string;
  nombre: string;
  /** Objeto de la triangulación (estudio / intervención / transformación). */
  objeto: string;
  fundamento: string;
  estado: EstadoEstructura;
}

/** Cinco triangulaciones, de la más abstracta a la más cercana a la gente. */
export const TRIANGULACIONES: readonly Triangulacion[] = [
  {
    key: 'T1',
    nombre: 'Paradigmática',
    objeto: 'El marco de conocimiento: todo saber es local y total, busca constituirse en autoconocimiento y aspira a volverse sentido común.',
    fundamento: 'El conocimiento territorial parte de un paradigma que reconoce la localidad del saber sin renunciar a su totalidad y lo orienta a la transformación.',
    estado: 'referencia_teorica',
  },
  {
    key: 'T2',
    nombre: 'Teórica',
    objeto: 'La articulación de teorías sociales, teorías territoriales (el territorio usado) y teorías de la transformación.',
    fundamento: 'El análisis territorial requiere articular tres familias teóricas: cómo se organizan las relaciones sociales, cómo se usa el territorio y cómo se produce el cambio.',
    estado: 'referencia_teorica',
  },
  {
    key: 'T3',
    nombre: 'Objeto de estudio',
    objeto: 'La tríada social procesos-lugares-actores, con los procesos como explicación principal.',
    fundamento: 'El territorio se estudia como tríada inseparable: los procesos atraviesan lugares y los lugares están habitados por actores.',
    estado: 'referencia_teorica',
  },
  {
    key: 'T4',
    nombre: 'Objeto de intervención',
    objeto: 'El triple proceso de co-construcción: personas en sujetos, espacios en territorios, ideas en proyectos.',
    fundamento: 'Intervenir es acompañar simultáneamente tres construcciones: sujetos que se organizan, territorios que se apropian y proyectos que se concretan, con estilos ascendente y descendente a la vez.',
    estado: 'referencia_teorica',
  },
  {
    key: 'T5',
    nombre: 'Objeto de transformación',
    objeto: 'Identidades, necesidades y sueños verificadas por los propios sujetos; micro-transformaciones declaradas por quien las vivió.',
    fundamento: 'El resultado de la intervención se verifica en las identidades, necesidades y sueños de la gente, y solo quien vivió la transformación puede declararla.',
    estado: 'referencia_teorica',
  },
];

export interface Fase {
  clave: string;
  nombre: string;
  descripcion: string;
}

/** Cinco fases del proceso, de la abstracción a la transformación. */
export const FASES: readonly Fase[] = [
  { clave: 'F1', nombre: 'Saberes y sujetos', descripcion: 'Reconocer quiénes saben qué en el territorio: los saberes existen antes y fuera del experto.' },
  { clave: 'F2', nombre: 'Territorios y lugares', descripcion: 'Delimitar los territorios y lugares donde los saberes se usan y se viven.' },
  { clave: 'F3', nombre: 'Puntos de vista', descripcion: 'Mirar el territorio desde perspectivas complementarias: emancipación, poderes, capitales, ambiente, estado-mercado-comunidad y la triada social.' },
  { clave: 'F4', nombre: 'Inteligencia territorial', descripcion: 'El qué hacer, con quién y cómo: se elige por acuerdo entre los actores, jamás impuesto por el experto.' },
  { clave: 'F5', nombre: 'Transformación', descripcion: 'Micro-transformaciones verificadas por los propios sujetos; la transformación atraviesa siempre las fases previas.' },
];

export interface CriterioSkypa {
  key: string;
  nombre: string;
  definicion: string;
  estado: EstadoEstructura;
}

/** Ocho criterios científicos de un proyecto territorial en equipo. */
export const CRITERIOS_SKYPA: readonly CriterioSkypa[] = [
  { key: 'S1', nombre: 'Tríada social', definicion: 'El proyecto trabaja simultáneamente procesos, lugares y actores, sin reducir uno a otro.', estado: 'referencia_teorica' },
  { key: 'S2', nombre: 'Cuatro patas de la mesa', definicion: 'Ciudadanos, políticos, empresarios y científicos participan como pares coordinados; no hay caciques ni indios.', estado: 'referencia_teorica' },
  { key: 'S3', nombre: 'Individuo → grupo → equipo', definicion: 'El tránsito de la persona al grupo y del grupo al equipo es condición de proyecto; el individuo aislado no construye territorio.', estado: 'referencia_teorica' },
  { key: 'S4', nombre: 'Top-down y bottom-up simultáneos', definicion: 'Las dos direcciones del cambio operan a la vez: iniciativa desde arriba y desde abajo sin jerarquía de valor.', estado: 'referencia_teorica' },
  { key: 'S5', nombre: 'Capacidad de adaptación', definicion: 'El equipo se ajusta a los cambios del contexto sin perder su horizonte.', estado: 'referencia_teorica' },
  { key: 'S6', nombre: 'Capacidad de control horizontal', definicion: 'El control del proyecto lo ejerce el conjunto, no una cúpula.', estado: 'referencia_teorica' },
  { key: 'S7', nombre: 'Capacidad de transformación', definicion: 'El proyecto produce micro-transformaciones verificables en conciencias, espíritus, miradas, acciones y objetos.', estado: 'referencia_teorica' },
  { key: 'S8', nombre: 'Capacidad de locusglobalización', definicion: 'El proyecto conecta su lugar con los flujos globales sin disolverse en ellos: piensa global, actúa desde el locus.', estado: 'referencia_teorica' },
];

export interface TipoTerritorio {
  key: string;
  nombre: string;
  descripcion: string;
  /** Correlato de plataforma declarado para este tipo. */
  correlatoPlataforma: string;
  estadoCorrelato: EstadoEstructura;
}

/** Siete tipos de lectura del territorio, cada uno con su correlato de plataforma. */
export const TIPOS_TERRITORIO: readonly TipoTerritorio[] = [
  {
    key: 'ter-real',
    nombre: 'Real',
    descripcion: 'El territorio material: usos del suelo, redes y parcelario que se pueden analizar directamente.',
    correlatoPlataforma: 'Capas de usos y redes del Atlas, federadas del IGN (C6).',
    estadoCorrelato: 'sin_ingesta',
  },
  {
    key: 'ter-vivido',
    nombre: 'Vivido',
    descripcion: 'La percepción compartida por muchos sujetos de su propio territorio.',
    correlatoPlataforma: 'Reportes ciudadanos con evidencia y estados honestos (compuerta DL-7).',
    estadoCorrelato: 'sin_ingesta',
  },
  {
    key: 'ter-legal',
    nombre: 'Legal',
    descripcion: 'Códigos, ordenanzas y límites que prescriben el territorio.',
    correlatoPlataforma: 'Códigos y catastro (ECO-5, pendiente externo).',
    estadoCorrelato: 'sin_ingesta',
  },
  {
    key: 'ter-pensado',
    nombre: 'Pensado',
    descripcion: 'La síntesis explicativa que combina lo real, lo vivido y las tendencias.',
    correlatoPlataforma: 'Fichas v1 y síntesis de fenómenos por nodo.',
    estadoCorrelato: 'sin_ingesta',
  },
  {
    key: 'ter-posible',
    nombre: 'Posible',
    descripcion: 'Los escenarios propositivos, equitativos y sustentables que el territorio admite.',
    correlatoPlataforma: 'Corredores hipótesis v0.1 (capa 4 del Atlas, NCAP-R4) y el Laboratorio de Futuros (MORF).',
    estadoCorrelato: 'sin_ingesta',
  },
  {
    key: 'ter-proyectado',
    nombre: 'Proyectado',
    descripcion: 'Obras y planes con expediente y plazo, en investigación o en ejecución.',
    correlatoPlataforma: 'Proyectos tipo P-01..P-20 con estado declarado.',
    estadoCorrelato: 'sin_ingesta',
  },
  {
    key: 'ter-inteligente',
    nombre: 'Inteligente',
    descripcion: 'El territorio como producto: reducción verificada de la vulnerabilidad social y ambiental vía proyectos con logros colectivos. Hipótesis operativa: un territorio es inteligente cuando cumple al menos cuatro criterios de proyecto en equipo.',
    correlatoPlataforma: 'Producto de la plataforma completa; aún sin medición',
    estadoCorrelato: 'sin_fuente_ingestada',
  },
];

export interface ConceptoStlocus {
  key: string;
  nombre: string;
  variables: readonly string[];
}

/** Siete conceptos operacionales de la matriz de lugares (micro/meso escala). */
export const CONCEPTOS_STLOCUS: readonly ConceptoStlocus[] = [
  { key: 'STL1', nombre: 'Territorialidades', variables: ['urbana', 'periurbana', 'rural', 'natural'] },
  { key: 'STL2', nombre: 'Vocaciones', variables: ['central', 'residencial', 'recreativa', 'industrial', 'equipamiento', 'productiva intensiva', 'agropecuaria extensiva', 'minero-extractiva', 'portuaria', 'reserva natural', 'otras'] },
  { key: 'STL3', nombre: 'Racionalidades', variables: ['ambiental', 'económica', 'social'] },
  { key: 'STL4', nombre: 'Procesos', variables: ['sinérgicos', 'conflictivos'] },
  { key: 'STL5', nombre: 'Tendencias', variables: ['valorización', 'vulnerabilidad', 'accesibilidad', 'otras'] },
  { key: 'STL6', nombre: 'Actores', variables: ['públicos', 'privados', 'ciudadanos'] },
  { key: 'STL7', nombre: 'Espacialidades', variables: ['absoluta', 'relativa', 'relacional'] },
];

/** Tres rangos de registro de cada variable de lugar. */
export const RANGOS_REGISTRO_STLOCUS: readonly string[] = [
  'importante',
  'secundaria',
  'poco relevante o ausente',
];

export interface TipoCartografico {
  key: string;
  nombre: string;
  criterio: string;
}

/** Cuatro tipos de cartografía con su criterio de prioridad. */
export const TIPOS_CARTOGRAFIA_PORTULANO: readonly TipoCartografico[] = [
  { key: 'cart-inventario', nombre: 'Inventario', criterio: 'La precisión prima sobre la claridad: el mapa registra sin jerarquizar.' },
  { key: 'cart-analisis', nombre: 'Análisis', criterio: 'Una variable por mapa: cada hoja responde una sola pregunta.' },
  { key: 'cart-correlacion', nombre: 'Correlación', criterio: 'Dos o más variables cruzadas para mostrar relaciones.' },
  { key: 'cart-sintesis', nombre: 'Síntesis', criterio: 'Tipologías y mapas para ver y para leer: la claridad prima sobre el detalle.' },
];

/** Tres momentos del proceso cartográfico. */
export const MOMENTOS_CARTOGRAFICOS: readonly string[] = [
  'conceptual (tema, objetivos, recolección)',
  'cartográfico (documento y niveles de lectura, escala y mapa base, medición, selección, título y leyenda, diseño, semiología, procedimientos)',
  'comunicación (interpretación y test de eficacia)',
];

export const REGLA_TEST_EFICACIA =
  'Test de eficacia de cada capa: un mapa legible responde una pregunta elemental en pocos segundos; un mapa claro responde una pregunta de conjunto. Toda capa nueva declara su tipo (inventario, análisis, correlación o síntesis), sus niveles de lectura y su utilidad explícita para el proyecto.';

export interface ConceptoObservatorio {
  key: string;
  nombre: string;
  definicion: string;
}

/** Ocho conceptos del observatorio territorial como ámbito institucional. */
export const CONCEPTOS_OIDTE: readonly ConceptoObservatorio[] = [
  { key: 'O1', nombre: 'Herramienta con sustento científico', definicion: 'Ámbito de intervención política, social y económica apoyado en método verificable.' },
  { key: 'O2', nombre: 'Ámbito de discusión y priorización', definicion: 'Constituye espacios de discusión, negociación y priorización de iniciativas.' },
  { key: 'O3', nombre: 'Dimensionador de iniciativas', definicion: 'Dimensiona potencialidad, grado de conflicto y tiempos de cada iniciativa.' },
  { key: 'O4', nombre: 'Puesta en común orientada al logro', definicion: 'Promueve la comunicación entre actores orientada a resultados.' },
  { key: 'O5', nombre: 'Catalizador, termómetro y barómetro', definicion: 'Espacio catalizador: el entusiasmo y el consenso miden factibilidad (termómetro) y las presiones y conflictos se explicitan (barómetro).' },
  { key: 'O6', nombre: 'Metodología y seguimiento', definicion: 'Ámbito de metodología científica con seguimiento, co-construcción del conocimiento y jerarquías de iniciativas por acuerdos explícitos.' },
  { key: 'O7', nombre: 'Instalación abierta y perdurable', definicion: 'Se instala abierto, horizontal y perdurable, con un primer logro en corto plazo que encolumna a la sociedad.' },
  { key: 'O8', nombre: 'Apropiación multiactor', definicion: 'La apropiación es de grupos y equipos multiactor; los recursos se orientan a beneficiarios, jamás a consultores ni funcionarios.' },
];

/** Tres ejes conductores del observatorio. */
export const LEIT_MOTIV_OBSERVATORIO: readonly string[] = [
  'tiempo',
  'construcción colectiva del territorio',
  'transformación colectiva',
];

export interface EjeInti {
  key: string;
  nombre: string;
  /** Módulo o superficie de la plataforma asociada a este eje. */
  moduloAsociado: string;
  estado: EstadoEstructura;
}

/** Seis ejes transversales de la tradición, con su mapeo a la plataforma. */
export const EJES_INTI: readonly EjeInti[] = [
  { key: 'eje-territorio', nombre: 'Territorio', moduloAsociado: 'Atlas territorial (capas y conteos honestos)', estado: 'referencia_teorica' },
  { key: 'eje-inteligencia', nombre: 'Inteligencia', moduloAsociado: 'Módulo M-IT (este módulo)', estado: 'referencia_teorica' },
  { key: 'eje-gobernanza', nombre: 'Gobernanza', moduloAsociado: 'Bloque 9 (actores con consentimiento) y acuerdos de la DH', estado: 'referencia_teorica' },
  { key: 'eje-observacion', nombre: 'Observación', moduloAsociado: 'LIC-01 (observatorio de indicadores)', estado: 'referencia_teorica' },
  { key: 'eje-vulnerabilidad', nombre: 'Vulnerabilidad', moduloAsociado: 'LIC-04 (riesgo y resiliencia) y capas de amenaza', estado: 'referencia_teorica' },
  { key: 'eje-genero', nombre: 'Género', moduloAsociado: 'Familias de indicadores de género (LIC-01, sin fuente)', estado: 'sin_fuente_ingestada' },
];

export interface MicroTransformacion {
  key: string;
  tipo: string;
  descripcion: string;
}

/** Cinco tipos de micro-transformación (REGLA_MICRO_TRANSFORMACION aplica). */
export const MICRO_TRANSFORMACIONES: readonly MicroTransformacion[] = [
  { key: 'MT1', tipo: 'Conciencias', descripcion: 'Cambios en la comprensión que cada sujeto tiene de su propia situación y de su capacidad de actuar.' },
  { key: 'MT2', tipo: 'Espíritus', descripcion: 'Cambios en la disposición y el ánimo con que los sujetos se encuentran con los demás y con su territorio.' },
  { key: 'MT3', tipo: 'Miradas', descripcion: 'Cambios en cómo los sujetos ven su territorio: nuevas preguntas y nuevas lecturas.' },
  { key: 'MT4', tipo: 'Acciones', descripcion: 'Cambios en lo que los sujetos hacen concretamente en y con su territorio.' },
  { key: 'MT5', tipo: 'Objetos', descripcion: 'Cambios materiales verificables: obras, registros, herramientas, espacios.' },
];

export interface AspectoHipotesis {
  key: string;
  aspecto: string;
}

/** Los cuatro aspectos verificables de la hipótesis general de la IT. */
export const ASPECTOS_HIPOTESIS_GENERAL: readonly AspectoHipotesis[] = [
  { key: 'H1', aspecto: 'Promover sentido de comunidad valorizando identidades multiculturales y biodiversas.' },
  { key: 'H2', aspecto: 'Responder a necesidades materiales acuciantes.' },
  { key: 'H3', aspecto: 'Reducir y amortiguar el despilfarro de recursos.' },
  { key: 'H4', aspecto: 'Generar condiciones para que las personas canalicen sueños, expectativas y anhelos.' },
];

export const HIPOTESIS_GENERAL =
  'La transformación territorial con inteligencia territorial es un proceso de co-construcción simultánea de sujetos, territorios y proyectos, orientado por las identidades, necesidades y sueños de la gente. Cautela honesta del propio campo: en varias iniciativas estos aspectos fueron más discursivos en el investigador que reales, vividos y apropiados por la gente. La plataforma declara esta cautela y la aplica a sí misma.';

export const PIE_FUENTE_MODULO =
  'Marco conceptual propio del módulo M-IT, inspirado en la tradición de la Inteligencia Territorial (Girardot; Bozzano y equipo, 2012, EDULP-UNLP). Solo inspiración de diseño (decisión DH): sin citas literales, sin RAG, sin alta en el catálogo de fuentes.';

/** MIT-R2 (#759): el campo tipo_cartografico de METADATOS_BLOQUE queda
 * declarado por el protocolo Portulano (docs/it/) y NACE VACÍO declarado:
 * ninguna capa existente se marca sin orden expresa de la DH; cada capa
 * nueva declara su tipo al publicarse (null ≠ 0, R15). */
export const CAMPO_TIPO_CARTOGRAFICO_CAPAS: {
  campo: string;
  destino: string;
  valores: readonly string[];
  estadoInicial: string;
  protocolo: string;
  estado: EstadoEstructura;
} = {
  campo: 'tipo_cartografico',
  destino: 'METADATOS_BLOQUE del Atlas y capas del Laboratorio GIS',
  valores: TIPOS_CARTOGRAFIA_PORTULANO.map((t) => t.nombre),
  estadoInicial:
    'Vacío declarado: ninguna capa existente está marcada (que no es un cero); se llena por orden expresa de la DH o al publicar una capa nueva.',
  protocolo: 'docs/it/PORTULANO-PROTOCOLO-CARTOGRAFICO.md v0.1',
  estado: 'sin_ingesta',
};

/** MIT-R3 (#760): método rector EIDT — Entendimiento, Inteligencia,
 * Desarrollo. La tabla declara qué fase sirve cada módulo de la
 * plataforma (trazabilidad estática; ver docs/it/EIDT-METODO-RECTOR.md). */
export const REGLA_EIDT =
  'La plataforma opera en tres tiempos simultáneos y acumulativos: Entendimiento (diagnóstico co-construido), Inteligencia (el qué hacer, con quién y cómo, por acuerdo entre actores) y Desarrollo (micro-transformaciones declaradas por los sujetos que las vivieron). Un módulo puede servir a dos tiempos; su fase principal queda declarada.';

export type FaseEidt = 'Entendimiento' | 'Inteligencia' | 'Desarrollo';

export interface FaseEidtModulo {
  fase: FaseEidt;
  modulos: readonly string[];
  descripcion: string;
}

export const FASES_EIDT_MODULOS: readonly FaseEidtModulo[] = [
  {
    fase: 'Entendimiento',
    modulos: ['M-CLIMA', 'M-ALUVIÓN', 'M-CUENCA', 'M-ZONDA', 'Reportes ciudadanos (DL-7)'],
    descripcion: 'Diagnóstico co-construido con estados honestos y vacíos declarados.',
  },
  {
    fase: 'Inteligencia',
    modulos: ['LIC-01 (observatorio)', 'M-IT (este módulo)', 'Atlas territorial', 'Laboratorio GIS', 'Acuerdos de la DH'],
    descripcion: 'El qué hacer, con quién y cómo: indicadores, capas y estándares orientan la decisión por acuerdo.',
  },
  {
    fase: 'Desarrollo',
    modulos: ['Sello de micro-logro (matriz de sellos)', 'Bloque 9 (actores con consentimiento)', 'Estados de reporte'],
    descripcion: 'Micro-transformaciones declaradas por los sujetos que las vivieron; jamás atribuidas por otros.',
  },
];

/** MIT-R4 (#761): campos de lugar para la plantilla de nodo, matriz
 * Stlocus (docs/it/STLOCUS-MATRIZ-LUGARES.md). Nacen VACÍOS declarados:
 * nadie los completa desde la UI en v0.1; compuerta futura por DL-7. */
export interface CampoLugarNodo {
  campo: string;
  conceptoStlocus: string;
  descripcion: string;
}

export const CAMPOS_LUGAR_NODO: readonly CampoLugarNodo[] = [
  { campo: 'lugar_territorialidad', conceptoStlocus: 'Territorialidades', descripcion: 'Carácter del lugar: urbano, periurbano, rural o natural.' },
  { campo: 'lugar_vocacion', conceptoStlocus: 'Vocaciones', descripcion: 'Vocación dominante del lugar (central, residencial, productiva, etc.).' },
  { campo: 'lugar_racionalidad', conceptoStlocus: 'Racionalidades', descripcion: 'Racionalidad prevalente: ambiental, económica o social.' },
  { campo: 'lugar_proceso', conceptoStlocus: 'Procesos', descripcion: 'Procesos en juego: sinérgicos o conflictivos.' },
  { campo: 'lugar_tendencia', conceptoStlocus: 'Tendencias', descripcion: 'Tendencia observable: valorización, vulnerabilidad, accesibilidad u otras.' },
  { campo: 'lugar_actores', conceptoStlocus: 'Actores', descripcion: 'Tipos de actores presentes: públicos, privados, ciudadanos.' },
  { campo: 'lugar_espacialidad', conceptoStlocus: 'Espacialidades', descripcion: 'Lectura espacial: absoluta, relativa o relacional.' },
];

export const REGLA_CAMPOS_LUGAR_NODO =
  'Los campos de lugar de la plantilla de nodo nacen VACÍOS declarados (null ≠ 0, R15): nadie los completa desde la UI en v0.1; se llenan solo por compuerta con relevamiento acreditado (DL-7) y fuentes declaradas (satelital, catastro, ordenamiento, referentes con consentimiento), jamás de memoria. Cada variable se registra en 3 rangos: importante, secundaria, poco relevante o ausente.';

/** MIT-R5 (#762): anclas territoriales San Juan del marco, por cruce de
 * clave en los módulos existentes, SIN duplicar registros. UNSJ-fuera:
 * la autoría de los capítulos se usa como fuente por su objeto, nunca
 * como actora. */
export const REGLA_ANCLAS_IT =
  'Las anclas históricas del marco en los módulos San Juan entran unverified por cruce de clave, sin duplicar registros: fase_oficial histórica jamás fusionada con estado_evidencia (patrón Agua Negra #691), fuente del capítulo declarada, y la universidad autora se usa como fuente por su objeto, nunca como actora (UNSJ-fuera).';

export interface AnclaIT {
  id: string;
  nombre: string;
  detalle: string;
  /** Fase oficial histórica; JAMÁS fusionada con estado_evidencia. */
  fase_oficial: string | null;
  estado_evidencia: 'unverified';
  fuente_capitulo: string;
}

/** Nota de cruce pendiente: la referencia a M-RURAL (el oasis como
 * territorio vivido de Z4) espera la épica del área de desarrollo rural,
 * cuyo aterrizaje no está en main todavía. */
export const CRUCE_M_RURAL_PENDIENTE =
  'La referencia del ancla oasis intermontanos a M-RURAL (territorio vivido de Z4) queda pendiente: ese módulo está diseñado y ratificado pero sin aterrizaje en main; el cruce se hará cuando aterrice, sin duplicar registros.';
