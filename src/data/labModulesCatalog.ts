/**
 * src/data/labModulesCatalog.ts
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Catálogo Epistémico Verificado del Laboratorio Integral
 * Consolida las fuentes canónicas de verdad del monorepo (M-ALUVIÓN, M-ZONDA,
 * M-CUENCAS, Laboratorio GIS C6 + ADR-069 k=5, M-DONUT, M-HQSL, MORF-R1..R3
 * 12 dimensiones × 66 pares C(12,2), Corredores NCAP-R4, Pedidos DPV VIG-012,
 * Salud Urbana REFES/DEIS, PPS/Mediadores, 5 Estaciones y Mapa de Rutas).
 *
 * Invariantes: R15 (null ≠ 0, sin_ingesta explícito), Anti-Ranking, ADR-027
 * (sin PII), ADR-036 (sin geometría puntual sensible) y "no es sirena".
 * -----------------------------------------------------------------------------
 */

export const K_ANON_MINIMO = 5;

export interface AgregadoKAanon {
  valor: number | null;
  retenidoPorKAnon: boolean;
  etiqueta: string;
}

export function agregadoKAanon(
  n: number | null | undefined,
  k: number = K_ANON_MINIMO
): AgregadoKAanon {
  if (
    n === null ||
    n === undefined ||
    typeof n !== 'number' ||
    Number.isNaN(n) ||
    !Number.isFinite(n)
  ) {
    return {
      valor: null,
      retenidoPorKAnon: false,
      etiqueta: 'Sin dato ingerido aún (null ≠ 0 — R15)',
    };
  }
  if (n < k) {
    return {
      valor: null,
      retenidoPorKAnon: true,
      etiqueta: `Agregado retenido (< ${k} casos — ADR-069, jamás se muestra 0)`,
    };
  }
  return {
    valor: n,
    retenidoPorKAnon: false,
    etiqueta: `Agregado publicado (k ≥ ${k} — privacidad territorial protegida)`,
  };
}

// ============================================================================
// 1. M-ALUVIÓN (#687)
// ============================================================================

export interface FuenteDocumentada {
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
  fuente: FuenteDocumentada;
}

export const ALUVION_REGLAS = {
  sinIngestaServidor:
    'M-ALUVIÓN v0.1 declara inventario histórico verificado con fuente y fecha. La cartografía de conos aluviales e inventario completo de eventos son deuda declarada (SEGEMAR/MOP, ECO-5).',
  sinGeometriaPuntual:
    'Geo sensible (ADR-036): los frentes y eventos aluvionales se nombran por territorio; jamás se dibujan como geometría puntual ni exponen coordenadas crudas.',
  vigilanciaPrestada:
    'Sin red pública de sensores aluvionales verificada en todos los frentes: los avisos de altura suelen provenir de informes de operadores mineros (vigilancia prestada). La brecha se declara, no se tapa.',
  noEsSirena:
    'La plataforma no es sirena: releva, documenta y enlaza; Defensa Civil y el COPRE mandan.',
} as const;

export const ALUVION_EVENTOS: readonly EventoAluvional[] = [
  {
    id: 'carrizal-1944',
    titulo: 'Aluvión de Carrizal (localidad desaparecida)',
    fecha: '1944-02-13',
    territorio: 'Iglesia / Calingasta',
    detalle:
      '35 víctimas, caudal estimado 600 m³/s; la localidad de Carrizal desapareció. Memoria fundante del riesgo aluvional en el oeste.',
    fuente: {
      organismo: 'Esper Angillieri — Revista de la Asociación Geológica Argentina (RAGA) 62(2), 2007',
      titulo: 'Estudio del aluvión de 1944 (referencia del diseño ratificado)',
      fecha: '2007-01-01',
      enlace: 'https://www.scielo.org.ar/scielo.php?script=sci_arttext&pid=S0004-48222007000200011',
      estado: 'verificada',
    },
  },
  {
    id: 'los-erizos-2005',
    titulo: 'Ruptura de laguna de Los Erizos',
    fecha: '2005-11-12',
    territorio: 'Calingasta',
    detalle:
      'Ruptura de laguna glaciar el 12/11/2005 (~11:00): 32,1 millones de m³ en una hora, aluvión que recorrió unos 250 km hasta el Dique Ullum; ninguna víctima fatal.',
    fuente: {
      organismo: 'Diario de Cuyo',
      titulo: 'A 15 años del desastre natural que provocó el colapso de una laguna y arrasó con todo',
      fecha: '2020-11-18',
      enlace:
        'https://www.diariodecuyo.com.ar/sanjuan/A-15-anos-del-desastre-natural-que-provoco-el-colapso-de-una-laguna-y-arraso-con-todo-20201118-0055.html',
      estado: 'verificada',
    },
  },
  {
    id: 'santa-rosa-2025',
    titulo: 'Temporal de Santa Rosa',
    fecha: '2025-08-30',
    territorio: 'Gran San Juan (Los Berros, RN 153 / RN 901)',
    detalle: 'Temporal 30-31/08/2025 con más de 3.000 familias afectadas.',
    fuente: {
      organismo: 'Diario Huarpe',
      titulo: 'Inundaciones, evacuados y protestas: el saldo del temporal de Santa Rosa en San Juan',
      fecha: '2025-09-01',
      enlace:
        'https://www.diariohuarpe.com/nota/inundaciones-evacuados-y-protestas-el-saldo-del-temporal-de-santa-rosa-en-san-juan-2025916047',
      estado: 'verificada',
    },
  },
  {
    id: 'crecidas-zonda-2026',
    titulo: 'Crecidas de Zonda (verano 2026)',
    fecha: '2026-01-15',
    territorio: 'RP 12',
    detalle: 'Crecidas de enero-febrero 2026 con causa judicial por causa antrópica declarada.',
    fuente: {
      organismo: 'El País Diario (San Juan)',
      titulo: 'Crecidas de Zonda 2026: causa antrópica declarada (nota del 02/02/2026)',
      fecha: '2026-02-02',
      enlace:
        'https://www.elpaisdiario.com.ar/una-construccion-en-tierras-de-la-familia-eskenazi-habria-provocado-las-inundaciones-en-zonda-153893/',
      estado: 'verificada',
    },
  },
  {
    id: 'deshielo-2026',
    titulo: 'Deshielo extraordinario (noviembre 2026)',
    fecha: '2026-11-12',
    territorio: 'Cuenca del río San Juan (avisos de El Pachón y Los Azules)',
    detalle:
      'Pico de caudal de 200 m³/s el 12/11/2026 (≈5× el habitual de 40), con desbordes y daños en defensas camino a El Pachón (km 21 El Molle, El Matadero); avisos de operadores mineros de alta montaña.',
    fuente: {
      organismo: 'Radio D3 — declaración de la Dirección de Hidráulica (José María Ginestar)',
      titulo:
        'Alerta en Calingasta: un pico de 200 m³/s por el deshielo provocó desbordes y daños en defensas',
      fecha: '2026-11-12',
      enlace:
        'https://radiod3.com/alerta-en-calingasta-un-pico-de-200-metros-cubicos-por-segundo-por-el-deshielo-provoco-desbordes-y-danos-en-defensas/',
      estado: 'verificada',
    },
  },
] as const;

export const FRENTES_ALUVIONALES: readonly string[] = [
  'Precordillera oeste',
  'Villicum / Pie de Palo',
  'Sierra Chica / Río Seco - Los Berros',
  'Quebradas del norte',
  'Cauce urbano de Jáchal',
];

export const ALUVION_LECCIONES: readonly string[] = [
  'El cono habitado: el riesgo se instaló donde el aluvión descarga.',
  'La quebrada es pistón: concentra y acelera la crecida.',
  'El aviso llega en minutos: por eso la plataforma jamás es sirena.',
  'Cascadas de eventos: rupturas y taponamientos en cadena.',
  'Vigilancia prestada: la altura la miran operadores mineros, no una red pública.',
  'Agua y política del suelo: qué se urbaniza aguas abajo decide la víctima.',
];

// ============================================================================
// 2. M-ZONDA (#690)
// ============================================================================

export interface NodoZonda {
  key: string;
  nombre: string;
  rol: 'afectado' | 'generadora';
  danos_ingestados: null;
}

export interface EventoZonda {
  titulo: string;
  fecha: string;
  detalle: string;
  fuente: FuenteDocumentada | null;
  estado: 'verificada' | 'unverified';
}

export const ZONDA_REGLAS = {
  limiteRol:
    'La plataforma no es sirena: el aviso operativo lo emite el SMN y responde la Defensa Civil. M-ZONDA educa y documenta con fuentes citadas y caducidad; jamás emite avisos propios ni estimaciones.',
  fenomenoCompartido:
    'El viento Zonda cruza fronteras departamentales: el nombre viene del departamento, el daño llega al Gran San Juan y la altura generadora nace en la cordillera (Iglesia / Calingasta). Jamás se mezclan ni promedian roles (anti-ranking).',
  escuelaDlui569:
    'DLUI-569 propone tratar el Zonda como escuela provincial de comunicación de riesgo (qué es, qué hacer antes y después del aviso SMN). Documento de origen aún sin ingesta completa (R15).',
  reglaLic08:
    'Regla LIC-08: la comunicación jamás sustituye la evidencia — sin fuente primaria verificable el evento queda explicitado como unverified.',
} as const;

export const ZONDA_NODOS: readonly NodoZonda[] = [
  { key: 'zonda', nombre: 'Zonda', rol: 'afectado', danos_ingestados: null },
  { key: 'ullum', nombre: 'Ullum', rol: 'afectado', danos_ingestados: null },
  { key: 'capital', nombre: 'Capital', rol: 'afectado', danos_ingestados: null },
  { key: 'rivadavia', nombre: 'Rivadavia', rol: 'afectado', danos_ingestados: null },
  { key: 'chimbas', nombre: 'Chimbas', rol: 'afectado', danos_ingestados: null },
  { key: 'rawson', nombre: 'Rawson', rol: 'afectado', danos_ingestados: null },
  { key: 'santa-lucia', nombre: 'Santa Lucía', rol: 'afectado', danos_ingestados: null },
  { key: 'pocito', nombre: 'Pocito', rol: 'afectado', danos_ingestados: null },
  { key: 'iglesia', nombre: 'Iglesia', rol: 'generadora', danos_ingestados: null },
  { key: 'calingasta', nombre: 'Calingasta', rol: 'generadora', danos_ingestados: null },
] as const;

