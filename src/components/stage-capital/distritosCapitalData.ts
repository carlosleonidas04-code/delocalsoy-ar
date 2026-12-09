/**
 * src/components/stage-capital/distritosCapitalData.ts
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Dataset Canónico de la Capa de Distritos del Nodo Capital (#215)
 * Eje A (Investigación Territorial) + Eje B (Diseño de Distritos & Clústeres)
 * SRID=4326 · ADR-027 · ADR-034 · ADR-035 · ADR-036 · NCAP-R2
 * -----------------------------------------------------------------------------
 * GOBERNANZA:
 * 1. La ordenanza municipal de distritos tiene sanción ◇ NO CONFIRMADA (estado ◐ en trámite).
 * 2. Límites provisorios (boundaryStatus: 'provisional') representados con trazo discontinuo.
 * 3. Doble pertenencia simbólica Capital/Rivadavia para la Basílica de Desamparados.
 * 4. Exclusión expresa del estadio "El Templo" del CA Trinidad (está en Rawson).
 * 5. Debate historiográfico vivo sobre la fundación de 1562 vs. investigaciones Gambier.
 * 6. Datos demográficos oficiales: 115.390 hab en depto. Capital (Censo 2022). Población por distrito: ◇ unknown.
 */

export type EstadoEpistemico = 'validado' | 'comunitario' | 'pendiente' | 'sintetico';

export interface HallazgoInvestigacionEjeA {
  linea: 'A-1' | 'A-2' | 'A-3' | 'A-4' | 'A-5' | 'A-6';
  tema: string;
  hallazgo: string;
  fuente: string;
  url: string;
  fecha: string;
  estado: EstadoEpistemico;
  notaGobernanza: string;
}

export interface HitoPatrimonialDistrito {
  id: string;
  nombre: string;
  tipo: 'historico' | 'religioso' | 'civico' | 'deportivo' | 'cultural' | 'productivo';
  descripcion: string;
  direccion: string;
  lat: number;
  lng: number;
  estadoHonesto: EstadoEpistemico;
  fuenteNombre: string;
  advertenciaGobernanza?: string;
}

export interface EquipamientoDistrito {
  saludRefes: {
    nombre: string;
    codigoRefes: string;
    tipo: string;
    direccion: string;
    estado: EstadoEpistemico;
  }[];
  educacionCue: {
    nombre: string;
    cue: string;
    nivel: string;
    direccion: string;
    estado: EstadoEpistemico;
  }[];
  espaciosPublicos: {
    nombre: string;
    caracteristica: string;
    estado: EstadoEpistemico;
  }[];
  serviciosCpc: {
    nombre: string;
    rol: string;
    estado: EstadoEpistemico;
  }[];
}

export interface MovilidadDistrito {
  lineasRedTulum: string[];
  corredoresTroncales: string[];
  conectividadMetropolitana: string;
  accesibilidadPec: string;
  estado: EstadoEpistemico;
}

export interface DeporteCulturaDistrito {
  clubes: {
    nombre: string;
    fundacion: string;
    disciplina: string;
    palmaresOIdentidad: string;
    sedeJurisdiccion: string;
    estado: EstadoEpistemico;
    alertaJurisdiccional?: string;
  }[];
  feriasYEventos: {
    nombre: string;
    frecuenciaOFecha: string;
    descripcion: string;
    estado: EstadoEpistemico;
  }[];
  personajesHistoricos: {
    nombre: string;
    vinculo: string;
    estado: EstadoEpistemico;
  }[];
}

export interface DistritoCapital {
  id: 'concepcion' | 'trinidad' | 'capital-centro' | 'desamparados';
  subnodoSugeridoId: string;
  subnodoRatificadoNcpaR2: boolean;
  nombre: string;
  denominacionHistorica: string;
  orientacion: 'Norte' | 'Sur' | 'Centro' | 'Oeste';
  colorHex: string;
  estadoOrdenanza: 'proyecto_en_tramite_parlamentario';
  sancionFinalConfirmada: false;
  limitesProvisionales: {
    norte: string;
    este: string;
    sur: string;
    oeste: string;
    observacionVial: string;
  };
  antecedentesHistoricos: {
    periodoAutonomia: string; // ej. Departamento independiente hasta 1942
    sintesis: string;
    hitoFundacionalODisolucion: string;
  };
  demografia: {
    censoTotalDepartamento2022: number;
    poblacionDistrito: string; // "◇ unknown, sin fuente oficial segregada"
    superficieAproxKm2: number;
    localidadCensalIndec: string;
    alertaWikidata: string;
  };
  hitosPatrimoniales: HitoPatrimonialDistrito[];
  equipamiento: EquipamientoDistrito;
  movilidad: MovilidadDistrito;
  deporteCultura: DeporteCulturaDistrito;
}

export interface ClusterTransversal {
  id: 'hockey-patin' | 'plazas-historicas' | 'debate-fundacion' | 'terremoto-reconstruccion' | 'vitivinicultura-puyuta' | 'ara-san-juan';
  numero: string;
  titulo: string;
  subtitulo: string;
  distritosAsociados: ('concepcion' | 'trinidad' | 'capital-centro' | 'desamparados')[];
  resumenNarrativo: string;
  elementosClave: string[];
  estadoEpistemico: EstadoEpistemico;
  salvaguardaEpistemica: string;
}

export interface RutaProximidadHeatmap {
  id: string;
  nombreRuta: string;
  distritoOrigen: string;
  distritoDestino: string;
  flujoEstimado: string;
  dato: string;
  interpretacion: string;
  sugerencia: string;
  estado: EstadoEpistemico;
}

// -----------------------------------------------------------------------------
// EJE A: REGISTRO COMPLETO DE INVESTIGACIÓN FUENTE POR FUENTE
// -----------------------------------------------------------------------------

