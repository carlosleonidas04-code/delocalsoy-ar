// ÁREA DE ALTA CALIDAD DE VIDA SOCIAL — DONUT-R1 (épica #809): módulo
// transversal M-DONUT v0.1, asimilado de la teoría del donut aplicada a
// ciudades (Espacio Seguro y Justo). Esta lib es la FUENTE ÚNICA de verdad:
// el panel es presentación pura y jamás trae datos de servidor. DECISIÓN DH
// (06/12/2026): SOLO INSPIRACIÓN DE DISEÑO (patrón IICA) — formulación
// propia de todos los conceptos; sin citas literales en producto ni lib; la
// obra de referencia NO entra a RAG ni al catálogo de fuentes C6.
// REGLAS: 0 rutas nuevas (openapi intacta — R9 por verificación);
// anti-ranking (jamás orden, puntaje ni comparación entre nodos o personas);
// R15: null ≠ 0; el retrato de nodo nace sin ingesta acreditada.

export const SIN_INGESTA_DE_SERVIDOR =
  'DONUT-R1 v0.1 no lee ni escribe al servidor: el módulo M-DONUT declara los 4 marcos de prosperidad del territorio y la estructura del retrato de nodo con estado declarado, sin ingesta. La conexión con indicadores acreditados es un slice posterior por compuerta.';

export const LIMITE_DE_ROL =
  'M-DONUT es un panel conceptual bajo #lab. No ordena territorios, no habilita ni restringe usos del suelo, no reemplaza instrumentos de planificación oficial, no es sirena ni autoridad de ordenamiento. No puntúa ni compara personas ni nodos: las estructuras se muestran por orden de aparición del diseño ratificado (anti-ranking). El espacio entre la base social y el techo ecológico se lee como concepto, jamás como puntaje ni como gráfico comparativo.';

export const REGLA_USO_FUENTE =
  'El módulo opera con formulación propia de los conceptos de la tradición del espacio seguro y justo aplicado a ciudades (teoría del donut y retratos de ciudad, sintetizados en el Libro Blanco N°3 de la Cátedra ETI): sin citas literales en producto ni en lib, sin registro en RAG ni en el catálogo de fuentes C6 (decisión DH: solo inspiración de diseño, patrón IICA). Cada estructura lleva su fundamento y su estado declarado.';

export const REGLA_DECLARACION =
  'Toda estructura nace con estado explícito: referencia_teorica (estructura conceptual asimilada) o sin_ingesta (retrato de nodo sin indicadores acreditados). Los vacíos se declaran, jamás se calculan (null ≠ 0, R15). Ningún campo de M-DONUT puntúa, ordena ni compara: anti-ranking estructural.';

export const REGLA_RETRATO =
  'El retrato de nodo describe la prosperidad del territorio desde 4 marcos y nace SIN indicadores: ningún valor de base social ni de techo ecológico está acreditado en v0.1. Cuando entre por compuerta, cada indicador lleva fuente, fecha de corte y nivel de validación, y el retrato se lee por nodo de manera individual: jamás un retrato contra otro (anti-ranking).';

export interface EstadoEstructuraDonut {
  estado: 'referencia_teorica' | 'sin_ingesta';
}

export interface MarcoDonut extends EstadoEstructuraDonut {
  clave: string;
  rotulo: string;
  pregunta: string;
  fundamento: string;
}

// Los 4 marcos de reflexión del retrato: 2 dimensiones (social, ecológico)
// cruzadas con 2 escalas (local, global). Preguntas de formulación propia.
export const LOS_CUATRO_MARCOS: MarcoDonut[] = [
  {
    clave: 'social_local',
    rotulo: 'Social / local',
    pregunta:
      '¿Qué necesita la gente del nodo para vivir bien aquí: agua, alimentos, salud, educación, vivienda digna, trabajo, equidad, participación?',
    fundamento:
      'La base social de la comunidad cercana: los mínimos que nadie debería quedar por debajo. La plataforma los conecta con la cobertura de servicios (M-HQSL) y con los reportes con evidencia.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'ecologico_local',
    rotulo: 'Ecológico / local',
    pregunta:
      '¿Cómo puede el nodo vivir dentro de su hábitat: agua del oasis, suelo, aire, energía, biodiversidad y residuos a escala local?',
    fundamento:
      'El techo ecológico local: los límites del hábitat propio (zona árida, oasis, cuenca, aire del valle) que la comunidad no debe cruzar. Conecta con los módulos de ambiente y amenaza.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'ecologico_global',
    rotulo: 'Ecológico / global',
    pregunta:
      '¿Qué peso deja el modo de vida del nodo sobre la salud del planeta, más allá de sus fronteras: emisiones, cadenas de abastecimiento, huella de lo que se consume?',
    fundamento:
      'El techo ecológico global: lo que el consumo local desplaza a otros territorios. Se declara como marco de lectura; su medición exige fuentes acreditadas y está fuera del alcance de v0.1.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'social_global',
    rotulo: 'Social / global',
    pregunta:
      '¿Qué condiciones de trabajo y de vida sostienen lo que el nodo consume y produce, más allá de su territorio?',
    fundamento:
      'La responsabilidad social a escala global: que el bienestar local no se construya sobre el desamparo de otros. Se declara como marco de lectura con cautela: jamás se calcula ni se atribuye por otros.',
    estado: 'referencia_teorica',
  },
];