export const ZONDA_EVENTOS: readonly EventoZonda[] = [
  {
    titulo: 'Alerta amarilla SMN por Zonda',
    fecha: '2026-11-03',
    detalle:
      'Alerta amarilla del SMN vigente el 03/11/2026 de 09:00 a 20:59 con ráfagas > 70 km/h; SI San Juan acompañó con Alerta N° 56/26. La federación de avisos en vivo pertenece a un slice posterior.',
    fuente: {
      organismo: 'SMN (vía TN)',
      titulo: 'Alerta amarilla por viento Zonda en San Juan',
      fecha: '2026-11-03',
      enlace:
        'https://tn.com.ar/clima/alertas/2026/11/03/hay-alerta-amarilla-por-viento-zonda-para-este-martes-3-de-noviembre-en-san-juan-las-zonas-afectadas/',
      estado: 'verificada',
    },
    estado: 'verificada',
  },
  {
    titulo: 'Autódromo El Zonda anegado',
    fecha: '2025-08-31',
    detalle:
      'Anegamiento durante el temporal de Santa Rosa del 31/08/2025: acumulación de agua y caída de sedimentos en Ullum y Rivadavia.',
    fuente: {
      organismo: 'Diario Huarpe',
      titulo: 'Derrumbes y rutas inundadas: el reporte en Ullum y Rivadavia',
      fecha: '2025-08-31',
      enlace:
        'https://www.diariohuarpe.com/nota/derrumbes-y-rutas-inundadas-el-reporte-en-ullum-y-rivadavia-202583114330',
      estado: 'verificada',
    },
    estado: 'verificada',
  },
  {
    titulo: 'Crecidas 2026 en RP 12 con causa antrópica en revisión judicial',
    fecha: '2026-02-02',
    detalle:
      'Caso docente: el módulo cita el hecho público y jamás señala personas ni responsables individuales (ADR-027 PII).',
    fuente: {
      organismo: 'El País Diario (San Juan)',
      titulo: 'Crecidas de Zonda 2026: causa antrópica declarada',
      fecha: '2026-02-02',
      enlace:
        'https://www.elpaisdiario.com.ar/una-construccion-en-tierras-de-la-familia-eskenazi-habria-provocado-las-inundaciones-en-zonda-153893/',
      estado: 'verificada',
    },
    estado: 'verificada',
  },
  {
    titulo: 'Incendios de pastizales en Angaco',
    fecha: '2026-01-01',
    detalle:
      'Re-contraste honesto R15: la nota verificada del período (Médano de Oro / Pocito) no menciona Angaco. Sin fuente primaria específica permanece explicitado como unverified.',
    fuente: null,
    estado: 'unverified',
  },
] as const;

// ============================================================================
// 3. M-CUENCAS (#688)
// ============================================================================

export interface TramoCuenca {
  id: string;
  nombre: string;
  rol: 'cabezal' | 'embalse' | 'distribucion' | 'cola';
  detalle: string;
  estado: 'por_diseno' | 'verificada' | 'sin_fuente_ingestada';
  operador: string | null;
}

export const CUENCAS_REGLAS = {
  sinCartografiaPropia:
    'La cartografía hidrográfica oficial corresponde a capas federadas IGN C6/MOP (ADR-035); este laboratorio expone la topología relacional sin dibujar polígonos de memoria.',
  reglaGestion:
    '«La gestión finaliza en los diques, y eso es un riesgo» (Iteración 7): el agua queda regulada hasta el embalse; aguas abajo, la vulnerabilidad territorial persiste.',
  z4DosCuencas:
    'Z4 (Valles Andinos: Iglesia / Jáchal / Calingasta) es la única zona que alimenta las dos cuencas de 1.er orden de la provincia (San Juan y Jáchal).',
} as const;

export const CUENCA_SAN_JUAN: readonly TramoCuenca[] = [
  {
    id: 'sj-cabezal-calingasta',
    nombre: 'Cabezal Calingasta: ríos de los Patos + Castaño (Tambolar en construcción)',
    rol: 'cabezal',
    detalle: 'La alta cuenca nace en Calingasta; Tambolar figura en diseño sin cota ingestada.',
    estado: 'por_diseno',
    operador: null,
  },
  {
    id: 'sj-embalses',
    nombre: 'Embalses Caracoles · Punta Negra · Ullum',
    rol: 'embalse',
    detalle: 'Cascada de embalses del río San Juan; capacidad y cota sin fuente ingerida (null ≠ 0).',
    estado: 'por_diseno',
    operador: 'EPSE',
  },
  {
    id: 'sj-distribucion',
    nombre: 'Diques Roza y San Emiliano · canales del Tulum',
    rol: 'distribucion',
    detalle: 'Distribución del agua al oasis del Tulum.',
    estado: 'por_diseno',
    operador: null,
  },
  {
    id: 'sj-cola',
    nombre: 'Cola: Caucete → salinas de Bermejo → Desaguadero',
    rol: 'cola',
    detalle: 'El agua sale del oasis hacia la llanura y muere en el Desaguadero.',
    estado: 'por_diseno',
    operador: null,
  },
] as const;

export const CUENCA_JACHAL: readonly TramoCuenca[] = [
  {
    id: 'ja-cabezal-iglesia',
    nombre: 'Cabezal Iglesia: río Blanco + río Iglesia · dique Cuesta del Viento (Rodeo)',
    rol: 'cabezal',
    detalle: 'La cuenca del Jáchal nace en el Valle de Iglesia; Cuesta del Viento regula aguas abajo.',
    estado: 'por_diseno',
    operador: null,
  },
  {
    id: 'ja-valle',
    nombre: 'Valle de Jáchal',
    rol: 'distribucion',
    detalle: 'Valle agrícola que organiza la cuenca media.',
    estado: 'por_diseno',
    operador: null,
  },
  {
    id: 'ja-guanacache',
    nombre: 'Cola: Guanacache, el espejo de la deuda',
    rol: 'cola',
    detalle:
      'Bañados desecados y vida huarpe: deuda ecosistémica-cultural declarada (no medida numéricamente) en v0.1.',
    estado: 'por_diseno',
    operador: null,
  },
] as const;

export const EROGACION_COEM = {
  titulo: 'Erogación del Cuesta del Viento con aviso COEM (16/11/2026)',
  fecha: '2026-11-16',
  detalle:
    'Incremento de erogaciones en el dique Cuesta del Viento y crecida del río Jáchal con aviso del COEM de no acercarse a las márgenes.',
  organismo: 'Minería & Desarrollo (cita al operador; provisional hasta ingesta directa COEM)',
  enlace:
    'https://www.mineriaydesarrollo.com/noticias/2026/11/16/27906-el-dique-cuesta-del-viento-incrementa-las-erogaciones-y-crece-el-caudal-del-rio-jachal',
} as const;

export const CUENCAS_MONITORIO = [
  {
    titulo: 'COPRE San Juan (emergencias provinciales)',
    enlace: 'https://sisanjuan.gob.ar/copre',
    fecha_consulta: '2026-11-30',
    estado: 'verificada' as const,
  },
  {
    titulo: 'Boletín ENSO vigente (SMN / ICAA)',
    enlace: 'https://icaa.gov.ar/wp-content/uploads/2026/11/BOLETIN-el-Nino_05-11-2026.pdf',
    fecha_consulta: '2026-11-30',
    estado: 'verificada' as const,
  },
  {
    titulo: 'Avisos del operador EPSE / COEM en línea',
    enlace: null,
    fecha_consulta: '2026-11-30',
    estado: 'unverified' as const,
  },
] as const;

// ============================================================================
// 4. M-DONUT & M-HQSL (#809)
// ============================================================================

export const DONUT_REGLAS = {
  limiteRol:
    'M-DONUT es un marco conceptual bajo #lab. No ordena territorios, no puntúa desempeño ni compara nodos entre sí (anti-ranking). El espacio seguro y justo entre base social y techo ecológico se lee como brújula conceptual, jamás como calificación.',
  retratoVacio:
    'El retrato de nodo nace vacío (sin_ingesta): ningún indicador está acreditado en v0.1 (null ≠ 0, R15).',
} as const;

export const DONUT_CONCEPTOS = [
  {
    clave: 'base_social',
    rotulo: 'Base social (piso de derechos y mínimos)',
    fundamento:
      'Las necesidades esenciales que toda comunidad debe cubrir sin quedar por debajo (agua, alimentación, salud, educación, vivienda, trabajo, participación). Su brecha es visibilidad honesta, no puntaje punitivo.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'espacio_seguro',
    rotulo: 'Espacio seguro y justo',
    fundamento:
      'Franja intermedia entre la base social y el techo ecológico: cubrir lo esencial de todas las personas sin sobrepasar los límites biofísicos del hábitat árido.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'techo_ecologico',
    rotulo: 'Techo ecológico (límites del oasis y cuenca)',
    fundamento:
      'Umbrales de agua del oasis, suelo, aire, energía y residuos que la actividad humana no debe traspasar para no destruir el soporte de la vida.',
    estado: 'referencia_teorica' as const,
  },
] as const;

export const DONUT_MARCOS = [
  {
    clave: 'social_local',
    rotulo: 'Social / local',
    pregunta:
      '¿Qué necesita la gente del nodo para vivir bien aquí: agua, alimentos, salud, educación, vivienda digna, trabajo, equidad, participación?',
    fundamento: 'Conecta con cobertura de servicios de proximidad (M-HQSL) y reportes ciudadanos.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'ecologico_local',
    rotulo: 'Ecológico / local',
    pregunta:
      '¿Cómo puede el nodo vivir dentro de su hábitat: agua del oasis, suelo, aire, energía, biodiversidad y residuos a escala local?',
    fundamento: 'Umbrales del oasis y de la cuenca árida; conecta con M-CUENCAS y M-ALUVIÓN.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'ecologico_global',
    rotulo: 'Ecológico / global',
    pregunta:
      '¿Qué peso deja el modo de vida del nodo sobre la salud del planeta más allá de sus fronteras (emisiones, cadenas, huella de consumo)?',
    fundamento: 'Marco de lectura declarado; medición fuera de v0.1.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'social_global',
    rotulo: 'Social / global',
    pregunta:
      '¿Qué condiciones de trabajo y vida sostienen lo que el nodo consume y produce en cadenas externas?',
    fundamento: 'Responsabilidad social global; jamás se estima sin fuente primaria acreditada.',
    estado: 'referencia_teorica' as const,
  },
] as const;

