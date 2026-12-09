import {
  NODOS_FEDERADOS_REGISTRO,
  NodoId,
} from '../../packages/contracts/src/index';
import {
  ESPACIOS_PUBLICOS_CAPITAL,
  COMERCIOS_CAPITAL_215,
} from '../components/stage-capital/stageCapital215Data';
import { DISTRITOS_CAPITAL } from '../components/stage-capital/distritosCapitalData';
import {
  SUBNODOS_CAUCETE_R6,
  DATOS_PIE_DE_PALO_PROTEGIDO,
  DATOS_SALUD_CAUCETE,
  CATALOGO_CAPS_DETALLADO,
  CATALOGO_EDUCATIVO_CAUCETE,
  LINEAS_REDTULUM_CAUCETE,
  MATRIZ_PRODUCTIVA_CAUCETE,
  CAUTELAS_TERRITORIALES_CAUCETE,
} from '../components/stage-caucete/cauceteData';
import {
  DISTRITOS_RATIFICADOS_IGLESIA,
  INDICADORES_HIDRICOS_VIG,
} from '../components/stage-vig/valleDeIglesiaData';
import {
  COOPERATIVAS_RATIFICADAS_VIG,
  SEMILLAS_AGROECOLOGICAS_VIG,
  TALLERES_MUJERES_MONTANA,
} from '../components/stage-vig/cooperativasVigData';
import { FICHA_PATRIMONIAL_ACHANGO } from '../components/stage-vig/achangoData';
import { PUNTOS_SEMILLA_TERRITORIALES } from '../components/streetview-lab/streetViewLabData';
import {
  CanonicalHonestState,
  normalizeHonestState,
} from '../components/common/HonestStateSignal';

export type AtlasLayerCategory =
  | 'espacio-publico'
  | 'comercio-productivo'
  | 'patrimonio-resguardo'
  | 'salud-educacion'
  | 'movilidad'
  | 'streetview';

export interface UnifiedAtlasEntity {
  id: string;
  nodoId: NodoId;
  subnodoId: string;
  subnodoNombre: string;
  nombre: string;
  layer: AtlasLayerCategory;
  subtipo: string;
  descripcion: string;
  direccion: string;
  lat: number | null;
  lng: number | null;
  coordsProtected: boolean;
  protectedNotice?: string;
  estadoHonesto: CanonicalHonestState;
  fuenteProcedencia: string;
  equipamientoOAtributos: string[];
  cautelaGobernanza?: string;
  streetViewEligible: boolean;
  linkedVidrieraId?: string;
}

export interface NodeSummaryMeta {
  id: NodoId;
  nombreCorto: string;
  tituloEditorial: string;
  subtitulo: string;
  centroLat: number;
  centroLng: number;
  defaultZoom: number;
  censo2022Nota: string;
  codigoIndec: string;
  altitudRango: string;
  sintesisTerritorial: string;
}

export const NODOS_ATLAS_META: Record<NodoId, NodeSummaryMeta> = {
  'nodo-capital-san-juan': {
    id: 'nodo-capital-san-juan',
    nombreCorto: 'Capital',
    tituloEditorial: 'Nodo Capital · Ciudad de San Juan',
    subtitulo: '4 distritos históricos (Concepción, Centro, Desamparados, Trinidad) · 115.390 hab.',
    centroLat: -31.5375,
    centroLng: -68.5252,
    defaultZoom: 13,
    censo2022Nota: 'INDEC 2022: 115.390 hab. totales (desagregación por distrito ◇ pendiente de fuente oficial).',
    codigoIndec: '70028',
    altitudRango: '630–650 m s. n. m.',
    sintesisTerritorial:
      'Eje cívico, comercial de proximidad y patrimonial reconstruido tras el sismo de 1944; ordenanza de distritos en trámite parlamentario (lím. provisionales).',
  },
  'nodo-caucete-este': {
    id: 'nodo-caucete-este',
    nombreCorto: 'Caucete Este',
    tituloEditorial: 'Nodo Caucete Este · Oasis del Tulum y Travesía RN 141',
    subtitulo: '10 subnodos Georef/INDEC · Valle de Tulum Oriental, Vallecito, Bermejo y Marayes',
    centroLat: -31.651,
    centroLng: -68.282,
    defaultZoom: 12,
    censo2022Nota: 'INDEC 2022: 44.047 hab. (+14,9% intercensal · 70% en Villa Cabecera).',
    codigoIndec: '70035',
    altitudRango: '560–740 m s. n. m.',
    sintesisTerritorial:
      'Oasis olivícola y vitivinícola al pie de Sierra de Pie de Palo, puerta al corredor RN 141 y resiliencia sísmica post-1977 con resguardo arqueológico ADR-036.',
  },
  'nodo-valle-de-iglesia': {
    id: 'nodo-valle-de-iglesia',
    nombreCorto: 'Valle de Iglesia',
    tituloEditorial: 'Nodo Valle de Iglesia · Corredor Cordillerano & Paso de Agua Negra',
    subtitulo: '6 distritos ratificados + Pismanta · Cooperativas FECOAGRO, semillas de altura y MHN Achango',
    centroLat: -30.238,
    centroLng: -69.152,
    defaultZoom: 11,
    censo2022Nota: 'Vocabulario R1 ratificado · Georreferencia puntual distrital reservada por R15 / ADR-036.',
    codigoIndec: '70049',
    altitudRango: '1.610–1.910 m s. n. m.',
    sintesisTerritorial:
      'Valles cordilleranos articulados por Dique Cuesta del Viento y RN 150, custodios de semillas agroecológicas andinas, tejedoras y la Capilla de Achango.',
  },
};

