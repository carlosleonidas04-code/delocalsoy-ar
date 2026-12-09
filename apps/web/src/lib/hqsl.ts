// ÁREA DE ALTA CALIDAD DE VIDA SOCIAL — HQSL-R1 (épica #809): módulo
// transversal M-HQSL v0.1, asimilado del Libro Blanco N°3 de la ciudad de
// 15 minutos / territorio de 30 minutos (Cátedra ETI). Esta lib es la
// FUENTE ÚNICA de verdad: el panel es presentación pura y jamás trae datos
// de servidor. DECISIÓN DH (06/12/2026): SOLO INSPIRACIÓN DE DISEÑO (patrón
// IICA) — formulación propia de todos los conceptos; sin citas literales en
// producto ni lib; el libro NO entra a RAG ni al catálogo de fuentes C6.
// REGLAS: 0 rutas nuevas (openapi intacta — R9 por verificación);
// anti-ranking (jamás orden, puntaje ni comparación entre nodos o personas);
// R15: null ≠ 0; anti-PII (los perfiles son hipótesis de uso, jamás personas
// reales).

export const SIN_INGESTA_DE_SERVIDOR =
  'HQSL-R1 v0.1 no lee ni escribe al servidor: el módulo M-HQSL declara la ontología de funciones sociales, la matriz de objetivos y los paquetes de servicios con estado declarado, sin ingesta. La conexión con datos de accesibilidad del nodo es un slice posterior por compuerta.';

export const LIMITE_DE_ROL =
  'M-HQSL es un panel conceptual-metodológico bajo #lab. No ordena territorios, no habilita ni restringe usos del suelo, no reemplaza instrumentos de planificación oficial, no es sirena ni autoridad de ordenamiento. No puntúa ni compara personas ni nodos: las estructuras se muestran por orden de aparición del diseño ratificado (anti-ranking). La plataforma no publica puntajes de alta calidad de vida social: el cálculo exige ingesta acreditada por compuerta y los vacíos se declaran, jamás se calculan (null ≠ 0).';

export const REGLA_USO_FUENTE =
  'El módulo opera con formulación propia de los conceptos de la tradición de la proximidad urbana y la alta calidad de vida social (Libro Blanco N°3, Cátedra ETI, 2024): sin citas literales en producto ni en lib, sin registro en RAG ni en el catálogo de fuentes C6 (decisión DH: solo inspiración de diseño, patrón IICA). Cada estructura lleva su fundamento y su estado declarado.';

export const REGLA_DECLARACION =
  'Toda estructura nace con estado explícito: referencia_teorica (estructura conceptual asimilada) o sin_ingesta (correlato de plataforma sin datos acreditados). Los vacíos se declaran, jamás se calculan (null ≠ 0, R15). Ningún campo de M-HQSL puntúa, ordena ni compara: anti-ranking estructural.';

export const REGLA_ANTI_RANKING =
  'Ninguna estructura de M-HQSL ordena, puntúa ni clasifica nodos ni personas. Los niveles de servicios describen paquetes de cobertura, no escalafones: un nodo sin cobertura declarada no es un nodo peor, es un nodo con vacío declarado.';

export const REGLA_ISOCRONAS =
  'La accesibilidad se declara como hipótesis de tiempo de recorrido por modo (a pie, motorizado corto, motorizado extendido), jamás como distancia teórica: las grietas y rupturas del territorio (ríos, rutas de alta velocidad, cerros, distancias reales de camino) pueden hacer que un servicio cercano en línea recta no sea accesible en el tiempo declarado. Cualquier medición futura exige datos de recorrido acreditados por compuerta.';

export interface EstadoEstructuraHqsl {
  estado: 'referencia_teorica' | 'sin_ingesta';
}

export interface FuncionSocial extends EstadoEstructuraHqsl {
  clave: string;
  rotulo: string;
  fundamento: string;
  subcategorias: string[];
}

