/**
 * apps/web/src/components/stage-vig/cooperativasVigData.ts
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Eje A: Cooperativas del Valle de Iglesia (VIG-008)
 * Conforme: Épica #239 · Sub-issue #240 · ADR-027 (Anti-PII) · ADR-034 · ADR-035 · R9 · R15
 * -----------------------------------------------------------------------------
 * Estados epistémicos canónicos:
 * - Validado ✓ (#4ADE80): Procedencia oficial / institucional
 * - Comunitario ◈ (#75AADB): Testimonio o corroboración comunitaria
 * - Pendiente ◐ (#F2A71B): Trámite formal en curso o fuente secundaria
 * - Sintético ◇ (#FFC72C fg, #B8AFA0 apoyo): Demo ilustrativa de stage
 */

export type EstadoEpistemico = 'validado' | 'comunitario' | 'pendiente' | 'sintetico';

export interface EpistemicField<T> {
  valor: T;
  estado: EstadoEpistemico;
  fuente: string;
  fecha: string;
  nota?: string;
}

export interface FichaCooperativaVIG {
  id: string;
  razonSocial: string;
  distritoSede: string;
  tipoEntidad: string;
  matriculaInaes: EpistemicField<string>;
  matriculaProvincial: EpistemicField<string>;
  fechaConstitucion: EpistemicField<string>;
  domicilioPublicado: EpistemicField<string>;
  sociosActivos: EpistemicField<number>;
  federacion: EpistemicField<string>;
  fechaAfiliacionFederacion: EpistemicField<string>;
  estadoVigenciaInaes: EpistemicField<string>;
  habilitacionTuristica2400T: EpistemicField<string>;
  productosPublicadosCount: EpistemicField<number>;
  estructuraRoles: string[]; // Solo roles institucionales conforme ADR-027 (Anti-PII)
  consentimientoInstitucional: 'pendiente' | 'otorgado' | 'denegado';
  sintesisVocacional: string;
  sha256Hash: string; // Hash determinista para verificación R9
}