export const UNIFIED_ATLAS_ENTITIES: UnifiedAtlasEntity[] = [
  // --- CAPITAL: Espacios públicos ---
  ...ESPACIOS_PUBLICOS_CAPITAL.map((esp) => ({
    id: esp.id,
    nodoId: 'nodo-capital-san-juan' as NodoId,
    subnodoId: esp.subnodoId,
    subnodoNombre: esp.subnodoId.replace('capital-', '').replace(/-/g, ' '),
    nombre: esp.nombre,
    layer: 'espacio-publico' as AtlasLayerCategory,
    subtipo: esp.tipo,
    descripcion:
      esp.notaEpistemica ||
      `Superficie de ${esp.superficieM2.toLocaleString('es-AR')} m² con ${esp.comerciosArticuladosCount} comercios próximos vinculados.`,
    direccion: 'Área Urbana Capital, San Juan',
    lat: esp.lat,
    lng: esp.lng,
    coordsProtected: false,
    estadoHonesto: normalizeHonestState(esp.estadoHonesto),
    fuenteProcedencia: 'Catastro Municipal Capital · Stage #215',
    equipamientoOAtributos: esp.equipamiento,
    streetViewEligible: true,
  })),

  // --- CAPITAL: Comercios de proximidad ---
  ...COMERCIOS_CAPITAL_215.map((com) => ({
    id: `atlas-${com.id}`,
    nodoId: 'nodo-capital-san-juan' as NodoId,
    subnodoId: com.subnodoId,
    subnodoNombre: com.subnodoNombre,
    nombre: com.nombre,
    layer: 'comercio-productivo' as AtlasLayerCategory,
    subtipo: com.categoria,
    descripcion: `${com.especialidad}. A ${com.distanciaMetrosAEspacio} m de ${com.espacioPublicoCercano}.`,
    direccion: com.direccion,
    lat: com.lat,
    lng: com.lng,
    coordsProtected: false,
    estadoHonesto: normalizeHonestState(com.estadoHonesto),
    fuenteProcedencia: 'Relevo Stage Capital #215',
    equipamientoOAtributos: [
      `Proximidad: ${com.distanciaMetrosAEspacio} m a ${com.espacioPublicoCercano}`,
      com.categoria,
    ],
    streetViewEligible: true,
    linkedVidrieraId: com.id,
  })),

  // --- CAPITAL: Hitos Patrimoniales de los 4 Distritos ---
  ...DISTRITOS_CAPITAL.flatMap((dist) =>
    dist.hitosPatrimoniales.map((hito) => ({
      id: hito.id,
      nodoId: 'nodo-capital-san-juan' as NodoId,
      subnodoId: dist.subnodoSugeridoId,
      subnodoNombre: dist.nombre,
      nombre: hito.nombre,
      layer: 'patrimonio-resguardo' as AtlasLayerCategory,
      subtipo: `Hito ${hito.tipo} · ${dist.nombre}`,
      descripcion: hito.descripcion,
      direccion: hito.direccion,
      lat: hito.lat,
      lng: hito.lng,
      coordsProtected: false,
      estadoHonesto: normalizeHonestState(hito.estadoHonesto),
      fuenteProcedencia: hito.fuenteNombre,
      equipamientoOAtributos: [
        `Distrito: ${dist.nombre} (ordenanza en trámite)`,
        ...dist.movilidad.lineasRedTulum.slice(0, 2),
      ],
      cautelaGobernanza: hito.advertenciaGobernanza,
      streetViewEligible: true,
    }))
  ),

  // --- CAUCETE: 10 Subnodos Georef ---
  ...SUBNODOS_CAUCETE_R6.map((sub) => ({
    id: `atlas-${sub.id}`,
    nodoId: 'nodo-caucete-este' as NodoId,
    subnodoId: sub.id,
    subnodoNombre: sub.nombre,
    nombre: sub.nombre,
    layer:
      sub.id === 'sj_caucete_vallecito'
        ? ('patrimonio-resguardo' as AtlasLayerCategory)
        : ('espacio-publico' as AtlasLayerCategory),
    subtipo: `${sub.tipo.toUpperCase()} · INDEC ${sub.codigoIndec}`,
    descripcion: `${sub.vocacion}. Población estimada: ${sub.poblacionEstimada.toLocaleString('es-AR')} hab.`,
    direccion: sub.conectividad,
    lat: sub.lat,
    lng: sub.lng,
    coordsProtected: false,
    estadoHonesto: normalizeHonestState(sub.estadoHonesto),
    fuenteProcedencia: sub.fuenteProcedencia,
    equipamientoOAtributos: [
      `Código INDEC ${sub.codigoIndec}`,
      sub.conectividad,
      'Límite territorial provisional (R6)',
    ],
    cautelaGobernanza:
      sub.id === 'sj_caucete_pie_de_palo'
        ? 'Incluye sector serrano con petroglifos protegidos (Ley 6.801 / ADR-036): coordenadas arqueológicas ocultas.'
        : undefined,
    streetViewEligible: true,
  })),

  // --- CAUCETE: Salud (Hospital + CAPS principales en cabecera/localidades) ---
  {
    id: 'atlas-hosp-cesar-aguilar',
    nodoId: 'nodo-caucete-este',
    subnodoId: 'sj_caucete_ciudad',
    subnodoNombre: 'Caucete Ciudad',
    nombre: DATOS_SALUD_CAUCETE.nombre,
    layer: 'salud-educacion',
    subtipo: `Hospital Departamental · ${DATOS_SALUD_CAUCETE.zonaSanitaria}`,
    descripcion: `Ref. REFES ${DATOS_SALUD_CAUCETE.codigoRefesCandidato}. ${DATOS_SALUD_CAUCETE.beneficiariosDirectos.toLocaleString('es-AR')} beneficiarios directos y coordinación de 7 CAPS periféricos.`,
    direccion: 'Barrio Área 2 / Villa Cabecera, Caucete',
    lat: -31.6532,
    lng: -68.2784,
    coordsProtected: false,
    estadoHonesto: 'pendiente',
    fuenteProcedencia: 'Ministerio de Salud San Juan · Ficha candidata REFES 2026',
    equipamientoOAtributos: [
      DATOS_SALUD_CAUCETE.hitoGuardia,
      `${CATALOGO_CAPS_DETALLADO.length} CAPS articulados`,
      `${CATALOGO_EDUCATIVO_CAUCETE.length} establecimientos CUE en catálogo`,
    ],
    cautelaGobernanza: 'Código REFES rotulado como candidato hasta contraste con descarga oficial 2026.',
    streetViewEligible: true,
  },

  // --- CAUCETE: Petroglifos Pie de Palo (RESGUARDO ESTRICTO ADR-036, SIN COORDS) ---
  {
    id: 'atlas-pie-de-palo-petroglifos',
    nodoId: 'nodo-caucete-este',
    subnodoId: 'sj_caucete_pie_de_palo',
    subnodoNombre: 'Pie de Palo',
    nombre: DATOS_PIE_DE_PALO_PROTEGIDO.denominacion,
    layer: 'patrimonio-resguardo',
    subtipo: 'Patrimonio Arqueológico Protegido (Sin pin exacto)',
    descripcion: DATOS_PIE_DE_PALO_PROTEGIDO.motivoResguardoGeometria,
    direccion: 'Sierra de Pie de Palo (ubicación reservada por Ley 6.801)',
    lat: null,
    lng: null,
    coordsProtected: true,
    protectedNotice:
      'Resguardo cartográfico activo (ADR-036 · Ley Provincial 6.801 y Ley Nacional 25.743). Sin marcador ni coordenadas WGS-84 públicas.',
    estadoHonesto: 'validado',
    fuenteProcedencia: 'INAPL · Museo Prof. Mariano Gambier (UNSJ)',
    equipamientoOAtributos: DATOS_PIE_DE_PALO_PROTEGIDO.sitiosPrincipales,
    cautelaGobernanza: DATOS_PIE_DE_PALO_PROTEGIDO.marcoLegal.join(' · '),
    streetViewEligible: false,
  },

  // --- CAUCETE: Movilidad RedTulum Terminal ---
  {
    id: 'atlas-caucete-redtulum',
    nodoId: 'nodo-caucete-este',
    subnodoId: 'sj_caucete_ciudad',
    subnodoNombre: 'Caucete Ciudad',
    nombre: 'Terminal Caucete & RedTulum Troncal 3 / 340-346',
    layer: 'movilidad',
    subtipo: 'Corredor de Movilidad Metropolitana y Rural',
    descripcion: `Articulación de ${LINEAS_REDTULUM_CAUCETE.length} líneas activas conectando Villa Cabecera con Capital, El Rincón, Las Talas, Vallecito y Bermejo.`,
    direccion: 'Diagonal Sarmiento y Terminal Departamental, Caucete',
    lat: -31.6505,
    lng: -68.2848,
    coordsProtected: false,
    estadoHonesto: 'validado',
    fuenteProcedencia: 'Ministerio de Gobierno San Juan · RedTulum',
    equipamientoOAtributos: LINEAS_REDTULUM_CAUCETE.slice(0, 4).map(
      (l) => `${l.codigo}: ${l.nombre} (c/${l.frecuenciaMediaMin} min)`
    ),
    streetViewEligible: true,
  },

  // --- VALLE DE IGLESIA: Capilla de Achango (Punto generalizado del paraje, perímetro protegido) ---
  {
    id: 'atlas-vig-achango-mhn',
    nodoId: 'nodo-valle-de-iglesia',
    subnodoId: 'vig-distrito-las-flores',
    subnodoNombre: 'Paraje Achango · Las Flores',
    nombre: FICHA_PATRIMONIAL_ACHANGO.denominacion,
    layer: 'patrimonio-resguardo',
    subtipo: `${FICHA_PATRIMONIAL_ACHANGO.categoriaLegal} · ${FICHA_PATRIMONIAL_ACHANGO.leyDeclaratoria}`,
    descripcion: `${FICHA_PATRIMONIAL_ACHANGO.sistemaConstructivo}. ${FICHA_PATRIMONIAL_ACHANGO.estadoGlobalConservacion.microcopia}`,
    direccion: 'Paraje Achango, Distrito Las Flores (centroide generalizado BAHRA)',
    lat: FICHA_PATRIMONIAL_ACHANGO.puntoPublicoAutorizado.lat,
    lng: FICHA_PATRIMONIAL_ACHANGO.puntoPublicoAutorizado.lng,
    coordsProtected: true,
    protectedNotice: FICHA_PATRIMONIAL_ACHANGO.puntoPublicoAutorizado.nota,
    estadoHonesto: 'pendiente',
    fuenteProcedencia: 'Ley Nacional 24.790 · Relevamiento Testimonial R9',
    equipamientoOAtributos: [
      'Viguería de álamo y algarrobo con tientos de cuero',
      'Campanil exento de adobe',
      'Sin dictamen estructural oficial CNM aún',
    ],
    cautelaGobernanza: FICHA_PATRIMONIAL_ACHANGO.sensibleNota,
    streetViewEligible: false,
  },

  // --- VALLE DE IGLESIA: Distritos ratificados (coords NULL por R15 salvo puntos públicos Street View) ---
  ...DISTRITOS_RATIFICADOS_IGLESIA.map((d) => {
    const isProtected = d.id === 'vig-distrito-angualasto';
    return {
      id: `atlas-${d.id}`,
      nodoId: 'nodo-valle-de-iglesia' as NodoId,
      subnodoId: d.id,
      subnodoNombre: d.nombre,
      nombre: d.nombre,
      layer: isProtected
        ? ('patrimonio-resguardo' as AtlasLayerCategory)
        : ('espacio-publico' as AtlasLayerCategory),
      subtipo: `${d.tipoEntidad} · ${d.altitudMsnm} m s. n. m.`,
      descripcion: `${d.vocacionPrincipal}. ${d.notasTerritoriales || ''}`.trim(),
      direccion: d.cuencaHidrica,
      lat: d.lat,
      lng: d.lng,
      coordsProtected: true,
      protectedNotice:
        isProtected
          ? 'Pucará de Angualasto y traza Qhapaq Ñan resguardados bajo ADR-036 / Ley 25.743. Sin geometría puntual pública.'
          : 'Conforme R15, el registro distrital canónico mantiene lat/lng en NULL; explora los ejes públicos RN 150 y Rodeo en la capa Street View.',
      estadoHonesto: normalizeHonestState(d.estadoHonesto),
      fuenteProcedencia: 'Vocabulario R1 Valle de Iglesia · R15',
      equipamientoOAtributos: d.recursosClave,
      streetViewEligible: false,
    };
  }),

  // --- TODOS LOS NODOS: Puntos públicos Street View ---
  ...PUNTOS_SEMILLA_TERRITORIALES.map((sv) => ({
    id: `atlas-${sv.id}`,
    nodoId: sv.nodoId,
    subnodoId: sv.subnodoId,
    subnodoNombre: sv.subnodoNombre,
    nombre: sv.nombre,
    layer: 'streetview' as AtlasLayerCategory,
    subtipo: `Punto de muestreo Street View · ${sv.categoria}`,
    descripcion: `Punto habilitado para inspección temporal T0 → T1 con análisis multimodal Gemini IA y sello SHA-256.`,
    direccion: sv.direccion,
    lat: sv.lat,
    lng: sv.lng,
    coordsProtected: false,
    estadoHonesto: normalizeHonestState(sv.estadoHonesto),
    fuenteProcedencia: 'Laboratorio Street View SRID 4326',
    equipamientoOAtributos: [
      `Rumbo base ${sv.defaultHeading ?? 0}°`,
      'Apto auditoría IA 4 dimensiones',
    ],
    streetViewEligible: true,
  })),
];

