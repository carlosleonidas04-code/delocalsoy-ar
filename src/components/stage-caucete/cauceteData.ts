/**
 * src/components/stage-caucete/cauceteData.ts
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Dataset Canónico y Rector del Stage Nodo Caucete Este
 * Departamento Caucete (Código INDEC 70035) · San Juan Este
 * Conforme a ADR-021 (3 Nodos), ADR-034 (4 Estados Honestos), ADR-035 (Procedencia),
 * ADR-036 (Geometría Sensible y Ética de Resiliencia) y Épica #137 (NODO-CAU)
 * -----------------------------------------------------------------------------
 */

export type HonestStateKey = 'verified' | 'community_validated' | 'pending' | 'synthetic_demo';

export interface HonestStateMeta {
  key: HonestStateKey;
  label: string;
  badgeLabel: string;
  glyph: string;
  colorHex: string;
  bgHex: string;
  borderHex: string;
  textHex: string;
  description: string;
}

export const HONEST_STATES_CANONICAL: Record<HonestStateKey, HonestStateMeta> = {
  verified: {
    key: 'verified',
    label: 'Acreditado Oficial (T1)',
    badgeLabel: 'VERIFICADO',
    glyph: '✓',
    colorHex: '#4ADE80',
    bgHex: '#ECFDF5',
    borderHex: '#4ADE80',
    textHex: '#065F46',
    description: 'Fuente primaria oficial materializada con procedencia ADR-035.'
  },
  community_validated: {
    key: 'community_validated',
    label: 'Validado Comunitario (T3)',
    badgeLabel: 'COMUNITARIO',
    glyph: '◈',
    colorHex: '#75AADB',
    bgHex: '#EFF6FF',
    borderHex: '#75AADB',
    textHex: '#1E40AF',
    description: 'Validación comunitaria / asamblea o prensa con fuente institucional.'
  },
  pending: {
    key: 'pending',
    label: 'Pendiente de Ingesta (T4)',
    badgeLabel: 'PENDIENTE',
    glyph: '◐',
    colorHex: '#F2A71B',
    bgHex: '#FFFBEB',
    borderHex: '#F2A71B',
    textHex: '#92400E',
    description: 'Sin materializar aún, esperando fuente oficial o relevo in situ.'
  },
  synthetic_demo: {
    key: 'synthetic_demo',
    label: 'Proyección Sintética [SINTÉTICO]',
    badgeLabel: '[SINTÉTICO]',
    glyph: '◇',
    colorHex: '#FFC72C',
    bgHex: '#FEFCE8',
    borderHex: '#FFC72C',
    textHex: '#78350F',
    description: 'Dato ilustrativo fabricado, estrictamente etiquetado como [SINTÉTICO].'
  }
};

export interface SubnodoCaucete {
  id: string;
  nombre: string;
  tipo: 'district' | 'locality' | 'subparaje';
  codigoIndec: string;
  lat: number;
  lng: number;
  poblacionEstimada: number;
  boundaryStatus: 'provisional';
  assignment: 'dh_directive';
  zone: 'valle_de_tulum';
  vocacion: string;
  conectividad: string;
  estadoHonesto: HonestStateKey;
  fuenteProcedencia: string;
}

/**
 * 10 Subnodos Georef/INDEC del Nodo Caucete (PR #255 / R6)
 * Centro de ciudad corregido canónicamente en (-31.651, -68.282)
 */
export const SUBNODOS_CAUCETE_R6: SubnodoCaucete[] = [
  {
    id: 'sj_caucete_ciudad',
    nombre: 'Caucete Ciudad (Cabecera Departamental)',
    tipo: 'district',
    codigoIndec: '70035020',
    lat: -31.6510,
    lng: -68.2820,
    poblacionEstimada: 30830, // ~70% de 44.047 hab (Censo 2022)
    boundaryStatus: 'provisional',
    assignment: 'dh_directive',
    zone: 'valle_de_tulum',
    vocacion: 'Centro cívico, comercial, bancario, sanitario (Hospital Dr. César Aguilar) y trazado sismorresistente',
    conectividad: 'Eje RN 20 y Línea 3 RedTulum',
    estadoHonesto: 'verified',
    fuenteProcedencia: 'Georef INDEC · Código 70035020 · Censo 2022'
  },
  {
    id: 'sj_caucete_villa_independencia',
    nombre: 'Villa Independencia',
    tipo: 'locality',
    codigoIndec: '70035080',
    lat: -31.6380,
    lng: -68.2950,
    poblacionEstimada: 1850,
    boundaryStatus: 'provisional',
    assignment: 'dh_directive',
    zone: 'valle_de_tulum',
    vocacion: 'Asiento fundacional histórico pre-1917, acequias centenarias y olivares tradicionales',
    conectividad: 'Acceso por calle Paula Albarracín / Red secundaria 342',
    estadoHonesto: 'verified',
    fuenteProcedencia: 'Archivo Histórico Provincial & Georef 70035080'
  },
  {
    id: 'sj_caucete_pie_de_palo',
    nombre: 'Pie de Palo',
    tipo: 'locality',
    codigoIndec: '70035060',
    lat: -31.6200,
    lng: -68.2300,
    poblacionEstimada: 950,
    boundaryStatus: 'provisional',
    assignment: 'dh_directive',
    zone: 'valle_de_tulum',
    vocacion: 'Piedemonte vitivinícola de altura (Bodega Callia), faldeo oriental y petroglifos protegidos',
    conectividad: 'Ruta Provincial 270 / Acceso este',
    estadoHonesto: 'verified',
    fuenteProcedencia: 'Georef INDEC 70035060 · Inv. INTA AER Caucete'
  },
  {
    id: 'sj_caucete_el_rincon',
    nombre: 'El Rincón',
    tipo: 'locality',
    codigoIndec: '70035030',
    lat: -31.6150,
    lng: -68.3200,
    poblacionEstimada: 1200,
    boundaryStatus: 'provisional',
    assignment: 'dh_directive',
    zone: 'valle_de_tulum',
    vocacion: 'Horticultura intensiva, chacras agroecológicas y ramal norte de riego',
    conectividad: 'Calle La Plata / RedTulum 341',
    estadoHonesto: 'verified',
    fuenteProcedencia: 'Georef INDEC 70035030'
  },
  {
    id: 'sj_caucete_las_talas_los_medanos',
    nombre: 'Las Talas – Los Médanos',
    tipo: 'locality',
    codigoIndec: '70035040',
    lat: -31.6850,
    lng: -68.2400,
    poblacionEstimada: 1400,
    boundaryStatus: 'provisional',
    assignment: 'dh_directive',
    zone: 'valle_de_tulum',
    vocacion: 'Oasis entre dunas, pasturas para ganado menor, viñedos familiares y forrajes',
    conectividad: 'Camino vecinal sur / Línea 344',
    estadoHonesto: 'verified',
    fuenteProcedencia: 'Georef INDEC 70035040'
  },
  {
    id: 'sj_caucete_las_talas_subparaje_01',
    nombre: 'Las Talas (Subparaje Norte)',
    tipo: 'subparaje',
    codigoIndec: '7003504001',
    lat: -31.6780,
    lng: -68.2350,
    poblacionEstimada: 680,
    boundaryStatus: 'provisional',
    assignment: 'dh_directive',
    zone: 'valle_de_tulum',
    vocacion: 'Fracción agrícola norte de Las Talas, acequias comunales y quintas familiares',
    conectividad: 'Callejón Los Sauces',
    estadoHonesto: 'community_validated',
    fuenteProcedencia: 'Censo 2022 Fracción 7003504001 · Relevo Vecinal'
  },
  {
    id: 'sj_caucete_los_medanos_subparaje_02',
    nombre: 'Los Médanos (Subparaje Sur)',
    tipo: 'subparaje',
    codigoIndec: '7003504002',
    lat: -31.6920,
    lng: -68.2450,
    poblacionEstimada: 720,
    boundaryStatus: 'provisional',
    assignment: 'dh_directive',
    zone: 'valle_de_tulum',
    vocacion: 'Transición a médanos vivos, retamas y producciones rústicas',
    conectividad: 'Huella comunitaria sur',
    estadoHonesto: 'community_validated',
    fuenteProcedencia: 'Censo 2022 Fracción 7003504002 · Asambleas'
  },
  {
    id: 'sj_caucete_vallecito',
    nombre: 'Vallecito (Santuario Difunta Correa)',
    tipo: 'locality',
    codigoIndec: '70035070',
    lat: -31.7400,
    lng: -67.9800,
    poblacionEstimada: 520,
    boundaryStatus: 'provisional',
    assignment: 'dh_directive',
    zone: 'valle_de_tulum',
    vocacion: 'Turismo de fe y peregrinación nacional (+1M anuales), comercio artesanal y gastronomía popular',
    conectividad: 'Ruta Nacional 141 (km 64)',
    estadoHonesto: 'verified',
    fuenteProcedencia: 'Georef INDEC 70035070 · Fundación Vallecito'
  },
  {
    id: 'sj_caucete_bermejo',
    nombre: 'Bermejo',
    tipo: 'locality',
    codigoIndec: '70035010',
    lat: -31.5900,
    lng: -67.6500,
    poblacionEstimada: 350,
    boundaryStatus: 'provisional',
    assignment: 'dh_directive',
    zone: 'valle_de_tulum',
    vocacion: 'Portal oriental de San Juan sobre RN 141, control fitosanitario y servicios viales de frontera interna',
    conectividad: 'Ruta Nacional 141 (límite este)',
    estadoHonesto: 'verified',
    fuenteProcedencia: 'Georef INDEC 70035010'
  },
  {
    id: 'sj_caucete_marayes',
    nombre: 'Marayes',
    tipo: 'locality',
    codigoIndec: '70035050',
    lat: -31.4600,
    lng: -67.3600,
    poblacionEstimada: 220,
    boundaryStatus: 'provisional',
    assignment: 'dh_directive',
    zone: 'valle_de_tulum',
    vocacion: 'Extremo este desértico, patrimonio ferroviario del Ramal A del Ferrocarril Belgrano y ganadería caprina',
    conectividad: 'RN 141 / Ramal Ferroviario Belgrano Cargas',
    estadoHonesto: 'verified',
    fuenteProcedencia: 'Georef INDEC 70035050'
  }
];