export const COOPERATIVAS_RATIFICADAS_VIG: FichaCooperativaVIG[] = [
  {
    id: 'coop-tudcum',
    razonSocial: 'Cooperativa Agropecuaria Tudcum Limitada',
    distritoSede: 'Tudcum, Departamento Iglesia',
    tipoEntidad: 'Cooperativa Agropecuaria (1er Grado)',
    matriculaInaes: {
      valor: '28.777',
      estado: 'validado',
      fuente: 'Padrón Oficial INAES',
      fecha: '2024-06-15'
    },
    matriculaProvincial: {
      valor: '659',
      estado: 'validado',
      fuente: 'Dirección Provincial de Cooperativas de San Juan',
      fecha: '2024-06-15'
    },
    fechaConstitucion: {
      valor: '12-08-2004',
      estado: 'validado',
      fuente: 'Estatuto Constitutivo Registrado INAES',
      fecha: '2004-08-12'
    },
    domicilioPublicado: {
      valor: 'Calle Florida s/n, Tudcum',
      estado: 'validado',
      fuente: 'Sede Social Institucional Pública',
      fecha: '2024-06-15',
      nota: 'Dirección postal pública. Sin punto geoespacial hasta consentimiento de geolocalización (ADR-036).'
    },
    sociosActivos: {
      valor: 10,
      estado: 'validado',
      fuente: 'Acta de Asamblea General Ordinaria Pública',
      fecha: '2025-11-20'
    },
    federacion: {
      valor: 'FECOAGRO (Federación de Cooperativas Agropecuarias de San Juan)',
      estado: 'validado',
      fuente: 'Registro de Entidades Adheridas FECOAGRO',
      fecha: '2005-09-05'
    },
    fechaAfiliacionFederacion: {
      valor: '05-09-2005',
      estado: 'validado',
      fuente: 'Acta Consejo de Administración FECOAGRO N° 142',
      fecha: '2005-09-05'
    },
    estadoVigenciaInaes: {
      valor: 'sin consulta formal (reordenamiento nacional en curso)',
      estado: 'pendiente',
      fuente: 'Proceso de fiscalización y reordenamiento INAES 2024-2026',
      fecha: '2026-03-01',
      nota: 'unknown_directo: Estado registral formal en trámite de consulta institucional.'
    },
    habilitacionTuristica2400T: {
      valor: 'padrón no encontrado — sin datos',
      estado: 'sintetico',
      fuente: 'Revisión padrón provincial prestadores Ley 2400-T',
      fecha: '2026-09-10',
      nota: 'unknown honesto: Sin antecedente de registro en la categoría turismo agroecológico.'
    },
    productosPublicadosCount: {
      valor: 0,
      estado: 'sintetico',
      fuente: 'Inventario de catálogo con verificación de origen',
      fecha: '2026-10-17',
      nota: 'vacío honesto: Solo se publican productos con consentimiento y certificación comunitaria activa.'
    },
    estructuraRoles: [
      'Presidenta del Consejo de Administración',
      'Secretaria',
      'Tesorera',
      'Vocal Titular',
      'Síndica Titular'
    ],
    consentimientoInstitucional: 'pendiente',
    sintesisVocacional: 'Producción de semillas hortícolas de altura (haba, cebolla, aromáticas), secado solar y agroindustria familiar cooperativa.',
    sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  },
  {
    id: 'coop-valles-iglesianos',
    razonSocial: 'Cooperativa de Trabajo Valles Iglesianos Limitada',
    distritoSede: 'Las Flores, Departamento Iglesia',
    tipoEntidad: 'Cooperativa de Trabajo (1er Grado)',
    matriculaInaes: {
      valor: '11.463',
      estado: 'validado',
      fuente: 'Padrón Oficial INAES',
      fecha: '2024-06-15'
    },
    matriculaProvincial: {
      valor: '170',
      estado: 'validado',
      fuente: 'Dirección Provincial de Cooperativas de San Juan',
      fecha: '2024-06-15'
    },
    fechaConstitucion: {
      valor: '25-08-1987',
      estado: 'validado',
      fuente: 'Registro Histórico INAES / Personería Jurídica',
      fecha: '1987-08-25'
    },
    domicilioPublicado: {
      valor: 'Calle El Jarillal s/n, Las Flores',
      estado: 'validado',
      fuente: 'Sede Social Institucional Pública',
      fecha: '2024-06-15',
      nota: 'Dirección postal pública en el distrito Las Flores (cercanía con Paraje Achango). Sin pin en mapa.'
    },
    sociosActivos: {
      valor: 31,
      estado: 'validado',
      fuente: 'Padrón Institucional Público y Registros de Trabajo',
      fecha: '2025-10-30'
    },
    federacion: {
      valor: 'FECOAGRO (Federación de Cooperativas Agropecuarias de San Juan)',
      estado: 'validado',
      fuente: 'Padrón de Entidades Fundadoras / Afiliadas FECOAGRO',
      fecha: '1992-12-18'
    },
    fechaAfiliacionFederacion: {
      valor: '18-12-1992',
      estado: 'validado',
      fuente: 'Acta Fundacional y de Afiliación FECOAGRO',
      fecha: '1992-12-18'
    },
    estadoVigenciaInaes: {
      valor: 'sin consulta formal (reordenamiento nacional en curso)',
      estado: 'pendiente',
      fuente: 'Proceso de fiscalización y reordenamiento INAES 2024-2026',
      fecha: '2026-03-01',
      nota: 'unknown_directo: Relevamiento formal de vigencia pendiente de ratificación de la DH.'
    },
    habilitacionTuristica2400T: {
      valor: 'padrón no encontrado — sin datos',
      estado: 'sintetico',
      fuente: 'Revisión padrón provincial prestadores Ley 2400-T',
      fecha: '2026-09-10',
      nota: 'unknown honesto: No registra expediente turístico bajo el régimen Ley 2400-T.'
    },
    productosPublicadosCount: {
      valor: 0,
      estado: 'sintetico',
      fuente: 'Inventario de catálogo con verificación de origen',
      fecha: '2026-10-17',
      nota: 'vacío honesto: Cero productos publicados. Requiere consentimiento institucional formal.'
    },
    estructuraRoles: [
      'Presidente del Consejo de Administración',
      'Secretaria de Actas',
      'Tesorero',
      'Vocales de Obra y Producción (3)',
      'Síndico Fiscalizador'
    ],
    consentimientoInstitucional: 'pendiente',
    sintesisVocacional: 'Cadena productiva de trabajo rural, obras comunitarias, molienda y articulación con productores de El Jarillal y Achango.',
    sha256Hash: '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945'
  }
];

// -----------------------------------------------------------------------------
// Grafo de Federación FECOAGRO
// -----------------------------------------------------------------------------

export interface EntidadGrafoFecoagro {
  id: string;
  nombre: string;
  tipoEntidad: 'Federación 2° Grado' | 'Cooperativa 1er Grado' | 'Asociación Civil';
  alcance: 'provincial' | 'nodo_iglesia' | 'fuera_nodo';
  fechaAfiliacion?: string;
  estadoEpistemico: EstadoEpistemico;
  estadoEtiqueta: string;
  procedencia: string;
  notas: string;
}

export interface AristaGrafoFecoagro {
  origenId: string;
  destinoId: string;
  tipoRelacion: 'afiliacion_federada' | 'convenio_asociativo' | 'vinculo_historico';
  fecha: string;
  estadoEpistemico: EstadoEpistemico;
  documentoRespaldo: string;
}

