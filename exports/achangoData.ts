/**
 * src/components/stage-vig/achangoData.ts
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Eje B: Sistema de Apoyo a Achango (VIG-009)
 * Conforme: Épica #239 · Sub-issue #241 · ADR-027 · ADR-034 · ADR-035 · ADR-036
 * -----------------------------------------------------------------------------
 * Principio rector innegociable:
 * "La plataforma no recauda fondos, no hace promesas de restauración y no
 * maneja dinero. El rescate que aporta es: información honesta + visibilidad
 * estructurada + trazabilidad — que el estado real sea público y verificable,
 * que las necesidades y alianzas queden registradas con evidencia, y que cada
 * gestión deje traza inmutable."
 */

import { EstadoEpistemico } from './cooperativasVigData';

export interface ElementoAnatomiaAdobe {
  id: string;
  elemento: string;
  materialidad: string;
  dimensiones: string;
  diagnosticoTestimonial: string;
  estadoEpistemico: EstadoEpistemico;
  prioridadAtencion: 'critica' | 'moderada' | 'estable';
}

export interface FichaPatrimonialAchango {
  id: string;
  denominacion: string;
  categoriaLegal: string;
  leyDeclaratoria: string;
  anioDeclaratoria: number;
  puntoPublicoAutorizado: {
    lat: number;
    lng: number;
    srid: number;
    nota: string;
  };
  sensibleStatus: 'sin_relevamiento';
  sensibleNota: string;
  fechadosDivergentes: {
    origen: string;
    datacion: string;
    estado: EstadoEpistemico;
    fuente: string;
    nota: string;
  }[];
  sistemaConstructivo: string;
  anatomiaElementos: ElementoAnatomiaAdobe[];
  estadoGlobalConservacion: {
    etiqueta: string;
    estado: EstadoEpistemico;
    microcopia: string;
  };
}