// Ontología de las 6 funciones sociales (formulación propia). Cada función
// se despliega en subcategorías que anclan la función en el territorio.
export const FUNCIONES_SOCIALES: FuncionSocial[] = [
  {
    clave: 'habitar',
    rotulo: 'Habitar',
    fundamento:
      'La base de la vida cotidiana: una vivienda digna y un entorno del hábitat que sostiene la salud y el descanso, sin que mantenerlos exija trayectos largos ni gastos desproporcionados.',
    subcategorias: [
      'vivienda y su costo',
      'energía del hogar',
      'entorno inmediato y ecología del hábitat',
      'seguridad del barrio',
      'movilidad del hogar',
      'servicios del hábitat',
    ],
    estado: 'referencia_teorica',
  },
  {
    clave: 'trabajar',
    rotulo: 'Trabajar',
    fundamento:
      'El acceso a oportunidades de trabajo y producción en proximidad o con movilidad digna, con diversidad de espacios y servicios que sostengan el trabajo de distintos perfiles.',
    subcategorias: [
      'acceso a oportunidades de trabajo',
      'diversidad de espacios de trabajo',
      'servicios que sostienen el trabajo',
      'equilibrio entre tiempo de trabajo y vida',
    ],
    estado: 'referencia_teorica',
  },
  {
    clave: 'abastecerse',
    rotulo: 'Abastecerse',
    fundamento:
      'Poder resolver lo diario cerca de casa: alimentos, bienes de uso y trámites públicos esenciales, sin que el abastecimiento dependa de un solo punto lejano.',
    subcategorias: [
      'alimentos y productos frescos',
      'bienes y comercios de uso diario',
      'trámites y servicios públicos esenciales',
    ],
    estado: 'referencia_teorica',
  },
  {
    clave: 'cuidarse',
    rotulo: 'Cuidarse',
    fundamento:
      'La salud entendida en sentido amplio: atención accesible, prevención, respuesta a emergencias, bienestar cotidiano y actividad física cerca del hogar.',
    subcategorias: [
      'atención de salud',
      'prevención',
      'respuesta a emergencias',
      'bienestar y vida asociativa',
      'deporte y movimiento',
    ],
    estado: 'referencia_teorica',
  },
  {
    clave: 'aprender',
    rotulo: 'Aprender',
    fundamento:
      'La educación y la formación a lo largo de la vida: acceso a escuelas y bibliotecas, disponibilidad de ofertas para distintas edades y acompañamiento del recorrido.',
    subcategorias: [
      'acceso a educación',
      'disponibilidad por edades',
      'acompañamiento y continuidad del recorrido educativo',
    ],
    estado: 'referencia_teorica',
  },
  {
    clave: 'disfrutar',
    rotulo: 'Disfrutar',
    fundamento:
      'La vida social y cultural que hace que un lugar se quiera: cultura, ocio, encuentros y vida asociativa en proximidad, con espacios verdes y de encuentro.',
    subcategorias: [
      'cultura',
      'ocio y recreación',
      'espacios verdes y de encuentro',
      'vida asociativa',
    ],
    estado: 'referencia_teorica',
  },
];

export interface ObjetivoCruzado extends EstadoEstructuraHqsl {
  clave: string;
  rotulo: string;
  fundamento: string;
}

// Los 3 objetivos con los que se cruza cada función social: la matriz de
// lectura del territorio (6 funciones × 3 objetivos). Lectura conceptual:
// jamás un puntaje por nodo.
export const OBJETIVOS_CRUZADOS: ObjetivoCruzado[] = [
  {
    clave: 'bienestar',
    rotulo: 'Bienestar',
    fundamento:
      'Que la vida diaria sea más fácil, más sana y menos agobiada: el cruce de cada función con el bienestar pregunta qué debe estar cerca para que la vida funcione sin desgaste.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'sociabilidad',
    rotulo: 'Sociabilidad',
    fundamento:
      'Que la vida diaria produzca encuentros: el cruce de cada función con la sociabilidad pregunta qué instalaciones generan vínculo, cuidado mutuo y vida asociativa.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'sostenibilidad',
    rotulo: 'Sostenibilidad',
    fundamento:
      'Que la vida diaria pese menos sobre el ambiente: el cruce de cada función con la sostenibilidad pregunta cómo cubrir la necesidad con menos recorrido, menos energía y menos residuo.',
    estado: 'referencia_teorica',
  },
];

export interface NivelServicios extends EstadoEstructuraHqsl {
  clave: string;
  rotulo: string;
  umbralPerfil: string;
  fundamento: string;
  correlatoPlataforma: string;
}