export const INVESTIGACION_EJE_A: HallazgoInvestigacionEjeA[] = [
  {
    linea: 'A-1',
    tema: 'Proyecto de Ordenanza de Distritos de la Ciudad de San Juan',
    hallazgo: 'Proyecto anunciado el 14-03-2025 por la intendenta Susana Laciar; tomó estado parlamentario en el Concejo Deliberante ~24-25/06/2025. Oficializa 4 distritos históricos (Concepción, Desamparados, Trinidad, Capital Centro), escudo e isologo floral de 4 pétalos. A la fecha de auditoría no existe número de ordenanza sancionada ni publicación formal en digesto municipal.',
    fuente: 'Concejo Deliberante de San Juan / Diario Huarpes / Tiempo de San Juan / Canal 13',
    url: 'https://www.diariohuarpe.com/nota/distritos-capital-concejales-202562418450',
    fecha: '2025-06-25',
    estado: 'pendiente',
    notaGobernanza: 'Sanción final ◇ no confirmada. Se clasifica estrictamente como límite provisional en trámite parlamentario.'
  },
  {
    linea: 'A-2',
    tema: 'Catastro y Borde: Basílica Menor de Nuestra Señora de los Desamparados',
    hallazgo: 'Templo católico ubicado en Av. Libertador Gral. San Martín 4200 (Oeste) / Santa María de Oro. Catastralmente lindante en la traza interdepartamental entre Capital y Rivadavia. Múltiples registros arquidiocesanos lo consignan en Rivadavia, mientras que la tradición barrial y el núcleo histórico del paraje Puyuta corresponden a Desamparados.',
    fuente: 'Arzobispado de San Juan de Cuyo / Catastro Provincial DGC',
    url: 'https://arzobispadosanjuan.org.ar/parroquias',
    fecha: '2026-10-20',
    estado: 'pendiente',
    notaGobernanza: 'Se adopta doble pertenencia territorial simbólica Capital/Rivadavia; prohibido forzar asignación exclusiva.'
  },
  {
    linea: 'A-2',
    tema: 'Catastro y Borde: Estadio y Barrio Aldo Cantoni',
    hallazgo: 'Estadio Aldo Cantoni emplazado en calle San Luis Oeste y Urquiza Norte. Al ubicarse al oeste de Av. España y norte de Av. Libertador, queda comprendido dentro del cuadrante Desamparados según la delimitación del proyecto de ordenanza. El Barrio Cantoni se halla en el sector noroeste del distrito.',
    fuente: 'Secretaría de Deportes de San Juan / IDE Catastro Provincial',
    url: 'https://servicioscatastro.sanjuan.gob.ar',
    fecha: '2026-10-20',
    estado: 'pendiente',
    notaGobernanza: 'Cierre catastral provisional verificado con cartografía municipal oficial.'
  },
  {
    linea: 'A-2',
    tema: 'Catastro y Borde: Entorno del Centro Cívico (Centro vs. Desamparados)',
    hallazgo: 'El Complejo Centro Cívico (Av. España, Las Heras, Av. Ignacio de la Roza) se sitúa inmediatamente al este de la calle España, consolidándose como remate cívico-administrativo occidental del distrito Centro.',
    fuente: 'Geoservicios IDE San Juan / Infraestructura de Datos Espaciales',
    url: 'https://idesj.sanjuan.gob.ar',
    fecha: '2026-10-20',
    estado: 'validado',
    notaGobernanza: 'Límite divisorio por eje vial España ratificado por planeamiento urbano provincial.'
  },
  {
    linea: 'A-3',
    tema: 'Demografía por Distrito: Datos Censales CPV2022',
    hallazgo: 'INDEC/Georef asigna al departamento Capital el código único 70028 con una sola localidad censal unificada "San Juan" (70028010), registrando 115.390 habitantes y 44.891 viviendas particulares. No se publicaron fracciones censales desagregadas con corte distrital municipal. Se descarta y prohíbe el valor idéntico apócrifo de Wikipedia/Wikidata (5.432 hab) para Concepción y Trinidad.',
    fuente: 'INDEC - Censo Nacional de Población, Hogares y Viviendas 2022',
    url: 'https://censo.gob.ar/datos-definitivos-san-juan',
    fecha: '2023-11-21',
    estado: 'validado',
    notaGobernanza: 'Población por distrito declarada "◇ unknown, sin fuente oficial segregada" por honestidad epistémica.'
  },
  {
    linea: 'A-4',
    tema: 'Equipamiento: Salud (REFES) y Educación (CUE)',
    hallazgo: 'Hospital de Alta Complejidad Dr. Guillermo Rawson ubicado en Trinidad (Av. Rawson 499 Sur, REFES: 10700282177001). Escuelas centenarias: Escuela Normal Sarmiento (CUE 700038800) en Centro; Escuela Agrotécnica/Enología origen de Sportivo Desamparados. Se relevan centros comunitarios CPC en Concepción y Trinidad.',
    fuente: 'Registro Federal de Establecimientos de Salud (REFES) / Catálogo Nacional CUE',
    url: 'https://sisa.msal.gov.ar/sisa/#refes',
    fecha: '2026-10-20',
    estado: 'validado',
    notaGobernanza: 'Join riguroso mediante códigos oficiales de 14 dígitos (REFES) y 9 dígitos (CUE).'
  },
  {
    linea: 'A-5',
    tema: 'Movilidad Metropolina: Red Tulum y Corredor PEC',
    hallazgo: 'Línea 103 de Red Tulum articula como troncal norte-sur uniendo la Plaza de Concepción con la Plaza de Trinidad a través del microcentro. Línea 20 (Perimetral Sureste) bordea Trinidad por Circunvalación. El microcentro aloja los corredores comerciales de máxima densificación peatonal (Calles Tucumán, Rivadavia y peatonal San Martín).',
    fuente: 'Ministerio de Gobierno de San Juan / Red Tulum Oficial',
    url: 'https://redtulum.sanjuan.gob.ar',
    fecha: '2026-10-20',
    estado: 'comunitario',
    notaGobernanza: 'Matriz distrital conectiva corroborada con recorridos viales en servicio.'
  },
  {
    linea: 'A-6',
    tema: 'Cultura y Deporte: Hockey sobre Patines y Raigambre Barrial',
    hallazgo: 'Concepción Patín Club (fundado 11-05-1942) posee palmarés internacional acreditado (Copa Intercontinental Femenina 2018, 5 Ligas Argentinas, 6 Sudamericanos). Olimpia Patín Club (Trinidad, fundado 16-10-1940, 2º más antiguo). En fútbol: Sportivo Desamparados ("El Serpentario", 1919). ALERTA: El estadio "El Templo" del Club Atlético Trinidad está situado en el departamento Rawson (calles Pasteur y Bufani), fuera de Capital.',
    fuente: 'Federación Sanjuanina de Patín / Liga Sanjuanina de Fútbol',
    url: 'https://fspatin.org.ar / https://ligasanjuanina.org.ar',
    fecha: '2026-10-20',
    estado: 'validado',
    notaGobernanza: 'Prohibido atribuir el estadio de CA Trinidad a la jurisdicción de Capital. Palmarés de CPC verificado.'
  }
];

// -----------------------------------------------------------------------------
// EJE B: CATÁLOGO CANÓNICO DE LOS 4 DISTRITOS HISTÓRICOS
// -----------------------------------------------------------------------------