export type VidrieraEntityKind = 'comercio' | 'cooperativa' | 'taller' | 'semilla';

export interface UnifiedVidrieraEntity {
  id: string;
  kind: VidrieraEntityKind;
  nodoId: NodoId;
  subnodoNombre: string;
  nombre: string;
  rubro: string;
  especialidad: string;
  ubicacionPublica: string;
  lat: number | null;
  lng: number | null;
  coordsOmittedByGovernance: boolean;
  estadoHonesto: CanonicalHonestState;
  trustMatrix: {
    identidadLegal: string;
    consentimiento: 'otorgado' | 'pendiente' | 'institucional_publico';
    fuente: string;
    ceroPiiDeclarado: boolean;
  };
  atributos: string[];
  cautela?: string;
  relayEligible: boolean;
}

export const UNIFIED_VIDRIERA_ENTITIES: UnifiedVidrieraEntity[] = [
  // Comercios de proximidad Capital #215
  ...COMERCIOS_CAPITAL_215.map((c) => ({
    id: c.id,
    kind: 'comercio' as VidrieraEntityKind,
    nodoId: 'nodo-capital-san-juan' as NodoId,
    subnodoNombre: c.subnodoNombre,
    nombre: c.nombre,
    rubro: c.categoria,
    especialidad: c.especialidad,
    ubicacionPublica: `${c.direccion} · a ${c.distanciaMetrosAEspacio} m de ${c.espacioPublicoCercano}`,
    lat: c.lat,
    lng: c.lng,
    coordsOmittedByGovernance: false,
    estadoHonesto: normalizeHonestState(c.estadoHonesto),
    trustMatrix: {
      identidadLegal: 'Comercio de proximidad relevado en Stage Capital #215',
      consentimiento: 'institucional_publico' as const,
      fuente: 'Cruce Comercio × Espacio Público (#215)',
      ceroPiiDeclarado: true,
    },
    atributos: [c.espacioPublicoCercano, `${c.distanciaMetrosAEspacio} m peatonal`],
    relayEligible: true,
  })),

  // Matriz Productiva Caucete
  ...MATRIZ_PRODUCTIVA_CAUCETE.map((m, idx) => ({
    id: `cau-prod-${idx + 1}`,
    kind: 'comercio' as VidrieraEntityKind,
    nodoId: 'nodo-caucete-este' as NodoId,
    subnodoNombre: m.ubicacion,
    nombre: m.denominacion,
    rubro: m.rubro,
    especialidad: m.datosAcreditados,
    ubicacionPublica: `${m.ubicacion}, Departamento Caucete`,
    lat: idx === 0 ? -31.622 : idx === 3 ? -31.651 : null,
    lng: idx === 0 ? -68.234 : idx === 3 ? -68.282 : null,
    coordsOmittedByGovernance: idx !== 0 && idx !== 3,
    estadoHonesto: normalizeHonestState(m.estadoHonesto),
    trustMatrix: {
      identidadLegal: 'Registro productivo territorial caucetero',
      consentimiento: 'institucional_publico' as const,
      fuente: 'INTA AER Caucete · Stage #137',
      ceroPiiDeclarado: true,
    },
    atributos: [m.rubro, 'Trazabilidad ADR-035'],
    cautela: m.cautelaGobernanza,
    relayEligible: true,
  })),

  // Cooperativas Valle de Iglesia (VIG-008)
  ...COOPERATIVAS_RATIFICADAS_VIG.map((coop) => ({
    id: coop.id,
    kind: 'cooperativa' as VidrieraEntityKind,
    nodoId: 'nodo-valle-de-iglesia' as NodoId,
    subnodoNombre: coop.distritoSede,
    nombre: coop.razonSocial,
    rubro: `${coop.tipoEntidad} · FECOAGRO`,
    especialidad: coop.sintesisVocacional,
    ubicacionPublica: `${coop.domicilioPublicado.valor} (sin pin puntual por ADR-036)`,
    lat: null,
    lng: null,
    coordsOmittedByGovernance: true,
    estadoHonesto: normalizeHonestState(coop.matriculaInaes.estado),
    trustMatrix: {
      identidadLegal: `Matrícula INAES ${coop.matriculaInaes.valor} · Prov. ${coop.matriculaProvincial.valor} (${coop.sociosActivos.valor} socios)`,
      consentimiento: coop.consentimientoInstitucional === 'otorgado' ? ('otorgado' as const) : ('pendiente' as const),
      fuente: 'Padrón Oficial INAES / Acta FECOAGRO',
      ceroPiiDeclarado: true,
    },
    atributos: [
      `Constituida: ${coop.fechaConstitucion.valor}`,
      `Vigencia INAES: ${coop.estadoVigenciaInaes.valor}`,
      `Ley 2400-T: ${coop.habilitacionTuristica2400T.valor}`,
      ...coop.estructuraRoles.slice(0, 3),
    ],
    cautela:
      'Catálogo en 0 productos publicados (vacío honesto): no se comercializan bienes sin asamblea institucional ratificada. Solo consulta vía Relay sin PII.',
    relayEligible: true,
  })),

  // Talleres Mujeres de Montaña (12 talleres sin PII)
  ...TALLERES_MUJERES_MONTANA.map((t) => ({
    id: t.id,
    kind: 'taller' as VidrieraEntityKind,
    nodoId: 'nodo-valle-de-iglesia' as NodoId,
    subnodoNombre: t.distrito,
    nombre: t.nombreTaller,
    rubro: 'Oficios Textiles, Cerámica y Fibras Andinas',
    especialidad: t.especialidad,
    ubicacionPublica: `Distrito ${t.distrito}, Valle de Iglesia (domicilio privado resguardado por ADR-027)`,
    lat: null,
    lng: null,
    coordsOmittedByGovernance: true,
    estadoHonesto: normalizeHonestState(t.estadoPasaporteTuristico),
    trustMatrix: {
      identidadLegal: 'Prestador candidato · Verificación formal en curso (unverified)',
      consentimiento: 'pendiente' as const,
      fuente: t.evidenciaHechoPublico,
      ceroPiiDeclarado: true,
    },
    atributos: t.rolesParticipantes,
    cautela: 'ADR-027 / Ley 25.326: Sin nombres civiles, teléfonos ni direcciones particulares expuestas.',
    relayEligible: true,
  })),

  // Semillas Agroecológicas de Altura (FECOAGRO / VIG)
  ...SEMILLAS_AGROECOLOGICAS_VIG.map((sem) => ({
    id: sem.id,
    kind: 'semilla' as VidrieraEntityKind,
    nodoId: 'nodo-valle-de-iglesia' as NodoId,
    subnodoNombre: sem.distritoOrigen,
    nombre: `${sem.cultivo} — ${sem.variedadTradicional}`,
    rubro: `Banco de Semillas Agroecológicas (${sem.altitudOptimaMsnm} m s. n. m.)`,
    especialidad: `${sem.procedenciaBanco}. Siembra: ${sem.epocaSiembra}. Tolerancia heladas: ${sem.toleranciaHeladas}.`,
    ubicacionPublica: `Cuenca: ${sem.turnadoRiegoCuenca}`,
    lat: null,
    lng: null,
    coordsOmittedByGovernance: true,
    estadoHonesto: normalizeHonestState(sem.estadoEpistemico),
    trustMatrix: {
      identidadLegal: `Custodia: ${sem.cooperativaCustodia}`,
      consentimiento: 'institucional_publico' as const,
      fuente: 'FECOAGRO / INTA San Juan',
      ceroPiiDeclarado: true,
    },
    atributos: [
      `Ciclo ${sem.cicloVegetativoDias} días`,
      `${sem.altitudOptimaMsnm} m s. n. m.`,
      sem.cooperativaCustodia,
    ],
    relayEligible: true,
  })),
];