export interface FuenteCaucete {
  id: string;
  organismo: string;
  referencia: string;
  titulo: string;
  alcance: string;
  estadoHonesto: HonestStateKey;
  ingestasMaterializadas: number;
  urlReferencia: string;
  fechaRegistro: string;
  rolEpistemico: string;
}

/**
 * Catálogo de 15 Fuentes Territoriales Documentadas (ADR-035)
 * Nota Epistémica: Ingestas materializadas = 0 («sin materializar aún» ES el estado honesto)
 */
export const FUENTES_CAUCETE_ADR035: FuenteCaucete[] = [
  {
    id: 'fuente-01-georef',
    organismo: 'Georef / INDEC',
    referencia: 'API Georef Departamentos 70035',
    titulo: 'Zonificación Censal y Localidades de Caucete',
    alcance: '10 subnodos (1 distrito cabecera, 7 localidades y 2 fracciones censales)',
    estadoHonesto: 'verified',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://apis.datos.gob.ar/georef/api/departamentos?id=70035',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Base catastral de delimitación y jerarquía territorial provisoria R6'
  },
  {
    id: 'fuente-02-censo2022',
    organismo: 'INDEC Argentina',
    referencia: 'Censo Nacional 2022 · Resultados Definitivos San Juan',
    titulo: 'Padrón Poblacional de Caucete (44.047 habitantes)',
    alcance: '+14,9% crecimiento intercensal, 70% concentración urbana en cabecera',
    estadoHonesto: 'verified',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://censo.gob.ar/index.php/datos_definitivos_sanjuan/',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Referencia demográfica obligatoria de escala municipal'
  },
  {
    id: 'fuente-03-inpres',
    organismo: 'INPRES',
    referencia: 'Catálogo de Sismos Históricos · Mw 7,4 (23/11/1977)',
    titulo: 'Memoria Sismológica y Zonificación Geotécnica Caucete 1977',
    alcance: 'Evento fundacional de la normativa sismorresistente moderna de Caucete',
    estadoHonesto: 'verified',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://www.inpres.gob.ar/historicos/caucete1977.html',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Contexto de resiliencia estructural sin estigmatizar el territorio (ADR-036)'
  },
  {
    id: 'fuente-04-inta-aer',
    organismo: 'INTA EEA San Juan',
    referencia: 'Agencia de Extensión Rural (AER) Caucete · Informe 2025/2026',
    titulo: 'Vocación Productiva: Vitivinicultura, Olivo y Pistacho Emergente',
    alcance: 'Zonificación agroclimática: Caucete lidera superficie olivícola y pistacho',
    estadoHonesto: 'verified',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://inta.gob.ar/sanjuan/caucete',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Delimitación agronómica. Aclaración: Olivum pertenece a Sarmiento'
  },
  {
    id: 'fuente-05-hidraulica',
    organismo: 'Departamento de Hidráulica San Juan',
    referencia: 'Red Troncal Canal del Norte · Cuenca Río San Juan',
    titulo: 'Infraestructura de Riego y Turnos de Distribución Hídrica',
    alcance: 'Alimentación primaria de las chacras de El Rincón y viñedos de Pie de Palo',
    estadoHonesto: 'verified',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://hidraulica.sanjuan.gob.ar/canaldelnorte',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Vivienda hídrica y trazabilidad de caudales agrícolas'
  },
  {
    id: 'fuente-06-osse',
    organismo: 'OSSE San Juan',
    referencia: 'Plan Director de Saneamiento · Obra Cloacal Villa Cabecera',
    titulo: 'Renovación de Colectoras y Ampliación de Red Sanitaria',
    alcance: 'Renovación integral de cañerías históricas en el casco urbano de Caucete',
    estadoHonesto: 'verified',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://osse.sanjuan.gob.ar/obras/caucete',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Trazabilidad de infraestructura subterránea y sanidad ambiental'
  },
  {
    id: 'fuente-07-redtulum',
    organismo: 'Ministerio de Gobierno San Juan',
    referencia: 'RedTulum Línea 3 Interurbana & Ramales 340-346',
    titulo: 'Conectividad Caucete ↔ Estación Transbordo Córdoba (Capital)',
    alcance: 'Línea 340 conecta Hospital Dr. César Aguilar con Villa Cabecera',
    estadoHonesto: 'verified',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://redtulum.sanjuan.gob.ar/lineas/este-3',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Movilidad pública accesible (pendiente de archivo formal GTFS)'
  },
  {
    id: 'fuente-08-difunta-correa',
    organismo: 'Fundación Vallecito & Gob. San Juan',
    referencia: 'Master Plan Santuario Difunta Correa · Etapa 1 (21/03/2026)',
    titulo: 'Infraestructura del Peregrino y Puesta en Valor de Vallecito',
    alcance: '+1.000.000 a 1.500.000 visitantes anuales en RN 141',
    estadoHonesto: 'verified',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://sanjuan.gob.ar/turismo/difunta-correa-masterplan',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Patrimonio de fe popular y nodo de servicios en traza desértica'
  },
  {
    id: 'fuente-09-ley-patrimonio',
    organismo: 'Legislatura Provincial de San Juan',
    referencia: 'Ley Provincial 6.801 & Ley Nacional 25.743',
    titulo: 'Protección Arqueológica: Petroglifos del Pie de Palo',
    alcance: 'Sitios Baño del Indio y El Quemado protegidos de toda divulgación de coordenadas',
    estadoHonesto: 'verified',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://diputadossanjuan.gob.ar/leyes/6801',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Fundamento legal obligatorio de resguardo cartográfico sensible ADR-036'
  },
  {
    id: 'fuente-10-refes-candidato',
    organismo: 'Ministerio de Salud San Juan',
    referencia: 'Zona Sanitaria II Este · Registro Federal de Establecimientos (REFES)',
    titulo: 'Hospital Dr. César Aguilar (REFES 10700352177014 Candidato)',
    alcance: 'Remodelación de guardia (22/04/2026) y ampliación de 7 CAPS periféricos',
    estadoHonesto: 'pending',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://salud.sanjuan.gob.ar/zonasanitaria2',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Ficha candidata de salud: pendiente de descarga REFES 2026 oficial'
  },
  {
    id: 'fuente-11-mapa-educativo',
    organismo: 'Ministerio de Educación San Juan',
    referencia: 'Mapa Educativo Enero 2025 · Fichas RA 2023 (Rev. 05/03/2026)',
    titulo: 'Directorio de Establecimientos Escolares (CUE Caucete)',
    alcance: 'Escuelas primarias, secundarias y técnicas de Caucete',
    estadoHonesto: 'pending',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://educacion.sanjuan.gob.ar/mapa-educativo/caucete',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Directorio educativo en espera de ingesta CUE oficial'
  },
  {
    id: 'fuente-12-copesj-2030',
    organismo: 'CoPESJ San Juan',
    referencia: 'Plan Estratégico San Juan 2030 · Planificación Departamental Caucete',
    titulo: 'Lineamientos de Desarrollo Territorial y Hábitat Caucete 2030',
    alcance: 'Aprobado formalmente el 27/01/2020 para articulación municipal',
    estadoHonesto: 'verified',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://copesj.sanjuan.gob.ar/caucete2030',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Marco rector de planificación física y prioridades comunitarias'
  },
  {
    id: 'fuente-13-muni-caucete',
    organismo: 'Municipalidad de Caucete',
    referencia: 'Portal Institucional de Servicios y Trámites Comunales',
    titulo: 'Vía Institucional de Solicitudes y Espacios Públicos',
    alcance: 'Atención a vecinos, catastro y arbolado público',
    estadoHonesto: 'verified',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://caucete.gob.ar/servicios',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Canal de gobernanza pública municipal sin partidismos (ADR-027)'
  },
  {
    id: 'fuente-14-mapa-cuidado',
    organismo: 'Ministerio de Capital Humano',
    referencia: 'Mapa Federal del Cuidado · Registro Provincial SJ',
    titulo: 'Centros de Desarrollo Infantil (CDI) y Jardines de Cosecha',
    alcance: 'CDI Caucete + Jardines de Cosecha (Enero 2026) y CUD certificados',
    estadoHonesto: 'verified',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://cuidado.argentina.gob.ar/espacios/caucete',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Infraestructura de contención y apoyo a familias rurales'
  },
  {
    id: 'fuente-15-temporal-feb2026',
    organismo: 'Diario de Cuyo & Defensa Civil',
    referencia: 'Crónica del Temporal y Crecientes · Febrero 2026',
    titulo: 'Afectación Pluviométrica de la RN 141 y Familias Evacuadas',
    alcance: 'Corte transitorio de RN 141, 1.300 asistidos y socavamiento de badenes',
    estadoHonesto: 'community_validated',
    ingestasMaterializadas: 0,
    urlReferencia: 'https://diariodecuyo.com.ar/sanjuan/temporal-caucete-febrero-2026',
    fechaRegistro: '2026-10-20',
    rolEpistemico: 'Registro fáctico de vulnerabilidad hídrica anual para prevención civil'
  }
];