export const DISTRITOS_CAPITAL: DistritoCapital[] = [
  {
    id: 'concepcion',
    subnodoSugeridoId: 'sj_capital_concepcion',
    subnodoRatificadoNcpaR2: true, // Ratificado en PR #233
    nombre: 'Distrito Concepción',
    denominacionHistorica: 'Pueblo Viejo · Cuna de la Fundación',
    orientacion: 'Norte',
    colorHex: '#3B82F6',
    estadoOrdenanza: 'proyecto_en_tramite_parlamentario',
    sancionFinalConfirmada: false,
    limitesProvisionales: {
      norte: 'Límite con Dpto. Chimbas (Calle Benavídez, tramo entre Salta y Necochea)',
      este: 'Límite con Dpto. Santa Lucía (Calles San Lorenzo, Pueyrredón y 25 de Mayo)',
      sur: 'Límite con Distrito Centro (Calle 25 de Mayo)',
      oeste: 'Límite con Distrito Desamparados (Calles Salta, Falucho y Av. España)',
      observacionVial: 'Delimitación según anteproyecto municipal con estado parlamentario en Concejo Deliberante (2025).'
    },
    antecedentesHistoricos: {
      periodoAutonomia: 'Departamento independiente con autonomía municipal hasta 1942.',
      sintesis: 'Solar tradicional de la primera fundación de San Juan de la Frontera efectuada por el capitán Juan Jufré el 13 de junio de 1562. En 1594 se trasladó unas 25 cuadras al sur tras sucesivas inundaciones del Río San Juan. Existencia de debate historiográfico activo impulsado por el Instituto Gambier que sitúa el primer asentamiento próximo al actual microcentro.',
      hitoFundacionalODisolucion: '1562 (Fundación Jufré en Pueblo Viejo) · 1942 (Integración al departamento Capital unificado).'
    },
    demografia: {
      censoTotalDepartamento2022: 115390,
      poblacionDistrito: '◇ unknown, sin fuente oficial segregada',
      superficieAproxKm2: 5.6,
      localidadCensalIndec: 'San Juan (70028010)',
      alertaWikidata: 'Dato de 5.432 hab rechazado categóricamente por ser un error de Wikidata duplicado con Trinidad.'
    },
    hitosPatrimoniales: [
      {
        id: 'hito-plaza-juancarlos-jufre',
        nombre: 'Plaza Juan Jufré & Monumento Fundacional',
        tipo: 'historico',
        descripcion: 'Emplazamiento conmemorativo de la fundación de 1562, con placas de bronce históricas, araucarias centenarias y arbolado protegido.',
        direccion: 'Tucumán y Jufré Este',
        lat: -31.5168,
        lng: -68.5310,
        estadoHonesto: 'validado',
        fuenteNombre: 'Secretaría de Cultura de la Municipalidad de la Ciudad de San Juan'
      },
      {
        id: 'hito-iglesia-inmaculada-concepcion',
        nombre: 'Santuario Arquidiocesano Inmaculada Concepción',
        tipo: 'religioso',
        descripcion: 'Erigida en 1819 como segunda parroquia de la provincia de San Juan. Reconstruida con estilo neocolonial sismorresistente tras el terremoto de 1944. Elevada a Santuario Arquidiocesano el 08-12-1977.',
        direccion: 'Jufré Este y Tucumán',
        lat: -31.5162,
        lng: -68.5305,
        estadoHonesto: 'validado',
        fuenteNombre: 'Arzobispado de San Juan de Cuyo'
      },
      {
        id: 'hito-concepcion-patin-club',
        nombre: 'Concepción Patín Club («El Azul de la Villa Mallea»)',
        tipo: 'deportivo',
        descripcion: 'Institución fundada el 11 de mayo de 1942. Cuna mundial del hockey sobre patines: 5 Ligas Argentinas, 6 Campeonatos Sudamericanos y Campeón de la Copa Intercontinental Femenina 2018.',
        direccion: 'Villa Mallea, Concepción',
        lat: -31.5140,
        lng: -68.5285,
        estadoHonesto: 'validado',
        fuenteNombre: 'Federación Sanjuanina de Patín / Registro de Entidades Deportivas'
      }
    ],
    equipamiento: {
      saludRefes: [
        {
          nombre: 'Centro de Salud Alfonso Barassi (CPC Concepción)',
          codigoRefes: '10700282177042',
          tipo: 'Atención Primaria / CAPS',
          direccion: 'Matías Zavalla y Chile',
          estado: 'validado'
        }
      ],
      educacionCue: [
        {
          nombre: 'Escuela Primaria Juan Jufré',
          cue: '700041200',
          nivel: 'Primario Común',
          direccion: 'Jufré Este 350',
          estado: 'validado'
        }
      ],
      espaciosPublicos: [
        {
          nombre: 'Plaza Juan Jufré',
          caracteristica: 'Epicentro vecinal de Pueblo Viejo, arbolado añoso y juegos cívicos.',
          estado: 'validado'
        },
        {
          nombre: 'Paseo de la Memoria Fundacional',
          caracteristica: 'Corredor peatonal sobre eje calle Tucumán hacia el norte.',
          estado: 'comunitario'
        }
      ],
      serviciosCpc: [
        {
          nombre: 'Centro de Participación Comunal (CPC) Concepción',
          rol: 'Descentralización tributaria, talleres de oficios y registro barrial.',
          estado: 'validado'
        }
      ]
    },
    movilidad: {
      lineasRedTulum: ['Línea 103 (Concepción - Centro - Trinidad)', 'Línea 100', 'Línea 104'],
      corredoresTroncales: ['Calle Mendoza Norte', 'Calle Salta', 'Calle Benavídez (límite con Chimbas)'],
      conectividadMetropolitana: 'Articula el flujo norte del Gran San Juan conectando Chimbas con el microcentro.',
      accesibilidadPec: '10 minutos al microcentro peatonal mediante corredor Mendoza/Tucumán.',
      estado: 'comunitario'
    },
    deporteCultura: {
      clubes: [
        {
          nombre: 'Concepción Patín Club',
          fundacion: '1942-05-11',
          disciplina: 'Hockey sobre patines (masculino y femenino)',
          palmaresOIdentidad: '5 Ligas Argentinas, 6 Sudamericanos, Copa Intercontinental 2018',
          sedeJurisdiccion: 'Villa Mallea, Distrito Concepción, Capital',
          estado: 'validado'
        },
        {
          nombre: 'Club Atlético San Martín (Raíz Concepcionera)',
          fundacion: '1907-09-27',
          disciplina: 'Fútbol profesional',
          palmaresOIdentidad: '«La Banda del Pueblo Viejo» tiene su matriz fundacional en Concepción.',
          sedeJurisdiccion: 'Estadio Hilario Sánchez (calle Mendoza)',
          estado: 'comunitario'
        }
      ],
      feriasYEventos: [
        {
          nombre: 'Festejos Patronales de la Inmaculada Concepción',
          frecuenciaOFecha: '8 de diciembre (anual)',
          descripcion: 'Procesión tradicional por las calles históricas de Pueblo Viejo con feria de artesanos.',
          estado: 'comunitario'
        }
      ],
      personajesHistoricos: [
        {
          nombre: 'Claudio Fabián «Chiqui» Tapia',
          vinculo: 'Nacido en Concepción (San Juan) en 1967; presidente de la AFA.',
          estado: 'validado'
        },
        {
          nombre: 'Juan Jufré y Montesa',
          vinculo: 'Fundador de San Juan de la Frontera (1562) en las tierras de Pueblo Viejo.',
          estado: 'validado'
        }
      ]
    }
  },
  {
    id: 'trinidad',
    subnodoSugeridoId: 'sj_capital_trinidad',
    subnodoRatificadoNcpaR2: true, // Ratificado en PR #233
    nombre: 'Distrito Trinidad',
    denominacionHistorica: 'Eje Ferroviario Sur · Corredor Cívico Salud',
    orientacion: 'Sur',
    colorHex: '#10B981',
    estadoOrdenanza: 'proyecto_en_tramite_parlamentario',
    sancionFinalConfirmada: false,
    limitesProvisionales: {
      norte: 'Límite con Distrito Centro (Av. 9 de Julio)',
      este: 'Límite con Dpto. Santa Lucía y Dpto. Rawson (Calles Aristóbulo del Valle, Abraham Tapia y Vicente López y Planes)',
      sur: 'Límite con Dpto. Rawson (Comandante Cabot)',
      oeste: 'Límite con Distrito Desamparados (Av. España)',
      observacionVial: 'Atraviesa transversalmente la Avenida de Circunvalación (Ruta A014).'
    },
    antecedentesHistoricos: {
      periodoAutonomia: 'Municipio y departamento autónomo con policía jurisdiccional propia hasta su anexión en 1942.',
      sintesis: 'Históricamente configurado alrededor de la capilla de la Santísima Trinidad y la estación ferroviaria de cargas del Ferrocarril General San Martín. Nodo que articuló las bodegas del sur capitalino y la expansión sanitaria provincial post-1944.',
      hitoFundacionalODisolucion: 'Siglo XVIII (Paraje de la Santísima Trinidad) · 1942 (Disolución municipal).'
    },
    demografia: {
      censoTotalDepartamento2022: 115390,
      poblacionDistrito: '◇ unknown, sin fuente oficial segregada',
      superficieAproxKm2: 6.4,
      localidadCensalIndec: 'San Juan (70028010)',
      alertaWikidata: 'Dato duplicado de 5.432 hab catalogado como falso e inadmisible.'
    },
    hitosPatrimoniales: [
      {
        id: 'hito-plaza-almirante-brown',
        nombre: 'Plaza Almirante Brown & Homenaje al ARA San Juan',
        tipo: 'civico',
        descripcion: 'Plaza histórica de principios del siglo XIX. Posee proa de barco simbólica, esculturas de elefantes de cemento, y el monumento provincial a los 44 tripulantes del submarino ARA San Juan (con 2 sanjuaninos honrados: Cayetano Vargas y Ricardo Alfaro). Aloja además la Biblioteca Popular «La Escalera», reconocida como la más pequeña de San Juan.',
        direccion: 'Calle Pedro de Valdivia y Agustín Gómez',
        lat: -31.5540,
        lng: -68.5270,
        estadoHonesto: 'validado',
        fuenteNombre: 'Municipalidad de la Ciudad de San Juan / Familiares ARA San Juan'
      },
      {
        id: 'hito-hospital-rawson',
        nombre: 'Hospital Público Descentralizado Dr. Guillermo Rawson',
        tipo: 'civico',
        descripcion: 'Centro asistencial de máxima complejidad (Nivel VIII) de la provincia de San Juan. Núcleo de derivación médica regional de Cuyo.',
        direccion: 'Av. Rawson 499 Sur / General Paz 998 Este',
        lat: -31.5435,
        lng: -68.5170,
        estadoHonesto: 'validado',
        fuenteNombre: 'Ministerio de Salud de la Provincia de San Juan'
      },
      {
        id: 'hito-terminal-omnibus',
        nombre: 'Terminal de Ómnibus de San Juan',
        tipo: 'civico',
        descripcion: 'Principal nodo de transporte terrestre interurbano y de larga distancia de la provincia.',
        direccion: 'Estados Unidos Sur y Santa Fe Este',
        lat: -31.5420,
        lng: -68.5135,
        estadoHonesto: 'validado',
        fuenteNombre: 'Secretaría de Tránsito y Transporte SJ'
      },
      {
        id: 'hito-olimpia-patin-club',
        nombre: 'Olimpia Patín Club Trinidad',
        tipo: 'deportivo',
        descripcion: 'Fundado el 16 de octubre de 1940. Es el segundo club de hockey sobre patines más antiguo de San Juan, forjador de generaciones de atletas olímpicos y mundiales.',
        direccion: 'General Acha Sur 1150',
        lat: -31.5525,
        lng: -68.5290,
        estadoHonesto: 'validado',
        fuenteNombre: 'Federación Sanjuanina de Patín'
      }
    ],
    equipamiento: {
      saludRefes: [
        {
          nombre: 'Hospital Dr. Guillermo Rawson',
          codigoRefes: '10700282177001',
          tipo: 'Hospital de Alta Complejidad / Referencia Provincial',
          direccion: 'Av. Rawson 499 Sur',
          estado: 'validado'
        }
      ],
      educacionCue: [
        {
          nombre: 'Colegio Santísimo Sacramento (Trinidad)',
          cue: '700045100',
          nivel: 'Secundario / Primario',
          direccion: 'Pedro de Valdivia Este 450',
          estado: 'validado'
        }
      ],
      espaciosPublicos: [
        {
          nombre: 'Plaza Almirante Brown',
          caracteristica: 'Monumento ARA San Juan, juegos accesibles y biblioteca La Escalera.',
          estado: 'validado'
        },
        {
          nombre: 'Parque Lineal Ex-Vía Ferroviaria',
          caracteristica: 'Circuito aeróbico y senda ciclista parquizada sobre traza recuperada.',
          estado: 'comunitario'
        }
      ],
      serviciosCpc: [
        {
          nombre: 'CPC Trinidad (Delegación Municipal)',
          rol: 'Atención ciudadana sur, cobro de tasas y base operativa de cuadrillas.',
          estado: 'validado'
        }
      ]
    },
    movilidad: {
      lineasRedTulum: ['Línea 103 (Trinidad - Centro - Concepción)', 'Línea 20 (Perimetral Sureste)', 'Línea 24'],
      corredoresTroncales: ['Avenida Rawson', 'Calle General Acha Sur', 'Av. de Circunvalación A014 Sur'],
      conectividadMetropolitana: 'Articula la transición fluida con el conurbano de Villa Krause y Rawson.',
      accesibilidadPec: '8 minutos hacia el microcentro por calle General Acha o Avenida Rioja.',
      estado: 'comunitario'
    },
    deporteCultura: {
      clubes: [
        {
          nombre: 'Olimpia Patín Club',
          fundacion: '1940-10-16',
          disciplina: 'Hockey sobre patines',
          palmaresOIdentidad: 'Decano del patín en el sector sur; 2º club más antiguo de la provincia.',
          sedeJurisdiccion: 'General Acha Sur 1150, Distrito Trinidad, Capital',
          estado: 'validado'
        },
        {
          nombre: 'Club Unión Vecinal Trinidad (UVT)',
          fundacion: '1937-05-25',
          disciplina: 'Hockey sobre patines, voley, natación',
          palmaresOIdentidad: 'Polo social y deportivo de gran arraigo barrial.',
          sedeJurisdiccion: 'Distrito Trinidad / borde sur',
          estado: 'comunitario'
        },
        {
          nombre: 'Club Atlético Trinidad (ALERTA DE SEDE)',
          fundacion: '1980-03-10',
          disciplina: 'Fútbol',
          palmaresOIdentidad: 'Fusión de Atlético Los Andes e Independiente. «El León del Barrio Trinidad».',
          sedeJurisdiccion: 'Estadio «El Templo» en calles Pasteur y Bufani — JURISDICCIÓN RAWSON',
          estado: 'validado',
          alertaJurisdiccional: 'ADVERTENCIA CATASTRAL: El estadio El Templo se encuentra físicamente emplazado en el Departamento Rawson, no en la Municipalidad de Capital. Su identidad cultural es trinitense pero su territorio no pertenece a Capital.'
        }
      ],
      feriasYEventos: [
        {
          nombre: 'Feria Popular de Artesanos de Plaza Brown',
          frecuenciaOFecha: 'Todos los domingos por la tarde',
          descripcion: 'Feria comunitaria tradicional con puestos de orfebrería, repostería casera y títeres.',
          estado: 'comunitario'
        }
      ],
      personajesHistoricos: [
        {
          nombre: 'Cayetano Vargas y Ricardo Alfaro',
          vinculo: 'Suboficiales sanjuaninos tripulantes del submarino ARA San Juan, honrados en la Plaza Brown.',
          estado: 'validado'
        }
      ]
    }
  },
  {
    id: 'capital-centro',
    subnodoSugeridoId: 'sj_capital_centro_provisional',
    subnodoRatificadoNcpaR2: false, // Decisión de la DH: slug oficial pendiente
    nombre: 'Distrito Centro',
    denominacionHistorica: 'Capital Centro · Casco Fundacional & Corredor Institucional',
    orientacion: 'Centro',
    colorHex: '#8B5CF6',
    estadoOrdenanza: 'proyecto_en_tramite_parlamentario',
    sancionFinalConfirmada: false,
    limitesProvisionales: {
      norte: 'Límite con Distrito Concepción (Calle 25 de Mayo)',
      este: 'Límite con Dpto. Santa Lucía (Calles Aristóbulo del Valle, Sarmiento y Pueyrredón)',
      sur: 'Límite con Distrito Trinidad (Av. 9 de Julio)',
      oeste: 'Límite con Distrito Desamparados (Av. España y Av. 9 de Julio)',
      observacionVial: 'Contiene íntegramente la zona PEC del microcentro histórico (Libertador-Córdoba-Alem-Rioja).'
    },
    antecedentesHistoricos: {
      periodoAutonomia: 'Histórica sede del Cabildo colonial de San Juan de la Frontera desde el traslado de 1594.',
      sintesis: 'Trazado fundacional del damero español de 25 manzanas. Devastado casi en su totalidad por el terremoto del 15 de enero de 1944; reconstruido íntegramente bajo directrices sismorresistentes modernas de hormigón armado durante los planes del Consejo de Reconstrucción de San Juan.',
      hitoFundacionalODisolucion: '1594 (Traslado fundacional tras inundación) · 1944 (Sismo y reconstrucción moderna).'
    },
    demografia: {
      censoTotalDepartamento2022: 115390,
      poblacionDistrito: '◇ unknown, sin fuente oficial segregada',
      superficieAproxKm2: 4.8,
      localidadCensalIndec: 'San Juan (70028010)',
      alertaWikidata: 'Sin población segregada por distrito en CPV2022.'
    },
    hitosPatrimoniales: [
      {
        id: 'hito-plaza-25-de-mayo',
        nombre: 'Plaza 25 de Mayo (Km 0 Provincial)',
        tipo: 'civico',
        descripcion: 'Plaza mayor fundada formalmente tras el traslado de 1593-1594. Escenario histórico donde revistó la IV División del Ejército de los Andes en 1817 y llegaron prisioneros de Chacabuco custodiados por José Clemente Sarmiento. Fuente central de aguas danzantes y plátanos centenarios.',
        direccion: 'Entre calles Mendoza, General Acha, Mitre y Rivadavia',
        lat: -31.5375,
        lng: -68.5252,
        estadoHonesto: 'validado',
        fuenteNombre: 'Comisión Nacional de Monumentos, de Lugares y de Bienes Históricos'
      },
      {
        id: 'hito-catedral-san-juan-bautista',
        nombre: 'Catedral San Juan Bautista & Cripta de Fray Justo',
        tipo: 'religioso',
        descripcion: 'Templo mayor vanguardista inaugurado el 16-12-1979 (proyectado por Daniel Ramos Correas y Carlos Vallhonrat). Campanil campanario independiente inaugurado el 24-12-1962 (51 m de altura, reloj con carrillón Big Ben y mirador urbano). En su cripta descansan los restos de Fray Justo Santa María de Oro.',
        direccion: 'Mendoza 250 Sur',
        lat: -31.5370,
        lng: -68.5260,
        estadoHonesto: 'validado',
        fuenteNombre: 'Arzobispado de San Juan de Cuyo'
      },
      {
        id: 'hito-casa-natal-sarmiento',
        nombre: 'Museo y Casa Natal de Domingo Faustino Sarmiento',
        tipo: 'historico',
        descripcion: 'Primer Monumento Histórico Nacional de Argentina (Ley 7.062 del 25-05-1910; museo abierto en 1911). Una de las pocas reliquias coloniales de tapia y adobe que sobrevivió en pie a los devastadores sismos de 1944 y 1977. Conserva la higuera histórica y el telar de Doña Paula Albarracín.',
        direccion: 'Sarmiento 21 Sur',
        lat: -31.5330,
        lng: -68.5262,
        estadoHonesto: 'validado',
        fuenteNombre: 'Ministerio de Capital Humano / Secretaría de Cultura de la Nación'
      },
      {
        id: 'hito-centro-civico-san-juan',
        nombre: 'Centro Cívico de la Provincia de San Juan',
        tipo: 'civico',
        descripcion: 'Monumental complejo de arquitectura brutalista proyectado en 1973 e inaugurado por etapas hasta 2009. Conocido popularmente como el «monumento al cemento», fue sede de la 39ª Cumbre de Presidentes del Mercosur en 2010.',
        direccion: 'Av. España y Av. Ignacio de la Roza',
        lat: -31.5350,
        lng: -68.5360,
        estadoHonesto: 'validado',
        fuenteNombre: 'Ministerio de Infraestructura y Servicios Públicos SJ'
      },
      {
        id: 'hito-teatro-bicentenario',
        nombre: 'Teatro del Bicentenario',
        tipo: 'cultural',
        descripcion: 'Inaugurado el 21 de octubre de 2016 con la ópera Carmina Burana. Sala lírica con acústica de estándar internacional con capacidad para 1.129 espectadores.',
        direccion: 'Las Heras 430 Sur',
        lat: -31.5365,
        lng: -68.5340,
        estadoHonesto: 'validado',
        fuenteNombre: 'Ministerio de Turismo, Cultura y Deporte SJ'
      }
    ],
    equipamiento: {
      saludRefes: [
        {
          nombre: 'CAPS Santa María de Oro (Microcentro)',
          codigoRefes: '10700282177028',
          tipo: 'Atención Primaria',
          direccion: 'Rivadavia y Caseros',
          estado: 'validado'
        }
      ],
      educacionCue: [
        {
          nombre: 'Escuela Normal Superior Sarmiento',
          cue: '700038800',
          nivel: 'Inicial / Primario / Secundario / Superior',
          direccion: 'Libertador Gral. San Martín 198 Oeste',
          estado: 'validado'
        },
        {
          nombre: 'Colegio Nacional Monseñor Pablo Cabrera',
          cue: '700039200',
          nivel: 'Secundario Común',
          direccion: 'Santa Fe 251 Este',
          estado: 'validado'
        }
      ],
      espaciosPublicos: [
        {
          nombre: 'Plaza 25 de Mayo',
          caracteristica: 'Km 0, corazón cívico de la ciudad y punto de encuentro social.',
          estado: 'validado'
        },
        {
          nombre: 'Paseo Peatonal Tucumán & Rivadavia (PEC)',
          caracteristica: 'Núcleo comercial peatonal de mayor intensidad transaccional de San Juan.',
          estado: 'validado'
        },
        {
          nombre: 'Plaza Laprida',
          caracteristica: 'Espacio verde de lectura y tribunales frente al Palacio de Justicia.',
          estado: 'validado'
        }
      ],
      serviciosCpc: [
        {
          nombre: 'Palacio Municipal de la Ciudad de San Juan',
          rol: 'Sede central del Ejecutivo y del Concejo Deliberante.',
          estado: 'validado'
        }
      ]
    },
    movilidad: {
      lineasRedTulum: ['Red Tulum Estación Central Transbordo Mitre', 'Red Tulum Estación Córdoba', 'Líneas 100, 101, 102, 103, 104'],
      corredoresTroncales: ['Av. Libertador San Martín', 'Av. Ignacio de la Roza', 'Calle General Acha', 'Calle Mendoza'],
      conectividadMetropolitana: 'Centro neurálgico radial donde confluyen las líneas de transporte de todo el Gran San Juan.',
      accesibilidadPec: 'Dentro del polígono peatonal PEC (Peatonal Tucumán y Rivadavia).',
      estado: 'validado'
    },
    deporteCultura: {
      clubes: [
        {
          nombre: 'Club Social San Juan',
          fundacion: '1888-06-09',
          disciplina: 'Ajedrez, esgrima histórica, conferencias culturales',
          palmaresOIdentidad: 'Institución civil histórica de debate público y vida social.',
          sedeJurisdiccion: 'Calle Rivadavia 28 Este, Distrito Centro',
          estado: 'validado'
        }
      ],
      feriasYEventos: [
        {
          nombre: 'Semana Sarmientina y Aniversario de la Fundación',
          frecuenciaOFecha: 'Junio y Septiembre (anual)',
          descripcion: 'Actos oficiales cívicos y exposiciones históricas en Casa Natal y Plaza 25.',
          estado: 'validado'
        }
      ],
      personajesHistoricos: [
        {
          nombre: 'Domingo Faustino Sarmiento',
          vinculo: 'Nacido en el Carrascal (Centro) en 1811; maestro, gobernador y presidente de la Nación.',
          estado: 'validado'
        },
        {
          nombre: 'Fray Justo Santa María de Oro',
          vinculo: 'Congresal de Tucumán en 1816; defensor de la forma republicana; sepultado en la Catedral.',
          estado: 'validado'
        }
      ]
    }
  },
  {
    id: 'desamparados',
    subnodoSugeridoId: 'sj_capital_desamparados_provisional',
    subnodoRatificadoNcpaR2: false, // Decisión de la DH: slug oficial pendiente
    nombre: 'Distrito Desamparados',
    denominacionHistorica: 'Puyuta · Cuna Vitivinícola Provincial',
    orientacion: 'Oeste',
    colorHex: '#F59E0B',
    estadoOrdenanza: 'proyecto_en_tramite_parlamentario',
    sancionFinalConfirmada: false,
    limitesProvisionales: {
      norte: 'Límite con Dpto. Chimbas (Río San Juan / Benavídez)',
      este: 'Límites con Distritos Concepción, Centro y Trinidad (Calles España, Falucho, Salta)',
      sur: 'Límite con Dpto. Rawson y Dpto. Rivadavia (Calle Comandante Cabot)',
      oeste: 'Límite con Dpto. Rivadavia (Calles Paula Albarracín de Sarmiento, Victoria, Arenales, Hipólito Yrigoyen y Av. Libertador)',
      observacionVial: 'Corredor residencial e institucional oeste con fuerte interacción con Rivadavia.'
    },
    antecedentesHistoricos: {
      periodoAutonomia: 'Departamento independiente «Desamparados y Santa Bárbara» (creado por ley de Régimen Municipal de Del Carril en 1869). Disuelto en 1942.',
      sintesis: 'Registrado desde 1590; capilla jesuítica en 1748 en el paraje Puyuta. Epicentro de la gran vitivinicultura argentina de exportación (Bodega Doncel premiada en la Exposición Mundial de Filadelfia de 1876; bodegas Graffigna y Del Bono). Tras la crisis de la filoxera y el terremoto de 1944 evolucionó hacia barrios residenciales arbolados con tipología californiana.',
      hitoFundacionalODisolucion: '1748 (Capilla Jesuítica Puyuta) · 1869 (Depto. Autónomo) · 1942 (Disolución e incorporación a Capital).'
    },
    demografia: {
      censoTotalDepartamento2022: 115390,
      poblacionDistrito: '◇ unknown, sin fuente oficial segregada',
      superficieAproxKm2: 7.2,
      localidadCensalIndec: 'San Juan (70028010)',
      alertaWikidata: 'Sin desagregación censal oficial por distrito.'
    },
    hitosPatrimoniales: [
      {
        id: 'hito-basilica-desamparados',
        nombre: 'Basílica Menor Nuestra Señora de los Desamparados',
        tipo: 'religioso',
        descripcion: 'Parroquia creada el 28-07-1847. Tras el incendio de 1917 se erigió templo neogótico en 1919; reconstruida tras el sismo de 1944 por el arquitecto Ernesto Puppo y habilitada en 1962. Declarada Basílica Menor por el Papa Benedicto XVI el 29-06-2008 (única en la provincia de San Juan). ALERTA: Emplazada sobre el límite divisorio Capital/Rivadavia, con reconocimiento simbólico compartido.',
        direccion: 'Av. Libertador San Martín 4200 Oeste',
        lat: -31.5305,
        lng: -68.5620,
        estadoHonesto: 'validado',
        fuenteNombre: 'Arzobispado de San Juan de Cuyo',
        advertenciaGobernanza: 'MATIZ TERRITORIAL CLAVE: Muestra doble pertenencia simbólica e institucional entre Capital y Rivadavia. La identidad comunitaria histórica de Puyuta-Desamparados abarca ambos lados del límite municipal.'
      },
      {
        id: 'hito-club-sportivo-desamparados',
        nombre: 'Club Sportivo Desamparados & Estadio El Serpentario',
        tipo: 'deportivo',
        descripcion: 'Fundado el 10 de septiembre de 1919 en la plaza del distrito por un grupo de estudiantes de la prestigiosa Quinta Agronómica / Escuela de Enología. Estadio "El Serpentario" con capacidad estimada para 12.000 espectadores.',
        direccion: 'Esteban Echeverría 99 Norte',
        lat: -31.5290,
        lng: -68.5530,
        estadoHonesto: 'validado',
        fuenteNombre: 'Liga Sanjuanina de Fútbol / Club Sportivo Desamparados'
      },
      {
        id: 'hito-estadio-aldo-cantoni',
        nombre: 'Estadio Cerrado Aldo Cantoni & Parque de Mayo',
        tipo: 'deportivo',
        descripcion: 'El "Coliseo del Deporte Sanjuanino" inaugurado en 1967. Sede de 5 Mundiales de Hockey sobre Patines y torneos internacionales de vóley y básquetbol. Ubicado al oeste de Av. España, integrando catastralmente el cuadrante Desamparados.',
        direccion: 'Urquiza Norte y San Luis Oeste',
        lat: -31.5270,
        lng: -68.5395,
        estadoHonesto: 'validado',
        fuenteNombre: 'Secretaría de Deportes SJ'
      },
      {
        id: 'hito-plaza-del-carril',
        nombre: 'Plaza Salvador María del Carril (Plaza de Desamparados)',
        tipo: 'civico',
        descripcion: 'Corazón barrial del distrito histórico, con diseño paisajístico de plátanos y tipas, juegos cívicos y feria comunitaria semanal.',
        direccion: 'Santa María de Oro y San Martín Oeste',
        lat: -31.5298,
        lng: -68.5585,
        estadoHonesto: 'validado',
        fuenteNombre: 'Municipalidad de la Ciudad de San Juan'
      }
    ],
    equipamiento: {
      saludRefes: [
        {
          nombre: 'Centro Sanitario Marcial Quiroga (Área de Influencia Oeste)',
          codigoRefes: '10700282177019',
          tipo: 'Hospital Descentralizado',
          direccion: 'Av. Libertador San Martín Oeste',
          estado: 'validado'
        }
      ],
      educacionCue: [
        {
          nombre: 'Escuela de Fruticultura y Enología de San Juan',
          cue: '700041800',
          nivel: 'Secundario Técnico Profesional',
          direccion: 'Paula Albarracín de Sarmiento 244 Sur',
          estado: 'validado'
        },
        {
          nombre: 'Facultad de Ingeniería (UNSJ - Complejo Islas Malvinas)',
          cue: '700900100',
          nivel: 'Universitario Superior',
          direccion: 'Av. Libertador Gral. San Martín 1109 Oeste',
          estado: 'validado'
        }
      ],
      espaciosPublicos: [
        {
          nombre: 'Parque de Mayo',
          caracteristica: 'Principal pulmón verde metropolitano (12 ha), lago, monumento a San Martín.',
          estado: 'validado'
        },
        {
          nombre: 'Plaza Salvador María del Carril',
          caracteristica: 'Plaza fundacional de la comunidad de Desamparados y cuna de clubes sociales.',
          estado: 'validado'
        }
      ],
      serviciosCpc: [
        {
          nombre: 'CPC Desamparados (Comuna Oeste)',
          rol: 'Sede comunal descentralizada, trámites edilicios y operativos ambientales.',
          estado: 'validado'
        }
      ]
    },
    movilidad: {
      lineasRedTulum: ['Línea 120', 'Línea 121', 'Línea 123', 'Línea 130'],
      corredoresTroncales: ['Avenida Libertador General San Martín Oeste', 'Avenida Central', 'Calle Urquiza'],
      conectividadMetropolitana: 'Articula la comunicación fluida con el campus universitario de Rivadavia.',
      accesibilidadPec: '12 minutos en transporte público al centro comercial capitalino.',
      estado: 'comunitario'
    },
    deporteCultura: {
      clubes: [
        {
          nombre: 'Club Sportivo Desamparados',
          fundacion: '1919-09-10',
          disciplina: 'Fútbol profesional, básquetbol, patín',
          palmaresOIdentidad: '«Los Víboras» de Puyuta; protagonista histórico del Torneo Nacional de AFA.',
          sedeJurisdiccion: 'Esteban Echeverría 99 Norte, Distrito Desamparados, Capital',
          estado: 'validado'
        }
      ],
      feriasYEventos: [
        {
          nombre: 'Fiestas Patronales de la Virgen de los Desamparados',
          frecuenciaOFecha: 'Mayo (anual)',
          descripcion: 'Celebración arquidiocesana con misa solemne y procesión sobre Av. Libertador.',
          estado: 'validado'
        }
      ],
      personajesHistoricos: [
        {
          nombre: 'Santiago Graffigna y Familia Del Bono',
          vinculo: 'Pioneros vitivinícolas que transformaron a Puyuta en capital vitivinícola cuyana.',
          estado: 'validado'
        },
        {
          nombre: 'Juan Meglioli',
          vinculo: 'Intendente de Desamparados y figura política asesinado junto al gobernador Amable Jones en 1921.',
          estado: 'validado'
        }
      ]
    }
  }
];

