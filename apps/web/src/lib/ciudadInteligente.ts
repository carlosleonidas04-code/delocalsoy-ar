// ÁREA DE CIUDAD INTELIGENTE — UCI-R1 (épica #829).
// Fuente única de verdad del módulo M-UCI: estructuras conceptuales que
// describen el modelo de ciudad inteligente y el método usina, y su lectura
// para una plataforma pública territorial. Sin fetch, sin servidor, sin
// rutas nuevas (openapi intacta).
// Decisión DH (Iteraciones 1-2, 2026-12-06): SOLO INSPIRACIÓN DE DISEÑO
// (patrón IICA) de la obra fuente de 2016: formulación propia del equipo,
// sin citas literales, la obra queda fuera de RAG y del catálogo C6, y las
// anclas argentinas (marco normativo y contexto histórico) viven SOLO en el
// doc rector, fuera de esta lib. R15: los vacíos se declaran (null ≠ 0).
// Anti-puntaje estructural: sin madurez, orden de mérito ni comparación en
// ningún campo.

export type EstadoEstructuraUci = 'referencia_teorica' | 'sin_ingesta' | 'unverified';

export const SIN_INGESTA_DE_SERVIDOR =
  'Módulo conceptual sin ingesta de servidor: describe y documenta el modelo, no lo opera ni lo mide.';

export const PIE_FUENTE_MODULO =
  'Módulo M-UCI v0.1 (épica #829): formulación propia del equipo con inspiración de diseño externa declarada (obra de diálogo institucional histórica, fuera de RAG y C6); sin ingesta de servidor en v0.1.';

// Reglas del módulo (9). Ratificadas en Iteración 2.
export const REGLAS_MUCI = [
  {
    id: 'REGLA_USO_FUENTE',
    texto:
      'El módulo adopta estructuras y método, jamás texto: formulación propia del equipo, sin citas literales en producto ni lib; la obra fuente no entra a RAG ni al catálogo C6.',
    estado: 'referencia_teorica' as const,
  },
  {
    id: 'REGLA_TECNOLOGIA_MEDIO',
    texto:
      'La tecnología es medio para la calidad de vida, jamás fin: ninguna superficie propone hardware, sensores, vigilancia ni operativa de servicios.',
    estado: 'referencia_teorica' as const,
  },
  {
    id: 'REGLA_DECLARACION',
    texto:
      'Toda estructura nace con estado explícito (referencia teórica, sin ingesta o no verificado); el vacío se declara y no es un cero (null ≠ 0, R15).',
    estado: 'referencia_teorica' as const,
  },
  {
    id: 'REGLA_CAUTELA_TEMPORAL',
    texto:
      'El contexto que motivó la obra fuente es una foto histórica, declarada siempre como tal: jamás se presenta como situación actual ni comparable con los nodos.',
    estado: 'referencia_teorica' as const,
  },
  {
    id: 'REGLA_ECOSISTEMA',
    texto:
      'El ecosistema de actores se documenta como formato de trabajo, jamás convoca, instituye ni avala actores reales: distinguido no es habilitado.',
    estado: 'referencia_teorica' as const,
  },
  {
    id: 'REGLA_EQUIDAD_ACCESO',
    texto:
      'Ninguna superficie promete inteligencia urbana sin cobertura básica; la brecha de acceso se muestra como alerta, jamás como ranking de municipios.',
    estado: 'referencia_teorica' as const,
  },
  {
    id: 'REGLA_SIN_PUNTAJE',
    texto:
      'La plataforma no clasifica ni puntúa la madurez de nodos ni ciudades: describe campos y estados, sin mérito ni comparación.',
    estado: 'referencia_teorica' as const,
  },
  {
    id: 'LIMITE_DE_ROL',
    texto:
      'La plataforma no planifica obras, no mide madurez, no es una usina real y no define política pública: es un marco conceptual de referencia.',
    estado: 'referencia_teorica' as const,
  },
  {
    id: 'ANTI_VIGILANCIA',
    texto:
      'Ninguna estructura incluye seguimiento de personas, escucha ni identificación: datos personales protegidos por la Ley 25.326 y ADR-027.',
    estado: 'referencia_teorica' as const,
  },
] as const;