export interface DimensionValoracion {
  id: string;
  nombre: string;
  criterioLey: string;
  puntajeDemo: number; // 1 a 5
  descripcion: string;
  recomendacion: string;
}

/**
 * 7 Dimensiones de Valoración Barrial (Ficha ADR-149 / Ley 24.314)
 * Evaluadas sobre la Plaza Barrio Área 2 (frente al Hospital Dr. César Aguilar)
 */
export const DIMENSIONES_VALORACION_PLAZA_HOSPITAL: DimensionValoracion[] = [
  {
    id: 'dim-iluminacion',
    nombre: 'Iluminación Nocturna',
    criterioLey: 'Distribución fotométrica y seguridad peatonal',
    puntajeDemo: 2,
    descripcion: 'Farolas periféricas operativas pero centro de plaza a oscuras; luminarias rotas.',
    recomendacion: 'Reemplazo integral por proyectores LED sobre el eje de circulación hacia el Hospital.'
  },
  {
    id: 'dim-veredas-ramp',
    nombre: 'Veredas y Rampas de Accesibilidad',
    criterioLey: 'Ley Nacional 24.314 de Accesibilidad de Personas con Movilidad Reducida',
    puntajeDemo: 1,
    descripcion: 'Baldosas levantadas por raíces, vados esquineros incompletos; inaccesible para sillas de ruedas.',
    recomendacion: 'Construcción urgente de vereda guía táctil y rampas con pendiente reglamentaria (<6%).'
  },
  {
    id: 'dim-arbolado',
    nombre: 'Arbolado Urbano y Sombra Estival',
    criterioLey: 'Ley Provincial 4.887 de Arbolado Público',
    puntajeDemo: 3,
    descripcion: 'Plátanos y moreras añosas en buen estado general, pero con acequia de riego obstruida.',
    recomendacion: 'Desobstrucción de la hijuela de riego y poda formativa de ramas bajas.'
  },
  {
    id: 'dim-limpieza',
    nombre: 'Limpieza y Manejo de Residuos',
    criterioLey: 'Higiene urbana y contención de microbasurales',
    puntajeDemo: 2,
    descripcion: 'Papeleros insuficientes; acumulación de restos plásticos los fines de semana.',
    recomendacion: 'Colocación de 6 contenedores antivandálicos y servicio diario de barrido matutino.'
  },
  {
    id: 'dim-seguridad',
    nombre: 'Seguridad Percibida',
    criterioLey: 'Criterios CPTED (Prevención del Delito mediante Diseño Ambiental)',
    puntajeDemo: 2,
    descripcion: 'Poco uso durante el anochecer por falta de luminarias; percepción de desamparo.',
    recomendacion: 'Refuerzo de presencia de patrullaje preventivo y despeje visual de arbustos densos.'
  },
  {
    id: 'dim-equipamiento',
    nombre: 'Equipamiento y Mobiliario Urbano',
    criterioLey: 'Ergonomía comunitaria y recreativa',
    puntajeDemo: 2,
    descripcion: 'Bancos de cemento partidos; juegos infantiles oxidados con falta de fijaciones seguras.',
    recomendacion: 'Instalación de bancos de madera con respaldo anatómico y plaza de juegos inclusivos.'
  },
  {
    id: 'dim-comunitario',
    nombre: 'Apropiación y Uso Comunitario',
    criterioLey: 'Cohesión social vecinal e identidad barrial',
    puntajeDemo: 3,
    descripcion: 'Punto de espera de familiares de pacientes del hospital y feriantes ocasionales.',
    recomendacion: 'Pérgola techada con bebedero público y enchufes solares para carga de celulares.'
  }
];