// Paquetes de servicios en 3 niveles (adaptación a baja densidad). Los
// umbrales son hipótesis por perfil de uso, no mediciones: la cobertura real
// de cada nodo nace sin_ingesta y entra por compuerta con datos acreditados.
export const NIVELES_SERVICIOS: NivelServicios[] = [
  {
    clave: 'local',
    rotulo: 'Servicios locales (vida diaria)',
    umbralPerfil:
      'A pie, en hasta 15 minutos desde el hogar: lo que la vida diaria exige resolver casi todos los días.',
    fundamento:
      'El paquete de la vida diaria: almacén y verdulería, escuela primaria, sala de salud o vacunatorio, plaza, parada, trámites básicos. Su cobertura cerca del hogar es la que más pesa en la calidad de vida social.',
    correlatoPlataforma:
      'Comercios de nodo y fichas del servicio informativo; accesibilidad peatonal del tablero IM cuando tenga ingesta acreditada.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'intermedio',
    rotulo: 'Servicios intermedios (uso semanal y quincenal)',
    umbralPerfil:
      'En modo motorizado corto, en hasta 15 minutos: lo que se resuelve una o varias veces por semana y no siempre existe en el barrio.',
    fundamento:
      'Secundaria y formación, farmacias de guardia, bancos y cajeros, ferias, deportivo, comercio más especializado. En baja densidad suele exigir recorrido motorizado: la palanca es mejorar el modo, no negar el recorrido.',
    correlatoPlataforma:
      'Ofertas del mercado (A2) y corredores (hipótesis v0.1) como lectura relacional del recorrido.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'centralidad',
    rotulo: 'Servicios de centralidad (uso esporádico, alcance territorial)',
    umbralPerfil:
      'En modo motorizado extendido, en hasta 30 minutos: lo que concentra la escala del territorio y se usa de manera esporádica.',
    fundamento:
      'Hospital, administración provincial, educación superior, cultura y eventos de escala mayor. Su cobertura se mide a escala territorial y por eso el umbral es más holgado y la lectura es del nodo hacia la red.',
    correlatoPlataforma:
      'Atlas y observatorio del nodo; corredores como hipótesis de conectividad territorial.',
    estado: 'referencia_teorica',
  },
];

export interface PalancaAcceso extends EstadoEstructuraHqsl {
  clave: string;
  rotulo: string;
  fundamento: string;
  correlatoPlataforma: string;
}

// Las 3 palancas para ampliar el acceso sin construir todo: la lectura
// operativa del diagnóstico de cobertura. Cada palanca tiene correlato en la
// plataforma.
export const PALANCAS_ACCESO: PalancaAcceso[] = [
  {
    clave: 'mutualizacion',
    rotulo: 'Mutualización de servicios',
    fundamento:
      'Optimizar lo que ya existe: injertar nuevos servicios en comercios e instalaciones presentes sin construir, combinando usos distintos en el mismo lugar y en horarios diferenciados.',
    correlatoPlataforma:
      'Comercios de nodo y mediadores comunitarios: la mutualización se declara donde ya hay instalación activa.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'hibridacion',
    rotulo: 'Hibridación digital',
    fundamento:
      'Resolver a distancia lo que puede resolverse a distancia: tele-salud, trámites en línea, comercio con entrega, formación remota, para reducir los trayectos obligados sin reemplazar el encuentro.',
    correlatoPlataforma:
      'Avisos del nodo y cobertura de comunicación: la hibridación exige conectividad declarada, no supuesta.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'movilidad_alternativa',
    rotulo: 'Movilidad activa y compartida',
    fundamento:
      'Acerar el acceso con modos más activos y menos contaminantes: caminata segura, bici, transporte compartido, para que el recorrido mismo aporte bienestar en lugar de desgastarlo.',
    correlatoPlataforma:
      'Corredores (hipótesis v0.1) y accesibilidad del tablero IM cuando tenga ingesta acreditada.',
    estado: 'referencia_teorica',
  },
];

// Cobertura de paquetes de servicios por nodo: nace SIN datos. La medición
// real (instalaciones por nivel y tiempo de recorrido acreditado) entra por
// compuerta en un slice posterior. Aquí solo se declara el vacío honesto.
export const COBERTURA_NIVELES_SIN_INGESTA =
  'La cobertura de cada nivel de servicios por nodo nace vacía (sin_ingesta): ningún conteo de instalaciones ni tiempo de recorrido está acreditado en v0.1. Un vacío declarado no es un cero (null ≠ 0, R15).';

export const PIE_FUENTE_MODULO =
  'Módulo M-HQSL v0.1 (épica #809): formulación propia de conceptos asimilados del Libro Blanco N°3 de la Cátedra ETI (ciudad de 15 minutos / territorio de 30 minutos), solo inspiración de diseño, sin citas literales y sin registro en el catálogo de fuentes. Estados declarados: referencia_teorica / sin_ingesta.';