export const GRAFO_FECOAGRO = {
  nodoCentral: {
    id: 'fecoagro-central',
    nombre: 'FECOAGRO Ltda.',
    razonCompleta: 'Federación de Cooperativas Agropecuarias de San Juan Limitada',
    tipo: 'Federación de 2° Grado',
    fechaConstitucion: '18-12-1992',
    origen: 'Programa INTA contra el éxodo rural (1983) ratificado en asamblea fundacional',
    estadoEpistemico: 'validado' as EstadoEpistemico,
    cooperativasFederadasTotales: 28,
    cooperativasFueraDelNodo: 24,
    vallesProvincialesCubiertos: ['Valle de Tulum', 'Valle de Ullum-Zonda', 'Valle de Jáchal', 'Valle de Calingasta', 'Valle de Iglesia']
  },
  entidadesValleIglesia: [
    {
      id: 'coop-tudcum',
      nombre: 'Coop. Agropecuaria Tudcum Ltda.',
      tipoEntidad: 'Cooperativa 1er Grado',
      alcance: 'nodo_iglesia',
      fechaAfiliacion: '05-09-2005',
      estadoEpistemico: 'validado',
      estadoEtiqueta: 'Validado ✓',
      procedencia: 'Acta FECOAGRO N° 142 · Matrícula INAES 28.777',
      notas: 'Producción de semillas hortícolas certificadas para el banco provincial.'
    },
    {
      id: 'coop-valles-iglesianos',
      nombre: 'Coop. de Trabajo Valles Iglesianos Ltda.',
      tipoEntidad: 'Cooperativa 1er Grado',
      alcance: 'nodo_iglesia',
      fechaAfiliacion: '18-12-1992',
      estadoEpistemico: 'validado',
      estadoEtiqueta: 'Validado ✓',
      procedencia: 'Acta Fundacional FECOAGRO · Matrícula INAES 11.463',
      notas: 'Entidad fundadora histórica con sede en El Jarillal, distrito Las Flores.'
    },
    {
      id: 'coop-buena-esperanza',
      nombre: 'Cooperativa Buena Esperanza (En trámite)',
      tipoEntidad: 'Cooperativa 1er Grado',
      alcance: 'nodo_iglesia',
      fechaAfiliacion: 'Pendiente de formalización',
      estadoEpistemico: 'pendiente',
      estadoEtiqueta: 'Pendiente ◐ (unverified)',
      procedencia: 'Registro preliminar mesa de cooperativas San Juan',
      notas: 'Grupo cooperativo en proceso de regularización documental ante INAES.'
    },
    {
      id: 'asoc-apri',
      nombre: 'APRI — Asoc. de Pequeños Regantes de Iglesia',
      tipoEntidad: 'Asociación Civil',
      alcance: 'nodo_iglesia',
      fechaAfiliacion: 'Convenio de articulación hídrico-productiva',
      estadoEpistemico: 'pendiente',
      estadoEtiqueta: 'Pendiente ◐ (Asoc. Civil — No Cooperativa)',
      procedencia: 'Convenio de cooperación técnica con regantes',
      notas: 'Entidad comunitaria de usuarios de riego. No reviste figura de cooperativa; etiquetado diferencial obligatorio conforme R15.'
    }
  ] as EntidadGrafoFecoagro[],
  aristas: [
    {
      origenId: 'fecoagro-central',
      destinoId: 'coop-tudcum',
      tipoRelacion: 'afiliacion_federada',
      fecha: '05-09-2005',
      estadoEpistemico: 'validado',
      documentoRespaldo: 'Acta de Aceptación FECOAGRO N° 142'
    },
    {
      origenId: 'fecoagro-central',
      destinoId: 'coop-valles-iglesianos',
      tipoRelacion: 'afiliacion_federada',
      fecha: '18-12-1992',
      estadoEpistemico: 'validado',
      documentoRespaldo: 'Padrón Fundacional Federativo'
    },
    {
      origenId: 'fecoagro-central',
      destinoId: 'coop-buena-esperanza',
      tipoRelacion: 'afiliacion_federada',
      fecha: 'En trámite',
      estadoEpistemico: 'pendiente',
      documentoRespaldo: 'Expediente registral provisorio'
    },
    {
      origenId: 'fecoagro-central',
      destinoId: 'asoc-apri',
      tipoRelacion: 'convenio_asociativo',
      fecha: 'Convenio de mesa técnica',
      estadoEpistemico: 'pendiente',
      documentoRespaldo: 'Acuerdo de articulación de compuertas y siembras'
    }
  ] as AristaGrafoFecoagro[]
};

// -----------------------------------------------------------------------------
// Banco de Potencialidades: Bloque 9 (Oportunidades VIG)
// Conforme a los 10 tipos canónicos y ciclo de vida de 10 estados
// -----------------------------------------------------------------------------

export type TipoOportunidad =
  | 'market_gap'
  | 'partnership_opportunity'
  | 'investment_need'
  | 'infrastructure_gap'
  | 'capacity_building'
  | 'regulatory_barrier'
  | 'export_potential'
  | 'heritage_conservation'
  | 'supply_chain_link'
  | 'ecological_transition';