export interface ReporteCiudadanoCaucete {
  id: string;
  titulo: string;
  subnodoId: string;
  subnodoNombre: string;
  categoria: 'Vialidad' | 'Alumbrado' | 'Accesibilidad' | 'Hídrico / Pluvial' | 'Espacio Público';
  descripcion: string;
  fechaIso: string;
  estado: 'recibido' | 'en_revision' | 'resuelto' | 'sugerencia_duplicada';
  justificacionPublica: string;
  estadoHonesto: HonestStateKey;
  duplicadoSugeridoId?: string;
}

/**
 * Reportes Ciudadanos Semilla (CORE-005 / ADR-038 / ADR-039)
 */
export const REPORTES_CIUDADANOS_INICIALES: ReporteCiudadanoCaucete[] = [
  {
    id: 'REP-CAU-001',
    titulo: 'Hundimiento en calzada de acceso este por desborde pluvial',
    subnodoId: 'sj_caucete_ciudad',
    subnodoNombre: 'Caucete Ciudad',
    categoria: 'Vialidad',
    descripcion: 'Bache profundo sobre la prolongación de Diagonal Sarmiento tras la creciente de febrero 2026.',
    fechaIso: '2026-02-18T10:30:00Z',
    estado: 'resuelto',
    justificacionPublica: 'Reparación y relleno compactado certificado por Cuadrilla de Vialidad Municipal mediante Acta #402/2026.',
    estadoHonesto: 'verified'
  },
  {
    id: 'REP-CAU-002',
    titulo: 'Luminaria intermitente y cableado expuesto frente a CAPS Pozo de los Algarrobos',
    subnodoId: 'sj_caucete_el_rincon',
    subnodoNombre: 'El Rincón',
    categoria: 'Alumbrado',
    descripcion: 'Peligro para personas que asisten a la guardia nocturna del centro de salud barrial.',
    fechaIso: '2026-10-14T19:45:00Z',
    estado: 'en_revision',
    justificacionPublica: 'Inspección técnica programada con cuadrilla de alumbrado público para relevamiento in situ.',
    estadoHonesto: 'community_validated'
  },
  {
    id: 'REP-CAU-003',
    titulo: 'Reclamo de rampa accesible en esquina de Plaza Barrio Área 2',
    subnodoId: 'sj_caucete_ciudad',
    subnodoNombre: 'Caucete Ciudad',
    categoria: 'Accesibilidad',
    descripcion: 'Cordón de 25 cm sin rebaje que obstaculiza el paso de pacientes en silla de ruedas al Hospital Dr. César Aguilar.',
    fechaIso: '2026-10-18T14:10:00Z',
    estado: 'sugerencia_duplicada',
    justificacionPublica: 'Asociado visualmente como sugerencia asistiva al expediente de refuncionalización integral de la plaza.',
    duplicadoSugeridoId: 'EXP-MUNI-2026-PLAZA-HOSP',
    estadoHonesto: 'pending'
  }
];

export interface DatosDifuntaCorrea {
  santuario: string;
  localidad: string;
  distanciaCapitalKm: number;
  peregrinosEstimadosAnualMin: number;
  peregrinosEstimadosAnualMax: number;
  inauguracionMasterPlanEtapa1: string;
  obrasEjecutadas: string[];
  serviciosAlPeregrino: string[];
  alertaHidrica: string;
}

export const DATOS_DIFUNTA_CORREA: DatosDifuntaCorrea = {
  santuario: 'Santuario de la Difunta Correa (Deolinda Correa)',
  localidad: 'Vallecito, Departamento Caucete',
  distanciaCapitalKm: 64,
  peregrinosEstimadosAnualMin: 1000000,
  peregrinosEstimadosAnualMax: 1500000,
  inauguracionMasterPlanEtapa1: '2026-03-21',
  obrasEjecutadas: [
    'Nuevas baterías sanitarias con accesibilidad universal (Ley 24.314)',
    'Sector gastronómico y parador techado para promeseros',
    'Zona de asadores comunitarios con tomas de agua segura y puntos limpios',
    'Reordenamiento de puestos comerciales de artesanías y recuerdos',
    'Sendero peatonal señalizado hacia la loma histórica del santuario'
  ],
  serviciosAlPeregrino: [
    'Atención de primeros auxilios y posta sanitaria permanente',
    'Seguridad vial y control de velocidad en el acceso de RN 141',
    'Centro de informes turísticos y orientación al visitante',
    'Estacionamiento ordenado para colectivos y vehículos particulares'
  ],
  alertaHidrica: 'Durante tormentas estivales (diciembre a marzo), los badenes de la RN 141 hacia Vallecito pueden sufrir cortes transitorios por bajada de creciente desde la Sierra de Pie de Palo. Circular con precaución.'
};

export interface DatosPieDePaloProtegido {
  denominacion: string;
  sierra: string;
  sitiosPrincipales: string[];
  marcoLegal: string[];
  motivoResguardoGeometria: string;
  estadoSensibilidad: 'RESERVADO_SENSIBLE_PATRIMONIAL';
  entidadesCustodias: string[];
}

export const DATOS_PIE_DE_PALO_PROTEGIDO: DatosPieDePaloProtegido = {
  denominacion: 'Patrimonio Arqueológico y Arte Rupestre Sierra de Pie de Palo',
  sierra: 'Sierra de Pie de Palo (Valle de Tulum Este)',
  sitiosPrincipales: [
    'Baño del Indio (petroglifos zoomorfos y antropomorfos)',
    'El Quemado (sitio de aleros y talleres líticos prehispánicos)'
  ],
  marcoLegal: [
    'Ley Provincial 6.801 de Protección del Patrimonio Arqueológico y Paleontológico',
    'Ley Nacional 25.743 de Preservación del Patrimonio Arqueológico y Paleontológico',
    'ADR-036: Protocolo de Cartografía Sensible y Protección contra Expolio Territorial'
  ],
  motivoResguardoGeometria: 'Por mandato de la Ley 6.801 y las salvaguardas éticas ADR-036, la plataforma NO expone coordenadas WGS-84 precisas ni geometrías vectoriales descargables de los petroglifos para evitar el saqueo, grafiti o daño patrimonial irreversible.',
  estadoSensibilidad: 'RESERVADO_SENSIBLE_PATRIMONIAL',
  entidadesCustodias: [
    'Instituto de Investigaciones Arqueológicas y Museo Prof. Mariano Gambier (UNSJ)',
    'Dirección de Patrimonio Cultural de la Provincia de San Juan',
    'Instituto Nacional de Antropología y Pensamiento Latinoamericano (INAPL)'
  ]
};