export interface RutaPatrimonial {
  id: string;
  nodoId: NodoId;
  titulo: string;
  subtitulo: string;
  modoViaje: 'DRIVE' | 'WALK';
  estadoHonesto: CanonicalHonestState;
  resumen: string;
  alertaTerritorial?: string;
  paradasPublicas: Array<{
    orden: number;
    nombre: string;
    rol: string;
    lat: number;
    lng: number;
    streetViewPointId?: string;
  }>;
  paradasProtegidasAdr036: Array<{
    nombre: string;
    motivo: string;
    marcoLegal: string;
  }>;
}

export const RUTAS_PATRIMONIALES: RutaPatrimonial[] = [
  {
    id: 'ruta-capital-fundacional',
    nodoId: 'nodo-capital-san-juan',
    titulo: 'Circuito Fundacional y Reconstrucción Moderna (1562–1979)',
    subtitulo: 'Pueblo Viejo (Concepción) → Casa Natal de Sarmiento → Plaza 25 de Mayo → Centro Cívico → Parque de Mayo',
    modoViaje: 'DRIVE',
    estadoHonesto: 'validado',
    resumen:
      'Recorrido troncal que articula el sitio de fundación histórica de 1562 en Concepción con el damero reconstruido tras 1944 y el corredor universitario de Desamparados.',
    alertaTerritorial:
      'La ordenanza municipal de distritos sigue en trámite parlamentario; los límites distritales son provisionales. La Basílica de Desamparados mantiene doble pertenencia simbólica Capital/Rivadavia.',
    paradasPublicas: [
      {
        orden: 1,
        nombre: 'Plaza Juan Jufré (Concepción)',
        rol: 'Solar fundacional 1562 y Santuario Inmaculada Concepción',
        lat: -31.5168,
        lng: -68.531,
        streetViewPointId: 'sv-cap-plaza-concepcion',
      },
      {
        orden: 2,
        nombre: 'Casa Natal de D. F. Sarmiento',
        rol: 'Primer Monumento Histórico Nacional (1910), adobe sobreviviente de 1944',
        lat: -31.533,
        lng: -68.5262,
      },
      {
        orden: 3,
        nombre: 'Plaza 25 de Mayo y Catedral',
        rol: 'Km 0 provincial y campanil de 51 m (estado ◐ en relevo directo)',
        lat: -31.5375,
        lng: -68.5252,
        streetViewPointId: 'sv-cap-plaza-25-mayo',
      },
      {
        orden: 4,
        nombre: 'Centro Cívico y Teatro del Bicentenario',
        rol: 'Remate cívico y cultural del eje oeste',
        lat: -31.535,
        lng: -68.536,
      },
      {
        orden: 5,
        nombre: 'Parque de Mayo y Estadio Aldo Cantoni',
        rol: 'Pulmón verde de 12 ha en Distrito Desamparados',
        lat: -31.5284,
        lng: -68.5489,
        streetViewPointId: 'sv-cap-parque-de-mayo',
      },
    ],
    paradasProtegidasAdr036: [],
  },
  {
    id: 'ruta-caucete-oasis-fe',
    nodoId: 'nodo-caucete-este',
    titulo: 'Corredor del Oasis Este y Peregrinación por RN 141',
    subtitulo: 'Villa Independencia → Caucete Ciudad → Pie de Palo (Vista Vial) → Santuario Vallecito',
    modoViaje: 'DRIVE',
    estadoHonesto: 'validado',
    resumen:
      'Traza que enlaza la matriz agrícola e histórica pre-1917 de Villa Independencia con la reconstrucción sísmica de 1977 y el Santuario de la Difunta Correa en Vallecito.',
    alertaTerritorial:
      'Alerta hídrica estival (dic–mar): badenes en RN 141 (Quebrada de las Flores km 42,5 y acceso Vallecito km 63,8) sujetos a corte preventivo ante crecientes.',
    paradasPublicas: [
      {
        orden: 1,
        nombre: 'Villa Independencia (Plaza Histórica)',
        rol: 'Asiento histórico pre-1917 y acequias tradicionales',
        lat: -31.638,
        lng: -68.295,
        streetViewPointId: 'sv-cau-villa-independencia',
      },
      {
        orden: 2,
        nombre: 'Diagonal Sarmiento (Caucete Ciudad)',
        rol: 'Centro cívico y feria artesanal de proximidad',
        lat: -31.651,
        lng: -68.282,
        streetViewPointId: 'sv-cau-diagonal-sarmiento',
      },
      {
        orden: 3,
        nombre: 'Acceso Valle Productivo Pie de Palo (RP 270)',
        rol: 'Bodegas y oasis piedemontano (sin desvío a sitios arqueológicos)',
        lat: -31.622,
        lng: -68.234,
      },
      {
        orden: 4,
        nombre: 'Santuario Difunta Correa (Vallecito)',
        rol: 'Master Plan Etapa 1 (2026), posta sanitaria y parador en RN 141 km 64',
        lat: -31.7375,
        lng: -67.9892,
        streetViewPointId: 'sv-cau-vallecito-difunta',
      },
    ],
    paradasProtegidasAdr036: [
      {
        nombre: 'Petroglifos de la Sierra de Pie de Palo (Baño del Indio y El Quemado)',
        motivo:
          'Exclusión estricta de waypoints y tracks GPS para prevenir saqueo, vandalismo o expolio patrimonial.',
        marcoLegal: 'Ley Provincial 6.801 · Ley Nacional 25.743 · ADR-036',
      },
    ],
  },
  {
    id: 'ruta-vig-cordillera-bioceanica',
    nodoId: 'nodo-valle-de-iglesia',
    titulo: 'Travesía Cordillerana RN 150 y Valles Productivos',
    subtitulo: 'Embalse Cuesta del Viento → Rodeo Centro → Pismanta → Las Flores',
    modoViaje: 'DRIVE',
    estadoHonesto: 'comunitario',
    resumen:
      'Corredor público sobre rutas asfaltadas que conecta la cuenca regulada del Dique Cuesta del Viento con las aguas termales de Pismanta y el portal bioceánico de Las Flores.',
    alertaTerritorial:
      'Las paradas patrimoniales sensibles (Capilla de Achango MHN y Pucará de Angualasto) se documentan únicamente en ficha pública sin ruteo puerta-a-puerta.',
    paradasPublicas: [
      {
        orden: 1,
        nombre: 'Dique Cuesta del Viento (RN 150)',
        rol: 'Regulación hídrica de la cuenca y observación de vientos térmicos',
        lat: -30.1849,
        lng: -69.0764,
        streetViewPointId: 'sv-vig-cuesta-del-viento',
      },
      {
        orden: 2,
        nombre: 'Rodeo (Eje Cívico Av. Santo Domingo)',
        rol: 'Cabecera departamental e integración con Colola',
        lat: -30.2144,
        lng: -69.1394,
        streetViewPointId: 'sv-vig-rodeo-civico',
      },
      {
        orden: 3,
        nombre: 'Las Flores (Travesía RN 150)',
        rol: 'Portal hacia Paso Internacional Agua Negra y semillas de altura',
        lat: -30.3189,
        lng: -69.2194,
        streetViewPointId: 'sv-vig-las-flores-rn150',
      },
    ],
    paradasProtegidasAdr036: [
      {
        nombre: 'Capilla de Achango (MHN Ley 24.790)',
        motivo:
          'Se resguarda la coordenada exacta del monumento y del caserío; su anatomía del adobe, cronología divergente y apoyo trazable se consultan en la estación patrimonial.',
        marcoLegal: 'Ley Nacional 24.790 · ADR-036 · VIG-009',
      },
      {
        nombre: 'Pucará de Angualasto y vestigios Qhapaq Ñan',
        motivo:
          'Sitio arqueológico prehispánico protegido sin trazado de acceso público en la plataforma.',
        marcoLegal: 'Ley Nacional 25.743 · R15 · ADR-036',
      },
    ],
  },
];

