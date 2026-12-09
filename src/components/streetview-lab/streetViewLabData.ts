import { NODOS_FEDERADOS_REGISTRO } from '../../../packages/contracts/src/index';

export type NodoId = 'nodo-capital-san-juan' | 'nodo-caucete-este' | 'nodo-valle-de-iglesia';
export type CategoriaEspacial = 'comercio-barrial' | 'espacio-publico' | 'eje-vial' | 'patrimonio';
export type EstadoHonesto = 'validado' | 'comunitario' | 'pendiente' | 'sintetico';
export type PrivacidadNivel = 'PUBLICO' | 'COMUNITARIO_PROTEGIDO' | 'RESERVADO_SENSIBLE';
export type TrayectoriaEvolutiva =
  | 'Consolidación'
  | 'Mejora progresiva'
  | 'Estabilidad'
  | 'Alerta de deterioro'
  | 'Línea base inicial';

export interface PuntoEspacialMuestreo {
  id: string;
  nodoId: NodoId;
  subnodoId: string;
  subnodoNombre: string;
  nombre: string;
  categoria: CategoriaEspacial;
  direccion: string;
  lat: number;
  lng: number;
  srid: 4326;
  estadoHonesto: EstadoHonesto;
  privacidadNivel: PrivacidadNivel;
  defaultHeading?: number;
  fromFirestore?: boolean;
  ownerId?: string;
}

export interface DimensionesValoracion {
  fachadasYArbolado: number;
  dinamicaComercial: number;
  usoSueloYDensidad: number;
  accesibilidadYMobiliario: number;
}

export interface ResultadoEvaluacionIA {
  scoreFachadasYArbolado: number;
  scoreDinamicaComercial: number;
  scoreUsoSueloYDensidad: number;
  scoreAccesibilidadYMobiliario: number;
  compositeScore: number;
  observacionesDimensiones: {
    fachadasYArbolado: string;
    dinamicaComercial: string;
    usoSueloYDensidad: string;
    accesibilidadYMobiliario: string;
  };
  aiSummary: string;
  missionAlignmentNotes: string;
  alignedPillars: string[];
  sourceMode: 'streetview' | 'field' | 'streetview+field';
}

export interface ResultadoComparacionTemporal {
  scoresT0: DimensionesValoracion;
  scoresT1: DimensionesValoracion;
  compositeT0: number;
  compositeT1: number;
  deltaComposite: number;
  deltas: DimensionesValoracion;
  trajectoryLabel: Exclude<TrayectoriaEvolutiva, 'Línea base inicial'>;
  temporalChanges: string[];
  aiSummary: string;
  missionAlignmentNotes: string;
  alignedPillars: string[];
}

export interface AuditoriaTemporalEspacial {
  id: string;
  pointId: string;
  nodoId: NodoId;
  pointName: string;
  lat: number;
  lng: number;
  panoId: string;
  captureDate: string;
  comparisonBasePanoId?: string;
  comparisonBaseDate?: string;
  heading: number;
  pitch: number;
  fov: number;
  scoreFachadasYArbolado: number;
  scoreDinamicaComercial: number;
  scoreUsoSueloYDensidad: number;
  scoreAccesibilidadYMobiliario: number;
  compositeScore: number;
  deltaComposite: number;
  trajectoryLabel: TrayectoriaEvolutiva;
  aiSummary: string;
  missionAlignmentNotes: string;
  alignedPillars: string[];
  estadoHonesto: EstadoHonesto;
  sha256Hash: string;
  ownerId: string;
  auditorName: string;
  visibility: 'public' | 'private';
  createdAtIso?: string;
}

export const DELOCALSOY_ESTRATEGIA = {
  vision:
    'Soberanía territorial abierta y federada con cartografía sensible SRID 4326 y evidencia empírica verificable en San Juan.',
  mision:
    'Articular comercios barriales de proximidad, espacios públicos cívicos, patrimonio y corredores ambientales mediante trazabilidad SHA-256 y estados epistémicos honestos.',
  objetivos: [
    {
      id: 'vitalidad-comercial',
      titulo: 'Vitalidad Económica Barrial',
      dimension: 'Dinámica comercial, carteles y frentes de locales',
      meta: 'Medir la continuidad comercial de proximidad y la salud visual de los frentes locales.',
    },
    {
      id: 'infraestructura-verde',
      titulo: 'Infraestructura Verde y Confort Urbano',
      dimension: 'Fachadas, arbolado urbano y estado de veredas',
      meta: 'Cuantificar cobertura arbórea, sombra de acequias, estado de fachadas y transitabilidad peatonal.',
    },
    {
      id: 'consolidacion-uso',
      titulo: 'Uso del Suelo y Consolidación Edilicia',
      dimension: 'Uso del suelo, densidad y transformación edilicia',
      meta: 'Registrar densificación, vacíos urbanos, mixtura de usos y preservación patrimonial.',
    },
    {
      id: 'accesibilidad-civica',
      titulo: 'Accesibilidad y Espacio Público Cívico',
      dimension: 'Accesibilidad, mobiliario urbano y señalética',
      meta: 'Auditar rampas, luminarias, bancos, paradas RedTulum y señalética territorial.',
    },
  ],
} as const;