export const DONUT_RETRATO_CAMPOS = [
  {
    clave: 'cobertura_base_social',
    marco: 'social_local',
    descripcion: 'Cobertura de necesidades esenciales del nodo (sin ingesta v0.1).',
    estado: 'sin_ingesta' as const,
  },
  {
    clave: 'presion_habitat_local',
    marco: 'ecologico_local',
    descripcion: 'Presión sobre oasis, suelo, aire y residuos (sin ingesta v0.1).',
    estado: 'sin_ingesta' as const,
  },
  {
    clave: 'huella_global',
    marco: 'ecologico_global',
    descripcion: 'Huella del modo de vida más allá del territorio provincial (fuera v0.1).',
    estado: 'sin_ingesta' as const,
  },
  {
    clave: 'condiciones_sociales_globales',
    marco: 'social_global',
    descripcion: 'Condiciones laborales en cadenas de intercambio (fuera v0.1).',
    estado: 'sin_ingesta' as const,
  },
] as const;

export const HQSL_REGLAS = {
  isocronas:
    'La accesibilidad se plantea como hipótesis de recorrido real por modo (15 min a pie, 15 min motorizado corto, 30 min extendido), considerando grietas geográficas (ríos, rutas rápidas, cerros) y jamás como distancia en línea recta.',
  sinPuntajes:
    'Las 6 funciones sociales × 3 objetivos forman una matriz de análisis territorial (sin puntajes compuestos ni escalafón entre nodos).',
} as const;

export const HQSL_FUNCIONES = [
  {
    clave: 'habitar',
    rotulo: 'Habitar',
    fundamento: 'Vivienda digna, energía del hogar, ecología barrial y servicios del hábitat.',
    subcategorias: [
      'vivienda y su costo',
      'energía del hogar',
      'entorno inmediato',
      'seguridad barrial',
      'movilidad del hogar',
      'servicios del hábitat',
    ],
  },
  {
    clave: 'trabajar',
    rotulo: 'Trabajar',
    fundamento: 'Oportunidades de empleo y producción en proximidad con movilidad digna.',
    subcategorias: [
      'oportunidades laborales',
      'diversidad de espacios',
      'servicios de sostén',
      'tiempo trabajo-vida',
    ],
  },
  {
    clave: 'abastecerse',
    rotulo: 'Abastecerse',
    fundamento: 'Resolución cotidiana de alimentos frescos, comercio barrial y trámites básicos.',
    subcategorias: ['alimentos frescos', 'bienes de uso diario', 'trámites esenciales'],
  },
  {
    clave: 'cuidarse',
    rotulo: 'Cuidarse',
    fundamento: 'Atención de salud accesible, prevención, emergencias y vida activa.',
    subcategorias: [
      'atención sanitaria',
      'prevención',
      'emergencias',
      'bienestar asociativo',
      'deporte y movimiento',
    ],
  },
  {
    clave: 'aprender',
    rotulo: 'Aprender',
    fundamento: 'Escuelas, bibliotecas, formación continua y acompañamiento por edades.',
    subcategorias: ['acceso educativo', 'oferta por edades', 'continuidad formativa'],
  },
  {
    clave: 'disfrutar',
    rotulo: 'Disfrutar',
    fundamento: 'Cultura, ocio, plazas, encuentro comunitario y vida asociativa.',
    subcategorias: ['cultura', 'recreación', 'espacios verdes', 'vida asociativa'],
  },
] as const;

export const HQSL_OBJETIVOS = [
  {
    clave: 'bienestar',
    rotulo: 'Bienestar',
    pregunta: '¿Qué debe estar próximo para que la vida diaria funcione con salud y menor desgaste?',
  },
  {
    clave: 'sociabilidad',
    rotulo: 'Sociabilidad',
    pregunta: '¿Qué instalaciones generan vínculo, cuidado mutuo y vida asociativa?',
  },
  {
    clave: 'sostenibilidad',
    rotulo: 'Sostenibilidad',
    pregunta: '¿Cómo cubrir la función con menos viaje obligado, energía y huella ambiental?',
  },
] as const;

export const HQSL_NIVELES = [
  {
    clave: 'local',
    rotulo: 'Servicios locales (vida diaria · ≤ 15 min a pie)',
    umbral: 'Almacén, verdulería, primaria, centro de salud/vacunatorio, plaza y parada.',
    correlato: 'Vidriera de comercios barriales y capa de veredas.',
  },
  {
    clave: 'intermedio',
    rotulo: 'Servicios intermedios (uso semanal · ≤ 15 min motorizado corto)',
    umbral: 'Secundaria, formación técnica, farmacia de guardia, banca y ferias.',
    correlato: 'Catálogo de oportunidades y corredores interbarriales.',
  },
  {
    clave: 'centralidad',
    rotulo: 'Servicios de centralidad (escala territorial · ≤ 30 min extendido)',
    umbral: 'Hospital complejo, administración provincial, universidad y cultura mayor.',
    correlato: 'Nodos federados y corredores RN 20 / RN 40 / RN 150.',
  },
] as const;

export const HQSL_PALANCAS = [
  {
    clave: 'mutualizacion',
    rotulo: 'Mutualización de servicios',
    fundamento: 'Injertar nuevos servicios en comercios e instalaciones ya activas en horarios combinados.',
    correlato: 'Comercios de nodo y mediadores comunitarios.',
  },
  {
    clave: 'hibridacion',
    rotulo: 'Hibridación digital',
    fundamento: 'Tele-salud, trámites y logística con entrega cuando existe conectividad acreditada.',
    correlato: 'Mapa de cobertura comunicacional (LIC-08).',
  },
  {
    clave: 'movilidad_alternativa',
    rotulo: 'Movilidad activa y compartida',
    fundamento: 'Caminata segura, bici y transporte compartido en baja densidad.',
    correlato: 'Corredores NCAP-R4 y trazas de veredas.',
  },
] as const;

// ============================================================================
// 5. MORF-R1..R3: ANÁLISIS MORFOLÓGICO ZWICKY 12 DIMENSIONES × 66 PARES (#735)
// ============================================================================

export type EpistemeEstado = 'evidenciado' | 'hipotesis' | 'vacio_declarado';
export type SignoConsistencia = '+' | '0' | '-';

export interface MorfoEstado {
  key: string;
  etiqueta: string;
  episteme: EpistemeEstado;
  configurable?: boolean;
}

export interface MorfoDimension {
  key: string;
  nombre: string;
  tipo: 'base' | 'nutriente';
  nutre: readonly string[];
  estados: readonly MorfoEstado[];
}

export interface ParConsistencia {
  a: string;
  b: string;
  signo: SignoConsistencia;
  resumen: string;
  episteme: EpistemeEstado;
}

export interface MorfoConfiguracion {
  id: string;
  nombre: string;
  descripcion: string;
  episteme: EpistemeEstado;
  estados: Readonly<Record<string, string>>;
}

export const MORFO_REGLAS = {
  campo:
    'Método Zwicky (GBN · Godet/Ritchey) horizonte 2036: 12 dimensiones (D1..D10 base + D11 Educación y D12 Energía como nutrientes transversales). Los estados no configurables (vacio_declarado) participan en el campo pero quedan excluidos de armar futuros.',
  antiRanking:
    'Anti-ranking configuracional: C0..C5 y cualquier combinación personalizada representan trayectorias estructurales posibles, jamás un ranking de deseabilidad ni predicción determinista.',
  cascada1944:
    'C4 «Cascada» modela el futuro-rompedor de un evento extremo equivalente al aluvión de Carrizal (1944) que reordena el sistema en horas.',
} as const;