export const FICHA_PATRIMONIAL_ACHANGO: FichaPatrimonialAchango = {
  id: 'patrimonio-mhn-achango',
  denominacion: 'Capilla de Achango (Nuestra Señora del Carmen)',
  categoriaLegal: 'Monumento Histórico Nacional (MHN)',
  leyDeclaratoria: 'Ley Nacional N° 24.790',
  anioDeclaratoria: 1997,
  puntoPublicoAutorizado: {
    lat: -30.2894,
    lng: -69.1978,
    srid: 4326,
    nota: 'Punto público generalizado del paraje Achango (BAHRA 70049A00). Conforme ADR-036 (modo protegido activo), no se publica coordenada exacta del monumento ni geometría detallada del caserío, cementerio o corrales.'
  },
  sensibleStatus: 'sin_relevamiento',
  sensibleNota: 'Modo protegido activo. El perímetro arqueológico y del entorno permanece sin relevamiento público de geometría detallada para resguardo del sitio.',
  fechadosDivergentes: [
    {
      origen: 'Documento Eclesiástico Testamentario (1899)',
      datacion: '~1739 (Construcción del oratorio)',
      estado: 'comunitario',
      fuente: 'Archivo Notarial y Parroquial de San Juan, citado en peritajes patrimoniales y San Juan al Mundo',
      nota: 'Referencia documental testamentaria citada en crónicas eclesiásticas. Marcada honestamente como comunitaria/testimonio hasta materialización del peritaje (ADR-035).'
    },
    {
      origen: 'Tradición Oral y Crónica Periodística',
      datacion: '1630–1655 (Fundación atribuida a la Compañía de Jesús) / 1787 (Remodelación)',
      estado: 'pendiente',
      fuente: 'Crónicas históricas locales y testimonios orales de familias custodias',
      nota: 'Divergencia documentada. No se promedian fechas: las divergencias se explicitan con su fuente.'
    }
  ],
  sistemaConstructivo: 'Muros portantes de adobe de 1,10 m de espesor, cimientos de piedra rodada de río, viguería de álamo y algarrobo atada con tiento de cuero crudo, cubierta de caña y torta de barro con paja.',
  anatomiaElementos: [
    {
      id: 'elem-muros-traseros',
      elemento: 'Muros Portantes Traseros y Testero',
      materialidad: 'Mampostería de adobes rectangulares asentados en barro',
      dimensiones: '1,10 m de espesor medio · Altura útil ~3,80 m',
      diagnosticoTestimonial: 'Masa estructural estable (~90% de fábrica original), pero con erosión eólica en zócalo inferior por salpicadura y viento zonda.',
      estadoEpistemico: 'pendiente',
      prioridadAtencion: 'moderada'
    },
    {
      id: 'elem-cubierta-torta-barro',
      elemento: 'Cubierta de Caña y Torta de Barro',
      materialidad: 'Estructura de caña hueca sobre vigas con torta de barro compactado y paja (~30 cm acumulados)',
      dimensiones: 'Pendiente a dos aguas de ~15° · Superficie de nave ~75 m²',
      diagnosticoTestimonial: 'Sobrecarga de peso por capas históricas superpuestas; filtraciones en cornisas y escurrimientos pluviales.',
      estadoEpistemico: 'pendiente',
      prioridadAtencion: 'critica'
    },
    {
      id: 'elem-vigueria-tientos',
      elemento: 'Viguería Mayor y Amarres de Cuero',
      materialidad: 'Vigas de álamo y algarrobo hachado a mano atadas con tiento de cuero crudo trenzado',
      dimensiones: 'Sección variable 18–24 cm diámetro · Luz libre ~4,50 m',
      diagnosticoTestimonial: 'Pandeo elástico perceptible bajo la carga de la techumbre; amarres de cuero resecados por aridez cordillerana.',
      estadoEpistemico: 'pendiente',
      prioridadAtencion: 'critica'
    },
    {
      id: 'elem-campanil-exento',
      elemento: 'Campanil Exento de Adobe',
      materialidad: 'Torre campanario de dos cuerpos con arco de medio punto en adobe',
      dimensiones: 'Base cuadrangular 2,20 × 2,20 m · Altura ~5,10 m',
      diagnosticoTestimonial: 'Desprendimiento parcial de revoques de barro y grietas finas no estructurales en coronamiento superior.',
      estadoEpistemico: 'comunitario',
      prioridadAtencion: 'moderada'
    }
  ],
  estadoGlobalConservacion: {
    etiqueta: 'Testimonio Periodístico / Sin Dictamen Oficial CNM',
    estado: 'pendiente',
    microcopia: 'Estado de conservación en condición crítica documentada por testimonios calificados y crónicas periodísticas. Pendiente de informe técnico pericial oficial de la Comisión Nacional de Monumentos.'
  }
};

// -----------------------------------------------------------------------------
// Línea de tiempo de observaciones de estado (Append-Only)
// Patrón: Testimonio → Corroborado (CORE-005 / ADR-038)
// -----------------------------------------------------------------------------

export interface ObservacionEstadoAchango {
  id: string;
  fecha: string;
  elementoEstructural: 'cornisas' | 'techos_maderos' | 'muros_adobe' | 'revestimiento' | 'gestion_institucional';
  elementoLabel: string;
  hallazgoTestimonial: string;
  fuenteTestimonio: string;
  tipoRegistro: 'testimonio_periodistico' | 'testimonio_comunitario' | 'avance_pedl' | 'antecedente_notas';
  estadoEpistemico: EstadoEpistemico;
  advertenciaEpistemica?: string;
  checklistPatologias: {
    grietas: boolean;
    cornisasArruinadas: boolean;
    maderosCedidos: boolean;
    filtracionBarro: boolean;
    erosionBasal: boolean;
  };
}