// 1. Modelo de 5 dimensiones × 16 ejes, con definición de trabajo propia
// por dimensión (formulación propia del equipo; estado: referencia teórica).
export type IndicadorCandidatoUci = {
  nombre: string;
  estado: 'sin_ingesta';
  valor: null;
  compuerta: 'DL-7';
};

export type EjeUci = {
  clave: string;
  nombre: string;
  factores: string[];
  indicadores: IndicadorCandidatoUci[];
};

export type DimensionUci = {
  clave: string;
  nombre: string;
  definicionTrabajo: string;
  estado: 'referencia_teorica';
  ejes: EjeUci[];
};

const indicador = (nombre: string): IndicadorCandidatoUci => ({
  nombre,
  estado: 'sin_ingesta',
  valor: null,
  compuerta: 'DL-7',
});

export const DIMENSIONES_UCI: DimensionUci[] = [
  {
    clave: 'gobernanza',
    nombre: 'Gobernanza',
    definicionTrabajo:
      'Forma de gestionar lo público que abre la información, rinde cuentas y trata al vecino como coprotagonista de las decisiones, usando la tecnología como herramienta de esa apertura y no como fin.',
    estado: 'referencia_teorica',
    ejes: [
      {
        clave: 'gobierno-abierto',
        nombre: 'Gobierno abierto',
        factores: ['transparencia activa', 'acceso a la información pública', 'participación cívica'],
        indicadores: [
          indicador('publicaciones proactivas de datos del nodo'),
          indicador('mecanismos de participación vigentes'),
        ],
      },
      {
        clave: 'infraestructura-digital',
        nombre: 'Infraestructura digital',
        factores: ['conectividad del territorio', 'equidad de acceso'],
        indicadores: [indicador('cobertura de conectividad por bloque')],
      },
      {
        clave: 'gobierno-digital',
        nombre: 'Gobierno digital',
        factores: ['trámites y servicios en línea', 'agilidad administrativa'],
        indicadores: [indicador('servicios del nodo con atención digital')],
      },
    ],
  },
  {
    clave: 'ambiente',
    nombre: 'Ambiente',
    definicionTrabajo:
      'Gestión que protege los recursos naturales y reduce el riesgo ambiental con datos, concientización y reglas capaces de adaptarse, anticipándose a los problemas en lugar de reaccionar a las catástrofes.',
    estado: 'referencia_teorica',
    ejes: [
      {
        clave: 'calidad-ambiental-agua',
        nombre: 'Calidad ambiental y agua',
        factores: ['estado de los cursos de agua', 'vertidos declarados'],
        indicadores: [indicador('calidad declarada de cursos de agua')],
      },
      {
        clave: 'gestion-recursos-agua-residuos',
        nombre: 'Gestión de recursos: agua y residuos',
        factores: ['acceso a agua y saneamiento', 'circuito de residuos'],
        indicadores: [
          indicador('cobertura de agua y saneamiento por bloque'),
          indicador('flujo de residuos declarado'),
        ],
      },
      {
        clave: 'ecologia-urbana-resiliencia',
        nombre: 'Ecología urbana y resiliencia',
        factores: ['espacios verdes', 'riesgo e inundaciones', 'alerta temprana'],
        indicadores: [
          indicador('superficie verde por habitante'),
          indicador('protocolo de alerta vigente'),
        ],
      },
    ],
  },
  {
    clave: 'desarrollo-humano',
    nombre: 'Desarrollo Humano',
    definicionTrabajo:
      'Base de todo lo demás: igualdad de oportunidades, integridad, inclusión y ejercicio de derechos; a una ciudad la hacen las personas que la habitan y participan de las decisiones que las determinan.',
    estado: 'referencia_teorica',
    ejes: [
      {
        clave: 'seguridad',
        nombre: 'Seguridad',
        factores: ['percepción de seguridad', 'prevención comunitaria'],
        indicadores: [indicador('percepción declarada por bloque')],
      },
      {
        clave: 'salud',
        nombre: 'Salud',
        factores: ['cobertura', 'acceso a prestaciones de calidad'],
        indicadores: [indicador('cobertura de salud declarada por nodo')],
      },
      {
        clave: 'educacion',
        nombre: 'Educación',
        factores: ['acceso y permanencia', 'calidad con equidad'],
        indicadores: [indicador('finalización de niveles por bloque')],
      },
      {
        clave: 'proteccion-social',
        nombre: 'Protección social',
        factores: ['transferencias y asignaciones', 'trabajo informal'],
        indicadores: [indicador('cobertura de transferencias declarada')],
      },
    ],
  },
  {
    clave: 'planeamiento-urbano',
    nombre: 'Planeamiento Urbano',
    definicionTrabajo:
      'Ordenamiento integral del territorio que mejora la vida cotidiana y permite que las personas se apropien de sus espacios: la solución parte de la planificación y del conocimiento del territorio, no de la tecnología.',
    estado: 'referencia_teorica',
    ejes: [
      {
        clave: 'habitat',
        nombre: 'Hábitat',
        factores: ['acceso al suelo y la vivienda', 'calidad habitacional'],
        indicadores: [indicador('déficit habitacional declarado por nodo')],
      },
      {
        clave: 'movilidad',
        nombre: 'Movilidad',
        factores: [
          'integración de modos',
          'accesibilidad por perfil de usuaria',
          'seguridad en el traslado',
        ],
        indicadores: [indicador('viajes por modo declarados')],
      },
      {
        clave: 'espacio-publico',
        nombre: 'Espacio público',
        factores: ['cantidad y calidad del espacio público', 'apropiación por la gente'],
        indicadores: [indicador('metros cuadrados de espacio público por habitante')],
      },
    ],
  },
  {
    clave: 'competitividad',
    nombre: 'Competitividad',
    definicionTrabajo:
      'Dinámica económica territorial que crea empleo y prosperidad compartida mediante innovación entendida como proceso colectivo e inclusivo, no como nicho de pocos.',
    estado: 'referencia_teorica',
    ejes: [
      {
        clave: 'innovacion',
        nombre: 'Innovación',
        factores: ['redes de co-creación', 'emprendedorismo inclusivo'],
        indicadores: [indicador('iniciativas declaradas en el nodo')],
      },
      {
        clave: 'conexion-global-local',
        nombre: 'Conexión global y local',
        factores: ['inserción de la producción local', 'cooperación entre territorios'],
        indicadores: [indicador('canales de cooperación declarados')],
      },
      {
        clave: 'productividad',
        nombre: 'Productividad',
        factores: ['estructura productiva del nodo', 'capacidades locales'],
        indicadores: [indicador('composición productiva declarada')],
      },
    ],
  },
];