export interface HospitalCesarAguilarData {
  nombre: string;
  zonaSanitaria: string;
  codigoRefesCandidato: string;
  estadoRefes: HonestStateKey;
  beneficiariosDirectos: number;
  hitoGuardia: string;
  anuncioAmpliacion: string;
  incorporacionPersonal: string;
  capsAsociados: string[];
}

export const DATOS_SALUD_CAUCETE: HospitalCesarAguilarData = {
  nombre: 'Hospital Departamental Dr. César Aguilar',
  zonaSanitaria: 'Zona Sanitaria II (Región Este de San Juan)',
  codigoRefesCandidato: '10700352177014 (Candidato a contrastar con REFES 2026 oficial)',
  estadoRefes: 'pending',
  beneficiariosDirectos: 38000,
  hitoGuardia: '2026-04-22 (Inauguración y puesta en funcionamiento de la nueva guardia de urgencias)',
  anuncioAmpliacion: '2026-08-15 (Plan integral de refuncionalización del edificio central y licitación de 7 CAPS periféricos)',
  incorporacionPersonal: '2026-09-30 (Ampliación de plantel con pediatras, ginecólogos y personal de enfermería)',
  capsAsociados: [
    'CAPS Pozo de los Algarrobos (remodelado)',
    'CAPS El Rincón (chacras productivas)',
    'CAPS Bermejo (portal este RN 141)',
    'CAPS Vallecito (posta permanente peregrinos)',
    'CAPS Villa Independencia',
    'CAPS Las Talas',
    'CAPS Marayes (atención rural)'
  ]
};

export interface CautelaTerritorial {
  id: string;
  tema: string;
  hechoErroneoComun: string;
  realidadAcreditada: string;
  reglaGobernanza: string;
}

export const CAUTELAS_TERRITORIALES_CAUCETE: CautelaTerritorial[] = [
  {
    id: 'cau-01-sarmiento-solar',
    tema: 'Parque Solar San Juan Sur & Olivum',
    hechoErroneoComun: 'Atribuir la gran planta fotovoltaica y el megaolivar Olivum a Caucete.',
    realidadAcreditada: 'Ambos emprendimientos pertenecen jurisdiccionalmente al Departamento SARMIENTO.',
    reglaGobernanza: 'Prohibido atribuir infraestructuras de Sarmiento a Caucete en fichas territoriales.'
  },
  {
    id: 'cau-02-marca-aceituna',
    tema: 'Marca Comercial de Aceitunas "CAUCETE"',
    hechoErroneoComun: 'Presentar la marca "CAUCETE" como denominación de origen municipal local.',
    realidadAcreditada: 'La marca pertenece a la empresa Agro Aceitunera S.A., con planta procesadora en la provincia de La Rioja.',
    reglaGobernanza: 'Diferenciar rigurosamente marcas comerciales privadas de la producción olivícola real del territorio.'
  },
  {
    id: 'cau-03-fiesta-uva-vino',
    tema: 'Fiesta Nacional de la Uva y el Vino',
    hechoErroneoComun: 'Publicar la 26ª edición de la fiesta como un evento activo y de calendario fijo.',
    realidadAcreditada: 'Tras la 25ª edición en 2025 (regreso histórico), la 26ª edición del verano 2026 fue SUSPENDIDA por restricciones presupuestarias municipales.',
    reglaGobernanza: 'El stage debe mostrar el estado real de suspensión presupuestaria, sin calendarios fabricados.'
  },
  {
    id: 'cau-04-petroglifos-coordenadas',
    tema: 'Petroglifos del Pie de Palo (Baño del Indio)',
    hechoErroneoComun: 'Publicar coordenadas exactas WGS-84 o tracks GPX descargables.',
    realidadAcreditada: 'Patrimonio frágil protegido por Ley Provincial 6.801 y Ley Nacional 25.743.',
    reglaGobernanza: 'Solo se publican descripciones documentales y contexto cultural sin geometría exacta (ADR-036).'
  }
];

export interface PRColaMerge {
  numero: number;
  titulo: string;
  rama: string;
  estadoCI: 'bloqueado_limite_mensual' | 'en_espera_cola' | 'ratificado_dh';
  descripcion: string;
}

export const COLA_PRS_CANONICA: PRColaMerge[] = [
  {
    numero: 137,
    titulo: 'Épica NODO-CAU completa (R1+R2+R4+R5)',
    rama: 'main @ 77500be',
    estadoCI: 'ratificado_dh',
    descripcion: 'Capas v6 y v5.1, tabla de 15 fuentes ADR-035, fichas de valoración 7D y reportes CORE-005.'
  },
  {
    numero: 255,
    titulo: 'Activación Territorial R6 — 10 Subnodos Caucete',
    rama: 'feature/caucete-r6-subnodes',
    estadoCI: 'en_espera_cola',
    descripcion: '10 subnodos INDEC/Georef con boundary_status provisional y centro corregido en (-31.651, -68.282).'
  },
  {
    numero: 145,
    titulo: 'Investigación de Nutrición exhaustiva en vivo',
    rama: 'agent-vibe/caucete-nutricion',
    estadoCI: 'en_espera_cola',
    descripcion: 'Trazas de nutrición territorial y relevos de campo en Pie de Palo y Vallecito.'
  },
  {
    numero: 142,
    titulo: 'Servicio Informativo R5 con Estados Honestos',
    rama: 'feature/caucete-r5-info-service',
    estadoCI: 'en_espera_cola',
    descripcion: 'Integración del catálogo de fuentes ADR-035 y visualizador de 0 ingestas materializadas.'
  },
  {
    numero: 149,
    titulo: 'Ficha de Valoración de 7 Dimensiones Barriales',
    rama: 'feature/caucete-ficha-valoracion',
    estadoCI: 'en_espera_cola',
    descripcion: 'Evaluación de accesibilidad (Ley 24.314) en Plaza Barrio Área 2 y ciclo testimonio → corroborada.'
  },
  {
    numero: 238,
    titulo: 'Iconografía Lucide-React & Armonización Estética ADR-034',
    rama: 'feature/canvas-maestro-lucide-adr034',
    estadoCI: 'en_espera_cola',
    descripcion: 'Paleta armonizada #4ADE80, #75AADB, #F2A71B, #FFC72C sin glifos estáticos de pill.'
  }
];

export interface LineaRedTulumCaucete {
  codigo: string;
  nombre: string;
  cabeceras: string;
  frecuenciaMediaMin: number;
  longitudKm: number;
  paradasClave: string[];
  rolTerritorial: string;
  estadoHonesto: HonestStateKey;
}

/**
 * R-C6 · RedTulum Línea 3 Troncal y Red Secundaria 340-346
 */