export const CAUTELAS_CONSOLIDADAS = [
  ...CAUTELAS_TERRITORIALES_CAUCETE.map((c) => ({
    ...c,
    nodoLabel: 'Caucete Este',
  })),
  {
    id: 'cap-01-ordenanza-distritos',
    tema: 'Ordenanza de Distritos de Capital (4 pétalos)',
    hechoErroneoComun: 'Considerar los 4 distritos municipales como límites catastrales ya promulgados.',
    realidadAcreditada:
      'El proyecto tomó estado parlamentario en junio de 2025, pero la sanción definitiva y publicación en digesto municipal sigue pendiente.',
    reglaGobernanza: 'Todos los límites distritales de Capital se rotulan como provisionales (◐).',
    nodoLabel: 'Capital San Juan',
  },
  {
    id: 'cap-02-trinidad-rawson',
    tema: 'Estadio «El Templo» del Club Atlético Trinidad',
    hechoErroneoComun: 'Georreferenciar el estadio de fútbol dentro del Distrito Trinidad (Capital).',
    realidadAcreditada:
      'El estadio ubicado en Pasteur y Bufani pertenece jurisdiccionalmente al Departamento Rawson.',
    reglaGobernanza: 'Se distingue identidad cultural trinitense de jurisdicción catastral rawsonera.',
    nodoLabel: 'Capital San Juan',
  },
  {
    id: 'cap-03-basilica-desamparados',
    tema: 'Basílica Menor de Nuestra Señora de los Desamparados',
    hechoErroneoComun: 'Forzar pertenencia administrativa única a Capital o a Rivadavia.',
    realidadAcreditada:
      'El templo linda sobre el eje interdepartamental Av. Libertador Oeste; la plataforma adopta doble pertenencia simbólica.',
    reglaGobernanza: 'Prohibido forzar asignación municipal excluyente sin deslinde catastral final.',
    nodoLabel: 'Capital San Juan',
  },
  {
    id: 'vig-01-achango-sin-recaudacion',
    tema: 'Estación de Apoyo a la Capilla de Achango (VIG-009)',
    hechoErroneoComun: 'Convertir el portal patrimonial en plataforma de donaciones o promesas de obra.',
    realidadAcreditada:
      'DELocalSoy.AR no recauda fondos ni administra dinero; aporta evidencia trazable, monitoreo testimonial y canalización institucional.',
    reglaGobernanza: 'Prohibido habilitar pasarelas de pago o métricas monetarias en fichas patrimoniales.',
    nodoLabel: 'Valle de Iglesia',
  },
];

export const HIDRICOS_VIG_SUMMARY = INDICADORES_HIDRICOS_VIG;
export const NODO_REGISTRY = NODOS_FEDERADOS_REGISTRO;

/**
 * Guardia cliente Anti-PII (ADR-027 / Ley 25.326) antes de persistir reportes o mensajes Relay en Firestore.
 */
export function detectPIIViolation(text: string): string | null {
  const emailRegex = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  const phoneRegex = /(?:\+?54\s?)?(?:9\s?)?(?:\d{2,4}[\s-]?\d{6,8})/;
  const dniRegex = /\b\d{2}\.?\d{3}\.?\d{3}\b/;

  if (emailRegex.test(text)) {
    return 'No incluyas correos electrónicos personales en reportes o consultas Relay (Ley 25.326 / ADR-027).';
  }
  if (phoneRegex.test(text)) {
    return 'No incluyas teléfonos o números de WhatsApp en el mensaje (protección Anti-PII ADR-027).';
  }
  if (dniRegex.test(text)) {
    return 'No incluyas números de documento (DNI/CUIT) en registros territoriales públicos o Relay.';
  }
  return null;
}