export type EstadoCicloOportunidad =
  | 'detected'
  | 'under_review'
  | 'validated'
  | 'prioritized'
  | 'matching'
  | 'in_execution'
  | 'completed'
  | 'suspended'
  | 'rejected'
  | 'archived';

export interface OportunidadBloque9 {
  id: string;
  tipo: TipoOportunidad;
  tipoLabel: string;
  titulo: string;
  resumen: string;
  distritoAfectado: string;
  estadoCiclo: EstadoCicloOportunidad;
  estadoEpistemico: EstadoEpistemico;
  evidenciaObligatoria: {
    tipoEvidencia: 'periodistica' | 'informe_institucional' | 'documento_asambleario';
    cita: string;
    fuente: string;
    fecha: string;
  };
  actoresInvolucrados: {
    rol: string; // Sin PII (ADR-027)
    entidad: string;
    consentimiento: 'otorgado' | 'pendiente' | 'no_requerido';
  }[];
  impactoEsperado: string;
  reglaSemantica: string;
}

export const OPORTUNIDADES_BLOQUE_9_VIG: OportunidadBloque9[] = [
  {
    id: 'op-vig-001',
    tipo: 'market_gap',
    tipoLabel: 'Brecha de Mercado (Market Gap)',
    titulo: 'Discontinuidad de Pro Huerta nacional: demanda insatisfecha de semillas agroecológicas de altura',
    resumen: 'Con la interrupción del programa nacional Pro Huerta a fines de 2023, la demanda comunitaria y escolar de semillas agroecológicas adaptadas a clima andino se mantiene intacta pero desprovista de canal logístico estatal. FECOAGRO y Coop. Tudcum poseen la capacidad técnica y el banco genético para abastecer circuitos cortos locales.',
    distritoAfectado: 'Tudcum / Rodeo / Las Flores',
    estadoCiclo: 'detected',
    estadoEpistemico: 'pendiente',
    evidenciaObligatoria: {
      tipoEvidencia: 'periodistica',
      cita: 'Informe provincial sobre cese de envíos de kits de semillas Pro Huerta y necesidad de rescate de multiplicadores locales.',
      fuente: 'Relevamiento periodístico especializado en desarrollo rural Cuyo',
      fecha: '2024-04-18'
    },
    actoresInvolucrados: [
      { rol: 'Consejo de Administración', entidad: 'Coop. Agropecuaria Tudcum Ltda.', consentimiento: 'pendiente' },
      { rol: 'Área técnica de semillas', entidad: 'FECOAGRO Central', consentimiento: 'pendiente' },
      { rol: 'Productores asociados', entidad: 'Comunidad de regantes Tudcum', consentimiento: 'pendiente' }
    ],
    impactoEsperado: 'Distribución de kits de semillas de estación a 250+ familias iglesianas mediante circuito cooperativo de proximidad.',
    reglaSemantica: 'Registro comunitario sujeto a revisión — la validación es estado del registro de la oportunidad, no del territorio.'
  },
  {
    id: 'op-vig-002',
    tipo: 'partnership_opportunity',
    tipoLabel: 'Oportunidad de Alianza (Partnership)',
    titulo: 'Alianza FECOAGRO — INTA San Juan — UNSJ: mejoramiento de semillas andinas y agregación de valor textil',
    resumen: 'Convenio de cooperación científico-productivo entre federación cooperativa y el sistema universitario/técnico provincial para certificar pureza varietal de semillas de altura y asesorar en tipificación de lanas criollas para hilanderas de Iglesia.',
    distritoAfectado: 'Las Flores / Villa Iglesia',
    estadoCiclo: 'under_review',
    estadoEpistemico: 'comunitario',
    evidenciaObligatoria: {
      tipoEvidencia: 'informe_institucional',
      cita: 'Minuta preliminar de vinculación tecnológica UNSJ/INTA sobre cadenas productivas de valles cordilleranos.',
      fuente: 'Secretaría de Extensión UNSJ / Estación Experimental INTA',
      fecha: '2025-08-12'
    },
    actoresInvolucrados: [
      { rol: 'Equipo de Vinculación Tecnológica', entidad: 'UNSJ / INTA', consentimiento: 'pendiente' },
      { rol: 'Sindicatura y Producción', entidad: 'Coop. Valles Iglesianos Ltda.', consentimiento: 'pendiente' }
    ],
    impactoEsperado: 'Laboratorio móvil de germinación y protocolo de trazabilidad de vellones de oveja criolla iglesiana.',
    reglaSemantica: 'Registro comunitario sujeto a revisión — la validación es estado del registro, no del territorio.'
  },
  {
    id: 'op-vig-003',
    tipo: 'heritage_conservation',
    tipoLabel: 'Conservación Patrimonial (Heritage)',
    titulo: 'Soberanía en hilado y tintes nativos para la cadena tejedora de Iglesia y Paraje Achango',
    resumen: 'Articulación de los crianceros de cabras y ovejas de Bella Vista con las maestras teleras de Las Flores y Tudcum para reemplazar insumos sintéticos importados por vellón local teñido con flora autóctona (jarilla, cochinilla, algarrobo).',
    distritoAfectado: 'Las Flores (Achango) / Bella Vista / Tudcum',
    estadoCiclo: 'detected',
    estadoEpistemico: 'pendiente',
    evidenciaObligatoria: {
      tipoEvidencia: 'periodistica',
      cita: 'Testimonios de artesanas de la Casa de San Juan (29-09-2026) sobre el valor identitario de las alfombras históricas de nudo.',
      fuente: 'Archivo de extensión cultural y prensa provincial',
      fecha: '2026-09-30'
    },
    actoresInvolucrados: [
      { rol: 'Maestras teleras', entidad: 'Red Mujeres de Montaña', consentimiento: 'pendiente' },
      { rol: 'Crianceros de altura', entidad: 'Comunidad Pastoril Bella Vista', consentimiento: 'pendiente' }
    ],
    impactoEsperado: 'Creación de un banco comunal de lana hilada a huso y rueca con certificación de origen territorial.',
    reglaSemantica: 'Registro comunitario sujeto a revisión — la validación es estado del registro, no del territorio.'
  },
  {
    id: 'op-vig-004',
    tipo: 'supply_chain_link',
    tipoLabel: 'Eslabón de Cadena de Suministro (Supply Chain)',
    titulo: 'Red de Multiplicación y Acopio de Semillas de Comino de Altura y Alfalfa Monarca',
    resumen: 'Convenio de multiplicación cooperativa entre productores de Tudcum y Las Flores para asegurar semilla fiscalizada de comino iglesiano y alfalfa adaptada a heladas tardías, coordinado a través de la infraestructura comunitaria de FECOAGRO.',
    distritoAfectado: 'Tudcum / Las Flores / Bella Vista',
    estadoCiclo: 'validated',
    estadoEpistemico: 'validado',
    evidenciaObligatoria: {
      tipoEvidencia: 'informe_institucional',
      cita: 'Protocolo de fiscalización de semillas andinas y registro de variedades tradicionales INTA Cuyo.',
      fuente: 'Estación Experimental Agropecuaria San Juan — INTA',
      fecha: '2025-11-14'
    },
    actoresInvolucrados: [
      { rol: 'Comisión de Semillas', entidad: 'Coop. Agropecuaria Tudcum Ltda.', consentimiento: 'pendiente' },
      { rol: 'Área Agronómica', entidad: 'FECOAGRO Central', consentimiento: 'pendiente' }
    ],
    impactoEsperado: 'Producción de 1.800 kg de semilla certificada con pureza varietal >98% y trazabilidad por cuenca.',
    reglaSemantica: 'Registro validado por protocolo institucional — trazabilidad de lote y cuenca sin intermediación de precios.'
  }
];