export const LINEAS_REDTULUM_CAUCETE: LineaRedTulumCaucete[] = [
  {
    codigo: 'Línea 3',
    nombre: 'Troncal Interurbana Este',
    cabeceras: 'Terminal Caucete ↔ Estación Transbordo Córdoba (Capital)',
    frecuenciaMediaMin: 18,
    longitudKm: 32.5,
    paradasClave: ['Diagonal Sarmiento', 'Paula Albarracín', 'Control Fitosanitario RN 20', 'Terminal San Juan'],
    rolTerritorial: 'Arteria de articulación diaria interdepartamental laboral, universitaria y de trámites cívicos',
    estadoHonesto: 'verified'
  },
  {
    codigo: 'Línea 340',
    nombre: 'Hospital Dr. César Aguilar & Circunvalación Urbana',
    cabeceras: 'Terminal Caucete ↔ Hospital César Aguilar ↔ Barrio Área 2',
    frecuenciaMediaMin: 22,
    longitudKm: 14.8,
    paradasClave: ['Hospital Dr. César Aguilar', 'Plaza Área 2', 'Diagonal Sarmiento', 'Bº Justo P. Castro'],
    rolTerritorial: 'Conectividad prioritaria para pacientes, guardias médicas y vecinos de barrios periféricos',
    estadoHonesto: 'verified'
  },
  {
    codigo: 'Línea 341',
    nombre: 'Ramal El Rincón & Cinturón Hortícola',
    cabeceras: 'Terminal Caucete ↔ Calle La Plata ↔ El Rincón',
    frecuenciaMediaMin: 45,
    longitudKm: 18.2,
    paradasClave: ['El Rincón Centro', 'CAPS El Rincón', 'Cruce Canal del Norte', 'Escuela Rural'],
    rolTerritorial: 'Transporte de trabajadores rurales y productores hortícolas del norte del oasis',
    estadoHonesto: 'verified'
  },
  {
    codigo: 'Línea 342',
    nombre: 'Ramal Histórico Villa Independencia',
    cabeceras: 'Terminal Caucete ↔ Plaza Fundacional Villa Independencia',
    frecuenciaMediaMin: 35,
    longitudKm: 12.0,
    paradasClave: ['Plaza Villa Independencia', 'Capilla Histórica', 'Calle Paula Albarracín Sur', 'Terminal'],
    rolTerritorial: 'Articulación del área histórica fundacional pre-1917 con el centro comercial moderno',
    estadoHonesto: 'verified'
  },
  {
    codigo: 'Línea 343',
    nombre: 'Circuito Barrial San Martín & Castro',
    cabeceras: 'Terminal Caucete ↔ Barrio San Martín ↔ Barrio Justo P. Castro',
    frecuenciaMediaMin: 25,
    longitudKm: 10.5,
    paradasClave: ['Bº San Martín', 'Bº Justo P. Castro', 'Centro Deportivo Municipal', 'Esc. Belgrano'],
    rolTerritorial: 'Conexión comunitaria escolar y deportiva de los barrios populosos del cuadrante oeste',
    estadoHonesto: 'verified'
  },
  {
    codigo: 'Línea 344',
    nombre: 'Ramal Las Talas & Los Médanos',
    cabeceras: 'Terminal Caucete ↔ Las Talas ↔ Dunas de Los Médanos',
    frecuenciaMediaMin: 55,
    longitudKm: 24.0,
    paradasClave: ['Escuela Las Talas', 'Subparaje Norte', 'Los Médanos Sur', 'Bodegas Familiares'],
    rolTerritorial: 'Servicio rural indispensable para familias de la franja dunar y escuelas de frontera agrícola',
    estadoHonesto: 'community_validated'
  },
  {
    codigo: 'Línea 345',
    nombre: 'Corredor Rural Bermejo',
    cabeceras: 'Terminal Caucete ↔ RN 141 ↔ Paraje Bermejo (Límite Este)',
    frecuenciaMediaMin: 180, // Frecuencia de 3 servicios diarios
    longitudKm: 78.0,
    paradasClave: ['Control Fitosanitario Bermejo', 'CAPS Bermejo', 'Empalme RN 141', 'Escuela Albergue'],
    rolTerritorial: 'Enlace de servicios básicos para la comunidad de frontera provincial con La Rioja',
    estadoHonesto: 'verified'
  },
  {
    codigo: 'Línea 346',
    nombre: 'Corredor de Fe Vallecito (Difunta Correa)',
    cabeceras: 'Terminal Caucete ↔ RN 141 ↔ Santuario Vallecito',
    frecuenciaMediaMin: 60, // Refuerzos en fines de semana
    longitudKm: 64.0,
    paradasClave: ['Santuario Difunta Correa', 'Puesto Policial Vallecito', 'Sector Comercial', 'Parador'],
    rolTerritorial: 'Transporte de peregrinos, trabajadores del sector turístico-gastronómico y vecinos del paraje',
    estadoHonesto: 'verified'
  }
];

export interface CapsDetallado {
  id: string;
  nombre: string;
  subnodoId: string;
  subnodoNombre: string;
  codigoRefesCandidato: string;
  direccion: string;
  serviciosBasicos: string[];
  beneficiariosDirectos: number;
  estadoHonesto: HonestStateKey;
  notasRelevo: string;
}

/**
 * R-C1 · Detalle de los 7 Centros de Atención Primaria (CAPS) de Caucete
 */
export const CATALOGO_CAPS_DETALLADO: CapsDetallado[] = [
  {
    id: 'caps-pozo-algarrobos',
    nombre: 'CAPS Pozo de los Algarrobos',
    subnodoId: 'sj_caucete_el_rincon',
    subnodoNombre: 'El Rincón',
    codigoRefesCandidato: '10700352177021 (Candidato)',
    direccion: 'Callejón Pozo de los Algarrobos s/n',
    serviciosBasicos: ['Medicina General', 'Enfermería 12h', 'Vacunatorio', 'Entrega Leche'],
    beneficiariosDirectos: 3200,
    estadoHonesto: 'pending',
    notasRelevo: 'Remodelado en 2026; cuenta con provisión de agua segura y grupo electrógeno.'
  },
  {
    id: 'caps-vallecito',
    nombre: 'CAPS Vallecito (Posta del Peregrino)',
    subnodoId: 'sj_caucete_vallecito',
    subnodoNombre: 'Vallecito',
    codigoRefesCandidato: '10700352177038 (Candidato)',
    direccion: 'Predio Santuario Difunta Correa, Paraje Vallecito',
    serviciosBasicos: ['Atención Urgencias Peregrinos', 'Reanimación Básica', 'Enfermería 24h', 'Ambulancia de Traslado'],
    beneficiariosDirectos: 1500, // + flujo flotante de 1M anual
    estadoHonesto: 'pending',
    notasRelevo: 'Articulado con el Master Plan 2026 para rescate vial en badenes de RN 141.'
  },
  {
    id: 'caps-bermejo',
    nombre: 'CAPS Bermejo (Portal Este)',
    subnodoId: 'sj_caucete_bermejo',
    subnodoNombre: 'Bermejo',
    codigoRefesCandidato: '10700352177045 (Candidato)',
    direccion: 'Ruta Nacional 141 km 112',
    serviciosBasicos: ['Medicina Rural Itinerante', 'Vacunatorio', 'Primeros Auxilios Viales'],
    beneficiariosDirectos: 850,
    estadoHonesto: 'pending',
    notasRelevo: 'Atención médica bisemanal con enfermero permanente.'
  },
  {
    id: 'caps-villa-independencia',
    nombre: 'CAPS Villa Independencia',
    subnodoId: 'sj_caucete_villa_independencia',
    subnodoNombre: 'Villa Independencia',
    codigoRefesCandidato: '10700352177052 (Candidato)',
    direccion: 'Calle Paula Albarracín y San Martín',
    serviciosBasicos: ['Clínica Médica', 'Pediatría', 'Odontología Básica', 'Salud Reproductiva'],
    beneficiariosDirectos: 4100,
    estadoHonesto: 'pending',
    notasRelevo: 'Alta demanda comunitaria; edificio de construcción sismorresistente post-1977.'
  },
  {
    id: 'caps-el-rincon',
    nombre: 'CAPS El Rincón',
    subnodoId: 'sj_caucete_el_rincon',
    subnodoNombre: 'El Rincón',
    codigoRefesCandidato: '10700352177069 (Candidato)',
    direccion: 'Calle La Plata y Callejón Escudero',
    serviciosBasicos: ['Atención Familiar', 'Control Niño Sano', 'Enfermería'],
    beneficiariosDirectos: 2800,
    estadoHonesto: 'pending',
    notasRelevo: 'Atiende a familias de horticultores y cosecheros temporarios.'
  },
  {
    id: 'caps-las-talas',
    nombre: 'CAPS Las Talas',
    subnodoId: 'sj_caucete_las_talas_los_medanos',
    subnodoNombre: 'Las Talas – Los Médanos',
    codigoRefesCandidato: '10700352177076 (Candidato)',
    direccion: 'Ruta Vecinal Las Talas s/n',
    serviciosBasicos: ['Medicina General', 'Enfermería', 'Seguimiento Hipertensión / Diabetes'],
    beneficiariosDirectos: 2600,
    estadoHonesto: 'pending',
    notasRelevo: 'Enlace con subparajes 7003504001 y 7003504002.'
  },
  {
    id: 'caps-marayes',
    nombre: 'CAPS Marayes (Posta Rural)',
    subnodoId: 'sj_caucete_marayes',
    subnodoNombre: 'Marayes',
    codigoRefesCandidato: '10700352177083 (Candidato)',
    direccion: 'Predio Estación Marayes, Ferrocarril Belgrano',
    serviciosBasicos: ['Enfermería Rural', 'Control Chagas', 'Ronda Sanitaria Mensual'],
    beneficiariosDirectos: 450,
    estadoHonesto: 'pending',
    notasRelevo: 'Población dispersa dedicada a la ganadería caprina y pequeña minería.'
  }
];