export const MORFO_DIMENSIONES: readonly MorfoDimension[] = [
  {
    key: 'D1',
    nombre: 'Agua (flujo fundacional)',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'agua-regulada', etiqueta: 'Abundancia regulada en diques', episteme: 'hipotesis' },
      { key: 'agua-escasez-gestionada', etiqueta: 'Escasez estructural gestionada', episteme: 'hipotesis' },
      { key: 'agua-escasez-conflicto', etiqueta: 'Escasez en conflicto inter-uso', episteme: 'hipotesis' },
      {
        key: 'agua-exceso',
        etiqueta: 'Régimen de exceso transitorio sobre red de sequía',
        episteme: 'evidenciado',
      },
      {
        key: 'agua-sin-dato',
        etiqueta: 'Sin dato (vacío declarado, no configurable)',
        episteme: 'vacio_declarado',
        configurable: false,
      },
    ],
  },
  {
    key: 'D2',
    nombre: 'Clima y energía convectiva',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'clima-oscilacion', etiqueta: 'Oscilación sequía/exceso permanente', episteme: 'hipotesis' },
      { key: 'clima-aridizacion', etiqueta: 'Aridización acentuada en cordillera', episteme: 'hipotesis' },
      { key: 'clima-extremos', etiqueta: 'Extremos convectivos intensificados', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D3',
    nombre: 'Riesgo aluvional y sísmico',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'riesgo-vigilancia-propia', etiqueta: 'Vigilancia propia pública en alta montaña', episteme: 'hipotesis' },
      {
        key: 'riesgo-vigilancia-prestada',
        etiqueta: 'Vigilancia prestada vía informes mineros',
        episteme: 'evidenciado',
      },
      { key: 'riesgo-reactiva', etiqueta: 'Respuesta reactiva post-daño', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D4',
    nombre: 'Demografía y asentamiento',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'demo-metropolitana', etiqueta: 'Concentración metropolitana en el oasis central', episteme: 'hipotesis' },
      {
        key: 'demo-dispersion-este',
        etiqueta: 'Dispersión con desiertos de servicios en el este',
        episteme: 'evidenciado',
      },
      { key: 'demo-corredores', etiqueta: 'Reconfiguración por corredores (RN 40, RN 150, este)', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D5',
    nombre: 'Economía productiva',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'eco-minera', etiqueta: 'Deriva minera condicionante', episteme: 'hipotesis' },
      {
        key: 'eco-agro-diversificada',
        etiqueta: 'Agro diversificado (olivo, vid, ajo, melón IG)',
        episteme: 'hipotesis',
      },
      { key: 'eco-dual', etiqueta: 'Dual territorial (enclave + agro en contracción)', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D6',
    nombre: 'Conectividad y corredores',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'con-abiertos', etiqueta: 'Corredores abiertos con Agua Negra operativo', episteme: 'hipotesis' },
      {
        key: 'con-parciales',
        etiqueta: 'Corredores parciales (RN 20 en obra; RN 150/Agua Negra conditional)',
        episteme: 'evidenciado',
      },
      { key: 'con-parados', etiqueta: 'Corredores parados con aislamiento este/oeste', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D7',
    nombre: 'Gobernanza y datos',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'gob-federada', etiqueta: 'Gobernanza federada abierta con estados honestos', episteme: 'hipotesis' },
      { key: 'gob-comunitaria', etiqueta: 'Gobernanza comunitaria de reserva', episteme: 'hipotesis' },
      { key: 'gob-cerrada', etiqueta: 'Gobernanza oficial cerrada e intermitente', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D8',
    nombre: 'Participación y práctica territorial',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'part-internalizada', etiqueta: 'Práctica acreditada internalizada por nodo', episteme: 'hipotesis' },
      { key: 'part-piloto', etiqueta: 'Práctica piloto vigente en nodos activos', episteme: 'evidenciado' },
      { key: 'part-latente', etiqueta: 'Práctica latente con participación mínima', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D9',
    nombre: 'Salud y bienestar urbano',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'sal-determinantes', etiqueta: 'Determinantes sanitarios en agenda explícita', episteme: 'hipotesis' },
      { key: 'sal-asistencial', etiqueta: 'Modelo asistencial reactivo prevalente', episteme: 'hipotesis' },
      { key: 'sal-crisis', etiqueta: 'Crisis sanitaria climática masiva', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D10',
    nombre: 'Patrimonio e identidad',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'pat-motor', etiqueta: 'Patrimonio motor con capacidad gestionada', episteme: 'hipotesis' },
      { key: 'pat-estatico', etiqueta: 'Patrimonio protegido estático sin desarrollo', episteme: 'hipotesis' },
      { key: 'pat-erosionado', etiqueta: 'Patrimonio erosionado sobre paisaje y memoria', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D11',
    nombre: 'Educación y formación territorial (nutriente)',
    tipo: 'nutriente',
    nutre: ['D7', 'D8', 'D9', 'D10'],
    estados: [
      { key: 'edu-ecosistema-formado', etiqueta: 'Ecosistema formativo operativo por nodo', episteme: 'hipotesis' },
      {
        key: 'edu-piloto',
        etiqueta: 'Piloto educativo dependiente de pocos operadores',
        episteme: 'evidenciado',
      },
      { key: 'edu-brecha', etiqueta: 'Brecha formativa y migración de talento', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D12',
    nombre: 'Energía (nutriente)',
    tipo: 'nutriente',
    nutre: ['D1', 'D2', 'D5', 'D6', 'D9'],
    estados: [
      { key: 'ener-transicion', etiqueta: 'Transición diversificada (solar, biogás e hidro)', episteme: 'hipotesis' },
      {
        key: 'ener-hidro-urbana',
        etiqueta: 'Hidro-urbana prevalente (solar/biogás marginales)',
        episteme: 'evidenciado',
      },
      { key: 'ener-extractiva', etiqueta: 'Agenda dictada por demanda extractiva', episteme: 'hipotesis' },
    ],
  },
] as const;

export const MORFO_MATRIZ_CONSISTENCIA: readonly ParConsistencia[] = [
  { a: 'D1', b: 'D2', signo: '+', resumen: 'El banco de agua cordillerano depende directo del clima (M-CLIMA).', episteme: 'hipotesis' },
  { a: 'D1', b: 'D3', signo: '+', resumen: 'Extremos hídricos disparan el riesgo aluvional de alta montaña (M-ALUVIÓN).', episteme: 'evidenciado' },
  { a: 'D1', b: 'D4', signo: '+', resumen: 'Los asentamientos se estructuran alrededor del oasis bajo riego.', episteme: 'evidenciado' },
  { a: 'D1', b: 'D5', signo: '-', resumen: 'Tensión inter-uso: riego agroalimentario compite con minería y ciudad.', episteme: 'hipotesis' },
  { a: 'D1', b: 'D6', signo: '+', resumen: 'Corredores cruzan cuencas áridas y obras hídricas en fase conditional.', episteme: 'hipotesis' },
  { a: 'D1', b: 'D7', signo: '0', resumen: 'Sin interacción fuerte en v0.2; se contrasta en ventana de deshielo.', episteme: 'hipotesis' },
  { a: 'D1', b: 'D8', signo: '0', resumen: 'Vigilancia participativa queda como hipótesis abierta.', episteme: 'hipotesis' },
  { a: 'D1', b: 'D9', signo: '+', resumen: 'Agua segura es determinante base de la salud urbana.', episteme: 'hipotesis' },
  { a: 'D1', b: 'D10', signo: '+', resumen: 'Acequias, diques y oasis sostienen paisaje y memoria territorial.', episteme: 'hipotesis' },
  { a: 'D1', b: 'D11', signo: '0', resumen: 'La formación releva cuenca sin alterar el flujo físico en v0.2.', episteme: 'hipotesis' },
  { a: 'D1', b: 'D12', signo: '+', resumen: 'Hidro, solar y biogás comparten la restricción hídrica provincial.', episteme: 'evidenciado' },
  { a: 'D2', b: 'D3', signo: '+', resumen: 'Tormentas convectivas y Zonda activan aluviones.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D4', signo: '+', resumen: 'La aridización empuja concentración metropolitana o brecha en el este.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D5', signo: '+', resumen: 'Granizo, Zonda y nevadas impactan agro y minería de altura.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D6', signo: '+', resumen: 'Nieve y Zonda cierran pasos (Agua Negra / RN 150).', episteme: 'evidenciado' },
  { a: 'D2', b: 'D7', signo: '0', resumen: 'Clima independiente de la gobernanza en v0.2.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D8', signo: '0', resumen: 'Práctica releva efectos sin alterar el régimen en horizonte 2036.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D9', signo: '+', resumen: 'Calor extremo y Zonda condicionan demanda sanitaria.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D10', signo: '0', resumen: 'Interacción débil salvo ante aluviones extremos sobre adobe.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D11', signo: '0', resumen: 'Sin interacción fuerte documentada en v0.2.', episteme: 'hipotesis' },
  { a: 'D2', b: 'D12', signo: '+', resumen: 'Radiación favorece solar (Ullum) y ciclo hídrico define hidro.', episteme: 'hipotesis' },
  { a: 'D3', b: 'D4', signo: '+', resumen: 'Conos y piedemonte expuestos condicionan dónde se habita.', episteme: 'hipotesis' },
  { a: 'D3', b: 'D5', signo: '-', resumen: 'Tensión: la vigilancia prestada depende de informes de megaproyectos.', episteme: 'evidenciado' },
  { a: 'D3', b: 'D6', signo: '+', resumen: 'Crecidas cortan trazas y comparten cartera crítica vial.', episteme: 'hipotesis' },
  { a: 'D3', b: 'D7', signo: '+', resumen: 'La vigilancia prestada privatiza el dato de altura de crecida.', episteme: 'evidenciado' },
  { a: 'D3', b: 'D8', signo: '0', resumen: 'Sin interacción fuerte sobre red de sensores en v0.2.', episteme: 'hipotesis' },
  { a: 'D3', b: 'D9', signo: '+', resumen: 'Aluvión sin vigilancia dispara crisis sanitaria (cascada 1944).', episteme: 'hipotesis' },
  { a: 'D3', b: 'D10', signo: '+', resumen: 'Crecidas deterioran patrimonio construido en adobe.', episteme: 'hipotesis' },
  { a: 'D3', b: 'D11', signo: '0', resumen: 'Sin interacción fuerte documentada en v0.2.', episteme: 'hipotesis' },
  { a: 'D3', b: 'D12', signo: '0', resumen: 'Sin interacción fuerte documentada en v0.2.', episteme: 'hipotesis' },
  { a: 'D4', b: 'D5', signo: '+', resumen: 'Modelo productivo reorganiza población en enclave y oasis.', episteme: 'hipotesis' },
  { a: 'D4', b: 'D6', signo: '+', resumen: 'Corredores generan centralidades en RN 40, RN 150 y el este.', episteme: 'hipotesis' },
  { a: 'D4', b: 'D7', signo: '+', resumen: 'La dispersión vuelve indispensable la gobernanza federada.', episteme: 'hipotesis' },
  { a: 'D4', b: 'D8', signo: '+', resumen: 'Densidad facilita práctica acreditada y dispersión la dificulta.', episteme: 'hipotesis' },
  { a: 'D4', b: 'D9', signo: '+', resumen: 'Desiertos de servicios en el este generan brechas sanitarias directas.', episteme: 'evidenciado' },
  { a: 'D4', b: 'D10', signo: '-', resumen: 'Tensión: expansión urbana sin tutela erosiona paisaje patrimonial.', episteme: 'hipotesis' },
  { a: 'D4', b: 'D11', signo: '+', resumen: 'La brecha formativa golpea primero la dispersión del este.', episteme: 'hipotesis' },
  { a: 'D4', b: 'D12', signo: '0', resumen: 'Sin interacción fuerte documentada en v0.2.', episteme: 'hipotesis' },
  { a: 'D5', b: 'D6', signo: '+', resumen: 'Bioceánico y RN 20 articulan mercados agroalimentarios.', episteme: 'hipotesis' },
  { a: 'D5', b: 'D7', signo: '+', resumen: 'Enclave tiende a dato cerrado; agro diversificado abre datos públicos.', episteme: 'hipotesis' },
  { a: 'D5', b: 'D8', signo: '0', resumen: 'Cruce débil en v0.2 bajo contraste futuro por nodo.', episteme: 'hipotesis' },
  { a: 'D5', b: 'D9', signo: '+', resumen: 'Ingreso y entorno alimentario determinan salud territorial.', episteme: 'hipotesis' },
  { a: 'D5', b: 'D10', signo: '+', resumen: 'Indicaciones geográficas y turismo se refuerzan; enclave erosiona paisaje.', episteme: 'hipotesis' },
  { a: 'D5', b: 'D11', signo: '+', resumen: 'Formación sostiene cadenas IG contra absorción unilateral de enclave.', episteme: 'hipotesis' },
  { a: 'D5', b: 'D12', signo: '-', resumen: 'Tensión: demanda extractiva vs transición energética diversificada.', episteme: 'hipotesis' },
  { a: 'D6', b: 'D7', signo: '0', resumen: 'La federación de datos es lógica, no depende del asfalto en v0.2.', episteme: 'hipotesis' },
  { a: 'D6', b: 'D8', signo: '+', resumen: 'Conectividad física habilita presencia territorial del este y oeste.', episteme: 'hipotesis' },
  { a: 'D6', b: 'D9', signo: '+', resumen: 'El corredor define tiempos reales de derivación sanitaria.', episteme: 'hipotesis' },
  { a: 'D6', b: 'D10', signo: '+', resumen: 'Flujo vial genera turismo y exige capacidad de custodia patrimonial.', episteme: 'hipotesis' },
  { a: 'D6', b: 'D11', signo: '+', resumen: 'Rutas conectan campus distribuido y prácticas acreditadas.', episteme: 'hipotesis' },
  { a: 'D6', b: 'D12', signo: '+', resumen: 'Electrificación y logística energética sostienen nuevos tramos.', episteme: 'hipotesis' },
  { a: 'D7', b: 'D8', signo: '+', resumen: 'Datos comunitarios legítimos multiplican la participación acreditada.', episteme: 'hipotesis' },
  { a: 'D7', b: 'D9', signo: '+', resumen: 'Sin gobernanza de datos no hay agenda de determinantes sanitarios.', episteme: 'hipotesis' },
  { a: 'D7', b: 'D10', signo: '+', resumen: 'Fichas abiertas y fechadas permiten custodiar el patrimonio.', episteme: 'hipotesis' },
  { a: 'D7', b: 'D11', signo: '+', resumen: 'Licenciatura forma relevadores que alimentan gobernanza federada.', episteme: 'hipotesis' },
  { a: 'D7', b: 'D12', signo: '-', resumen: 'Tensión: modelo extractivo cerrado vs transición con datos abiertos.', episteme: 'hipotesis' },
  { a: 'D8', b: 'D9', signo: '+', resumen: 'El reporte ciudadano detecta determinantes donde no llegan sensores.', episteme: 'hipotesis' },
  { a: 'D8', b: 'D10', signo: '+', resumen: 'El rol de custodio territorial sostiene el patrimonio motor.', episteme: 'evidenciado' },
  { a: 'D8', b: 'D11', signo: '+', resumen: 'La práctica acreditada retroalimenta el ecosistema educativo (LIC-R3).', episteme: 'evidenciado' },
  { a: 'D8', b: 'D12', signo: '0', resumen: 'Sin interacción fuerte documentada en v0.2.', episteme: 'hipotesis' },
  { a: 'D9', b: 'D10', signo: '+', resumen: 'Entorno construido saludable y paisaje patrimonial convergen.', episteme: 'hipotesis' },
  { a: 'D9', b: 'D11', signo: '0', resumen: 'Vacío declarado de malla v0.2 entre formación y salud.', episteme: 'hipotesis' },
  { a: 'D9', b: 'D12', signo: '+', resumen: 'Energía segura sostiene bombeo de agua, cadena de frío y confort térmico.', episteme: 'hipotesis' },
  { a: 'D10', b: 'D11', signo: '+', resumen: 'La formación territorial habilita el relevamiento y defensa patrimonial.', episteme: 'hipotesis' },
  { a: 'D10', b: 'D12', signo: '0', resumen: 'Cruce débil salvo por emplazamiento de grandes obras energéticas.', episteme: 'hipotesis' },
  { a: 'D11', b: 'D12', signo: '0', resumen: 'Los dos nutrientes muestran vacío de articulación curricular en v0.2.', episteme: 'vacio_declarado' },
] as const;

export const MORFO_CONFIGURACIONES: readonly MorfoConfiguracion[] = [
  {
    id: 'C0',
    nombre: 'Línea base 2026',
    descripcion:
      'El territorio acreditado hoy: exceso transitorio sobre red de sequía, vigilancia prestada, desiertos de servicios en el este, corredores parciales y matriz hidro-urbana.',
    episteme: 'evidenciado',
    estados: {
      D1: 'agua-exceso',
      D2: 'clima-oscilacion',
      D3: 'riesgo-vigilancia-prestada',
      D4: 'demo-dispersion-este',
      D5: 'eco-dual',
      D6: 'con-parciales',
      D7: 'gob-cerrada',
      D8: 'part-piloto',
      D9: 'sal-asistencial',
      D10: 'pat-estatico',
      D11: 'edu-piloto',
      D12: 'ener-hidro-urbana',
    },
  },
  {
    id: 'C1',
    nombre: 'Organismo regulado',
    descripcion:
      'Hipótesis de madurez integral: agua regulada, red propia de vigilancia, corredores abiertos, gobernanza federada, salud por determinantes y transición energética diversificada.',
    episteme: 'hipotesis',
    estados: {
      D1: 'agua-regulada',
      D2: 'clima-oscilacion',
      D3: 'riesgo-vigilancia-propia',
      D4: 'demo-corredores',
      D5: 'eco-agro-diversificada',
      D6: 'con-abiertos',
      D7: 'gob-federada',
      D8: 'part-internalizada',
      D9: 'sal-determinantes',
      D10: 'pat-motor',
      D11: 'edu-ecosistema-formado',
      D12: 'ener-transicion',
    },
  },
  {
    id: 'C2',
    nombre: 'Enclave y oasis en tensión',
    descripcion:
      'Deriva minera dominante: conflicto hídrico inter-uso, vigilancia prestada, concentración metropolitana, demanda energética extractiva y erosión patrimonial.',
    episteme: 'hipotesis',
    estados: {
      D1: 'agua-escasez-conflicto',
      D2: 'clima-aridizacion',
      D3: 'riesgo-vigilancia-prestada',
      D4: 'demo-metropolitana',
      D5: 'eco-minera',
      D6: 'con-parciales',
      D7: 'gob-cerrada',
      D8: 'part-piloto',
      D9: 'sal-asistencial',
      D10: 'pat-erosionado',
      D11: 'edu-brecha',
      D12: 'ener-extractiva',
    },
  },
  {
    id: 'C3',
    nombre: 'Este en el vacío',
    descripcion:
      'Cartera vial frenada y dispersión acentuada: el agro diversificado resiste con gobernanza comunitaria de reserva, pero persiste brecha formativa y aislamiento.',
    episteme: 'hipotesis',
    estados: {
      D1: 'agua-escasez-gestionada',
      D2: 'clima-oscilacion',
      D3: 'riesgo-reactiva',
      D4: 'demo-dispersion-este',
      D5: 'eco-agro-diversificada',
      D6: 'con-parados',
      D7: 'gob-comunitaria',
      D8: 'part-latente',
      D9: 'sal-asistencial',
      D10: 'pat-estatico',
      D11: 'edu-brecha',
      D12: 'ener-hidro-urbana',
    },
  },
  {
    id: 'C4',
    nombre: 'Cascada (futuro-rompedor 1944)',
    descripcion:
      'Aluvión/evento extremo equivalente a Carrizal 1944: extremos convectivos sobre exceso hídrico, respuesta reactiva, corredores cortados y crisis sanitaria climática.',
    episteme: 'hipotesis',
    estados: {
      D1: 'agua-exceso',
      D2: 'clima-extremos',
      D3: 'riesgo-reactiva',
      D4: 'demo-metropolitana',
      D5: 'eco-dual',
      D6: 'con-parados',
      D7: 'gob-comunitaria',
      D8: 'part-latente',
      D9: 'sal-crisis',
      D10: 'pat-erosionado',
      D11: 'edu-brecha',
      D12: 'ener-hidro-urbana',
    },
  },
  {
    id: 'C5',
    nombre: 'Escuela y transición',
    descripcion:
      'Los nutrientes maduran antes que el asfalto: formación territorial y transición energética diversificada operan con gobernanza federada aunque la cartera vial siga detenida.',
    episteme: 'hipotesis',
    estados: {
      D1: 'agua-escasez-gestionada',
      D2: 'clima-oscilacion',
      D3: 'riesgo-vigilancia-propia',
      D4: 'demo-dispersion-este',
      D5: 'eco-agro-diversificada',
      D6: 'con-parados',
      D7: 'gob-federada',
      D8: 'part-internalizada',
      D9: 'sal-determinantes',
      D10: 'pat-motor',
      D11: 'edu-ecosistema-formado',
      D12: 'ener-transicion',
    },
  },
] as const;

export function evaluarConsistenciaConfiguracion(
  estados: Readonly<Record<string, string>>
): {
  refuerzos: number;
  tensiones: number;
  neutros: number;
  paresTension: ParConsistencia[];
  invalidoVacio: string[];
} {
  let refuerzos = 0;
  let tensiones = 0;
  let neutros = 0;
  const paresTension: ParConsistencia[] = [];
  const invalidoVacio: string[] = [];

  for (const dim of MORFO_DIMENSIONES) {
    const estKey = estados[dim.key];
    const est = dim.estados.find((e) => e.key === estKey);
    if (!est || est.configurable === false || est.episteme === 'vacio_declarado') {
      invalidoVacio.push(dim.key);
    }
  }

  for (const par of MORFO_MATRIZ_CONSISTENCIA) {
    if (par.signo === '+') refuerzos++;
    else if (par.signo === '-') {
      tensiones++;
      paresTension.push(par);
    } else {
      neutros++;
    }
  }

  return { refuerzos, tensiones, neutros, paresTension, invalidoVacio };
}

// ============================================================================
// 6. CORREDORES RELACIONALES, PEDIDOS DPV (IGLESIA) Y SALUD URBANA (REFES/DEIS)
// ============================================================================

export interface CorredorRelacionalCatalogo {
  key: string;
  label: string;
  nodoKey: 'capital' | 'caucete' | 'iglesia';
  status: 'candidate' | 'declared' | 'verified';
  continuidad: 'ok' | 'ruptura';
  proposito: string;
  hitos: string[];
  segmentos: Array<{
    secuencia: number;
    desde: string;
    hasta: string;
    modos: string[];
    nota: string;
  }>;
  rupturas: string[];
}

export const CORREDORES_RELACIONALES: readonly CorredorRelacionalCatalogo[] = [
  {
    key: 'corredor-centro-desamparados-sombra',
    label: 'Corredor Urbano Centro ↔ Desamparados (Acequias y Arbolado)',
    nodoKey: 'capital',
    status: 'candidate',
    continuidad: 'ruptura',
    proposito: 'Grafo peatonal y ciclista con sombra y continuidad de veredas sin traza vectorial inventada.',
    hitos: ['Plaza 25 de Mayo', 'Parque de Mayo', 'Nodo Desamparados'],
    segmentos: [
      {
        secuencia: 1,
        desde: 'Plaza 25 de Mayo',
        hasta: 'Parque de Mayo',
        modos: ['walk', 'bike'],
        nota: 'Tramo consolidado con arbolado continuo.',
      },
      {
        secuencia: 2,
        desde: 'Parque de Mayo',
        hasta: 'Nodo Desamparados',
        modos: ['walk', 'bus'],
        nota: 'Ruptura puntual en cruce de avenida de circunvalación/arterias sin rampa continua.',
      },
    ],
    rupturas: ['Discontinuidad de veredas accesible en eje Av. Libertador Oeste.'],
  },
  {
    key: 'corredor-rn150-paso-agua-negra',
    label: 'Corredor Bioceánico RN 150 · Las Flores → Paso Internacional de Agua Negra',
    nodoKey: 'iglesia',
    status: 'candidate',
    continuidad: 'ruptura',
    proposito: 'Articulación relacional de conectividad cordillerana y puntos SOS declarados.',
    hitos: ['Rodeo', 'Las Flores', 'Guardia Vieja / Límite Agua Negra'],
    segmentos: [
      {
        secuencia: 1,
        desde: 'Rodeo',
        hasta: 'Las Flores',
        modos: ['car', 'bus'],
        nota: 'Tramo pavimentado del valle agrícola.',
      },
      {
        secuencia: 2,
        desde: 'Las Flores',
        hasta: 'Alta Montaña / Paso Agua Negra',
        modos: ['car'],
        nota: 'Cierre estacional invernal; brechas SOS y de conectividad móvil declaradas.',
      },
    ],
    rupturas: ['Cierre estacional invernal del Paso', 'Tramos sin cobertura SOS / telefonía celular'],
  },
  {
    key: 'corredor-rn20-caucete-difunta-correa',
    label: 'Corredor Este RN 20 · Caucete Ciudad ↔ Vallecito / Pie de Palo',
    nodoKey: 'caucete',
    status: 'declared',
    continuidad: 'ruptura',
    proposito: 'Enlace logístico entre productores del oasis de Caucete, RN 20 y parajes del este.',
    hitos: ['Caucete Ciudad', 'Diagonal Sarmiento', 'Acceso Vallecito'],
    segmentos: [
      {
        secuencia: 1,
        desde: 'Caucete Ciudad',
        hasta: 'Diagonal Sarmiento',
        modos: ['walk', 'bike', 'bus'],
        nota: 'Tramo urbano iluminado con actividad comercial.',
      },
      {
        secuencia: 2,
        desde: 'Caucete Ciudad',
        hasta: 'Parajes Este / Bermejo',
        modos: ['car', 'bus'],
        nota: 'Desiertos de servicios intermedios en dispersión rural.',
      },
    ],
    rupturas: ['Baja frecuencia nocturna interurbana hacia parajes del secano este.'],
  },
] as const;

export const PEDIDOS_DPV_IGLESIA = {
  nodo: 'iglesia',
  titulo: 'Tablero Piloto VIG-012 — Pedidos Formales ante DPV (Solo Iglesia)',
  esperadosDocumento: 15,
  presentados: 0,
  respondidosEnPlazo: 0,
  respondidosTardio: 0,
  sinRespuesta: 0,
  cobertura: '0 de 15 presentados',
  reglaR15:
    'Preparar la nota no equivale a haberla presentado (R15). Cada pedido ingresa con fecha real de mesa de entradas; el estado sin_respuesta lo deriva la API únicamente tras vencer el plazo oficial.',
  fuente: 'apps/api/src/routes/pedidos.ts + apps/web/src/lib/pedidosDPV.ts',
} as const;

export const SALUD_INDICADORES_HONESTOS = {
  regla:
    'Solo agregados departamentales oficiales REFES / DEIS. Datos de salud individuales terminantemente prohibidos (Ley 25.326). Valor faltante = null («Sin fuente ingestada»), JAMÁS 0 (R15).',
  coberturaConvenios: '0 de 3 nodos con convenios formalizados (LIC-R9)',
  coberturaComunicacion: '0 de 3 nodos con cobertura comunicacional acreditada (LIC-R8)',
  indicadores: [
    {
      key: 'efectores_refes_primer_nivel',
      nombre: 'CAPS y efectores de primer nivel activos',
      unidad: 'establecimientos',
      organismo: 'REFES / Ministerio de Salud',
      valoresPorNodo: { capital: null, caucete: null, iglesia: null },
    },
    {
      key: 'tiempo_derivacion_hospitalaria',
      nombre: 'Tiempo mediano de traslado a hospital de referencia',
      unidad: 'minutos',
      organismo: 'Salud Pública / Vialidad',
      valoresPorNodo: { capital: null, caucete: null, iglesia: null },
    },
    {
      key: 'islas_calor_y_sombra_urbana',
      nombre: 'Cobertura de arbolado protector en ejes peatonales críticos',
      unidad: '% tramo',
      organismo: 'Ambiente / Catastro Municipal',
      valoresPorNodo: { capital: null, caucete: null, iglesia: null },
    },
  ],
} as const;

// ============================================================================
// 7. ESTACIONES DE INSPECCIÓN (01..05) + 4 LENTES + 11 ESLABONES
// ============================================================================

export const LENTES_COGNITIVAS = [
  {
    key: 'all',
    label: 'Todas las lentes (Vista completa)',
    foco: 'Panorama editorial integrado sin ocultar compuertas ni deudas.',
  },
  {
    key: 'lens_atlas_coco_baba',
    label: 'Lente 1 · Atlas y Matriz 7×3',
    foco: 'Paridad geoespacial SRID 4326 entre los 3 nodos soberanos.',
  },
  {
    key: 'lens_vertical_r5ui',
    label: 'Lente 2 · Flujo Vertical 11 Eslabones (R5)',
    foco: 'Trazabilidad E2E sin arreglos silenciosos ante errores HTTP.',
  },
  {
    key: 'lens_sovereignty_fcm',
    label: 'Lente 3 · Soberanía y Reglas Firestore',
    foco: 'Custodia revocable, Anti-PII y control humano por nodo.',
  },
  {
    key: 'lens_epistemic_contracts',
    label: 'Lente 4 · Epistemología R15 & IA Tripartita',
    foco: 'Separación Dato / Interpretación / Sugerencia Humana (ADR-004).',
  },
] as const;

export const ESTACIONES_CONSOLA = [
  {
    index: 0,
    code: 'ESTACIÓN 01',
    title: 'Contrato Visual Editorial & Contraste WCAG AA/AAA',
    lens: 'all',
    whatToInspect:
      'Paleta mineral clara Piedra Caliza (#FBF9F5) + acento terracota (#9A3412), tipografía 2+1 (Fraunces + Plus Jakarta Sans + JetBrains Mono tabular-nums) y estados R5 independientes del color.',
    baseModelLink: 'src/index.css + HonestStateSignal.tsx (ADR-034 Modo A)',
  },
  {
    index: 1,
    code: 'ESTACIÓN 02',
    title: 'Cockpit Integrado 3 Nodos Federados (SRID 4326)',
    lens: 'lens_atlas_coco_baba',
    whatToInspect:
      'Navegación sincronizada entre Capital (Centro/Desamparados), Caucete Este (10 subnodos Georef) y Valle de Iglesia (Rodeo, Las Flores, Pismanta, Achango) con hash routing directo.',
    baseModelLink: 'AtlasVivoView.tsx + territorialCatalog.ts (#atlas)',
  },
  {
    index: 2,
    code: 'ESTACIÓN 03',
    title: 'Flujo Vertical E2E (11 Eslabones) & Honestidad R5',
    lens: 'lens_vertical_r5ui',
    whatToInspect:
      'Cadena completa desde captura territorial → validación Zod/PII → evento append-only → índice espacial → publicación condicionada, sin [] silenciosos cuando un servicio responde 503.',
    baseModelLink: 'apps/api/scripts/flujo-vertical-e2e.ts + server.ts',
  },
  {
    index: 3,
    code: 'ESTACIÓN 04',
    title: 'Soberanía de Nodos, Firebase Auth & Reglas Firestore',
    lens: 'lens_sovereignty_fcm',
    whatToInspect:
      'Separación estricta entre bitácora pública sin PII, Relay comercial privado entre partes, auditorías Street View SHA-256 y checkpoints R9 ratificados por owner.',
    baseModelLink: 'firestore.rules + firebase-blueprint.json',
  },
  {
    index: 4,
    code: 'ESTACIÓN 05',
    title: 'Epistemología R15, Lab Zwicky & Copiloto IA Tripartito (ADR-004)',
    lens: 'lens_epistemic_contracts',
    whatToInspect:
      'Separación obligatoria 1) Dato Empírico -> 2) Interpretación Contextual -> 3) Sugerencia Sujeta a Revisión Humana (requiresHumanReview: true), más k-anonimato k=5 y null ≠ 0.',
    baseModelLink: 'POST /api/lab/ethical-synthesis + LaboratorioIntegralView.tsx',
  },
] as const;

export const ONCE_ESLABONES_CADENA = [
  '01. Observación en campo (web, planilla diferida o imagen transitoria Street View)',
  '02. Filtro Anti-PII en cliente y servidor (ADR-027 / Ley 25.326)',
  '03. Validación estricta de contrato Zod y esquema de nodo (Capital / Caucete / Iglesia)',
  '04. Sello hash SHA-256 y timestamp dual (occurred_at vs ingested_at)',
  '05. Resguardo geométrico ADR-036 (sin coordenada exacta en bienes restringidos)',
  '06. Agregación estadística con umbral k-anonimato k ≥ 5 (ADR-069)',
  '07. Cruce por dominio Lab (Aluvión, Zonda, Cuencas, Donut, HQSL o Morfológico)',
  '08. Síntesis asistida tripartita (Gemini solo en memoria, sin sobrescribir dato empírico)',
  '09. Revisión humana explícita y firma de checkpoint (R8 / R9)',
  '10. Publicación en Observatorio y exportación determinística SIN TAR < 1 MB',
  '11. Aterrizaje por Pull Request en GitHub y auditoría cruzada agent-vibe (ADR-033)',
] as const;

// ============================================================================
// 8. MAPA VIVO DE PANTALLAS Y RUTAS RECUPERADAS DEL MONOREPO
// ============================================================================

export interface RepoScreenRouteEntry {
  moduloRepo: string;
  superficieOriginal: string;
  rutasApiMonorepo: string[];
  hashDestinoSpa: string;
  etiquetaDestino: string;
  estadoRecuperacion: 'integrado_vivo' | 'integrado_lab' | 'resguardo_admin';
}

export const REPO_SCREENS_MAP: readonly RepoScreenRouteEntry[] = [
  {
    moduloRepo: 'Atlas Territorial & 3 Nodos (Capital, Caucete R6, VIG)',
    superficieOriginal: 'AtlasTerritorialPanel / FederatedNodeExplorer / CauceteStage',
    rutasApiMonorepo: ['GET /api/nodos', 'GET /api/atlas', 'GET /api/modelo-federado', 'GET /api/activos'],
    hashDestinoSpa: '#atlas',
    etiquetaDestino: 'Atlas Vivo',
    estadoRecuperacion: 'integrado_vivo',
  },
  {
    moduloRepo: 'Vidriera Local, Confianza MK-2, Ofertas y Relay MK-4',
    superficieOriginal: 'ComerciosPanel / ProductoAltaPanel / PortalPanel (A2)',
    rutasApiMonorepo: ['GET /api/comercios', 'GET /api/productos', 'GET /api/showcase'],
    hashDestinoSpa: '#vidriera',
    etiquetaDestino: 'Vidriera Local',
    estadoRecuperacion: 'integrado_vivo',
  },
  {
    moduloRepo: 'Circuitos Patrimoniales & Estación Capilla de Achango (MHN)',
    superficieOriginal: 'ItinerarioNodoPanel / AchangoApoyoPanel / Patrimonio (A3)',
    rutasApiMonorepo: ['GET /api/patrimonio/:id', 'GET /api/oportunidades'],
    hashDestinoSpa: '#rutas',
    etiquetaDestino: 'Rutas y Achango',
    estadoRecuperacion: 'integrado_vivo',
  },
  {
    moduloRepo: 'Laboratorio Street View & Evolución Multimodal T0 → T1',
    superficieOriginal: 'StreetViewLabDashboard (Lote 6)',
    rutasApiMonorepo: ['GET /api/streetview/metadata', 'POST /api/spatial-analysis/evaluate', 'POST /api/spatial-analysis/compare'],
    hashDestinoSpa: '#lab/streetview',
    etiquetaDestino: 'Lab Street View IA',
    estadoRecuperacion: 'integrado_vivo',
  },
  {
    moduloRepo: 'M-ALUVIÓN, M-ZONDA, M-CUENCAS & M-CLIMA (ENSO / Banco de Agua / COPRE)',
    superficieOriginal: 'components/aluvion + components/zonda + components/cuencas + components/clima',
    rutasApiMonorepo: ['GET /api/amenazas', 'Estático R15 con fuentes verificadas (#685/#686/#687/#688/#690)'],
    hashDestinoSpa: '#lab/riesgos-cuencas',
    etiquetaDestino: 'Lab Riesgos, Clima y Cuencas',
    estadoRecuperacion: 'integrado_lab',
  },
  {
    moduloRepo: 'Laboratorio GIS C6 + ADR-069 K-Anonimato (k=5) + M-DONUT & M-HQSL',
    superficieOriginal: 'components/laboratorioGis + components/donut + components/hqsl',
    rutasApiMonorepo: ['GET /api/fuentes', 'GET /api/modelo-federado', 'Cálculo puro ADR-069 k=5'],
    hashDestinoSpa: '#lab/gis-donut',
    etiquetaDestino: 'Lab GIS, Donut y HQSL',
    estadoRecuperacion: 'integrado_lab',
  },
  {
    moduloRepo: 'Matriz Zwicky 12×66, Corredores NCAP-R4, M-RN150 (#691), DPV y Salud + Oportunidades/BI/Ciclo IV',
    superficieOriginal: 'components/morfologico + CorredoresPanel + Rn150Panel + BancoPotencialidadesPanel + AnaliticaBiPanel + CicloIVPanel + PedidosDPVPanel + SaludUrbanaPanel',
    rutasApiMonorepo: ['GET /api/corredores', 'GET /api/oportunidades', 'GET /api/pedidos?nodo=iglesia', 'GET /api/salud', 'GET /api/convenios/cobertura'],
    hashDestinoSpa: '#lab/morfologico-vial',
    etiquetaDestino: 'Lab Morfológico, Vial y Prospectiva',
    estadoRecuperacion: 'integrado_lab',
  },
  {
    moduloRepo: 'PPS Curricular, Mediadores sin PII, Copiloto IA ADR-004 y 5 Estaciones',
    superficieOriginal: 'PpsPanel + MediadoresPanel + RelevamientoFormularioPanel + EthicalAiCopilotPanel + InspectionStationsConsole',
    rutasApiMonorepo: ['GET /api/pps', 'GET /api/mediadores', 'GET /api/curricular', 'POST /api/lab/ethical-synthesis'],
    hashDestinoSpa: '#lab/comunidad-estaciones',
    etiquetaDestino: 'Lab Comunidad y Estaciones',
    estadoRecuperacion: 'integrado_lab',
  },
  {
    moduloRepo: 'Fuentes ADR-035, Canvas Maestro, Contratos NCAP-R2 & Archivo SIN TAR',
    superficieOriginal: 'transparencia + DemoDataSourceAuditSection + CanvasMaestroDiseno',
    rutasApiMonorepo: ['GET /api/export/lote-6/*', 'GET /api/export/lote-7/*', 'GET /api/export/proyecto-completo.zip'],
    hashDestinoSpa: '#observatorio/fuentes',
    etiquetaDestino: 'Observatorio',
    estadoRecuperacion: 'integrado_vivo',
  },
  {
    moduloRepo: 'Acople Real GitHub, Fine-Grained Token Diagnostics & Protocolo Vibe',
    superficieOriginal: 'VibeAgentExportHandoffCenter + AcopleGitHubPanel',
    rutasApiMonorepo: ['GET /api/github/status', 'POST /api/github/acople/prepare', 'POST /api/github/acople/dispatch'],
    hashDestinoSpa: '#observatorio/acople',
    etiquetaDestino: 'Acople GitHub & Vibe',
    estadoRecuperacion: 'integrado_vivo',
  },
  {
    moduloRepo: 'Consola Admin Soberanía & Curaduría R9 (solo rol admin autenticado)',
    superficieOriginal: 'AdminSovereigntyDashboard / writes admin-only (POST /api/pedidos, /api/pps, /api/mediadores)',
    rutasApiMonorepo: ['POST /api/auth', 'GET /api/me', 'GET /api/health/detailed', 'POST /api/events'],
    hashDestinoSpa: '#observatorio/gobernanza',
    etiquetaDestino: 'Gobernanza y Auditoría R9',
    estadoRecuperacion: 'resguardo_admin',
  },
] as const;

// ============================================================================
// 9. M-CLIMA (#686 — FASE ENSO, VENTANA DESHIELO, BANCO DE AGUA Y COPRE)
// ============================================================================

export const CLIMA_REGLAS = {
  sinIngestaServidor:
    'M-CLIMA v0.1 declara información verificada con fuente, fecha y fecha de caducidad explícitas. La federación automática del boletín ICAA/SMN pertenece a un slice posterior.',
  noEsSirena:
    'Enlazar no copiar (D3): la plataforma no es sirena ni pronostica lluvia; el SMN y la Defensa Civil/COPRE emiten los avisos operativos.',
  nullNoCero:
    'Red de sensores nivo-glaciológica y nieve acumulada sin ingesta → null («sin fuente ingerida», jamás 0).',
} as const;

export const CLIMA_FASE_ENSO = {
  fase: 'cálida (El Niño)',
  trimestre: 'N-D-E 2026/27',
  probabilidad_permanencia: '100%',
  traduccion:
    'El boletín del SMN observa fase cálida ENOS (El Niño) y proyecta 100% de probabilidad de permanencia en esa fase para noviembre-diciembre-enero 2026/27. Es probabilidad de FASE, jamás un pronóstico provincial de lluvia para San Juan.',
  fuenteOrganismo: 'SMN / ICAA (Boletín El Niño N°10)',
  fuenteFecha: '2026-11-05',
  fuenteEnlace: 'https://icaa.gov.ar/wp-content/uploads/2026/11/BOLETIN-el-Nino_05-11-2026.pdf',
  fuentePrimariaSmn: 'https://www.smn.gob.ar/sites/default/files/elnino26_11.pdf',
  caduca_el: '2027-01-31',
  actualizacionPosterior: {
    fecha: '2026-11-19',
    enlace: 'https://icaa.gov.ar/wp-content/uploads/2026/11/BOLETIN-el-Nino_19-11-2026.pdf',
    nota: 'Boletín posterior emitido el 19/11/2026; pendiente de ingesta federada.',
  },
} as const;

export const CLIMA_VENTANA_VIGILANCIA = {
  titulo: 'Ventana de vigilancia por deshielo (alta cordillera)',
  estado: 'declarada',
  fechas_atencion: ['2026-11-29', '2026-12-01'],
  detalle:
    'El Departamento de Hidráulica señaló el 29/11 y 01/12 por incremento térmico cordillerano y crecidas de caudal (variación observada en río San Juan: 40 → 120 → 300 → 150 m³/s).',
  fuenteOrganismo: 'Departamento de Hidráulica (vía Radio Mil20 / Diario El Zonda)',
  fuenteFecha: '2026-11-26',
  fuenteEnlace:
    'https://www.diarioelzondasj.com.ar/locales/alerta-en-san-juan-por-el-deshielo-cuales-son-las-dos-fechas-que-generan-preocupacion',
  cautela: 'Fuente secundaria (prensa que cita al organismo); caducidad estricta declarada el 2026-12-02 salvo nuevo parte oficial.',
  caduca_el: '2026-12-02',
} as const;

export const CLIMA_BANCO_AGUA = [
  {
    titulo: 'Red de sensores nivo-glaciológica',
    valor: null as number | null,
    unidad: 'sensores',
    estado: 'sin_fuente_ingestada' as const,
  },
  {
    titulo: 'Nieve acumulada / deshielo de temporada',
    valor: null as number | null,
    unidad: null,
    estado: 'sin_fuente_ingestada' as const,
  },
] as const;

export const CLIMA_PROTOCOLOS_ENLAZADOS = [
  {
    titulo: 'COPRE San Juan (Coordinación Provincial de Respuesta ante Emergencias)',
    enlace: 'https://sisanjuan.gob.ar/copre',
    fecha_consulta: '2026-11-30',
    estado: 'verificada' as const,
  },
  {
    titulo: 'Boletín ENSO vigente (SMN / ICAA)',
    enlace: 'https://icaa.gov.ar/wp-content/uploads/2026/11/BOLETIN-el-Nino_05-11-2026.pdf',
    fecha_consulta: '2026-11-30',
    estado: 'verificada' as const,
  },
  {
    titulo: 'Contingencias municipales por departamento',
    enlace: null,
    fecha_consulta: '2026-11-30',
    estado: 'unverified' as const,
  },
] as const;

export const CLIMA_MODO_VERANO = {
  titulo: 'Modo verano: relevamiento de drenajes (práctica acreditada DL-7)',
  estado: 'fuera_de_plataforma_temporada_2026',
  texto:
    'La campaña de relevamiento de drenajes opera esta temporada con protocolo de una página fuera de plataforma (issue #697) mientras el relevamiento digital en plataforma permanece anclado a tramos de vereda LIC-R3.',
  no_es_sirena: 'El modo verano documenta y releva con evidencia; jamás reemplaza avisos oficiales del SMN ni Defensa Civil.',
} as const;

// ============================================================================
// 10. M-RN150 (#691 — CORREDOR BIOCEÁNICO NORTE & TÚNEL DE AGUA NEGRA)
// ============================================================================

export const RN150_REGLAS = {
  sinIngesta:
    'M-RN150 v0.1 declara estado con fuente y fecha. La federación de trazas IGN C6/MOP y el kilometraje oficial de Vialidad Nacional/DNIT quedan declarados como deuda pendiente.',
  limiteRol:
    'La conectividad se declara con fuente y fecha, jamás se anticipa ni promociona: fase oficial y estado de evidencia son dos campos estrictamente separados (corrección 30/11).',
  antiRanking:
    'Nodos en orden de aparición ratificado sin puntaje ni escalafón.',
} as const;

export const RN150_NODOS = [
  { key: 'valle-fertil', nombre: 'Valle Fértil', datos_ingestados: null },
  { key: 'jachal', nombre: 'Jáchal', datos_ingestados: null },
  { key: 'iglesia', nombre: 'Iglesia', datos_ingestados: null },
] as const;

export const RN150_TRAZA = {
  km_san_juan: '299 km (unverified — pendiente kilometraje oficial Vialidad Nacional/DNIT)',
  km_parciales: [
    { referencia: 'Los Baldecitos', km: '89 (unverified)' },
    { referencia: 'San José de Jáchal', km: '229 (unverified)' },
    { referencia: 'Rodeo', km: '274 (unverified)' },
  ],
  traza_total_descripcion: '389 km Patquía–Paso Agua Negra',
  fuente_secundaria_titulo: 'Wikipedia — Ruta Nacional 150 (fuente secundaria declarada R15, 2026-11-30)',
  fuente_secundaria_enlace: 'https://es.wikipedia.org/wiki/Ruta_Nacional_150_(Argentina)',
  ischigualasto_borde: 'El borde del Parque Provincial Ischigualasto se apoya sobre la misma traza declarada.',
} as const;

export const RN150_AGUA_NEGRA = {
  titulo: 'Túnel Internacional de Agua Negra (Paso RN 150)',
  fase_oficial: 'pre-ejecución',
  condicionalidad: 'conditional a financiamiento y decisión final',
  estado_evidencia: 'unverified_as_of_2026-10-13',
  last_confirmed_not_built: '2024-03 (ICR BID: obra NO construida)',
  formulacion_literal: '«el cobre re-impulsa la conexión pero la obra todavía está lejos de comenzar»',
  fuente_organismo: 'Minergy (2026-09-09)',
  fuente_enlace:
    'https://www.minergy.ar/mineria/2026/9/9/la-mineria-resucita-el-tunel-agua-negra-pero-la-obra-todavia-esta-lejos-comenzar-1682.html',
  cautela:
    'Separación obligatoria: el estatus condicional de pre-ejecución NUNCA se funde con obra en marcha ni con estado unverified.',
} as const;

export const RN150_TURISMO = {
  titulo: 'Ischigualasto (Sitio UNESCO 966)',
  sitio: 'UNESCO World Heritage Centre — Sitio 966 (inscripto 2000)',
  enlace_unesco: 'https://whc.unesco.org/en/list/966/',
  capacidad: 'unknown',
  regla_capacidad: 'Capacidad de visitantes no estimada: sin dato oficial ingerido se enlaza al operador, jamás se fabrica promedio.',
} as const;

export const RN150_MINERIA = {
  titulo: 'Tránsito y estados de obra en traza minera norte',
  transito_ingestado: null as number | null,
  estados_obra: null as string | null,
  regla: 'Sin ingesta oficial en curso -> null ≠ 0. La plataforma documenta sin promocionar proyectos.',
} as const;

// ============================================================================
// 11. BANCO DE POTENCIALIDADES Y OPORTUNIDADES (NCAP-R6 #158 + ext #165)
// ============================================================================

export const OPORTUNIDADES_REGLAS = {
  soloLectura:
    'Matriz canónica de solo lectura en cliente público (NCAP-R6): las transiciones de ciclo de vida exigen moderación autenticada (R8) y ningún cliente simula persistencia local.',
  antiRanking:
    'Sin datos no hay puntuación ni ranking entre nodos (scoring === null cuando no está declarado). "discarded" nunca se publica.',
} as const;

export const OPORTUNIDADES_TIPOS: readonly { key: string; label: string }[] = [
  { key: 'human_capacity', label: 'Capacidad humana' },
  { key: 'productive_capacity', label: 'Capacidad productiva' },
  { key: 'physical_asset', label: 'Activo físico / espacio' },
  { key: 'institutional_asset', label: 'Activo institucional' },
  { key: 'cultural_asset', label: 'Activo cultural y patrimonial' },
  { key: 'detected_demand', label: 'Demanda comunitaria detectada' },
  { key: 'market_gap', label: 'Brecha de mercado local' },
  { key: 'partnership_opportunity', label: 'Oportunidad de alianza' },
  { key: 'investment_opportunity', label: 'Oportunidad de inversión' },
  { key: 'policy_opportunity', label: 'Iniciativa de política pública' },
];

export const OPORTUNIDADES_SECUENCIA_CICLO: readonly string[] = [
  'detected',
  'under_review',
  'validated',
  'prioritized',
  'in_development',
  'active',
  'implemented',
];

export const OPORTUNIDADES_ETIQUETAS_ESTADO: Readonly<Record<string, string>> = {
  detected: 'Detectada',
  under_review: 'En revisión técnica',
  validated: 'Validada',
  prioritized: 'Priorizada',
  in_development: 'En desarrollo',
  active: 'Activa y operativa',
  implemented: 'Concretada',
  paused: 'Pausada (lateral)',
  discarded: 'Descartada (nunca pública)',
  archived: 'Archivada (lateral)',
};

export const OPORTUNIDADES_TRANSICIONES: Readonly<Record<string, readonly string[]>> = {
  detected: ['under_review', 'discarded'],
  under_review: ['validated', 'discarded'],
  validated: ['prioritized', 'paused', 'discarded'],
  prioritized: ['in_development', 'paused', 'discarded'],
  in_development: ['active', 'paused', 'discarded'],
  active: ['implemented', 'paused', 'discarded'],
  implemented: ['archived'],
  paused: ['prioritized', 'in_development', 'discarded'],
  discarded: ['archived'],
  archived: [],
};

// ============================================================================
// 12. CICLO IV (#585) Y CUADERNO ANALÍTICO BI (#595)
// ============================================================================

export const CICLO_IV_REGLAS = {
  fuente: 'GET /api/amenazas + GET /api/amenazas/cobertura (DL-9) + contrato openapi v7.54.0',
  cautelaEco5:
    'El contenido docente del Ciclo IV entra con la ingesta del corpus DLUI-IT (ECO-5, pendiente de Dirección Humana): los vacíos se declaran sin inventar temario.',
} as const;

export const CICLO_IV_EJES = [
  {
    key: 'resiliencia',
    titulo: 'Resiliencia territorial',
    estado: 'existe',
    anclas: [
      'GET /api/amenazas: catálogo de capas × ingestas publicadas con procedencia',
      'GET /api/amenazas/cobertura: cobertura «X de N distritos» con fecha de corte',
      'Capa sísmica INPRES Zona 4 con procedencia por ingesta (DL-9)',
    ],
    vacios: [
      'Microzonificación y vulnerabilidad por edificio sin cómputo',
      'Inventarios completos de aluviones y crecidas declarados sin fuente ingerida aún',
    ],
  },
  {
    key: 'ia',
    titulo: 'Inteligencia artificial responsable',
    estado: 'parcial',
    anclas: [
      'Asistente territorial y Copiloto Tripartito ADR-004 / ADR-078..081',
      'Separación obligatoria Dato Empírico / Interpretación / Sugerencia Humana',
    ],
    vacios: [
      'Asistente curricular sujeto a ingesta del corpus docente ECO-5',
      'Módulos ampliados RFC-009 y RFC-024 en cola del ciclo',
    ],
  },
  {
    key: 'plataformas',
    titulo: 'Plataformas: infraestructura, datos e interoperabilidad',
    estado: 'parcial',
    anclas: [
      'Contrato público documentado openapi v7.54.0 (83 rutas)',
      'Empaquetado determinístico SIN TAR Lote 7 + Acople GitHub/Vibe',
      'Portafolios declarados con estructura vacía honesta',
    ],
    vacios: [
      'Superficie propia RFC-029 de APIs externas en cola',
      'Analítica histórica (serie temporal BI) declarada no existente en v0.1',
    ],
  },
  {
    key: 'tfc',
    titulo: 'Trabajo final integrador (práctica acreditada DL-7)',
    estado: 'parcial',
    anclas: [
      'Práctica territorial acreditada con compuerta de evidencia obligatoria',
      'Protocolo de accesibilidad del anuncio v1.0',
    ],
    vacios: [
      'Corpus docente ECO-5 y reglamento RFC-019 pendientes de ratificación',
    ],
  },
] as const;

export const BI_ANALITICA_REGLAS = {
  ordenFijoNodos: ['Capital', 'Caucete', 'Iglesia'] as const,
  reglaBi:
    'Cuaderno analítico del observatorio (BI v0.1): nodos en orden fijo de declaración, jamás comparación ni podio entre territorios (R5/ADR-036).',
  sinHistorico:
    'Sin serie temporal simulada: kpi_snapshots es un upsert del corte actual (R15: jamás se inventa evolución pasada).',
  sinPerfilado:
    'Sin perfilado de personas: solo agregados departamentales publicados (Ley 25.326, ADR-027, ADR-069 k=5).',
} as const;