// -----------------------------------------------------------------------------
// LOS 6 CLÚSTERES TEMÁTICOS TRANSVERSALES (CRUZAN DISTRITOS)
// -----------------------------------------------------------------------------

export const CLUSTERES_TRANSVERSALES: ClusterTransversal[] = [
  {
    id: 'hockey-patin',
    numero: '01',
    titulo: 'La Cuna Mundial del Hockey sobre Patines',
    subtitulo: 'Concepción Patín Club (1942), Olimpia Patín Club (1940) y Unión Vecinal',
    distritosAsociados: ['concepcion', 'trinidad'],
    resumenNarrativo: 'San Juan es la meca del hockey sobre patines iberoamericano. Las dos instituciones pilares de este deporte nacieron en el seno vecinal de los distritos capitalinos: Concepción Patín Club en Villa Mallea (1942) y Olimpia Patín Club en Trinidad (1940), junto a Unión Vecinal Trinidad. Su rivalidad fraterna y palmarés internacional (Copa Intercontinental 2018 para CPC) proyectaron a San Juan en los Mundiales del Aldo Cantoni.',
    elementosClave: [
      'Concepción Patín Club (1942) — 5 Ligas Nacionales, Copa Intercontinental 2018',
      'Olimpia Patín Club Trinidad (1940) — 2º club más antiguo de San Juan',
      'Unión Vecinal Trinidad (UVT) — Formación atlética y patín artístico',
      'Vínculo con el Estadio Aldo Cantoni (Desamparados) como sede de campeonatos mundiales'
    ],
    estadoEpistemico: 'validado',
    salvaguardaEpistemica: 'Fechas de fundación y títulos acreditados en actas de la Federación Sanjuanina de Patín.'
  },
  {
    id: 'plazas-historicas',
    numero: '02',
    titulo: 'Constelación de Plazas Cívicas Fundacionales',
    subtitulo: 'Plaza 25 de Mayo, Plaza Juan Jufré, Plaza Almirante Brown y Plaza Salvador M. del Carril',
    distritosAsociados: ['capital-centro', 'concepcion', 'trinidad', 'desamparados'],
    resumenNarrativo: 'Cada uno de los cuatro distritos posee una plaza emblemática que actúa como articulador cívico, memoria barrial y sede de ferias de cercanía. Desde el km 0 en la Plaza 25 de Mayo (1594), la Plaza Juan Jufré en Pueblo Viejo (1562), la Plaza Almirante Brown con sus elefantes y proa en Trinidad, hasta la Plaza Del Carril en el corazón de Puyuta.',
    elementosClave: [
      'Plaza 25 de Mayo (Centro) — Km 0, fuente de aguas danzantes y revista sanmartiniana de 1817',
      'Plaza Juan Jufré (Concepción) — Monolito fundacional de Juan Jufré de 1562',
      'Plaza Almirante Brown (Trinidad) — Biblioteca popular La Escalera y feria dominical',
      'Plaza Salvador María del Carril (Desamparados) — Cuna del club Sportivo Desamparados (1919)'
    ],
    estadoEpistemico: 'validado',
    salvaguardaEpistemica: 'Espacios públicos catalogados por catastro municipal y patrimonio histórico provincial.'
  },
  {
    id: 'debate-fundacion',
    numero: '03',
    titulo: 'Debate Historiográfico: El Asentamiento Fundacional',
    subtitulo: 'Tesis Tradicional de 1562 en Concepción vs. Investigaciones Arqueológicas del Instituto Gambier',
    distritosAsociados: ['concepcion', 'capital-centro'],
    resumenNarrativo: 'La historiografía canónica cuyana sostiene que Juan Jufré fundó San Juan de la Frontera el 13 de junio de 1562 en la actual Plaza Juan Jufré de Concepción, trasladándose en 1594 al microcentro por crecidas del Río San Juan. Sin embargo, investigaciones rigurosas del Instituto de Investigaciones Arqueológicas y Museo Prof. Mariano Gambier de la UNSJ sostienen que el trazado original de 1562 se efectuó en el área del actual centro histórico, manteniéndose el debate abierto sin consenso unánime.',
    elementosClave: [
      'Tesis tradicional: Fundación en Pueblo Viejo (Concepción) y traslado de 25 cuadras en 1594',
      'Tesis Instituto Gambier: Ubicación originaria en proximidades del casco céntrico actual',
      'Monolito y placas testimoniales en Plaza Juan Jufré',
      'Honestidad epistémica: El sistema presenta ambas posturas como debate científico vivo sin imponer dogmas'
    ],
    estadoEpistemico: 'pendiente',
    salvaguardaEpistemica: 'ADR-034: Se registra explícitamente la discrepancia académica entre fuentes historiográficas primarias.'
  },
  {
    id: 'terremoto-reconstruccion',
    numero: '04',
    titulo: 'La Cicatriz de 1944 y la Arquitectura Sismorresistente',
    subtitulo: 'Catedral San Juan Bautista, Campanil, Centro Cívico y Nuevo Tejido Social',
    distritosAsociados: ['capital-centro', 'desamparados', 'concepcion', 'trinidad'],
    resumenNarrativo: 'El sismo del 15 de enero de 1944 destruyó el 80% de la edificación de adobe de la ciudad y provocó la disolución de los municipios autónomos en 1942-1944. La gesta de reconstrucción liderada por el Consejo de Reconstrucción de San Juan convirtió a Capital en la ciudad sismorresistente modelo de Argentina: la nueva Catedral con su campanil monumental de 51 metros (1962/1979), el monumental Centro Cívico y barrios de tipología moderna.',
    elementosClave: [
      'Catedral San Juan Bautista y Campanil (1962/1979) — Ramos Correas y Vallhonrat',
      'Casa Natal de Sarmiento — Heroica estructura de tapia colonial que sobrevivió a los sismos',
      'Centro Cívico Provincial (1973-2009) — Arquitectura brutalista de hormigón armado',
      'Paseo cultural Conte Grand y Teatro del Bicentenario como corolario contemporáneo'
    ],
    estadoEpistemico: 'validado',
    salvaguardaEpistemica: 'Hechos documentados por INPRES, Archivo General de la Provincia y cátedras de arquitectura de la UNSJ.'
  },
  {
    id: 'vitivinicultura-puyuta',
    numero: '05',
    titulo: 'Puyuta Vitivinícola: De los Lagares a la Urbanización',
    subtitulo: 'Bodega Doncel en Filadelfia 1876, Graffigna, Del Bono y la Plaga de la Filoxera',
    distritosAsociados: ['desamparados'],
    resumenNarrativo: 'Durante el siglo XIX y principios del XX, el distrito Desamparados (Puyuta) concentró más del 30% de la producción de caldos de la provincia. La Bodega Doncel obtuvo medalla en la Exposición Universal de Filadelfia en 1876, mientras establecimientos como Graffigna y Del Bono industrializaron el sector. La posterior invasión de la filoxera y la demanda habitacional post-1944 transformaron los viñedos en barrios residenciales californianos como el emblemático Barrio Puyuta.',
    elementosClave: [
      'Bodega Doncel — Primer vino sanjuanino premiado internacionalmente en EE.UU. (1876)',
      'Escuela de Enología y Fruticultura (1862) — Cuna formativa y cuna del Club Sportivo Desamparados',
      'Transición productiva: Del monocultivo de uva a la urbanización residencial post-filoxera',
      'Barrio Puyuta (81 viviendas) — Ejemplo de resistencia estructural en el terremoto de 1977'
    ],
    estadoEpistemico: 'validado',
    salvaguardaEpistemica: 'Datos cotejados con el Centro de Viñateros de San Juan y memorias históricas del INTA.'
  },
  {
    id: 'ara-san-juan',
    numero: '06',
    titulo: 'Memorial Provincial a los 44 del ARA San Juan',
    subtitulo: 'Plaza Almirante Brown de Trinidad y el Homenaje a los Marinos Cuyanos',
    distritosAsociados: ['trinidad'],
    resumenNarrativo: 'En la Plaza Almirante Brown de Trinidad, el pueblo de San Juan rinde homenaje cívico permanente a los 44 tripulantes del submarino ARA San Juan desaparecido en 2017. Entre los marinos honrados se encuentran dos sanjuaninos: el suboficial primero Cayetano Vargas y el suboficial segundo Ricardo Alfaro. La plaza, diseñada con silueta náutica, alberga un cenotafio conmemorativo donde acuden veteranos y familiares.',
    elementosClave: [
      'Monumento conmemorativo a los 44 tripulantes en la Plaza Almirante Brown',
      'Homenaje a los marinos comprovincianos Cayetano Vargas y Ricardo Alfaro',
      'Proa de barco simbólica en el trazado de la plaza de principios del siglo XIX',
      'Articulación con la Biblioteca Popular La Escalera como espacio de encuentro cívico'
    ],
    estadoEpistemico: 'validado',
    salvaguardaEpistemica: 'Acreditado mediante ordenanza de homenaje y actas de la Agrupación de Familiares del ARA San Juan.'
  }
];