// 2. Enfoques de tecnología: tres familias y la posición adoptada.
export const ENFOQUES_TECNOLOGIA = [
  {
    clave: 'medio',
    enfoque: 'Tecnología como medio',
    descripcion:
      'La tecnología conecta a las personas con la información y los servicios para mejorar la calidad de vida, la sustentabilidad y la gestión.',
    posicionPlataforma:
      'Posición adoptada: la plataforma usa tecnología solo como medio para informar con fuente, participar y rendir cuentas.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'fin',
    enfoque: 'Tecnología como fin',
    descripcion:
      'La incorporación de redes y sensores define a la ciudad por sí misma, y la optimización se vuelve el objetivo.',
    cautelaCritica:
      'La plataforma registra la crítica a esta familia (reduccionismo tecnológico, dependencia de proveedores, despolitización de lo urbano) y jamás la adopta.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'no_tecnologica',
    enfoque: 'Inteligencia no tecnológica',
    descripcion:
      'Comunidad que decide conscientemente innovar para resolver sus problemas, con o sin tecnología: el centro es el bienestar y el sentido de lugar.',
    correlatoPlataforma:
      'El centro es la comunidad organizada del nodo: los módulos M-IT y M-HQSL ya trabajan desde este lugar.',
    estado: 'referencia_teorica' as const,
  },
] as const;

export const POSICION_TECNOLOGIA = 'medio';