export const PUNTOS_SEMILLA_TERRITORIALES: PuntoEspacialMuestreo[] = [
  // NODO CAPITAL SAN JUAN
  {
    id: 'sv-cap-plaza-25-mayo',
    nodoId: 'nodo-capital-san-juan',
    subnodoId: 'capital-centro-historico',
    subnodoNombre: 'Centro Histórico & Eje Cívico',
    nombre: 'Plaza 25 de Mayo & Mitre',
    categoria: 'espacio-publico',
    direccion: 'Bartolomé Mitre y Mendoza, San Juan Capital',
    lat: -31.5375,
    lng: -68.5252,
    srid: 4326,
    estadoHonesto: 'pendiente',
    privacidadNivel: 'PUBLICO',
    defaultHeading: 310,
  },
  {
    id: 'sv-cap-peatonal-tucuman',
    nodoId: 'nodo-capital-san-juan',
    subnodoId: 'capital-centro-historico',
    subnodoNombre: 'Centro Histórico & Eje Cívico',
    nombre: 'Eje Comercial Rivadavia & Tucumán',
    categoria: 'comercio-barrial',
    direccion: 'Av. Ignacio de la Roza / Rivadavia y Tucumán',
    lat: -31.5361,
    lng: -68.5241,
    srid: 4326,
    estadoHonesto: 'pendiente',
    privacidadNivel: 'PUBLICO',
    defaultHeading: 180,
  },
  {
    id: 'sv-cap-parque-de-mayo',
    nodoId: 'nodo-capital-san-juan',
    subnodoId: 'capital-desamparados',
    subnodoNombre: 'Desamparados & Eje Universitario',
    nombre: 'Av. Libertador & Parque de Mayo',
    categoria: 'espacio-publico',
    direccion: 'Av. Libertador Gral. San Martín 1900 Oeste',
    lat: -31.5295,
    lng: -68.5458,
    srid: 4326,
    estadoHonesto: 'validado',
    privacidadNivel: 'PUBLICO',
    defaultHeading: 265,
  },
  {
    id: 'sv-cap-plaza-concepcion',
    nodoId: 'nodo-capital-san-juan',
    subnodoId: 'capital-concepcion',
    subnodoNombre: 'Concepción & Pueblo Viejo',
    nombre: 'Plaza de Concepción (Pueblo Viejo)',
    categoria: 'patrimonio',
    direccion: 'Juan Jufré y Tucumán Norte, Concepción',
    lat: -31.5168,
    lng: -68.531,
    srid: 4326,
    estadoHonesto: 'comunitario',
    privacidadNivel: 'PUBLICO',
    defaultHeading: 45,
  },
  {
    id: 'sv-cap-trinidad-ferroviario',
    nodoId: 'nodo-capital-san-juan',
    subnodoId: 'capital-trinidad',
    subnodoNombre: 'Trinidad & Eje Sur Ferroviario',
    nombre: 'Eje Sur Av. Rioja & Abraham Tapia',
    categoria: 'eje-vial',
    direccion: 'Av. Rioja Sur y Abraham Tapia, Trinidad',
    lat: -31.5542,
    lng: -68.5262,
    srid: 4326,
    estadoHonesto: 'validado',
    privacidadNivel: 'PUBLICO',
    defaultHeading: 170,
  },

  // NODO CAUCETE ESTE
  {
    id: 'sv-cau-diagonal-sarmiento',
    nodoId: 'nodo-caucete-este',
    subnodoId: 'sj_caucete_ciudad',
    subnodoNombre: 'Caucete Ciudad',
    nombre: 'Diagonal Sarmiento & Plaza Departamental',
    categoria: 'comercio-barrial',
    direccion: 'Diagonal Sarmiento 450, Caucete',
    lat: -31.6512,
    lng: -68.2821,
    srid: 4326,
    estadoHonesto: 'validado',
    privacidadNivel: 'PUBLICO',
    defaultHeading: 90,
  },
  {
    id: 'sv-cau-villa-independencia',
    nodoId: 'nodo-caucete-este',
    subnodoId: 'sj_caucete_villa_independencia',
    subnodoNombre: 'Villa Independencia',
    nombre: 'Acceso RN 20 & Villa Independencia',
    categoria: 'eje-vial',
    direccion: 'Ruta Nacional 20 Km 18, Caucete',
    lat: -31.6384,
    lng: -68.2952,
    srid: 4326,
    estadoHonesto: 'comunitario',
    privacidadNivel: 'PUBLICO',
    defaultHeading: 115,
  },
  {
    id: 'sv-cau-vallecito-difunta',
    nodoId: 'nodo-caucete-este',
    subnodoId: 'sj_caucete_vallecito',
    subnodoNombre: 'Vallecito / RN 141',
    nombre: 'Corredor Bioceánico RN 141 · Vallecito',
    categoria: 'patrimonio',
    direccion: 'Ruta Nacional 141, Paraje Vallecito',
    lat: -31.7375,
    lng: -67.9892,
    srid: 4326,
    estadoHonesto: 'validado',
    privacidadNivel: 'PUBLICO',
    defaultHeading: 80,
  },

  // NODO VALLE DE IGLESIA
  {
    id: 'sv-vig-rodeo-civico',
    nodoId: 'nodo-valle-de-iglesia',
    subnodoId: 'vig-distrito-rodeo',
    subnodoNombre: 'Rodeo (Cabecera Departamental)',
    nombre: 'Eje Cívico Rodeo & Santo Domingo',
    categoria: 'espacio-publico',
    direccion: 'Av. Santo Domingo s/n, Rodeo, Iglesia',
    lat: -30.2144,
    lng: -69.1394,
    srid: 4326,
    estadoHonesto: 'validado',
    privacidadNivel: 'PUBLICO',
    defaultHeading: 35,
  },
  {
    id: 'sv-vig-cuesta-del-viento',
    nodoId: 'nodo-valle-de-iglesia',
    subnodoId: 'vig-distrito-rodeo',
    subnodoNombre: 'Perilago Cuesta del Viento',
    nombre: 'Corredor RN 150 · Dique Cuesta del Viento',
    categoria: 'eje-vial',
    direccion: 'Ruta Nacional 150, Embalse Cuesta del Viento',
    lat: -30.1849,
    lng: -69.0764,
    srid: 4326,
    estadoHonesto: 'validado',
    privacidadNivel: 'PUBLICO',
    defaultHeading: 250,
  },
  {
    id: 'sv-vig-las-flores-rn150',
    nodoId: 'nodo-valle-de-iglesia',
    subnodoId: 'vig-distrito-las-flores',
    subnodoNombre: 'Las Flores (Eje Paso de Agua Negra)',
    nombre: 'Travesía Las Flores · RN 150',
    categoria: 'comercio-barrial',
    direccion: 'Ruta Nacional 150, Las Flores, Iglesia',
    lat: -30.3189,
    lng: -69.2194,
    srid: 4326,
    estadoHonesto: 'comunitario',
    privacidadNivel: 'PUBLICO',
    defaultHeading: 290,
  },
];