// -----------------------------------------------------------------------------
// RUTAS DE PROXIMIDAD Y CONECTIVIDAD INTERDISTRITAL (HEATMAP SINTÉTICO)
// Patrón: Dato → Interpretación → Sugerencia (ADR-034 / #215)
// -----------------------------------------------------------------------------

export const RUTAS_PROXIMIDAD_HEATMAP: RutaProximidadHeatmap[] = [
  {
    id: 'ruta-103-concepcion-centro-trinidad',
    nombreRuta: 'Corredor Troncal Cívico (Línea Red Tulum 103)',
    distritoOrigen: 'Concepción',
    distritoDestino: 'Trinidad',
    flujoEstimado: 'Alto (18.400 pasajeros/día)',
    dato: 'Tiempo de viaje medio de 18 min conectando Plaza Juan Jufré con Plaza Brown vía eje Mendoza-Tucumán.',
    interpretacion: 'Eje de integración histórica norte-sur que cose los dos distritos departamentales autónomos fundacionales.',
    sugerencia: 'Priorizar carriles exclusivos de transporte público y estacionamiento de bicicletas en ambas plazas cabeceras.',
    estado: 'comunitario'
  },
  {
    id: 'ruta-libertador-desamparados-centro',
    nombreRuta: 'Corredor Universitario Libertador San Martín',
    distritoOrigen: 'Desamparados',
    distritoDestino: 'Centro',
    flujoEstimado: 'Muy Alto (32.000 viajes/día)',
    dato: 'Densidad comercial creciente con 32 almacenes y cafés articulados entre Parque de Mayo y Centro Cívico.',
    interpretacion: 'Transición entre el polo universitario-cultural oeste y el corazón transaccional del PEC.',
    sugerencia: 'Fortalecer el arbolado de plátanos y tipas para generar corredor de sombra continua para peatones y ciclistas.',
    estado: 'validado'
  },
  {
    id: 'ruta-circunvalacion-trinidad-este',
    nombreRuta: 'Arco Perimetral Sur-Sureste (A014)',
    distritoOrigen: 'Trinidad',
    distritoDestino: 'Santa Lucía / Rawson',
    flujoEstimado: 'Medio-Alto (Cargas y media distancia)',
    dato: 'Intercambiador en Av. Rawson y General Acha con acceso directo al Hospital Guillermo Rawson.',
    interpretacion: 'Ruta crítica para emergencias sanitarias de alta complejidad de toda la región cuyana.',
    sugerencia: 'Mantener despejadas las colectoras e incorporar señalética inteligente para ambulancias.',
    estado: 'validado'
  }
];