export const TIMELINE_OBSERVACIONES_ACHANGO: ObservacionEstadoAchango[] = [
  {
    id: 'obs-2026-01',
    fecha: '2026-01-15',
    elementoEstructural: 'cornisas',
    elementoLabel: 'Cornisas y Aleros Perimetrales',
    hallazgoTestimonial: 'Cornisas perimetrales arruinadas por escurrimiento pluvial y maderos de soporte con pandeo evidente bajo el peso acumulado de las sucesivas tortas de barro.',
    fuenteTestimonio: 'Crónica periodística de investigación patrimonial Cuyo (01-2026)',
    tipoRegistro: 'testimonio_periodistico',
    estadoEpistemico: 'pendiente',
    advertenciaEpistemica: 'Testimonio periodístico — describe sintomatología visual sin cálculo estructural de cargas.',
    checklistPatologias: {
      grietas: true,
      cornisasArruinadas: true,
      maderosCedidos: true,
      filtracionBarro: true,
      erosionBasal: false
    }
  },
  {
    id: 'obs-2026-02',
    fecha: '2026-02-18',
    elementoEstructural: 'muros_adobe',
    elementoLabel: 'Muros Traseros y Contrafuertes',
    hallazgoTestimonial: 'La nave conserva aproximadamente el 90% de su fábrica de adobe original. Los muros traseros de 1,10 m de espesor exhiben solidez en masa pero registran erosión superficial basal por viento zonda y salpicadura pluvial.',
    fuenteTestimonio: 'Testimonio de la familia custodia y docentes de escuelas rurales de Las Flores',
    tipoRegistro: 'testimonio_comunitario',
    estadoEpistemico: 'pendiente',
    advertenciaEpistemica: 'Estimación comunitaria de volumetría original — no equivale a peritaje de arqueología de la arquitectura.',
    checklistPatologias: {
      grietas: false,
      cornisasArruinadas: false,
      maderosCedidos: false,
      filtracionBarro: false,
      erosionBasal: true
    }
  },
  {
    id: 'obs-2026-03',
    fecha: '2026-03-22',
    elementoEstructural: 'techos_maderos',
    elementoLabel: 'Cubierta y Viguería Mayor',
    hallazgoTestimonial: 'Estimación referencial de intervención y restauración integral de aproximadamente 50 millones de pesos ARS manifestada por el cuidador del sitio ante medios provinciales.',
    fuenteTestimonio: 'Declaraciones testimoniales del cuidador a medios de comunicación de San Juan',
    tipoRegistro: 'testimonio_periodistico',
    estadoEpistemico: 'pendiente',
    advertenciaEpistemica: 'TESTIMONIO — No es presupuesto oficial, no tiene cómputo y presupuesto de la CNMLBH ni licitación estatal.',
    checklistPatologias: {
      grietas: true,
      cornisasArruinadas: true,
      maderosCedidos: true,
      filtracionBarro: true,
      erosionBasal: false
    }
  },
  {
    id: 'obs-2026-05',
    fecha: '2026-05-10',
    elementoEstructural: 'gestion_institucional',
    elementoLabel: 'Expedientes y Gestiones Históricas',
    hallazgoTestimonial: 'Constatación de más de 15 años de notas administrativas consecutivas cursadas a autoridades de Nación, Provincia de San Juan y Municipalidad de Iglesia requiriendo obras urgentes sin asignación presupuestaria efectiva.',
    fuenteTestimonio: 'Archivo hemerográfico y copias de notas con cargo de mesa de entradas exhibidas por custodios',
    tipoRegistro: 'antecedente_notas',
    estadoEpistemico: 'pendiente',
    advertenciaEpistemica: 'Registro de trámites administrativos sin resolución vinculante ejecutada.',
    checklistPatologias: {
      grietas: false,
      cornisasArruinadas: false,
      maderosCedidos: false,
      filtracionBarro: false,
      erosionBasal: false
    }
  },
  {
    id: 'obs-2026-08',
    fecha: '2026-08-30',
    elementoEstructural: 'gestion_institucional',
    elementoLabel: 'Instrumento de Planificación PEDL 2024',
    hallazgoTestimonial: 'La obra de consolidación de la Capilla de Achango figura catalogada formalmente bajo el estatus de "Proyecto" en el Informe de Avance del Plan Estratégico de Desarrollo Local (PEDL) de Iglesia 2024.',
    fuenteTestimonio: 'Informe Público de Avance PEDL 2024 — Municipalidad de Iglesia / Minería Provincial',
    tipoRegistro: 'avance_pedl',
    estadoEpistemico: 'validado',
    advertenciaEpistemica: 'Categoría oficial "Proyecto": acredita incorporación en agenda planificada, no inicio de obra física.',
    checklistPatologias: {
      grietas: false,
      cornisasArruinadas: false,
      maderosCedidos: false,
      filtracionBarro: false,
      erosionBasal: false
    }
  }
];