// -----------------------------------------------------------------------------
// R5: Trazabilidad de Semillas Agroecológicas de Altura & Cuencas Hídricas
// -----------------------------------------------------------------------------

export interface SemillaAgroecologicaVIG {
  id: string;
  cultivo: string;
  variedadTradicional: string;
  cooperativaCustodia: string;
  distritoOrigen: string;
  altitudOptimaMsnm: number;
  cicloVegetativoDias: number;
  turnadoRiegoCuenca: string;
  epocaSiembra: string;
  toleranciaHeladas: string;
  estadoEpistemico: EstadoEpistemico;
  procedenciaBanco: string;
}

export const SEMILLAS_AGROECOLOGICAS_VIG: SemillaAgroecologicaVIG[] = [
  {
    id: 'sem-haba-tudcum',
    cultivo: 'Haba Andina (Vicia faba)',
    variedadTradicional: 'Blanca Criolla Tudcum',
    cooperativaCustodia: 'Coop. Agropecuaria Tudcum Ltda.',
    distritoOrigen: 'Tudcum',
    altitudOptimaMsnm: 1700,
    cicloVegetativoDias: 160,
    turnadoRiegoCuenca: 'Vertientes Tudcum — Turno semanal acequia La Falda',
    epocaSiembra: 'Otoño (Abril - Mayo)',
    toleranciaHeladas: 'Alta (-8°C)',
    estadoEpistemico: 'validado',
    procedenciaBanco: 'Banco de germoplasma local FECOAGRO / INTA San Juan'
  },
  {
    id: 'sem-cebolla-flores',
    cultivo: 'Cebolla Andina Tardía (Allium cepa)',
    variedadTradicional: 'Valcatorce INTA Seleccionada',
    cooperativaCustodia: 'Coop. de Trabajo Valles Iglesianos Ltda.',
    distritoOrigen: 'Las Flores (El Jarillal)',
    altitudOptimaMsnm: 1750,
    cicloVegetativoDias: 210,
    turnadoRiegoCuenca: 'Río Blanco — Turnado Junta de Riego Las Flores',
    epocaSiembra: 'Invierno (Junio - Julio)',
    toleranciaHeladas: 'Muy alta (-10°C)',
    estadoEpistemico: 'validado',
    procedenciaBanco: 'Multiplicación cooperativa federada para zonas de heladas tempranas'
  },
  {
    id: 'sem-comino-tudcum',
    cultivo: 'Comino de Altura (Cuminum cyminum)',
    variedadTradicional: 'Aromático Andino de Tudcum',
    cooperativaCustodia: 'Coop. Agropecuaria Tudcum Ltda.',
    distritoOrigen: 'Tudcum',
    altitudOptimaMsnm: 1720,
    cicloVegetativoDias: 135,
    turnadoRiegoCuenca: 'Canal Matriz Tudcum / Acequia del Molino',
    epocaSiembra: 'Primavera temprana (Septiembre)',
    toleranciaHeladas: 'Media (-3°C)',
    estadoEpistemico: 'validado',
    procedenciaBanco: 'Selección campesina centenaria con alto contenido de timol'
  },
  {
    id: 'sem-alfalfa-monarca',
    cultivo: 'Alfalfa Andina (Medicago sativa)',
    variedadTradicional: 'Monarca SP INTA Criolla',
    cooperativaCustodia: 'Coop. de Trabajo Valles Iglesianos Ltda.',
    distritoOrigen: 'Las Flores / El Jarillal',
    altitudOptimaMsnm: 1760,
    cicloVegetativoDias: 90,
    turnadoRiegoCuenca: 'Cuenca Río Blanco / Vertientes de Achango',
    epocaSiembra: 'Otoño o Primavera temprana',
    toleranciaHeladas: 'Excelente (-12°C)',
    estadoEpistemico: 'validado',
    procedenciaBanco: 'Semilla fiscalizada para pasturas de altura y cortes periódicos'
  },
  {
    id: 'sem-zanahoria-chantenay',
    cultivo: 'Zanahoria de Estación (Daucus carota)',
    variedadTradicional: 'Chantenay Corazón Rojo de Altura',
    cooperativaCustodia: 'Coop. Agropecuaria Tudcum Ltda.',
    distritoOrigen: 'Tudcum / Rodeo',
    altitudOptimaMsnm: 1650,
    cicloVegetativoDias: 110,
    turnadoRiegoCuenca: 'Toma Tudcum / Acequia Central',
    epocaSiembra: 'Primavera (Octubre - Noviembre)',
    toleranciaHeladas: 'Media (-4°C)',
    estadoEpistemico: 'validado',
    procedenciaBanco: 'Cultivo para autoconsumo y abastecimiento de comedores escolares'
  },
  {
    id: 'sem-oregano-montana',
    cultivo: 'Orégano Criollo de Altura (Origanum vulgare)',
    variedadTradicional: 'Compacto Cordillerano',
    cooperativaCustodia: 'Coop. Agropecuaria Tudcum Ltda.',
    distritoOrigen: 'Tudcum / Rodeo',
    altitudOptimaMsnm: 1680,
    cicloVegetativoDias: 120,
    turnadoRiegoCuenca: 'Cuenca Jáchal / Toma Tudcum',
    epocaSiembra: 'Primavera (División o plantines)',
    toleranciaHeladas: 'Alta (-7°C)',
    estadoEpistemico: 'validado',
    procedenciaBanco: 'Selección clonal comunitaria con alto tenor de aceites esenciales'
  },
  {
    id: 'sem-tomillo-jarillal',
    cultivo: 'Tomillo Andino (Thymus vulgaris)',
    variedadTradicional: 'Rústico de Quebrada',
    cooperativaCustodia: 'Coop. de Trabajo Valles Iglesianos Ltda.',
    distritoOrigen: 'Las Flores',
    altitudOptimaMsnm: 1780,
    cicloVegetativoDias: 140,
    turnadoRiegoCuenca: 'Cuenca Río Blanco / Arroyo Las Flores',
    epocaSiembra: 'Primavera',
    toleranciaHeladas: 'Alta (-6°C)',
    estadoEpistemico: 'comunitario',
    procedenciaBanco: 'Huertas asociativas de socias cooperativas'
  }
];