export function getNodoMeta(nodoId: NodoId) {
  return (
    NODOS_FEDERADOS_REGISTRO.find((n) => n.id === nodoId) || NODOS_FEDERADOS_REGISTRO[0]
  );
}

export function normalizeNodoId(raw: string): NodoId {
  if (raw === 'nodo-caucete-este' || raw === 'nodo-valle-de-iglesia' || raw === 'nodo-capital-san-juan') {
    return raw;
  }
  const lower = String(raw || '').toLowerCase();
  if (lower.includes('caucete')) return 'nodo-caucete-este';
  if (lower.includes('iglesia')) return 'nodo-valle-de-iglesia';
  return 'nodo-capital-san-juan';
}

export function sanitizeId(raw: string): string {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return cleaned || `sv-${Date.now()}`;
}

export function timestampToIso(ts: unknown): string | undefined {
  if (!ts) return undefined;
  if (typeof ts === 'string') return ts;
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts) {
    const fn = (ts as { toDate?: () => Date }).toDate;
    if (typeof fn === 'function') {
      return fn.call(ts).toISOString();
    }
  }
  return undefined;
}

export async function computeAuditSha256(payload: Record<string, unknown>): Promise<string> {
  const canonical = JSON.stringify(payload, Object.keys(payload).sort());
  const data = new TextEncoder().encode(canonical);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function buildAuditsGeoJSON(audits: AuditoriaTemporalEspacial[]) {
  return {
    type: 'FeatureCollection',
    name: 'DELocalSoy_AR_StreetView_Audits_SRID4326',
    crs: {
      type: 'name',
      properties: { name: 'urn:ogc:def:crs:EPSG::4326' },
    },
    features: audits.map((a) => ({
      type: 'Feature',
      id: a.id,
      geometry: {
        type: 'Point',
        coordinates: [a.lng, a.lat],
      },
      properties: {
        auditId: a.id,
        pointId: a.pointId,
        pointName: a.pointName,
        nodoId: a.nodoId,
        panoId: a.panoId,
        captureDate: a.captureDate,
        comparisonBaseDate: a.comparisonBaseDate || null,
        heading: a.heading,
        pitch: a.pitch,
        fov: a.fov,
        scoreFachadasYArbolado: a.scoreFachadasYArbolado,
        scoreDinamicaComercial: a.scoreDinamicaComercial,
        scoreUsoSueloYDensidad: a.scoreUsoSueloYDensidad,
        scoreAccesibilidadYMobiliario: a.scoreAccesibilidadYMobiliario,
        compositeScore: a.compositeScore,
        deltaComposite: a.deltaComposite,
        trajectoryLabel: a.trajectoryLabel,
        alignedPillars: a.alignedPillars,
        estadoHonesto: a.estadoHonesto,
        sha256Hash: a.sha256Hash,
        auditorName: a.auditorName,
        visibility: a.visibility,
        createdAtIso: a.createdAtIso || null,
      },
    })),
  };
}