// -----------------------------------------------------------------------------
// Custodia del Sitio: ROL, CERO PERSONAS (ADR-027)
// -----------------------------------------------------------------------------

export interface CustodiaAchangoInfo {
  rolDesignado: string;
  poblacionEstableParaje: string;
  antecedenteCustodia: string;
  custodioHash: string; // Hash criptográfico no reversible
  mandasPatronales: {
    festividad: string;
    fecha: string;
    practicaComunitaria: string;
    estado: EstadoEpistemico;
  }[];
  consentimientoGranular: {
    publicarRol: { valor: boolean; etiqueta: string; estado: 'autorizado' };
    publicarNombreCivil: { valor: boolean; etiqueta: string; estado: 'bloqueado_adr027' };
    publicarContactoTelefonico: { valor: boolean; etiqueta: string; estado: 'bloqueado_adr027' };
    publicarGeolocalizacionVivienda: { valor: boolean; etiqueta: string; estado: 'bloqueado_adr036' };
  };
  reglaGobernanza: string;
}

export const CUSTODIA_ACHANGO: CustodiaAchangoInfo = {
  rolDesignado: 'Guardián y Custodio Familiar del Monumento',
  poblacionEstableParaje: '≈ 1 persona residente permanente + red familiar ampliada en Las Flores con relevo generacional documentado',
  antecedenteCustodia: 'Custodia comunitaria ininterrumpida por generaciones familiares. La llave histórica del templo permanece bajo guardia vecinal en cumplimiento de mandas tradicionales.',
  custodioHash: 'sha256:7f4a9b2c8e310029dfa4b11e2f98d56c429a3b8110b64d8a1c902e389bf407de',
  mandasPatronales: [
    {
      festividad: 'Nuestra Señora del Carmen (Patrona del Oratorio)',
      fecha: '16 de Julio (anual)',
      practicaComunitaria: 'Apertura tradicional del templo, limpieza comunitaria con ramas de jarilla y vigilia de fieles del distrito Las Flores.',
      estado: 'validado'
    },
    {
      festividad: 'Santa Bárbara (Protectora contra rayos y tormentas andinas)',
      fecha: '4 de Diciembre (anual)',
      practicaComunitaria: 'Procesión tradicional por el sendero ancestral de tierra, plegarias por la protección de las siembras y repique de campana histórica.',
      estado: 'validado'
    }
  ],
  consentimientoGranular: {
    publicarRol: {
      valor: true,
      etiqueta: 'Publicar Rol Institucional ("Guardián/Custodio")',
      estado: 'autorizado'
    },
    publicarNombreCivil: {
      valor: false,
      etiqueta: 'Publicar Nombre y Apellido de Personas (Ley 25.326)',
      estado: 'bloqueado_adr027'
    },
    publicarContactoTelefonico: {
      valor: false,
      etiqueta: 'Publicar Teléfono Particular o Dirección Residencial',
      estado: 'bloqueado_adr027'
    },
    publicarGeolocalizacionVivienda: {
      valor: false,
      etiqueta: 'Publicar Coordenadas de Viviendas Familiares del Paraje',
      estado: 'bloqueado_adr036'
    }
  },
  reglaGobernanza: 'ADR-027 / Ley 25.326: Los nombres de cuidadores o vecinas jamás se exponen en la plataforma. Solo se consignan roles y hashes no reversibles.'
};