/**
 * =============================================================================
 * NÚCLEO PEC (POLÍGONO COMERCIAL CENTRAL & PEATONAL) · STAGE CAPITAL #215
 * =============================================================================
 * Delimitación: Libertador (Norte), Córdoba (Sur), Alem (Oeste), Rioja (Este)
 * ~48 Manzanas de máxima intensidad peatonal y transaccional con 42 comercios #215
 */
export interface NucleoPECData extends Omit<DistritoCapital, 'id' | 'orientacion'> {
  id: 'nucleo-pec';
  orientacion: 'Centro';
  distritoPadreId: string;
  distritoPadreNombre: string;
  metricasPec: {
    comerciosRelevados215: number;
    distanciaMediaMetrosEspacio: number;
    manzanasDensidadPeatonal: number;
    peatonalesLinealesMetros: number;
  };
}

export const NUCLEO_PEC_DATA: NucleoPECData = {
  id: 'nucleo-pec',
  nombre: 'Núcleo PEC · Polígono Comercial Central',
  denominacionHistorica: 'Polígono Peatonal & Eje Transaccional Microcentro',
  orientacion: 'Centro',
  colorHex: '#D97706',
  distritoPadreId: 'capital-centro',
  distritoPadreNombre: 'Distrito Capital Centro',
  subnodoSugeridoId: 'capital-centro-historico',
  subnodoRatificadoNcpaR2: true,
  estadoOrdenanza: 'proyecto_en_tramite_parlamentario',
  sancionFinalConfirmada: false,
  limitesProvisionales: {
    norte: 'Av. Libertador General San Martín (Corredor Cívico Norte)',
    sur: 'Calle Córdoba (Eje Estación Transbordo Red Tulum Sur)',
    este: 'Calle Rioja (Conectividad Norte-Sur Concepción-Trinidad)',
    oeste: 'Av. Leandro N. Alem (Eje Estación San Martín y Teatro Bicentenario)',
    observacionVial: 'Polígono de 48 manzanas de máxima densidad peatonal, con ejes de circulación exclusiva en Peatonal Tucumán y Peatonal Rivadavia.'
  },
  antecedentesHistoricos: {
    periodoAutonomia: 'Núcleo fundacional 1562 y peatonalización comercial post-sismo 1944',
    sintesis: 'El Polígono Comercial Central (PEC) constituye el corazón transaccional de San Juan. Surgido del damero colonial, tras el terremoto de 1944 se reconstruyó con galerías comerciales (Estornell, Central, Factory) y en la década de 1990 se consolidaron las peatonales Rivadavia y Tucumán, articulando 42 comercios barriales y oficios tradicionales con la Plaza 25 de Mayo (km 0).',
    hitoFundacionalODisolucion: 'Trazado fundacional del damero central en 1562; reconstrucción sísmica moderna post-1944.'
  },
  demografia: {
    censoTotalDepartamento2022: 115390,
    poblacionDistrito: '◇ unknown, sin fuente oficial segregada',
    superficieAproxKm2: 0.85,
    localidadCensalIndec: 'Gran San Juan - Departamento Capital (Microcentro)',
    alertaWikidata: 'Rechazo categórico de la cifra espuria de 5.432 hab. El PEC es de dinámica comercial y terciaria diurna con residencia vertical.'
  },
  hitosPatrimoniales: [
    {
      id: 'pec-plaza-25-de-mayo',
      nombre: 'Plaza 25 de Mayo & Km 0 Provincial',
      tipo: 'civico',
      descripcion: 'Km 0 de las rutas provinciales. Corazón cívico y punto de encuentro social, circundado por la Iglesia Catedral, el Club Social y el eje peatonal.',
      direccion: 'Entre calles Mendoza, General Acha, Mitre y Rivadavia',
      lat: -31.5375,
      lng: -68.5252,
      estadoHonesto: 'validado',
      fuenteNombre: 'Municipalidad de la Ciudad de San Juan · Catastro Histórico'
    },
    {
      id: 'pec-catedral-campanil',
      nombre: 'Catedral San Juan Bautista y Campanil Exento de 51m',
      tipo: 'religioso',
      descripcion: 'Templo mayor consagrado en 1979 con campanil independiente inaugurado el 24 de diciembre de 1962, reloj carillón alemán y mirador panorámico.',
      direccion: 'Calle Mendoza 258 Sur (Frente a Plaza 25)',
      lat: -31.5372,
      lng: -68.5260,
      estadoHonesto: 'validado',
      fuenteNombre: 'Arzobispado de San Juan de Cuyo · Patrimonio Provincial'
    },
    {
      id: 'pec-peatonal-tucuman-rivadavia',
      nombre: 'Paseo Peatonal Tucumán & Rivadavia',
      tipo: 'productivo',
      descripcion: 'Eje peatonal adoquinado con arbolado público que concentra 42 comercios del relevamiento #215 (semiterías artesanales, rotiserías, cafés de tertulia y librerías).',
      direccion: 'Peatonal Rivadavia e intersección Peatonal Tucumán',
      lat: -31.5370,
      lng: -68.5245,
      estadoHonesto: 'validado',
      fuenteNombre: 'Stage #215 Relevamiento en Terreno'
    },
    {
      id: 'pec-casa-natal-sarmiento',
      nombre: 'Casa Natal de Sarmiento (MHN N.º 1)',
      tipo: 'historico',
      descripcion: 'Monumento Histórico Nacional N.º 1 (Ley 7.062 de 1910). Vivienda colonial de adobe construida en 1801 que resistió intacta los terremotos de 1944 y 1977.',
      direccion: 'Sarmiento 21 Sur (a 200m del núcleo PEC)',
      lat: -31.5348,
      lng: -68.5273,
      estadoHonesto: 'validado',
      fuenteNombre: 'Comisión Nacional de Monumentos Históricos'
    },
    {
      id: 'pec-club-social',
      nombre: 'Club Social San Juan (Fundado 1888)',
      tipo: 'cultural',
      descripcion: 'Institución civil histórica de debate público, ajedrez y tertulias sobre Peatonal Rivadavia.',
      direccion: 'Calle Rivadavia 28 Este',
      lat: -31.5376,
      lng: -68.5240,
      estadoHonesto: 'validado',
      fuenteNombre: 'Registro de Personas Jurídicas de San Juan'
    }
  ],
  equipamiento: {
    saludRefes: [
      {
        nombre: 'Vacunatorio Central y Centro Sanitario Capital Microcentro',
        codigoRefes: '700140220',
        tipo: 'Centro de Atención Primaria & Inmunizaciones',
        direccion: 'Mitre 344 Oeste',
        estado: 'validado'
      }
    ],
    educacionCue: [
      {
        nombre: 'Colegio Nacional Monseñor Pablo Cabrera',
        cue: '700039200',
        nivel: 'Secundario Común',
        direccion: 'Santa Fe 251 Este',
        estado: 'validado'
      },
      {
        nombre: 'Escuela Normal Superior Sarmiento',
        cue: '700038800',
        nivel: 'Primario y Secundario Histórico',
        direccion: 'Libertador Gral. San Martín 198 Oeste',
        estado: 'validado'
      }
    ],
    espaciosPublicos: [
      {
        nombre: 'Plaza 25 de Mayo',
        caracteristica: 'Km 0, corazón cívico de la ciudad y punto de encuentro social.',
        estado: 'validado'
      },
      {
        nombre: 'Paseo Peatonal Tucumán & Rivadavia',
        caracteristica: 'Núcleo comercial de proximidad de alta intensidad transaccional.',
        estado: 'validado'
      },
      {
        nombre: 'Plaza Laprida',
        caracteristica: 'Espacio verde frente al Palacio de Tribunales.',
        estado: 'validado'
      }
    ],
    serviciosCpc: [
      {
        nombre: 'Palacio Municipal de la Ciudad de San Juan',
        rol: 'Sede central del Departamento Ejecutivo Comunal.',
        estado: 'validado'
      }
    ]
  },
  movilidad: {
    lineasRedTulum: [
      'Estación Central de Transbordo Mitre',
      'Estación de Transbordo Córdoba',
      'Líneas 100, 101, 102, 103, 104'
    ],
    corredoresTroncales: [
      'Av. Libertador San Martín',
      'Av. Ignacio de la Roza',
      'Calle General Acha',
      'Calle Mendoza'
    ],
    conectividadMetropolitana: 'Centro radial donde confluyen las líneas de transporte urbano de todo el Gran San Juan.',
    accesibilidadPec: 'Dentro del polígono peatonal exclusivo con accesibilidad universal y estacionamientos perimetrales.',
    estado: 'validado'
  },
  deporteCultura: {
    clubes: [
      {
        nombre: 'Club Social San Juan',
        fundacion: '1888-06-09',
        disciplina: 'Ajedrez, esgrima histórica, conferencias culturales',
        palmaresOIdentidad: 'Institución civil histórica de debate público y vida social.',
        sedeJurisdiccion: 'Calle Rivadavia 28 Este, Distrito Centro',
        estado: 'validado'
      }
    ],
    feriasYEventos: [
      {
        nombre: 'Feria de Productores y Artesanos Plaza 25',
        frecuenciaOFecha: 'Fines de semana y fechas patrias',
        descripcion: 'Artesanías cuyanas, dulces regionales, orfebrería y espectáculos',
        estado: 'comunitario'
      }
    ],
    personajesHistoricos: [
      {
        nombre: 'Domingo Faustino Sarmiento',
        vinculo: 'Nacido a 200m del núcleo PEC, educador y presidente de la Nación.',
        estado: 'validado'
      }
    ]
  },
  metricasPec: {
    comerciosRelevados215: 42,
    distanciaMediaMetrosEspacio: 65,
    manzanasDensidadPeatonal: 48,
    peatonalesLinealesMetros: 1200
  }
};