export interface ConceptoDonut extends EstadoEstructuraDonut {
  clave: string;
  rotulo: string;
  fundamento: string;
}

export const BASE_SOCIAL: ConceptoDonut = {
  clave: 'base_social',
  rotulo: 'Base social',
  fundamento:
    'El piso de la prosperidad: las necesidades esenciales que toda la comunidad debería tener cubiertas. Quedar debajo de la base significa carencias que la plataforma busca hacer visibles con estados honestos, no castigar con puntajes.',
  estado: 'referencia_teorica',
};

export const TECHO_ECOLOGICO: ConceptoDonut = {
  clave: 'techo_ecologico',
  rotulo: 'Techo ecológico',
  fundamento:
    'El límite de la prosperidad: los umbrales del ambiente que no conviene cruzar para no destruir el soporte de la vida. Cruzar el techo significa poner en riesgo el hábitat propio y ajeno.',
  estado: 'referencia_teorica',
};

export const ESPACIO_SEGURO: ConceptoDonut = {
  clave: 'espacio_seguro',
  rotulo: 'Espacio entre la base y el techo',
  fundamento:
    'La prosperidad se lee en el espacio entre la base social y el techo ecológico: cubrir lo esencial de todos sin sobrepasar los límites del ambiente. La plataforma adopta esta lectura como marco de referencia conceptual: jamás la traduce en un puntaje, un color de desempeño ni un gráfico comparativo entre nodos.',
  estado: 'referencia_teorica',
};

export interface CampoRetratoNodo extends EstadoEstructuraDonut {
  clave: string;
  marco: string;
  descripcion: string;
}

// Estructura del retrato de nodo: campos por marco, todos nacen SIN
// indicadores acreditados (sin_ingesta). Entran por compuerta con fuente y
// fecha de corte. La lectura es por nodo, jamás comparativa.
export const RETRATO_DE_NODO: CampoRetratoNodo[] = [
  {
    clave: 'cobertura_base_social',
    marco: 'social_local',
    descripcion:
      'Cobertura de las necesidades esenciales del nodo (agua, alimentos, salud, educación, vivienda, trabajo, participación), acreditada por ingesta.',
    estado: 'sin_ingesta',
  },
  {
    clave: 'presion_habitat_local',
    marco: 'ecologico_local',
    descripcion:
      'Presión sobre el hábitat local (agua del oasis, suelo, aire, residuos), acreditada por ingesta con fuente y fecha de corte.',
    estado: 'sin_ingesta',
  },
  {
    clave: 'huella_global',
    marco: 'ecologico_global',
    descripcion:
      'Huella del modo de vida local más allá de sus fronteras, acreditada por fuentes especializadas (fuera del alcance de v0.1).',
    estado: 'sin_ingesta',
  },
  {
    clave: 'condiciones_sociales_globales',
    marco: 'social_global',
    descripcion:
      'Condiciones sociales de lo que el nodo consume y produce a escala global, declaradas solo con fuentes acreditadas (fuera del alcance de v0.1).',
    estado: 'sin_ingesta',
  },
];

export const RETRATO_NODO_SIN_INGESTA =
  'El retrato de nodo nace vacío (sin_ingesta): ningún indicador de base social ni de techo ecológico está acreditado en v0.1. Un vacío declarado no es un cero (null ≠ 0, R15) y jamás se rellena con estimaciones.';

export const PIE_FUENTE_MODULO =
  'Módulo M-DONUT v0.1 (épica #809): formulación propia de conceptos asimilados de la tradición del espacio seguro y justo aplicada a ciudades (teoría del donut y retratos de ciudad, sintetizados en el Libro Blanco N°3 de la Cátedra ETI), solo inspiración de diseño, sin citas literales y sin registro en el catálogo de fuentes. Estados declarados: referencia_teorica / sin_ingesta.';