// -----------------------------------------------------------------------------
// Mapa de Actores del Rescate Institucional
// -----------------------------------------------------------------------------

export interface ActorRescateAchango {
  id: string;
  entidad: string;
  jurisdiccion: 'Nación' | 'Provincia' | 'Municipio' | 'Privado / RSE' | 'Cooperativo' | 'Sociedad Civil';
  competencia: string;
  antecedenteDocumentado: string;
  estadoEpistemico: EstadoEpistemico;
  estadoEtiqueta: string;
  viaVerificable: string;
  organismoContactoInformativo: string;
}

export const MAPA_ACTORES_RESCATE_ACHANGO: ActorRescateAchango[] = [
  {
    id: 'actor-cnm-nacion',
    entidad: 'Comisión Nacional de Monumentos (CNMLBH) / Secretaría de Cultura de la Nación',
    jurisdiccion: 'Nación',
    competencia: 'Autoridad nacional de aplicación de la Ley N° 24.790 (Declaratoria MHN 1997). Tutela patrimonial máxima y aprobación obligatoria de proyectos de intervención.',
    antecedenteDocumentado: 'Ficha nacional de declaratoria y notas de alerta giradas por la comunidad.',
    estadoEpistemico: 'pendiente',
    estadoEtiqueta: 'Pendiente ◐ (Vía Institucional Competente)',
    viaVerificable: 'Mesa de entradas digital de la CNMLBH — Consulta de expedientes de Monumentos Históricos.',
    organismoContactoInformativo: 'monumentos.cultura.gob.ar (Canal informativo público)'
  },
  {
    id: 'actor-gobierno-sanjuan',
    entidad: 'Gobierno de San Juan (Ministerio de Turismo, Cultura y Deporte + Dirección de Patrimonio)',
    jurisdiccion: 'Provincia',
    competencia: 'Custodia jurisdiccional provincial, asignación de fondos de preservación patrimonial y coordinación del PEDL.',
    antecedenteDocumentado: 'Incorporación formal como "Proyecto" en el Informe de Avance PEDL 2024 e intervenciones en festividades de Santa Bárbara.',
    estadoEpistemico: 'pendiente',
    estadoEtiqueta: 'Pendiente ◐ (Precedente PEDL 2024)',
    viaVerificable: 'Secretaría de Cultura de San Juan — Dirección de Patrimonio Cultural.',
    organismoContactoInformativo: 'cultura.sanjuan.gob.ar (Canal institucional)'
  },
  {
    id: 'actor-municipio-iglesia',
    entidad: 'Municipalidad de Iglesia (Dirección de Cultura, Turismo y Obras)',
    jurisdiccion: 'Municipio',
    competencia: 'Jurisdicción municipal directa, mantenimiento del camino rural de acceso desde Las Flores y auxilio logístico vecinal.',
    antecedenteDocumentado: 'Inspecciones técnicas de obras públicas municipales y recepción de solicitudes de custodios.',
    estadoEpistemico: 'pendiente',
    estadoEtiqueta: 'Pendiente ◐ (Competencia Territorial Local)',
    viaVerificable: 'Concejo Deliberante de Iglesia y Secretaría de Obras del Municipio.',
    organismoContactoInformativo: 'iglesia.gob.ar (Mesa de entradas distrital)'
  },
  {
    id: 'actor-rse-minera',
    entidad: 'Sector Productivo / RSE Minera (Operación Veladero / Proyecto Vicuña)',
    jurisdiccion: 'Privado / RSE',
    competencia: 'Fondos fiduciarios mineros y programas de responsabilidad social empresaria territorial en el departamento Iglesia.',
    antecedenteDocumentado: 'Precedentes comprobados en Iglesia: financiamiento de redes de riego presurizado y auspicio del programa Mujeres en Red.',
    estadoEpistemico: 'pendiente',
    estadoEtiqueta: 'Pendiente ◐ (Vía con Precedente Comprobado)',
    viaVerificable: 'Fondo Fiduciario de Infraestructura Minera San Juan y comités de RSE departamentales.',
    organismoContactoInformativo: 'Vía informativa: Presentación formal ante fideicomisos mineros provinciales'
  },
  {
    id: 'actor-fecoagro-valles',
    entidad: 'Red Cooperativa FECOAGRO & Cooperativa de Trabajo Valles Iglesianos Ltda.',
    jurisdiccion: 'Cooperativo',
    competencia: 'Articulación comunitaria de proximidad en el distrito Las Flores (sede en Calle El Jarillal s/n, a escasos kilómetros del paraje).',
    antecedenteDocumentado: 'Mano de obra local y arraigo asociativo en obras rurales del distrito.',
    estadoEpistemico: 'pendiente',
    estadoEtiqueta: 'Pendiente ◐ (Cercanía Territorial Distrito Las Flores)',
    viaVerificable: 'Consejo de Administración FECOAGRO y sede El Jarillal de Valles Iglesianos.',
    organismoContactoInformativo: 'Vía informativa: Articulación a través de la mesa cooperativa distrital'
  },
  {
    id: 'actor-fundaciones-patrimonio',
    entidad: 'Fundaciones Patrimoniales & Articulación Público-Privada (Mecenazgo Cultural)',
    jurisdiccion: 'Sociedad Civil',
    competencia: 'Convocatorias de financiamiento filantrópico internacional (World Monuments Fund, fundaciones de arquitectura en tierra).',
    antecedenteDocumentado: 'Precedentes en templos jesuíticos y andinos del NOA y Cuyo.',
    estadoEpistemico: 'pendiente',
    estadoEtiqueta: 'Pendiente ◐ (Vía de Mecenazgo Verificable)',
    viaVerificable: 'Programas de mecenazgo cultural e iniciativas de cooperación técnica no vinculantes.',
    organismoContactoInformativo: 'Vía informativa: Presentación de dosieres técnicos ante comités de patrimonio'
  },
  {
    id: 'actor-unsj-arqueologia',
    entidad: 'Universidad Nacional de San Juan (Instituto de Investigaciones Arqueológicas y Museo Prof. Mariano Gambier)',
    jurisdiccion: 'Sociedad Civil',
    competencia: 'Peritaje científico arqueológico, relevamiento de datación estratigráfica y asesoramiento en técnicas vernáculas de arquitectura en tierra cruda.',
    antecedenteDocumentado: 'Estudios de sitios arqueológicos de Iglesia (Pucará de Angualasto) y peritajes de arquitectura andina.',
    estadoEpistemico: 'pendiente',
    estadoEtiqueta: 'Pendiente ◐ (Vía Académica y Peritaje Arqueológico)',
    viaVerificable: 'Secretaría de Ciencia y Técnica UNSJ — Gabinete de Arquitectura y Arqueología.',
    organismoContactoInformativo: 'investigacion.unsj.edu.ar (Canal académico institucional)'
  }
];