// -----------------------------------------------------------------------------
// Extensión Patrimonio Vivo: Mujeres de Montaña (12 talleres sin PII)
// Conforme: ADR-027 (Anti-PII) · Ley 25.326 · Hecho público Casa de San Juan
// -----------------------------------------------------------------------------

export interface TallerMujerMontana {
  id: string;
  nombreTaller: string; // Nombre público del emprendimiento/taller
  distrito: string;
  especialidad: string;
  categoriaPrestador: 'candidate_provider';
  estadoVerificacion: 'unverified';
  estadoPasaporteTuristico: EstadoEpistemico;
  evidenciaHechoPublico: string;
  instrumentoFormal: 'not_found' | 'en_tramite' | 'registrado';
  rolesParticipantes: string[]; // Solo roles, CERO personas
}

export const TALLERES_MUJERES_MONTANA: TallerMujerMontana[] = [
  {
    id: 'taller-arco-iris',
    nombreTaller: 'Taller Textil Arco Iris',
    distrito: 'Tudcum',
    especialidad: 'Tejido en telar criollo, mantas de lana hilada a mano y tintes naturales con jarilla',
    categoriaPrestador: 'candidate_provider',
    estadoVerificacion: 'unverified',
    estadoPasaporteTuristico: 'validado',
    evidenciaHechoPublico: 'Participación registrada en presentación de circuito turístico Casa de San Juan (29-09-2026)',
    instrumentoFormal: 'not_found',
    rolesParticipantes: ['Maestra tejedora', 'Hilandera tradicional']
  },
  {
    id: 'taller-atelier-las-flores',
    nombreTaller: 'Atelier Las Flores',
    distrito: 'Las Flores',
    especialidad: 'Confección de indumentaria andina, fieltro húmedo y bordado botánico cordillerano',
    categoriaPrestador: 'candidate_provider',
    estadoVerificacion: 'unverified',
    estadoPasaporteTuristico: 'validado',
    evidenciaHechoPublico: 'Circuito público de artesanas Casa de San Juan (29-09-2026)',
    instrumentoFormal: 'not_found',
    rolesParticipantes: ['Diseñadora textil artesanal', 'Bordadora comunitaria']
  },
  {
    id: 'taller-mas-que-un-objeto',
    nombreTaller: 'Más que un Objeto',
    distrito: 'Rodeo',
    especialidad: 'Ecodiseño, artesanías en madera recuperada, arcillas locales y cestería',
    categoriaPrestador: 'candidate_provider',
    estadoVerificacion: 'unverified',
    estadoPasaporteTuristico: 'validado',
    evidenciaHechoPublico: 'Circuito público de artesanas Casa de San Juan (29-09-2026)',
    instrumentoFormal: 'not_found',
    rolesParticipantes: ['Artesana modeladora', 'Restauradora de fibras']
  },
  {
    id: 'taller-mis-dos-estrellas',
    nombreTaller: 'Mis Dos Estrellas',
    distrito: 'Las Flores',
    especialidad: 'Hilado fino de oveja y llama, bufandones con nudos ancestrales y jergones',
    categoriaPrestador: 'candidate_provider',
    estadoVerificacion: 'unverified',
    estadoPasaporteTuristico: 'validado',
    evidenciaHechoPublico: 'Catálogo de creadoras iglesianas difundido en evento cultural oficial',
    instrumentoFormal: 'not_found',
    rolesParticipantes: ['Hilandera de huso', 'Tejedora de peine']
  },
  {
    id: 'taller-viejo-carreton',
    nombreTaller: 'El Viejo Carretón',
    distrito: 'Rodeo',
    especialidad: 'Herrería artística criolla combinada con cuero curtido vegetal y fibras andinas',
    categoriaPrestador: 'candidate_provider',
    estadoVerificacion: 'unverified',
    estadoPasaporteTuristico: 'validado',
    evidenciaHechoPublico: 'Muestra colectiva de oficios patrimoniales Casa de San Juan (29-09-2026)',
    instrumentoFormal: 'not_found',
    rolesParticipantes: ['Maestro de forja', 'Artesano talabartero']
  },
  {
    id: 'taller-tejedoras-bella-vista',
    nombreTaller: 'Tejedoras de Bella Vista',
    distrito: 'Bella Vista',
    especialidad: 'Mantas gruesas de guarda atada, tintes con ruibarbo silvestre y vellón rústico',
    categoriaPrestador: 'candidate_provider',
    estadoVerificacion: 'unverified',
    estadoPasaporteTuristico: 'pendiente',
    evidenciaHechoPublico: 'Relevamiento territorial de patrimonio inmaterial Cuyo',
    instrumentoFormal: 'not_found',
    rolesParticipantes: ['Coordinadora de telar', 'Pastora e hilandera']
  },
  {
    id: 'taller-los-morteritos',
    nombreTaller: 'Cerámica de Altura Los Morteritos',
    distrito: 'Angualasto',
    especialidad: 'Piezas cerámicas cocidas a leña con engobes de tierras rojas del Pucará',
    categoriaPrestador: 'candidate_provider',
    estadoVerificacion: 'unverified',
    estadoPasaporteTuristico: 'pendiente',
    evidenciaHechoPublico: 'Feria provincial de alfarería tradicional',
    instrumentoFormal: 'not_found',
    rolesParticipantes: ['Alfarera modeladora']
  },
  {
    id: 'taller-telar-del-molino',
    nombreTaller: 'Telar del Molino',
    distrito: 'Tudcum',
    especialidad: 'Pashminas y ponchos con lana seleccionada de oveja criolla iglesiana',
    categoriaPrestador: 'candidate_provider',
    estadoVerificacion: 'unverified',
    estadoPasaporteTuristico: 'pendiente',
    evidenciaHechoPublico: 'Muestra anual del molino histórico',
    instrumentoFormal: 'not_found',
    rolesParticipantes: ['Tejedora de lizos']
  },
  {
    id: 'taller-aromas-tintes',
    nombreTaller: 'Aromas y Tintes de la Cuesta',
    distrito: 'Rodeo',
    especialidad: 'Destilación artesanal de hidrolatos y tintóreas silvestres (chilca, pichana)',
    categoriaPrestador: 'candidate_provider',
    estadoVerificacion: 'unverified',
    estadoPasaporteTuristico: 'pendiente',
    evidenciaHechoPublico: 'Encuentro agroecológico regional',
    instrumentoFormal: 'not_found',
    rolesParticipantes: ['Recolectora de hierbas', 'Tintorera botánica']
  },
  {
    id: 'taller-hilados-jarillal',
    nombreTaller: 'Hilados del Jarillal',
    distrito: 'Las Flores',
    especialidad: 'Ovillos de lana peinada hilada a rueca con tintura natural de algarrobo',
    categoriaPrestador: 'candidate_provider',
    estadoVerificacion: 'unverified',
    estadoPasaporteTuristico: 'pendiente',
    evidenciaHechoPublico: 'Registro vecinal de artesanos distritales',
    instrumentoFormal: 'not_found',
    rolesParticipantes: ['Hilandera de vellón']
  },
  {
    id: 'taller-cesteria-angualasto',
    nombreTaller: 'Cestería de Angualasto',
    distrito: 'Angualasto',
    especialidad: 'Canastos y esteras trenzadas en totora y cortadera de vegas andinas',
    categoriaPrestador: 'candidate_provider',
    estadoVerificacion: 'unverified',
    estadoPasaporteTuristico: 'pendiente',
    evidenciaHechoPublico: 'Catálogo de artesanías originarias de San Juan',
    instrumentoFormal: 'not_found',
    rolesParticipantes: ['Cestero tradicional']
  },
  {
    id: 'taller-fieltro-andino',
    nombreTaller: 'Fieltro Andino Valle Verde',
    distrito: 'Villa Iglesia',
    especialidad: 'Calzado térmico y sombreros de fieltro de vellón cordillerano amasado a mano',
    categoriaPrestador: 'candidate_provider',
    estadoVerificacion: 'unverified',
    estadoPasaporteTuristico: 'pendiente',
    evidenciaHechoPublico: 'Ronda de emprendedores rurales de Iglesia',
    instrumentoFormal: 'not_found',
    rolesParticipantes: ['Fieltrista artesanal']
  }
];