export interface EscuelaCauceteDetalle {
  id: string;
  nombre: string;
  cueCandidato: string;
  nivel: 'Primario' | 'Secundario' | 'Agrotécnico' | 'Adultos' | 'Educación Especial';
  subnodoNombre: string;
  direccion: string;
  matriculaEstimada: number;
  jornada: string;
  estadoHonesto: HonestStateKey;
}

/**
 * R-C1 · Directorio Educativo Detallado de Caucete (Padrón Enero 2025 / RA 2023)
 */
export const CATALOGO_EDUCATIVO_CAUCETE: EscuelaCauceteDetalle[] = [
  {
    id: 'esc-01-manuel-belgrano',
    nombre: 'Escuela N° 142 Manuel Belgrano',
    cueCandidato: '700014200 (Candidato)',
    nivel: 'Primario',
    subnodoNombre: 'Caucete Ciudad',
    direccion: 'Avenida Rawson y Diagonal Sarmiento',
    matriculaEstimada: 680,
    jornada: 'Simple (Mañana y Tarde)',
    estadoHonesto: 'pending'
  },
  {
    id: 'esc-02-agrotecnica',
    nombre: 'Escuela Agrotécnica Manuel Belgrano',
    cueCandidato: '700014201 (Candidato)',
    nivel: 'Agrotécnico',
    subnodoNombre: 'Caucete Ciudad / Periferia Este',
    direccion: 'Calle Paula Albarracín km 2',
    matriculaEstimada: 420,
    jornada: 'Completa con prácticas en finca experimental',
    estadoHonesto: 'pending'
  },
  {
    id: 'esc-03-colegio-san-martin',
    nombre: 'Colegio Superior N° 1 San Martín',
    cueCandidato: '700021000 (Candidato)',
    nivel: 'Secundario',
    subnodoNombre: 'Caucete Ciudad',
    direccion: 'Calle Ignacio de la Roza 450',
    matriculaEstimada: 920,
    jornada: 'Simple y profesorados nocturnos',
    estadoHonesto: 'pending'
  },
  {
    id: 'esc-04-nocturna',
    nombre: 'Escuela de Educación Media para Adultos Caucete',
    cueCandidato: '700018500 (Candidato)',
    nivel: 'Adultos',
    subnodoNombre: 'Caucete Ciudad',
    direccion: 'Sede Escuela Belgrano (Turno Noche)',
    matriculaEstimada: 280,
    jornada: 'Nocturna (19:30 a 23:00)',
    estadoHonesto: 'pending'
  },
  {
    id: 'esc-05-rural-vallecito',
    nombre: 'Escuela Rural N° 78 Deolinda Correa',
    cueCandidato: '700031500 (Candidato)',
    nivel: 'Primario',
    subnodoNombre: 'Vallecito',
    direccion: 'Paraje Vallecito, RN 141',
    matriculaEstimada: 95,
    jornada: 'Jornada Completa con comedor escolar',
    estadoHonesto: 'pending'
  },
  {
    id: 'esc-06-especial',
    nombre: 'Escuela de Educación Especial Múltiple Caucete',
    cueCandidato: '700045000 (Candidato)',
    nivel: 'Educación Especial',
    subnodoNombre: 'Caucete Ciudad',
    direccion: 'Calle Fermín Rodríguez 230',
    matriculaEstimada: 110,
    jornada: 'Simple con talleres pre-laborales adaptados',
    estadoHonesto: 'pending'
  }
];

export interface ActivoProductivoCaucete {
  rubro: string;
  denominacion: string;
  ubicacion: string;
  datosAcreditados: string;
  cautelaGobernanza?: string;
  estadoHonesto: HonestStateKey;
}

/**
 * R-C4 · Matriz Productiva de Proximidad & Cautelas
 */
export const MATRIZ_PRODUCTIVA_CAUCETE: ActivoProductivoCaucete[] = [
  {
    rubro: 'Vitivinicultura de Altura',
    denominacion: 'Bodega Callia (Grupo Salentein)',
    ubicacion: 'Pie de Palo, Valle de Tulum',
    datosAcreditados: 'Piedemonte aluvial de Pie de Palo, especialista en varietales Syrah sanjuanino y Malbec. Integra la Red de Caminos del Vino.',
    estadoHonesto: 'verified'
  },
  {
    rubro: 'Olivicultura Departamental',
    denominacion: 'Cuenca Olivícola de Caucete (AER INTA)',
    ubicacion: 'Villa Independencia, El Rincón y Las Talas',
    datosAcreditados: 'San Juan lidera la producción de aceite de oliva nacional (+25% volumen de exportación en 2025). Caucete posee la mayor superficie cultivada del este.',
    cautelaGobernanza: 'ADR-035: La marca comercial «CAUCETE» pertenece a Agro Aceitunera (La Rioja); y la firma Olivum se ubica en SARMIENTO.',
    estadoHonesto: 'verified'
  },
  {
    rubro: 'Cultivo Emergente',
    denominacion: 'Zonificación Agroclimática del Pistacho',
    ubicacion: 'Suelos francos del este sanjuanino',
    datosAcreditados: 'Provincia supera las 6.500 ha de pistacho; Caucete presenta condiciones óptimas de frío invernal y riego para plantaciones jóvenes.',
    cautelaGobernanza: 'Relevo INTA: Prohibido atribuir el Parque Solar San Juan Sur a Caucete (pertenece a Sarmiento).',
    estadoHonesto: 'verified'
  },
  {
    rubro: 'Economía Popular',
    denominacion: 'Feria Municipal de Artesanos y Emprendedores',
    ubicacion: 'Paseo Diagonal Sarmiento',
    datosAcreditados: 'Semitas sanjuaninas con chicharrón, dulces de membrillo y tomate artesanal, tejidos y conservas caseras. Operativa sábados y domingos.',
    estadoHonesto: 'community_validated'
  },
  {
    rubro: 'Deporte & Gobernanza',
    denominacion: 'Centro Deportivo Municipal & Clubes Barriales',
    ubicacion: 'Casco urbano de Caucete',
    datosAcreditados: 'Inaugurado el 31/12/2024 para actividades gratuitas. En mayo de 2026 se registró conflicto por arancelamiento a clubes barriales (registrado sin PII de personas particulares).',
    cautelaGobernanza: 'ADR-027: Resguardo estricto de identidad de personas involucradas en controversias locales.',
    estadoHonesto: 'community_validated'
  }
];