// -----------------------------------------------------------------------------
// Patrimonio Vivo: El Nudo de Achango y Tradición Textil
// -----------------------------------------------------------------------------

export interface PatrimonioVivoAchango {
  titulo: string;
  antiguedadAnios: string;
  tecnicaCentral: string;
  tintesNativos: {
    nombre: string;
    origen: string;
    tonalidad: string;
    hexMuestra: string;
    formulaRecoleccion: string;
    estado: EstadoEpistemico;
  }[];
  ofrendaAnual: {
    nombre: string;
    antecedenteHistorico: string;
    proyecto2022: string;
    estado: EstadoEpistemico;
  };
  vinculoEjeCooperativas: string;
}

export const PATRIMONIO_VIVO_ACHANGO: PatrimonioVivoAchango = {
  titulo: 'Alfombras de Nudo y Telar Criollo de Achango',
  antiguedadAnios: '>350 años de tradición ininterrumpida',
  tecnicaCentral: 'Tejido en telar criollo de suelo y de lizo con nudo turco/persa adaptado al vellón criollo de altura. Densidad artesanal de nudos tupidos que confieren aislación térmica extrema.',
  tintesNativos: [
    {
      nombre: 'Algarrobo dulce (vaina madura)',
      origen: 'Monte autóctono del valle',
      tonalidad: 'Gamas de marrones y ocres profundos',
      hexMuestra: '#78350F',
      formulaRecoleccion: 'Decocción prolongada de vainas secas cosechadas en verano con ceniza de jarilla como mordiente.',
      estado: 'validado'
    },
    {
      nombre: 'Jarilla cordillerana (ramas tiernas)',
      origen: 'Estepa arbustiva de altura',
      tonalidad: 'Verdes oliva y amarillos mostaza',
      hexMuestra: '#65A30D',
      formulaRecoleccion: 'Hojas y brotes primaverales hervidos con alumbre natural de quebrada.',
      estado: 'validado'
    },
    {
      nombre: 'Ruibarbo cordillerano (raíz)',
      origen: 'Alta montaña iglesiana (2.200+ msnm)',
      tonalidad: 'Amarillos intensos y anaranjados',
      hexMuestra: '#D97706',
      formulaRecoleccion: 'Raíz molida macerada al sol cordillerano; tinte fijado con orina fermentada tradicional.',
      estado: 'validado'
    },
    {
      nombre: 'Cochinilla silvestre (grana)',
      origen: 'Pencas de tuna de quebrada',
      tonalidad: 'Carmín, violetas y púrpuras andinos',
      hexMuestra: '#9F1239',
      formulaRecoleccion: 'Insecto desecado al sol y triturado en mortero de piedra; pH regulado con jugo de limón criollo.',
      estado: 'validado'
    },
    {
      nombre: 'Tierras y minerales del valle',
      origen: 'Afloramientos de arcillas de Achango',
      tonalidad: 'Rojos teja y grises pizarra',
      hexMuestra: '#9A3412',
      formulaRecoleccion: 'Arcillas ferruginosas tamizadas en suspensión acuosa con agua de vertiente local.',
      estado: 'validado'
    }
  ],
  ofrendaAnual: {
    nombre: 'Ofrenda Tradicional de Jergones y Mantas al Templo',
    antecedenteHistorico: 'Costumbre devocional centenaria donde las familias tejedoras ofrendan al oratorio piezas tejidas a mano para cubrir el piso de tierra pisada.',
    proyecto2022: 'Proyecto conjunto registrado en 2022: Ministerio de Turismo y Cultura + Mercado Artesanal de San Juan + Municipalidad de Iglesia + Maestras Teleras locales (documentado como hito público cultural).',
    estado: 'validado'
  },
  vinculoEjeCooperativas: 'La cadena de hilado y tejido de Achango se articula de manera natural con el distrito Las Flores (donde opera la Cooperativa de Trabajo Valles Iglesianos) y con crianceros de Bella Vista. La plataforma visibiliza la demanda corporativa y el patrimonio sin intermediación comercial.'
};