// 3. Criterios rectores: las diez recomendaciones de política pública de la
// obra fuente, reformuladas como criterios de esta plataforma, cada una con
// su correlato de construcción existente.
export const RECOMENDACIONES_COMO_CRITERIOS = [
  {
    n: 1,
    criterio:
      'Toda decisión se apoya en evidencia: datos abiertos, comparables y con fuente declarada en todos los niveles.',
    correlato:
      'Banco de fuentes y fichas de ingesta del servicio informativo; Transparencia bajo #lab.',
    estado: 'referencia_teorica' as const,
  },
  {
    n: 2,
    criterio:
      'Las brechas sociales y tecnológicas entre territorios no se naturalizan: se muestran y se declaran.',
    correlato:
      'Conteos territoriales honestos y estados declarados con null ≠ 0.',
    estado: 'referencia_teorica' as const,
  },
  {
    n: 3,
    criterio:
      'La infraestructura digital se promueve sin postergar lo básico: sin agua ni saneamiento no se anuncia inteligencia.',
    correlato: 'ALERTA_EQUIDAD_ACCESO visible en el panel del módulo.',
    estado: 'referencia_teorica' as const,
  },
  {
    n: 4,
    criterio:
      'La incorporación de tecnología es la excusa para ordenar procesos, transparencia y participación, no un disfraz.',
    correlato: 'Sesiones HITUB y slices con trazabilidad y registro de evidencia.',
    estado: 'referencia_teorica' as const,
  },
  {
    n: 5,
    criterio:
      'El ecosistema de actores se fortalece con confianza mutua, reglas claras y presencia sostenida en el tiempo.',
    correlato: 'Bloque 9: actores del territorio con consentimiento.',
    estado: 'referencia_teorica' as const,
  },
  {
    n: 6,
    criterio:
      'La participación y la co-creación se potencian con plataformas digitales, acortando la distancia entre vecinos y gestión.',
    correlato: 'Reportes del vecino (DL-7) y relevamientos con consentimiento.',
    estado: 'referencia_teorica' as const,
  },
  {
    n: 7,
    criterio:
      'La innovación va con inclusión: se orienta a quienes más lo necesitan, jamás a un nicho de pocos.',
    correlato:
      'M-PLAT: economía de plataformas del territorio, con anti-reputación y foco en comercios del nodo.',
    estado: 'referencia_teorica' as const,
  },
  {
    n: 8,
    criterio:
      'Hábitat y riesgo climático se planifican de forma integral, superando la visión sectorial en silos.',
    correlato:
      'M-HQSL (funciones de proximidad), Tablero IM, módulos de cuencas, aluvión y zonda.',
    estado: 'referencia_teorica' as const,
  },
  {
    n: 9,
    criterio:
      'Diagnóstico, monitoreo y evaluación honestos, con universidades y centros de conocimiento como contraparte.',
    correlato: 'Método EIDT y Portulano de M-IT; registro de evidencia de la plataforma.',
    estado: 'referencia_teorica' as const,
  },
  {
    n: 10,
    criterio: 'Primero el piloto, después la escala: capitalizar lo aprendido antes de expandir.',
    correlato: 'Piloto en el nodo Capital antes de abrir a la red de nodos.',
    estado: 'referencia_teorica' as const,
  },
] as const;

// 4. Familias tipológicas de casos inspiradores (sin nombres propios: el
// catálogo nominado vive en el doc rector, fuera de la lib).
export const CASOS_INSPIRADORES_UCI = [
  {
    clave: 'datos-abiertos-reutilizacion',
    familia: 'Datos abiertos con reutilización por terceros',
    queTransfiere: 'Formatos estándar, catálogo de datos y aplicaciones construidas por la comunidad sobre esos datos.',
    queNoTransfiere: 'El portal como ventanilla de trámites ni la promesa de apps oficiales como solución.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'monitoreo-alerta-temprana',
    familia: 'Monitoreo ambiental con alerta temprana hidrológica',
    queTransfiere: 'La secuencia medición continua, umbrales declarados y alerta informada con fuente.',
    queNoTransfiere: 'Sensores, estaciones ni ninguna operativa de hardware.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'sensores-ciudadanos',
    familia: 'Indicadores generados por vecinos',
    queTransfiere: 'Construcción colectiva de indicadores abiertos con consentimiento expreso de quien los aporta.',
    queNoTransfiere: 'Placas, kits ni ningún dispositivo; y jamás datos personales identificables.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'plan-movilidad-consensuado',
    familia: 'Plan de movilidad consensuado multiactor',
    queTransfiere: 'El documento base como disparador y la participación estructurada para revisarlo.',
    queNoTransfiere: 'El plan mismo: la plataforma no elabora ni aprueba planes oficiales.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'vivienda-incremental',
    familia: 'Hábitat incremental',
    queTransfiere: 'El principio de empoderamiento: entregar una parte terminada más la herramienta para que cada familia crezca.',
    queNoTransfiere: 'Tipología constructiva ni gestión de vivienda social.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'percepcion-seguridad-georreferenciada',
    familia: 'Percepción de seguridad registrada por perfil de usuaria',
    queTransfiere: 'Registros de percepción por perfil (mujeres, mayores, jóvenes) que orientan mejoras del espacio público.',
    queNoTransfiere: 'Geolocalización de personas ni identificación de víctimas o denunciantes.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'laboratorio-innovacion-ciudadana',
    familia: 'Laboratorio de innovación ciudadana',
    queTransfiere: 'Un espacio articulador entre la gestión y las prácticas auto-organizadas de la gente.',
    queNoTransfiere: 'La creación de una institución nueva: la plataforma documenta el formato, no lo instituye.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'negocio-inclusivo',
    familia: 'Producción inclusiva con cadena de valor ampliada',
    queTransfiere: 'Diseñar la producción con quienes suelen quedar fuera de ella, con consentimiento y trazabilidad.',
    queNoTransfiere: 'La operación comercial: el límite de M-PLAT se mantiene (describe, jamás opera).',
    estado: 'referencia_teorica' as const,
  },
] as const;