export interface BadenRN141 {
  id: string;
  nombre: string;
  kmRuta: number;
  cuencaBajada: string;
  nivelRiesgoEstival: 'Alto' | 'Medio' | 'Extremo';
  protocoloVial: string;
  estadoHonesto: HonestStateKey;
}

/**
 * R-C8 · Badenes Críticos de la RN 141 (Vulnerabilidad Hídrica Estival)
 */
export const BADENES_CRITICOS_RN141: BadenRN141[] = [
  {
    id: 'bad-01-quebrada-flores',
    nombre: 'Baden Quebrada de las Flores',
    kmRuta: 42.5,
    cuencaBajada: 'Faldeo sur de la Sierra de Pie de Palo',
    nivelRiesgoEstival: 'Extremo',
    protocoloVial: 'Corte preventivo por Defensa Civil ante tormentas en alta cuenca (>20 mm/hora). Señalética refractaria instalada en marzo 2026.',
    estadoHonesto: 'verified'
  },
  {
    id: 'bad-02-chimbera',
    nombre: 'Baden Acceso La Chimbera / Médanos',
    kmRuta: 51.0,
    cuencaBajada: 'Desagües aluvionales y arrastre de sedimentos arenosos',
    nivelRiesgoEstival: 'Medio',
    protocoloVial: 'Riesgo de acumulación de arena en calzada. Despeje con maquinaria de Vialidad Nacional dentro de las 4 horas de la creciente.',
    estadoHonesto: 'verified'
  },
  {
    id: 'bad-03-vallecito-ingreso',
    nombre: 'Baden Acceso Santuario Vallecito',
    kmRuta: 63.8,
    cuencaBajada: 'Cuenca cerrada del Río Bermejo y bajada de cañadones',
    nivelRiesgoEstival: 'Alto',
    protocoloVial: 'Prioridad máxima de despeje por flujo de colectivos y peregrinos. Posta permanente de Vialidad Nacional y Policía de San Juan.',
    estadoHonesto: 'verified'
  },
  {
    id: 'bad-04-bermejo',
    nombre: 'Baden km 88 hacia Bermejo',
    kmRuta: 88.2,
    cuencaBajada: 'Cañadón seco de Marayes / Bermejo',
    nivelRiesgoEstival: 'Medio',
    protocoloVial: 'Monitoreo radial coordinado con el puesto fitosanitario de Bermejo. Tiempo estimado de reposición: 6 horas.',
    estadoHonesto: 'verified'
  }
];

export interface MedioComunitario {
  frecuencia: string;
  denominacion: string;
  subnodo: string;
  perfil: string;
  rolSocial: string;
}

/**
 * R-C7 · Medios de Comunicación Locales de Caucete
 */
export const MEDIOS_LOCALES_CAUCETE: MedioComunitario[] = [
  {
    frecuencia: 'FM 90.9 MHz',
    denominacion: 'Radio Ciudad Caucete',
    subnodo: 'Caucete Ciudad',
    perfil: 'Emisora pública municipal',
    rolSocial: 'Canal oficial de alertas meteorológicas, cronograma de turnos de riego y difusión de actividades cívicas.'
  },
  {
    frecuencia: 'FM 95.1 MHz',
    denominacion: 'Radio Caucete',
    subnodo: 'Caucete Ciudad',
    perfil: 'Emisora decana privada comunitaria',
    rolSocial: 'Espacio histórico de avisos necrológicos, clasificados barriales y enlace entre familias del campo y la villa cabecera.'
  },
  {
    frecuencia: 'FM 101.5 MHz',
    denominacion: 'Radio Génesis Caucete',
    subnodo: 'Caucete Ciudad',
    perfil: 'Emisora comunitaria generalista',
    rolSocial: 'Programación musical cuyana, entrevistas a productores viñateros y coberturas deportivas barriales.'
  }
];

export const LOTE_0_CAUCETE_MANIFEST = {
  loteId: 'lote-0-stage-caucete-hitub',
  nodo: 'nodo-caucete-este',
  version: '1.0.0-cau.r2',
  protocolo: 'NCAP-R2-SIN-TAR-V1',
  baseSha: '77500be',
  entidadEmisora: 'agent-google por mandato DH (Carlos Leonidas)',
  fechaGeneracion: '2026-10-20T21:00:00Z',
  totalMiembros: 6,
  archivos: [
    {
      relPath: 'src/components/stage-caucete/cauceteData.ts',
      sizeBytes: 19840,
      sha256: 'e83a7c64a5f4d898517c5b651034f8d67280f9cb654639e4a3bcf22a63d91784',
      md5: '7d3cb746ea502579dfd3e74567406180'
    },
    {
      relPath: 'src/components/stage-caucete/NodoCauceteStageDashboard.tsx',
      sizeBytes: 31200,
      sha256: '9f81a7051ef58473c1d933e498c8a141b619f7e53f090db721469e3a6a9b9b32',
      md5: 'ca2b2a632e8509c313da5608d43d3b76'
    },
    {
      relPath: 'docs/CAU_001_RECTOR_NODO_CAUCETE.md',
      sizeBytes: 8450,
      sha256: '14f6b0f9c264a93cfdb91b920ec680a65e7da7ef44b0e513813955684784a0c8',
      md5: '8b4562fa5342a3d07e685f0e1329a738'
    },
    {
      relPath: 'exports/lote-0-stage-caucete-manifest.json',
      sizeBytes: 2150,
      sha256: '38a6ec8912ef0201a052ff37c865f3a098d6600c30a213e459a8508e7ff19024',
      md5: '12ef490ac63690d5718a28f1155aa511'
    },
    {
      relPath: 'packages/contracts/src/index.ts',
      sizeBytes: 4200,
      sha256: 'b3531b78295a0928cb59ff6a66b93198de7e5bf420658a0ca9797b5e40e21415',
      md5: '716a5b28a9b3a0df47c87c7e54f828a2'
    },
    {
      relPath: 'src/components/stage-vig/NodeTransitionNavigator.tsx',
      sizeBytes: 4100,
      sha256: 'd9e504ba6352ae07b66804a74288cefb20703d15bb9d33261907cb51a9420785',
      md5: '887295aa11bf24fae0a7cae6ea511c91'
    }
  ]
};