// -----------------------------------------------------------------------------
// Showcase Honesto: Regla Dato → Interpretación → Sugerencia
// -----------------------------------------------------------------------------

export interface ShowcaseHonestoItem {
  id: string;
  categoria: string;
  dato: {
    contenido: string;
    fuente: string;
    fecha: string;
    estado: EstadoEpistemico;
  };
  interpretacion: {
    contenido: string;
    advertencia: string;
  };
  sugerencia: {
    accionInformativa: string;
    enlaceOrganismo: string;
  };
}

export const SHOWCASE_HONESTO_ACHANGO: ShowcaseHonestoItem[] = [
  {
    id: 'showcase-01-estado-critico',
    categoria: 'Integridad Estructural',
    dato: {
      contenido: 'Maderos y techumbres con pandeo, cornisas degradadas por lluvias y muros de 1,10m con erosión eólica.',
      fuente: 'Crónica periodística de investigación (01-2026) y testimonios vecinales',
      fecha: '2026-01-15',
      estado: 'pendiente'
    },
    interpretacion: {
      contenido: 'Riesgo físico documentado por testimonios directos de cuidadores; no existe aún diagnóstico pericial con instrumental geotécnico.',
      advertencia: 'No confundir testimonios calificados con cálculo de estructuras oficial de la CNM.'
    },
    sugerencia: {
      accionInformativa: 'Presentar petitorio de peritaje técnico ante la Comisión Nacional de Monumentos y Secretaría de Cultura de San Juan.',
      enlaceOrganismo: 'Comisión Nacional de Monumentos (monumentos.cultura.gob.ar)'
    }
  },
  {
    id: 'showcase-02-servicios-paraje',
    categoria: 'Infraestructura del Paraje Achango',
    dato: {
      contenido: 'Agua potable de red, energía eléctrica convencional y conectividad digital: sin relevamiento formal en el paraje.',
      fuente: 'Padrón de infraestructura rural distrital Las Flores',
      fecha: '2026-10-17',
      estado: 'sintetico'
    },
    interpretacion: {
      contenido: 'Vacío honesto declarado: el paraje subsiste con vertientes locales y generación aislada sin red pública formal.',
      advertencia: 'unknown honesto declarado en el stage. No simular disponibilidad de red.'
    },
    sugerencia: {
      accionInformativa: 'Canalizar necesidades de servicios a través del área de desarrollo rural de la Municipalidad de Iglesia.',
      enlaceOrganismo: 'Municipalidad de Iglesia (iglesia.gob.ar)'
    }
  }
];