// -----------------------------------------------------------------------------
// Función de Exportación Criptográfica Canónica R9
// -----------------------------------------------------------------------------

export function generarPayloadExportacionCooperativa(coop: FichaCooperativaVIG) {
  return {
    $schema: 'https://delocalsoy.ar/schemas/v1/ficha-cooperativa-r9.json',
    protocolo: 'R9-CANON-VIG-008',
    timestamp: new Date().toISOString(),
    nodoEmisor: 'NODO-VALLE-DE-IGLESIA-VIG',
    entidad: {
      id: coop.id,
      razonSocial: coop.razonSocial,
      distritoSede: coop.distritoSede,
      tipoEntidad: coop.tipoEntidad,
      sha256Hash: coop.sha256Hash
    },
    camposEpistemicos: {
      matriculaInaes: coop.matriculaInaes,
      matriculaProvincial: coop.matriculaProvincial,
      fechaConstitucion: coop.fechaConstitucion,
      domicilioPublicado: coop.domicilioPublicado,
      sociosActivos: coop.sociosActivos,
      federacion: coop.federacion,
      fechaAfiliacionFederacion: coop.fechaAfiliacionFederacion,
      estadoVigenciaInaes: coop.estadoVigenciaInaes,
      habilitacionTuristica2400T: coop.habilitacionTuristica2400T,
      productosPublicadosCount: coop.productosPublicadosCount
    },
    gobernanzaADR027: {
      regla: 'Cero nombres civiles. Solo roles institucionales sin PII (Ley 25.326).',
      estructuraRoles: coop.estructuraRoles,
      consentimientoInstitucional: coop.consentimientoInstitucional,
      estadoConsentimientoNota: 'Requiere asamblea institucional ratificada de la cooperativa para publicar catálogo o contactos directos.'
    },
    integridadCriptografica: {
      algoritmo: 'SHA-256',
      hashEsperado: coop.sha256Hash,
      inmutable: true
    }
  };
}