// 5. Ecosistema de actores: formato documentado, jamás actores reales.
export const SECTORES_ECOSISTEMA = [
  {
    clave: 'estados',
    sector: 'Estados (nación, provincia, municipios)',
    rolEnFormato: 'Aportan decisión política, datos oficiales y capacidad de implementación en sus jurisdicciones.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'privado',
    sector: 'Sector privado',
    rolEnFormato: 'Aporta tecnología, experiencia de gestión y capacidad de inversión, con límites públicos claros.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'multilateral',
    sector: 'Organismos multilaterales y de crédito',
    rolEnFormato: 'Aportan financiamiento, estándares y comparaciones regionales.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'sociedad-civil',
    sector: 'Organizaciones de la sociedad civil',
    rolEnFormato: 'Aportan legitimidad territorial, canal vecinal y control social de las promesas.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'academia',
    sector: 'Academia',
    rolEnFormato: 'Aporta método, medición independiente y formación de equipos técnicos.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'comunidad-medios',
    sector: 'Comunidad organizada y medios locales',
    rolEnFormato: 'Aportan la vivencia del problema y la circulación de la información en el territorio.',
    estado: 'referencia_teorica' as const,
  },
] as const;

export const FORMATO_USINA = [
  {
    clave: 'mesas-dialogo',
    practica: 'Mesas de diálogo temáticas y por nivel de gobierno',
    traduccionPlataforma:
      'El orden ratificado de slices y las sesiones de decisión de la DH, con sedes que rotan entre los módulos que tocan.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'aporte-comprometido',
    practica: 'Mesas cortas de aporte comprometido con responsable que gestiona',
    traduccionPlataforma:
      'El diseño pre-PR de cada slice: cada aporte se compromete en el issue y se verifica en la revisión antes del PR.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'definiciones-colaborativas',
    practica: 'Definiciones construidas colaborativamente',
    traduccionPlataforma:
      'Las definiciones de trabajo de cada dimensión se ratifican antes de aterrizar, nunca se imponen.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'aprendizaje-entre-pares',
    practica: 'Aprendizaje entre pares',
    traduccionPlataforma:
      'Cada módulo asimilado deja su lección registrada y su traza, para que el siguiente slice arranque más rápido.',
    estado: 'referencia_teorica' as const,
  },
] as const;

export const PRECEDENTE_INSTITUCIONAL = {
  descripcion:
    'Comisión consultiva que reúne a los niveles de gobierno que coexisten sobre un mismo territorio metropolitano, citada por la obra fuente como precedente de gobernanza metropolitana.',
  estado: 'unverified' as const,
  nota: 'Documentado como precedente histórico; la plataforma jamás lo avala ni se representa en él.',
};

// 6. Alerta de equidad de acceso (condición previa del módulo).
export const ALERTA_EQUIDAD_ACCESO =
  'El acceso desigual a conectividad, servicios y equipamiento amplifica las brechas existentes: ninguna superficie de esta plataforma puede presentar avances tecnológicos como progreso mientras las coberturas básicas estén sin cubrir. La equidad de acceso es condición previa declarada del módulo.';