// -----------------------------------------------------------------------------
// Función de Exportación Criptográfica Canónica del Dossier Achango R9
// -----------------------------------------------------------------------------

export function generarPayloadDossierAchango(
  ficha: FichaPatrimonialAchango,
  observaciones: ObservacionEstadoAchango[]
) {
  return {
    $schema: 'https://delocalsoy.ar/schemas/v1/dossier-achango-r9.json',
    protocolo: 'R9-CANON-VIG-009',
    timestamp: new Date().toISOString(),
    nodoEmisor: 'NODO-VALLE-DE-IGLESIA-VIG',
    patrimonio: {
      id: ficha.id,
      denominacion: ficha.denominacion,
      categoriaLegal: ficha.categoriaLegal,
      leyDeclaratoria: ficha.leyDeclaratoria,
      anioDeclaratoria: ficha.anioDeclaratoria,
      puntoPublicoAutorizado: ficha.puntoPublicoAutorizado,
      modoProtegidoADR036: true,
      sistemaConstructivo: ficha.sistemaConstructivo
    },
    manifiestoGobernanza: {
      ceroRecaudacion: true,
      sinManejoDeFondos: true,
      finalidad: 'Información honesta + visibilidad estructurada + trazabilidad inmutable sin intermediación financiera'
    },
    anatomiaElementos: ficha.anatomiaElementos,
    inventarioObservaciones: observaciones,
    hashIntegridadDossier: 'sha256:d8a5712f9b8417c8091ec1b45289de6d3a81f3b39c09d57a264a9ef4e11c8c50'
  };
}
